import math, random
import os; exec(open(os.path.join(os.environ.get('NY27_ROOT', os.path.expanduser('~/NY27')), 'blender', 'figures.py')).read())
# regions: 0 coat, 1 pale belly and muzzle, 2 dark (nose, claws), 3 eye, 4 inner ear, 5 harness, 6 harness gold
BONES = ['spine', 'chest', 'neck', 'head', 'jaw', 'tail1', 'tail2', 'fl1', 'fl2', 'fl3', 'fr1', 'fr2', 'fr3', 'bl1', 'bl2', 'bl3', 'br1', 'br2', 'br3']
def wolf():
    s = Sculpt('wolf', BONES)
    # trunk: deep chest, tucked waist, strong loins. Forward is -y
    s.limb([(0, .62, .93, .12), (0, .45, .95, .175), (0, .18, .93, .185), (0, -.05, .91, .19)], 0, 'spine', 20)
    s.limb([(0, -.05, .91, .19), (0, -.28, .90, .232), (0, -.46, .93, .205), (0, -.56, .98, .15)], 0, 'chest', 20)
    s.ell((0, -.3, .77), (.135, .26, .15), 1, 'chest'); s.ell((0, .12, .82), (.12, .26, .1), 1, 'spine')
    # ruff and neck
    s.limb([(0, -.46, .98, .185), (0, -.63, 1.1, .165), (0, -.76, 1.2, .125)], 0, 'neck', 20); s.ell((0, -.62, .96), (.135, .13, .19), 1, 'neck', (.5, 0, 0))
    # mane: layered locks swept back, longest under the throat and over the withers
    random.seed(4)
    for ring, (y, z, r, L, n) in enumerate(((-.77, 1.2, .125, .13, 20), (-.68, 1.12, .165, .17, 24), (-.57, 1.04, .2, .2, 26), (-.46, .97, .22, .2, 26))):
        for i in range(n):
            a = (i + ring * .5) / n * math.tau + random.uniform(-.08, .08); r2 = r * random.uniform(.92, 1.05); c = Vector((math.cos(a) * r2 * .95, y, z + math.sin(a) * r2)); l = L * random.uniform(.75, 1.25); dn = -.5 if math.sin(a) < 0 else -.18
            e = c + Vector((math.cos(a) * .05, l * .8, math.sin(a) * .02 + l * dn)); s.limb([(*(c * .97 + Vector((0, y, z)) * .03), .05), (*((c + e) / 2 + Vector((math.cos(a), 0, math.sin(a))) * .012), .036), (*e, .004)], 0 if math.sin(a) > -.35 else 1, 'neck' if ring < 3 else 'chest', 8)
    for i in range(46):  # belly, haunch and elbow feathering
        y = random.uniform(-.4, .6); x = random.choice((-1, 1)) * random.uniform(.05, .15); z = .74 + .06 * (y > .1) + random.uniform(0, .05); s.limb([(x, y, z + .06, .045), (x * 1.05, y + .06, z - .02, .028), (x * 1.05, y + .12, z - .08, .004)], 1, 'chest' if y < -.05 else 'spine', 8)
    for i in range(30):
        x = random.choice((-1, 1)); y = random.uniform(.44, .66); z = random.uniform(.62, .95); s.limb([(x * .13, y, z, .05), (x * .15, y + .08, z - .05, .03), (x * .14, y + .15, z - .12, .004)], 0, 'bl1' if x < 0 else 'br1', 8)
    for i in range(40):
        t = random.random(); c = Vector((0, .74 + t * .4, .95 - t * .17)); a = random.uniform(0, math.tau); r = .075 * (1.1 - .5 * t); q = c + Vector((math.cos(a) * r, 0, math.sin(a) * r)); s.limb([(*q, .035), (*(q + Vector((math.cos(a) * .02, .07, math.sin(a) * .02 - .03))), .022), (*(q + Vector((math.cos(a) * .02, .15, math.sin(a) * .01 - .07))), .003)], 0, 'tail1' if t < .4 else 'tail2', 8)
    # head: broad skull, long muzzle, cheeks
    s.ell((0, -.85, 1.262), (.128, .15, .105), 0, 'head'); s.limb([(0, -.93, 1.255, .078), (0, -1.03, 1.228, .064), (0, -1.12, 1.212, .05)], 0, 'head', 16, flat=.9); s.ell((0, -1.03, 1.195), (.05, .1, .034), 1, 'head')
    for x in (-1, 1):
        s.ell((x * .092, -.84, 1.205), (.062, .1, .085), 1, 'head')
        for k in range(5): s.limb([(x * .11, -.84 + k * .02, 1.25 - k * .03, .035), (x * .15, -.76 + k * .02, 1.21 - k * .035, .022), (x * .165, -.69 + k * .02, 1.17 - k * .04, .003)], 1, 'head', 8); s.ell((x * .05, -.955, 1.312), (.03, .045, .02), 0, 'head', (.35, 0, 0))
        T = Vector((x * .125, -.79, 1.53)); q = [Vector((x * .03, -.83, 1.33)), Vector((x * .15, -.80, 1.29)), Vector((x * .09, -.70, 1.31)), Vector((x * .095, -.85, 1.31))]; s.raw([*q, T], [(0, 3, 4), (3, 1, 4), (1, 2, 4), (2, 0, 4), (0, 2, 1, 3)], 0, 'head')
        q = [Vector((x * .055, -.853, 1.35)), Vector((x * .128, -.835, 1.33)), Vector((x * .095, -.83, 1.34))]; s.raw([*q, T + Vector((-x * .008, -.018, -.035))], [(0, 1, 3), (1, 2, 3), (2, 0, 3), (0, 2, 1)], 4, 'head', True)
        s.ell((x * .06, -.972, 1.29), (.02, .014, .0155), 3, 'head', (0, 0, -x * .5), True, 12)
    s.ell((0, -1.178, 1.232), (.032, .026, .025), 2, 'head', detail=True, seg=12)
    s.limb([(0, -.93, 1.19, .045), (0, -1.03, 1.156, .034), (0, -1.09, 1.15, .024)], 1, 'jaw', 12, flat=.7)
    # tail: full brush
    s.limb([(0, .64, .98, .05), (0, .78, .95, .075), (0, .9, .88, .088)], 0, 'tail1', 14); s.limb([(0, .9, .88, .088), (0, 1.04, .8, .082), (0, 1.17, .74, .045), (0, 1.25, .72, .008)], 0, 'tail2', 14)
    for x, n in ((-1, 'l'), (1, 'r')):
        X = x * .105
        s.ell((x * .12, -.36, .85), (.075, .13, .19), 0, 'f' + n + '1', (.15, 0, 0)); s.limb([(X * 1.1, -.36, .78, .075), (X * 1.1, -.31, .62, .055), (X * 1.05, -.29, .54, .046)], 0, 'f' + n + '1', 14)
        s.limb([(X * 1.05, -.29, .54, .046), (X, -.33, .38, .037), (X, -.36, .21, .032)], 0, 'f' + n + '2', 12); s.limb([(X, -.36, .21, .032), (X, -.375, .09, .03), (X, -.40, .045, .036)], 1, 'f' + n + '3', 12); s.ell((X, -.425, .035), (.043, .065, .032), 1, 'f' + n + '3')
        s.ell((x * .112, .5, .84), (.088, .165, .2), 0, 'b' + n + '1', (-.25, 0, 0)); s.limb([(X * 1.12, .47, .78, .098), (X * 1.12, .40, .62, .072), (X * 1.08, .385, .54, .055)], 0, 'b' + n + '1', 14)
        s.limb([(X * 1.08, .385, .54, .055), (X * 1.02, .52, .42, .042), (X, .635, .33, .034)], 0, 'b' + n + '2', 12); s.limb([(X, .635, .33, .034), (X, .60, .19, .029), (X, .575, .07, .031)], 1, 'b' + n + '3', 12); s.ell((X, .535, .035), (.042, .068, .032), 1, 'b' + n + '3')
        for f in ('f', 'b'):
            for k in (-1, 0, 1): s.ell((X + k * .02, -.488 if f == 'f' else .47, .022), (.007, .016, .008), 2, f + n + '3', detail=True, seg=8)
    # harness: collar and girth, glowing red leather with gold studs
    s.ring(0, .2, .2, 0, 0, .017, 5, 'neck', 0, True); m = s.parts[-1][0]; m.transform(Matrix.Translation((0, -.52, 1.0)) @ Matrix.Rotation(1.05, 4, 'X')); s.ring(0, .2, .245, 0, 0, .013, 5, 'chest', 0, True); m = s.parts[-1][0]; m.transform(Matrix.Translation((0, -.2, .9)) @ Matrix.Rotation(1.57, 4, 'X'))
    for i in range(12):
        a = i / 12 * math.tau; p = Matrix.Translation((0, -.52, 1.0)) @ Matrix.Rotation(1.05, 4, 'X') @ Vector((math.cos(a) * .218, math.sin(a) * .218, 0)); s.ell(p, (.016, .016, .016), 6, 'neck', detail=True, seg=8)
    return s
def flow(reg, p, n):
    return Vector((0, 1, -.35 if p.z > .6 else -1.2)) if reg in (0, 1) else Vector((0, 0, 1)).cross(n)
def fur(co, n):
    if co.z < .5 or (co.y < -.88): k = .003
    else: k = .013
    q = Vector((co.x * 26, co.y * 8 + co.z * 5, co.z * 26)); return n * (noise.noise(q) * k + noise.noise(q * 2.1) * k * .5)
W = wolf(); W.displace = fur; W.build(.0115, 2); M = W.export(15000, 7000, flow, .07, 2, lambda r, p: 2.6 if p[1] < -.75 else 1.0)
