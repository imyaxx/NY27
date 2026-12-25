import math, random
import os; exec(open(os.path.join(os.environ.get('NY27_ROOT', os.path.expanduser('~/NY27')), 'blender', 'figures.py')).read())
# 0 coat, 1 fur, 2 skin, 3 hair, 4 metal, 5 mitten, 6 staff, 7 crystal, 8 eye, 9 boots, 10 rosy, 11 crown, 12 pearl
BONES = ['body', 'head', 'armR', 'armL', 'hem']
def face(s, z, y, w, rosy=.03, big=1.0, nose=.028):
    s.ell((0, y, z), (w, w * 1.06, w * 1.24), 2, 'head'); s.ell((0, y - w * 1.02, z - w * .12), (nose * .8, nose, nose * .85), 10 if nose > .02 else 2, 'head')
    s.limb([(0, y - w * .96, z + w * .22, nose * .42), (0, y - w * 1.08, z - w * .02, nose * .6)], 2, 'head', 8)
    for x in (-1, 1): s.ell((x * w * .56, y - w * .76, z - w * .2), (w * .3, w * .2, w * .24), 10, 'head'); s.ell((x * w * .4, y - w * .965, z + w * .17), (w * .125 * big, w * .06, w * .105 * big), 8, 'head', (0, 0, x * .35), True, 14); s.ell((x * w * .37, y - w * 1.035, z + w * .215), (w * .036, w * .02, w * .036), 1, 'head', detail=True, seg=8)
def staff(s, x, y, h, top, bone):
    s.limb([(x, y, .0, .017), (x, y, h * .5, .019), (x, y, h, .016)], 6, bone, 12, True)
    for i in range(22):  # a ribbon of frost winds up the shaft
        t = i / 21; a = t * 22; s.ell((x + math.cos(a) * .021, y + math.sin(a) * .021, .1 + t * (h - .2)), (.009, .009, .016), 7, bone, detail=True, seg=8)
    s.ell((x, y, h), (.036, .036, .025), 4, bone, detail=True, seg=14)
    for k in range(top):
        a = k / top * math.tau; d = Vector((math.cos(a), 0, math.sin(a))); c = Vector((x, y, h + .15)); L = .15 if k % 2 == 0 else .085; u = Vector((-d.z, 0, d.x)) * .024; f = Vector((0, .02, 0)); m = c + d * L * .38
        s.raw([c, m + u, m - u, m + f, m - f, c + d * L], [(0, 1, 3), (0, 3, 2), (0, 2, 4), (0, 4, 1), (5, 3, 1), (5, 2, 3), (5, 4, 2), (5, 1, 4)], 7, bone, True)
    s.ell((x, y, h + .15), (.033, .033, .033), 7, bone, detail=True, seg=12)
