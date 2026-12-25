"""NY27 figures, modelled from scratch in Blender: wolf, Ded Moroz, Snegurochka, sleigh.
Blender axes: x right, -y forward, z up. Exported to three.js axes: x, z, -y.
Each figure is a union of sculpting volumes, voxel remeshed and smoothed, then sampled into
points that carry position, normal, row direction, material region and two bones."""
import bpy, bmesh, math, os, struct, json, random
import numpy as np
from mathutils import Vector, Matrix, kdtree, noise
from mathutils.bvhtree import BVHTree

ROOT = os.environ.get('NY27_ROOT', os.path.expanduser('~/NY27'))
OUT = os.path.join(ROOT, 'public', 'models')

def get_scene():
    s = bpy.data.scenes.get('NY27') or bpy.data.scenes.new('NY27')
    return s

def dgraph(sc):
    # A scene has a dependency graph only while a window shows it: show ours, evaluate, give the user's scene back.
    w = bpy.context.window_manager.windows[0]; dgraph.back = w.scene if w.scene != sc else getattr(dgraph, 'back', None)
    w.scene = sc; sc.view_layers[0].update(); return bpy.context.evaluated_depsgraph_get() if bpy.context.scene == sc else sc.view_layers[0].depsgraph
def restore():
    b = getattr(dgraph, 'back', None)
    if b: bpy.context.window_manager.windows[0].scene = b

