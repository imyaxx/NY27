import math, random
import os; exec(open(os.path.join(os.environ.get('NY27_ROOT', os.path.expanduser('~/NY27')), 'blender', 'figures.py')).read())
# 0 lacquer, 1 gold, 2 runners, 3 velvet, 4 sack, 5 red gift, 6 emerald gift, 7 white gift, 8 gift ribbon, 9 blue gift, 10 lantern
def sleigh():
    s = Sculpt('sleigh', ['sleigh']); b = 'sleigh'; NY, NX = 60, 26
    def prof(t):  # t 0 front to 1 back
        y = -1.25 + 2.35 * t; w = .46 + .1 * math.sin(math.pi * min(1, t * 1.15)) - .22 * max(0, .16 - t) / .16; fl = .4 + 1.1 * max(0, .22 - t) ** 1.35 * 2.4 + .35 * max(0, t - .86) ** 1.2; h = .78 + .55 * (max(0, .2 - t) / .2) ** 1.5 - .14 * math.sin(math.pi * min(1, max(0, (t - .12) / .5))) + .6 * ss(.55, .98, t); return y, w, fl, h
    def ss(a, c, x): x = max(0, min(1, (x - a) / (c - a))); return x * x * (3 - 2 * x)
    P = []
    for i in range(NY + 1):
        y, w, fl, h = prof(i / NY); row = []
        for k in range(NX + 1):
            u = k / NX * 2 - 1; a = abs(u); sg = 1 if u >= 0 else -1
            if a < .42: x = w * .82 * a / .42; z = fl
            else: q = (a - .42) / .58; x = w * (.82 + .3 * math.sin(q * math.pi * .55)); z = fl + (h - fl) * q ** 1.25
            row.append(Vector((x * sg, y + (.16 * (z - fl) if i > NY * .8 else -.1 * (z - fl) * (1 - i / NY)), z)))
        P.append(row)
    bm = bmesh.new(); V = [[bm.verts.new(p) for p in r] for r in P]
    for i in range(NY):
        for k in range(NX): bm.faces.new((V[i][k], V[i + 1][k], V[i + 1][k + 1], V[i][k + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.035); s.add(bm, 0, b, True)
    for k in (0, NX): s.limb([(*P[i][k], .024) for i in range(0, NY + 1, 4)], 1, b, 10, True)
    s.limb([(*P[0][k], .024) for k in range(0, NX + 1, 2)], 1, b, 10, True)
    bk = bmesh.new(); top = P[NY]; vs = [bk.verts.new(p) for p in top]; up = [bk.verts.new(Vector((p.x * .92, p.y + .05, 1.52 + .16 * (1 - (p.x / .6) ** 2)))) for p in top]
    for k in range(NX): bk.faces.new((vs[k], vs[k + 1], up[k + 1], up[k]))
    bmesh.ops.recalc_face_normals(bk, faces=bk.faces); bmesh.ops.solidify(bk, geom=bk.faces[:], thickness=.05); s.add(bk, 3, b, True); s.limb([(*Vector((p.x * .92, p.y + .03, 1.52 + .16 * (1 - (p.x / .6) ** 2))), .026) for p in top[::2]], 1, b, 10, True)
    s.ell((0, .72, .72), (.46, .26, .13), 3, b, detail=True)
    for x in (-1, 1):
        X = x * .44; s.limb([(X, 1.25, .1, .02), (X, .8, .045, .026), (X, 0, .04, .028), (X, -.9, .05, .028), (X, -1.4, .16, .027), (X, -1.68, .42, .025), (X, -1.7, .7, .023), (X, -1.52, .84, .02), (X, -1.38, .74, .018), (X, -1.44, .62, .014)], 2, b, 12, True)
        for y0, y1 in ((-.85, -.7), (-.1, -.05), (.65, .55)): s.limb([(X, y0 - .08, .05, .018), (X * 1.02, y0, .22, .016), (X * .95, y1, .42, .02)], 1, b, 10, True); s.limb([(X, y0 + .22, .05, .014), (X * 1.05, y0 + .16, .2, .013), (X * .95, y1, .42, .016)], 1, b, 8, True)
        for cx, cz, R, d in ((-.7, .72, .15, 1), (-.28, .6, .11, -1), (.1, .6, .11, 1), (.55, .72, .17, -1), (.86, 1.0, .13, 1)):  # scrolls on the sides
            pts = []
            for i in range(26):
                t = i / 25; a = t * 8.4 * d + (0 if d > 0 else 3.1); r = R * (1 - t * .86); y = cx + math.cos(a) * r; z = cz + math.sin(a) * r; tt = max(0, min(1, (y + 1.25) / 2.35)); _, w, fl, h = prof(tt); q = max(0, min(1, (z - fl) / (h - fl))) ** .8; pts.append((x * (w * (.82 + .3 * math.sin(q * math.pi * .55)) + .026), y, z, .013 * (1 - .4 * t)))
            s.limb(pts, 1, b, 8, True)
        s.limb([(X * 1.0, -1.18, 1.05, .008), (X * 1.05, -1.3, 1.28, .009), (X * 1.0, -1.42, 1.26, .008)], 1, b, 8, True); s.ell((X, -1.42, 1.15), (.05, .05, .075), 10, b, detail=True, seg=12); s.ell((X, -1.42, 1.23), (.035, .035, .02), 1, b, detail=True, seg=10)
    # sack full of gifts behind the seat
    s.limb([(0, 1.16, .5, .3), (0, 1.22, .82, .4), (.02, 1.2, 1.15, .4), (.04, 1.16, 1.45, .3), (.05, 1.14, 1.6, .2), (.06, 1.13, 1.72, .25)], 4, b, 28); random.seed(3)
    for i in range(22): a = i / 22 * math.tau; s.limb([(.05 + math.cos(a) * .19, 1.14 + math.sin(a) * .19, 1.6, .02), (math.cos(a) * .37, 1.18 + math.sin(a) * .37, 1.3, .035), (math.cos(a) * .39, 1.22 + math.sin(a) * .39, .8, .01)], 4, b, 8)
    s.ring(1.6, .19, .19, .05, 1.14, .022, 1, b, 0, True)
    def gift(c, d, reg, rot, rib=8):
        M = Matrix.Translation(c) @ Matrix.Rotation(rot[2], 4, 'Z') @ Matrix.Rotation(rot[0], 4, 'X') @ Matrix.Rotation(rot[1], 4, 'Y')
        def box(e, r):
            bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=3, use_grid_fill=True); bm.transform(M @ Matrix.Diagonal((*e, 1))); s.add(bm, r, b, True)
        box(d, reg); k = .17; e = .006; box((d[0] * k, d[1] + e, d[2] + e), rib); box((d[0] + e, d[1] * k, d[2] + e), rib)
        for a in (.5, 2.64, -.5, 3.64): q = [Vector((0, 0, d[2])), Vector((math.cos(a) * d[0] * .5, math.sin(a) * d[1] * .5, d[2] + d[0] * .55)), Vector((math.cos(a) * d[0] * .75, math.sin(a) * d[1] * .75, d[2] + d[0] * .2)), Vector((0, 0, d[2] + .004))]; s.limb([(*(M @ p), .02) for p in q], rib, b, 8, True, .5)
    for a in (((-.12, 1.1, 1.86), (.15, .13, .12), 5, (.2, .2, .4)), ((.2, 1.2, 1.88), (.13, .13, .14), 6, (-.2, .3, .9)), ((.06, 1.1, 2.08), (.11, .11, .09), 7, (.1, -.2, .3)), ((-.34, .72, .92), (.12, .12, .11), 9, (0, 0, .3)), ((.36, .78, .9), (.11, .14, .1), 5, (0, 0, -.2)), ((-.3, -.72, .75), (.13, .13, .12), 6, (0, .05, .5)), ((.28, -.75, .72), (.15, .12, .1), 7, (0, 0, .2)), ((.02, -.9, .84), (.11, .11, .12), 5, (.1, 0, .8)), ((-.38, 1.32, 1.72), (.1, .1, .1), 9, (.3, .4, .1))): gift(*a)
    return s
def flow(reg, p, n):
    t = Vector((0, 0, 1)).cross(n); return t if t.length > .2 else Vector((1, 0, 0))
S = sleigh(); S.build(.02, 3); MS = S.export(26000, 14000, flow, .05, 4, lambda r, p: 2.2 if r in (1, 2, 10) else 1.3 if r > 4 else 1.0)