def moroz():
    s = Sculpt('moroz', BONES); fold = lambda a, t: (1 - t) ** 1.4 * (.055 * math.sin(a * 9 + .5) + .025 * math.sin(a * 17 + 2)) * (1 - .8 * max(0, -math.sin(a)) ** 6)
    s.loft([(.05, .47, .44, 0, .03), (.25, .435, .41, 0, .03), (.55, .375, .35, 0, .02), (.85, .325, .295, 0, .01), (1.02, .30, .27, 0, 0), (1.16, .305, .255, 0, 0), (1.3, .29, .2, 0, .01), (1.4, .2, .15, 0, .01), (1.46, .1, .1, 0, 0)], 0, 'body', fold=fold)
    s.ring(.085, .455, .425, 0, .03, .062, 1, 'hem', .35, sq=1.15); s.ring(1.0, .295, .268, 0, 0, .034, 4, 'body', 0, sq=1.5)
    s.limb([(0, -.40, .1, .06), (0, -.345, .55, .056), (0, -.285, .95, .052), (0, -.255, 1.2, .055), (0, -.17, 1.38, .06)], 1, 'body', 14, flat=.55); s.ring(1.425, .15, .135, 0, .0, .075, 1, 'body', .3)
    for i in range(9): s.ell((-.075 + .15 * (i % 2), -.37 + i * .014 + .02, .22 + i * .11), (.014, .014, .014), 4, 'body', detail=True, seg=8)
    s.limb([(0, -.31, .98, .03), (.03, -.36, .82, .026), (.05, -.38, .66, .036), (.055, -.385, .6, .01)], 4, 'body', 10); s.limb([(0, -.31, .98, .03), (-.04, -.355, .86, .026), (-.06, -.37, .74, .036), (-.065, -.375, .68, .01)], 4, 'body', 10)
    for x, b, el, h in ((-1, 'armR', (-.47, -.1, 1.14), (-.52, -.37, 1.2)), (1, 'armL', (.45, -.08, 1.1), (.36, -.4, 1.08))):
        E = Vector(el); H = Vector(h); d = (H - E).normalized(); S = Vector((x * .25, .0, 1.33)); s.limb([(*S, .115), (*((S + E) / 2 + Vector((x * .02, .02, 0))), .108), (*E, .105), (*(E + (H - E) * .55), .108), (*(H - d * .07), .115)], 0, b, 20)
        c = H - d * .045; bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=10, radius=1); bm.transform(Matrix.Translation(c) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((.132, .132, .06, 1))); s.add(bm, 1, b)
        s.ell(H + d * .045, (.062, .07, .072), 5, b); s.limb([(*(H + d * .03 + Vector((-x * .035, 0, .03))), .03), (*(H + d * .075 + Vector((-x * .055, 0, .035))), .024)], 5, b, 10)
    face(s, 1.625, -.03, .122, big=1.25); 
    for x in (-1, 1): s.limb([(x * .018, -.165, 1.678, .015), (x * .06, -.16, 1.70, .019), (x * .105, -.115, 1.685, .007)], 3, 'head', 8)
    # beard: a deep falling mass built from locks
    s.loft([(1.6, .118, .07, 0, -.07), (1.52, .15, .1, 0, -.115), (1.4, .17, .105, 0, -.185), (1.25, .155, .085, 0, -.26), (1.1, .115, .06, 0, -.31), (.97, .06, .035, 0, -.33), (.9, .012, .012, 0, -.335)][::-1], 3, 'head', 40)
    random.seed(7)
    for i in range(64):
        a = random.uniform(-1.25, 1.25); z0 = random.uniform(1.3, 1.58); L = random.uniform(.2, .42); r0 = .125 + (1.58 - z0) * .15; p0 = Vector((math.sin(a) * r0, -.06 - (1.6 - z0) * .5 - math.cos(a) * .09, z0)); p2 = Vector((p0.x * .62, p0.y - .06 - L * .16, z0 - L)); w = Vector((random.uniform(-.03, .03), -.035, 0)); s.limb([(*p0, .02), (*(p0.lerp(p2, .35) + w), .027), (*(p0.lerp(p2, .7) - w * .4), .02), (*p2, .003)], 3, 'head', 8)
    for x in (-1, 1): s.limb([(x * .012, -.18, 1.563, .022), (x * .07, -.195, 1.545, .029), (x * .14, -.165, 1.50, .02), (x * .19, -.14, 1.505, .004)], 3, 'head', 10); s.limb([(x * .115, -.03, 1.7, .04), (x * .145, 0, 1.55, .06), (x * .15, .03, 1.42, .045), (x * .14, .04, 1.34, .01)], 3, 'head', 10)
    s.ell((0, .08, 1.55), (.13, .09, .16), 3, 'head'); s.ell((0, -.165, 1.528), (.03, .012, .008), 10, 'head', detail=True, seg=10)
    s.loft([(1.68, .15, .155, 0, -.01), (1.78, .163, .166, 0, 0), (1.9, .15, .152, 0, .012), (2.0, .115, .118, 0, .02), (2.06, .055, .055, 0, .025), (2.075, .01, .01, 0, .025)], 0, 'head', 40, lambda a, t: .02 * math.sin(a * 6) * t); s.ring(1.725, .142, .147, 0, -.01, .052, 1, 'head', .3, sq=1.15); s.ell((0, .025, 2.085), (.045, .045, .045), 1, 'head')
    staff(s, -.555, -.425, 2.12, 12, 'armR')
    def rec(reg, p, n):
        if reg != 0: return reg
        x, y, z = p; a = math.atan2(y, x)
        if .165 < z < .46: return 4 if min(abs(z - .185), abs(z - .40)) < .011 or abs(z - .292 - .062 * math.sin(a * 13)) < .013 or (z > .41 and abs(math.sin(a * 13)) > .93 and z < .455) else 0
        if z > 1.72: return 4 if abs(math.sin(a * 5) * .09 + 1.85 - z) < .012 else 0
        return 4 if z < .95 and (math.sin(a * 14 + (int(z / .1) % 2) * math.pi) > .985 and abs((z % .1) - .05) < .02) else 0
    s.recolor = rec; return s