class Sculpt:
    def __init__(self, name, bones):
        self.name, self.parts, self.bones = name, [], bones
    def add(self, bm, region, bone, detail=False):
        me = bpy.data.meshes.new('tmp'); bm.to_mesh(me); bm.free()
        self.parts.append((me, region, self.bones.index(bone), detail)); return self
    def ell(self, c, r, region, bone, rot=(0, 0, 0), detail=False, seg=24):
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=1)
        m = Matrix.Translation(c) @ Matrix.Rotation(rot[2], 4, 'Z') @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X') @ Matrix.Diagonal((*r, 1))
        bm.transform(m); return self.add(bm, region, bone, detail)
    def limb(self, pts, region, bone, seg=16, detail=False, flat=1.0):
        """Smooth tapering tube through (x, y, z, radius) points, closed at both ends."""
        P = [Vector(p[:3]) for p in pts]; R = [p[3] for p in pts]; rings = []; n = len(P); dense = []
        for i in range(n - 1):
            p0, p1, p2, p3 = P[max(0, i - 1)], P[i], P[i + 1], P[min(n - 1, i + 2)]
            for k in range(6):
                t = k / 6; q = 0.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3)
                s = t * t * (3 - 2 * t); dense.append((q, R[i] * (1 - s) + R[i + 1] * s))
        dense.append((P[-1], R[-1])); bm = bmesh.new(); up = Vector((0.01, 0.02, 1)); prev = None
        a, b = dense[0], dense[-1]; da = (dense[1][0] - a[0]).normalized(); db = (b[0] - dense[-2][0]).normalized()
        cap = lambda c, d, sg: [(c[0] + d * c[1] * math.sin(x) * sg, max(1e-4, c[1] * math.cos(x))) for x in (1.45, 1.1, 0.7, 0.35)]
        D = cap(a, da, -1) + dense + cap(b, db, 1)[::-1]
        for i, (q, r) in enumerate(D):
            d = (D[min(len(D) - 1, i + 1)][0] - D[max(0, i - 1)][0]); d = d.normalized() if d.length > 1e-7 else da
            if prev is None: x = d.cross(up).normalized() if abs(d.z) < 0.95 else Vector((1, 0, 0))
            else: x = (prev - d * prev.dot(d)).normalized()
            prev = x; y = d.cross(x); rings.append([bm.verts.new(q + (x * math.cos(k / seg * math.tau) + y * math.sin(k / seg * math.tau) * flat) * r) for k in range(seg)])
        for i in range(len(rings) - 1):
            for k in range(seg): bm.faces.new((rings[i][k], rings[i][(k + 1) % seg], rings[i + 1][(k + 1) % seg], rings[i + 1][k]))
        bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1]); return self.add(bm, region, bone, detail)
    def loft(self, rows, region, bone, seg=72, fold=None, detail=False):
        """Stack of ellipses (z, rx, ry, cx, cy). fold(angle, t) adds cloth folds."""
        bm = bmesh.new(); rings = []; n = len(rows)
        for i, (z, rx, ry, cx, cy) in enumerate(rows):
            t = i / (n - 1); ring = []
            for k in range(seg):
                a = k / seg * math.tau; f = 1 + (fold(a, t) if fold else 0)
                ring.append(bm.verts.new((cx + math.cos(a) * rx * f, cy + math.sin(a) * ry * f, z)))
            rings.append(ring)
        for i in range(n - 1):
            for k in range(seg): bm.faces.new((rings[i][k], rings[i][(k + 1) % seg], rings[i + 1][(k + 1) % seg], rings[i + 1][k]))
        bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return self.add(bm, region, bone, detail)
    def ring(self, z, rx, ry, cx, cy, r, region, bone, bumps=0.12, detail=False, tilt=0.0, a0=0, a1=math.tau, sq=1.0):
        """Fur trim: a fat, slightly lumpy torus."""
        bm = bmesh.new(); N, M = 72, 14; V = []; closed = abs(a1 - a0 - math.tau) < 1e-4; nn = N if closed else N + 1
        for i in range(nn):
            a = a0 + (a1 - a0) * i / N; row = []; b = 1 + bumps * noise.noise(Vector((math.cos(a) * 5, math.sin(a) * 5, z * 7)))
            for k in range(M):
                h = k / M * math.tau; rr = r * b; row.append(bm.verts.new((cx + math.cos(a) * (rx + math.cos(h) * rr), cy + math.sin(a) * (ry + math.cos(h) * rr), z + math.sin(h) * rr * sq + math.sin(a) * tilt)))
            V.append(row)
        for i in range(N if closed else N):
            for k in range(M): bm.faces.new((V[i][k], V[(i + 1) % nn][k], V[(i + 1) % nn][(k + 1) % M], V[i][(k + 1) % M]))
        if not closed: bm.faces.new(V[0]); bm.faces.new(V[-1][::-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return self.add(bm, region, bone, detail)
    def raw(self, verts, faces, region, bone, detail=False):
        bm = bmesh.new(); vs = [bm.verts.new(v) for v in verts]
        for f in faces: bm.faces.new([vs[i] for i in f])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return self.add(bm, region, bone, detail)

    def build(self, voxel, smooth=4, tris=9000):
        """Union of the soft volumes (remeshed) plus crisp details, as one object in the NY27 scene."""
        sc = get_scene(); old = bpy.data.objects.get('NY27_' + self.name)
        if old: bpy.data.objects.remove(old, do_unlink=True)
        out = bmesh.new()
        soft = [p for p in self.parts if not p[3]]; crisp = [p for p in self.parts if p[3]]
        if soft:
            b = bmesh.new()
            for me, *_ in soft: b.from_mesh(me)
            me = bpy.data.meshes.new('soft'); b.to_mesh(me); b.free(); ob = bpy.data.objects.new('soft', me); sc.collection.objects.link(ob)
            m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.use_smooth_shade = True
            s = ob.modifiers.new('s', 'SMOOTH'); s.factor = 0.5; s.iterations = smooth
            dg = dgraph(sc); ev = ob.evaluated_get(dg).to_mesh(); out.from_mesh(ev); ob.evaluated_get(dg).to_mesh_clear(); bpy.data.objects.remove(ob, do_unlink=True); restore()
        if getattr(self, 'displace', None):
            out.normal_update()
            for v in list(out.verts): v.co = v.co + self.displace(v.co, v.normal)
        for me, *_ in crisp: out.from_mesh(me)
        out.normal_update(); me = bpy.data.meshes.new('NY27_' + self.name); out.to_mesh(me); out.free(); me.shade_smooth(); ob = bpy.data.objects.new('NY27_' + self.name, me); sc.collection.objects.link(ob); self.ob = ob; self.mesh = me
        # nearest sculpting part gives region and bones
        n = sum(len(p[0].vertices) for p in self.parts); kd = kdtree.KDTree(n); self.tag = []; i = 0
        for me2, reg, bone, _ in self.parts:
            for v in me2.vertices: kd.insert(v.co, i); self.tag.append((reg, bone)); i += 1
        kd.balance(); self.kd = kd; return ob
    def info(self, co, blend):
        hits = self.kd.find_n(co, 10); reg, b0 = self.tag[hits[0][1]]; d0 = hits[0][2]; b1, d1 = b0, 1e9
        for _, i, d in self.kd.find_n(co, 60):
            if self.tag[i][1] != b0: b1, d1 = self.tag[i][1], d; break
        w = 1.0 if b1 == b0 else min(1.0, 0.5 + 0.5 * (d1 - d0) / blend); return reg, b0, b1, w
    def export(self, count, tris, flow, blend=0.06, seed=1, density=None):
        me = self.mesh; me.calc_loop_triangles(); random.seed(seed); co = np.array([v.co for v in me.vertices]); nr = np.array([v.normal for v in me.vertices]); T = np.array([t.vertices for t in me.loop_triangles])
        a, b, c = co[T[:, 0]], co[T[:, 1]], co[T[:, 2]]; area = np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2
        if density: cen = (a + b + c) / 3; area = area * np.array([density(self.info(Vector(p), blend)[0], p) for p in cen])
        rs = np.random.RandomState(seed); pick = rs.choice(len(T), int(count * 2.6), p=area / area.sum()); u, v = rs.rand(len(pick)), rs.rand(len(pick)); k = u + v > 1; u[k], v[k] = 1 - u[k], 1 - v[k]
        P = a[pick] * (1 - u - v)[:, None] + b[pick] * u[:, None] + c[pick] * v[:, None]; N = nr[T[pick, 0]] * (1 - u - v)[:, None] + nr[T[pick, 1]] * u[:, None] + nr[T[pick, 2]] * v[:, None]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
        # thin out points that sit on top of each other: approximate blue noise
        r = math.sqrt(area.sum() / count) * 0.62; grid = {}; keep = []
        for i in range(len(P)):
            q = tuple((P[i] / r).astype(int)); ok = True
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    for dz in (-1, 0, 1):
                        for j in grid.get((q[0] + dx, q[1] + dy, q[2] + dz), ()):
                            if ((P[i] - P[j]) ** 2).sum() < r * r: ok = False; break
                        if not ok: break
                    if not ok: break
                if not ok: break
            if ok: keep.append(i); grid.setdefault(q, []).append(i)
            if len(keep) >= count: break
        lo, hi = co.min(0) - .01, co.max(0) + .01; size = hi - lo
        def pack(p, n, fine=True):
            reg, b0, b1, w = self.info(Vector(p), blend); reg = self.recolor(reg, p, n) if fine and hasattr(self, 'recolor') else reg; t = Vector(flow(reg, Vector(p), Vector(n))); nn = Vector(n); t = t - nn * t.dot(nn); t = t.normalized() if t.length > 1e-5 else nn.orthogonal().normalized(); q = ((p - lo) / size * 65535).astype(int)
            S = lambda x: max(-127, min(127, int(round(x * 127)))); return struct.pack('<3H3b B 3B 3b', *q, S(n[0]), S(n[1]), S(n[2]), reg, b0, b1, int(w * 255), S(t.x), S(t.y), S(t.z))
        pts = b''.join(pack(P[i], N[i]) for i in keep)
        ob2 = self.ob.copy(); ob2.data = me.copy(); sc = get_scene(); sc.collection.objects.link(ob2); d = ob2.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, tris / len(T)); ev = ob2.evaluated_get(dgraph(sc)); m2 = ev.to_mesh(); m2.calc_loop_triangles()
        vb = b''.join(pack(np.array(v.co), np.array(v.normal), False) for v in m2.vertices); ib = np.array([t.vertices for t in m2.loop_triangles], dtype=np.uint32).tobytes(); nv, ni = len(m2.vertices), len(m2.loop_triangles) * 3; ev.to_mesh_clear(); bpy.data.objects.remove(ob2, do_unlink=True); restore()
        open(os.path.join(OUT, self.name + '.bin'), 'wb').write(vb + pts + ib)
        meta = dict(points=len(keep), verts=nv, indices=ni, lo=lo.tolist(), size=size.tolist(), bones=self.bones, stride=16); open(os.path.join(OUT, self.name + '.json'), 'w').write(json.dumps(meta)); return meta

def preview(name, path, az=0.6, el=0.15, dist=5, target=(0, 0, 1), lens=60, res=(700, 800)):
    """Clay render from any angle, for judging silhouettes before they become characters."""
    sc = get_scene(); cam = bpy.data.objects.get('NY27_cam')
    if not cam: cam = bpy.data.objects.new('NY27_cam', bpy.data.cameras.new('NY27_cam')); sc.collection.objects.link(cam)
    t = Vector(target); cam.location = t + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * dist; cam.rotation_euler = (t - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lens; sc.camera = cam
    for o in sc.collection.objects: o.hide_render = o.type == 'MESH' and o.name != 'NY27_' + name
    sc.render.engine = 'BLENDER_WORKBENCH'; sc.display.shading.light = 'STUDIO'; sc.display.shading.show_cavity = True; sc.display.shading.cavity_type = 'BOTH'; sc.display.shading.color_type = 'SINGLE'; sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = 100; sc.render.image_settings.file_format = 'JPEG'; sc.render.filepath = path; bpy.ops.render.render(write_still=True, scene=sc.name)