def snegurochka():
    s = Sculpt('snegurochka', BONES); fold = lambda a, t: (1 - t) ** 1.2 * (.06 * math.sin(a * 11 + 1) + .02 * math.sin(a * 19)) * (1 - .8 * max(0, -math.sin(a)) ** 6)
    s.loft([(.05, .45, .42, 0, .03), (.25, .4, .37, 0, .025), (.5, .325, .3, 0, .02), (.75, .245, .225, 0, .01), (.93, .175, .155, 0, 0), (1.0, .16, .14, 0, 0), (1.1, .178, .152, 0, -.008), (1.2, .188, .15, 0, -.012), (1.3, .17, .115, 0, 0), (1.36, .09, .075, 0, 0), (1.45, .045, .045, 0, -.005)], 0, 'body', fold=fold)
    s.ring(.08, .435, .405, 0, .03, .052, 1, 'hem', .35, sq=1.2); s.limb([(0, -.385, .1, .045), (0, -.275, .5, .04), (0, -.15, .93, .034), (0, -.165, 1.15, .036), (0, -.105, 1.32, .04)], 1, 'body', 12, flat=.55); s.ring(1.355, .098, .088, 0, 0, .05, 1, 'body', .3); s.ring(.97, .168, .148, 0, 0, .016, 4, 'body', 0, True, sq=1.6)
    for x, b, el, h in ((1, 'armR', (.33, -.09, 1.03), (.43, -.32, 1.12)), (-1, 'armL', (-.3, -.08, .98), (-.17, -.29, .98))):
        E = Vector(el); H = Vector(h); d = (H - E).normalized(); S = Vector((x * .155, 0, 1.265)); s.limb([(*S, .07), (*((S + E) / 2 + Vector((x * .015, .015, 0))), .064), (*E, .062), (*(E + (H - E) * .55), .068), (*(H - d * .06), .08)], 0, b, 18)
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=10, radius=1); bm.transform(Matrix.Translation(H - d * .04) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((.093, .093, .045, 1))); s.add(bm, 1, b); s.ell(H + d * .03, (.042, .05, .052), 5, b); s.limb([(*(H + d * .02 + Vector((-x * .025, 0, .02))), .021), (*(H + d * .055 + Vector((-x * .038, 0, .026))), .016)], 5, b, 10)
    face(s, 1.545, -.02, .097, big=1.75, nose=.0135); s.limb([(-.027, -.112, 1.501, .002), (-.012, -.119, 1.494, .0058), (0, -.12, 1.493, .0052), (.012, -.119, 1.494, .0058), (.027, -.112, 1.501, .002)], 10, 'head', 8, True)
    for x in (-1, 1): s.limb([(x * .020, -.121, 1.600, .003), (x * .044, -.114, 1.604, .0036), (x * .070, -.092, 1.587, .002)], 3, 'head', 6, True)
    s.ell((0, .028, 1.56), (.108, .102, .13), 3, 'head')
    for x in (-1, 1): s.limb([(0, -.085, 1.655, .022), (x * .055, -.088, 1.635, .024), (x * .092, -.05, 1.58, .022), (x * .098, -.01, 1.5, .02)], 3, 'head', 10)
    B = [Vector(p) for p in ((.03, .11, 1.5), (-.08, .1, 1.4), (-.155, .0, 1.33), (-.16, -.12, 1.24), (-.13, -.19, 1.12), (-.12, -.2, 1.0), (-.13, -.235, .88), (-.145, -.27, .76), (-.15, -.29, .66))]; n = 30
    for i in range(n):
        t = i / (n - 1) * (len(B) - 1.001); k = int(t); p = B[k].lerp(B[k + 1], t - k); d = (B[k + 1] - B[k]).normalized(); q = d.cross(Vector((.2, -1, .1))).normalized(); r = .036 * (1 - .35 * i / n)
        for sgn in (-1, 1): s.ell(p + q * sgn * r * .5 + d * (.012 * sgn), (r * .78, r * .72, r * 1.15), 3, 'body', (.35 * sgn, .5 * sgn, 0), seg=12)
    s.ring(0, .024, .024, 0, 0, .012, 4, 'body', 0, True); s.parts[-1][0].transform(Matrix.Translation(B[-1] + Vector((0, 0, .02)))); s.limb([(*B[-1], .022), (*(B[-1] + Vector((0, -.01, -.06))), .03), (*(B[-1] + Vector((0, -.015, -.14))), .004)], 3, 'body', 10)
    for x in (-1, 1): s.limb([(*(B[-1] + Vector((0, -.03, .02))), .008), (*(B[-1] + Vector((x * .06, -.04, .05))), .022), (*(B[-1] + Vector((x * .075, -.04, -.01))), .012), (*(B[-1] + Vector((0, -.03, .01))), .006)], 11, 'body', 8, True)
    # kokoshnik: a pointed crest with pearls
    W, H, N = .19, .25, 34; F, BK = [], []; prof = lambda u: (H * (.36 + .64 * (1 - abs(u)) ** .62) * (1 - .12 * math.sin(abs(u) * math.pi)))
    for i in range(N + 1):
        u = i / N * 2 - 1; x = W * math.sin(u * 1.5) / math.sin(1.5); y0 = -.045 + .085 * abs(u) ** 2; zb = 1.625 - .1 * abs(u) ** 1.7; h = prof(u)
        F.append([(x * (1 + .0 * j), y0 - .012 + .03 * j / 6, zb + h * j / 6) for j in range(7)])
    V = [p for c in F for p in c]; V += [(x, y + .022, z) for x, y, z in V]; m = len(V) // 2; Q = []; g = lambda i, j: i * 7 + j
    for i in range(N):
        for j in range(6): Q += [(g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)), (m + g(i, j + 1), m + g(i + 1, j + 1), m + g(i + 1, j), m + g(i, j))]
        Q += [(g(i, 6), g(i + 1, 6), m + g(i + 1, 6), m + g(i, 6)), (g(i + 1, 0), g(i, 0), m + g(i, 0), m + g(i + 1, 0))]
    Q += [(g(0, j), g(0, j + 1), m + g(0, j + 1), m + g(0, j)) for j in range(6)] + [(g(N, j + 1), g(N, j), m + g(N, j), m + g(N, j + 1)) for j in range(6)]; s.raw(V, Q, 11, 'head', True)
    for i in range(N + 1): x, y, z = F[i][6]; s.ell((x, y - .002, z + .004), (.0125, .0125, .0125), 12, 'head', detail=True, seg=8)
    for i in range(1, N, 2): x, y, z = F[i][0]; s.ell((x, y - .012, z + .012), (.0095, .0095, .0095), 12, 'head', detail=True, seg=8)
    for k, u in enumerate((-.62, -.32, 0, .32, .62)): i = int((u + 1) / 2 * N); x, y, z = F[i][3]; s.ell((x, y - .006, z), (.013, .009, .02 if k != 2 else .034), 7, 'head', detail=True, seg=10)
    for x in (-1, 1):
        for i in range(5): s.ell((x * (.103 + .004 * i), -.045, 1.5 - i * .022), (.007, .007, .009), 12, 'head', detail=True, seg=8)
    staff(s, .46, -.375, 1.86, 12, 'armR')
    def rec(reg, p, n):
        x, y, z = p
        if reg == 11: return 4 if z > 1.6 and math.sin(x * 105) * math.sin(z * 105) > .62 else 11
        if reg != 0: return reg
        a = math.atan2(y, x)
        if z < .8:
            for bz, k in ((.26, 9), (.5, 8), (.72, 7)):
                u = (a * k / math.tau + bz) % 1 - .5; v = (z - bz) / .17; r = math.hypot(u * 1.4, v)
                if r < .46: return 4 if abs(math.sin(math.atan2(v, u * 1.4) * 3)) < .16 or abs(r - .27) < .035 else 0
        return 0
    s.recolor = rec; return s
UP = Vector((0, 0, 1))
def flow(reg, p, n):
    if reg == 3: return Vector((0, -.15, -1))
    if reg == 1: return Vector((math.sin(p.x * 60 + p.z * 40), math.cos(p.y * 50), -1.2))
    t = UP.cross(n); return t if t.length > .15 else Vector((1, 0, 0))
dens = lambda r, p: 3.4 if r in (2, 8, 10, 12, 11) else 2.4 if r in (7, 6) else 1.5 if r in (3, 1, 5) else 1.0
D = moroz(); D.build(.012, 2); MD = D.export(26000, 11000, flow, .08, 3, dens)
G = snegurochka(); G.build(.0095, 2); MG = G.export(26000, 13000, flow, .06, 5, dens)
