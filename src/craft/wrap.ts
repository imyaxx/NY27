import * as THREE from 'three';
import { Cloth, type SurfOpts } from './cloth';
import { hex, mixC, type RGB, type Fill } from '../flora/flora';
import { lerp, rng, ss, TAU } from '../core/rng';

export interface Sheet {
  /** angular range in turns, 0 faces the viewer */ from: number; to: number;
  waist?: number; top: number; yTop: number; bottom: number; yBot: number; flare?: number;
  pleats: number; depth: number; crease?: number; dip?: number; edge?: 'soft' | 'torn' | 'point' | 'petal' | 'straight'; edgeAmp?: number; lean?: number;
  A: string; B?: string; inner?: string; alpha?: number; fill?: Fill; seed?: number; order?: 'up' | 'around' | 'waist'; roll?: number; nu?: number;
  color?: (u: number, v: number, base: RGB) => RGB; start?: number; span?: number;
}
/** One sheet of wrapping material: gathered at the waist, folded, flaring above and below. */
export function sheet(c: Cloth, s: Sheet) {
  const r = rng((s.seed || 1) * 77 + 5), wst = s.waist ?? 0.17, VW = -s.yBot / (s.yTop - s.yBot), ph = [r() * 9, r() * 9, r() * 9, r() * 9], flare = s.flare ?? 1.25, crease = s.crease ?? 0;
  const wave = (a: number) => { // irregular pleats
    const x = a * s.pleats + Math.sin(a * 2 + ph[0]) * 0.9 + Math.sin(a * 5 + ph[1]) * 0.35, soft = Math.sin(x), hard = 1 - 2 * Math.abs(((x / TAU) % 1 + 1) % 1 * 2 - 1);
    return lerp(soft, hard, crease) + 0.35 * Math.sin(x * 2.17 + ph[2]);
  };
  const shape = (open: number) => (u: number, v: number, out: THREE.Vector3) => {
    const a = (lerp(s.from, s.to, u)) * TAU, front = Math.cos(a), pl = wave(a), ed = s.edge || 'soft', amp = s.edgeAmp ?? 0.05;
    let top = s.yTop - (s.dip ?? 0.25) * ss(-0.2, 1, front);
    if (ed === 'soft') top += amp * Math.sin(a * 3 + ph[3]) + amp * 0.6 * pl; else if (ed === 'torn') top += amp * (Math.sin(u * 90 + ph[3]) * 0.3 + Math.sin(u * 213) * 0.25 + Math.sin(u * 31) * 0.6);
    else if (ed === 'point') top += amp * (1 - Math.abs(u * 2 - 1) * 2); else if (ed === 'petal') top += amp * Math.abs(Math.sin(u * Math.PI * 3));
    let y: number, R: number, d: number;
    if (v > VW) { const h = (v - VW) / (1 - VW); y = h * top; R = wst + (s.top - wst) * Math.pow(h, flare) * (1 + (s.lean ?? 0.05) * h * h); d = s.depth * Math.pow(h, 0.85) + 0.012; if (s.roll) { const k = ss(0.82, 1, h); R += s.roll * k * k; y -= s.roll * 0.7 * k * k; } }
    else { const h = 1 - v / VW; y = h * s.yBot * (1 + 0.04 * pl); R = wst + (s.bottom - wst) * Math.pow(h, 0.75); d = s.depth * 0.42 * h + 0.012; }
    R += pl * d; if (open < 1) { const h = Math.max(0, y); R = lerp(0.1 + 0.03 * pl + h * 0.05, R, open); }
    const tw = (1 - open) * 1.6 * Math.max(0, y); out.set(Math.sin(a + tw) * R, y, Math.cos(a + tw) * R);
  };
  const A = hex(s.A), B = hex(s.B || s.A), start = s.start || 0, span = s.span || 1;
  c.surface(shape(1), {
    nu: s.nu || Math.max(48, Math.round(s.pleats * 7 * (s.to - s.from) + 20)), nv: 26, rest: shape(0), alpha: s.alpha ?? 1, fill: s.fill,
    color: (u, v) => {
      const a = lerp(s.from, s.to, u) * TAU, pl = wave(a), h = Math.abs(v - VW) / (v > VW ? 1 - VW : VW); let k = mixC(A, B, v > VW ? h : h * 0.6); if (s.color) k = s.color(u, v, k);
      const o = lerp(0.35, 1, ss(-1.1, 0.7, pl)) * lerp(0.4, 1, ss(0, 0.35, h)) * (v > 0.972 ? 1.7 : 1); return [k[0] * o, k[1] * o, k[2] * o];
    },
    order: (u, v) => start + span * (s.order === 'around' ? u * 0.75 + v * 0.25 : s.order === 'waist' ? Math.abs(v - VW) / Math.max(VW, 1 - VW) : v),
    sway: (u, v) => (v > VW ? Math.pow((v - VW) / (1 - VW), 3) * 0.25 : 0),
  } as SurfOpts);
}

export interface Bow { size: number; width: number; loops: { ang: number; k: number; tilt?: number }[]; tails: { ang: number; len: number; curl?: number; cut?: 'v' | 'slant' }[]; A: string; B?: string; fill: Fill; z?: number; y?: number; band?: number; waist?: number; alpha?: number; stripe?: (u: number, v: number) => number; stripeC?: string }
/** Band, knot, loops and tails. The order runs band, tails, loops, knot, so the bow ties itself with scroll. */
export function bow(c: Cloth, b: Bow) {
  const wst = (b.waist ?? 0.17) + 0.035, z0 = b.z ?? wst + 0.02, y0 = b.y ?? 0, bh = b.band ?? 0.1, A = hex(b.A), B = hex(b.B || b.A), S = b.stripeC ? hex(b.stripeC) : null, X = new THREE.Vector3(), T = new THREE.Vector3(), W = new THREE.Vector3(), E = new THREE.Vector3();
  const col = (side: number) => (u: number, v: number): RGB => { let k = mixC(A, B, side); if (S && b.stripe) k = mixC(k, S, b.stripe(u, v)); const e = Math.abs(v * 2 - 1) > 0.86 ? 1.5 : 1; return [k[0] * e, k[1] * e, k[2] * e]; };
  c.surface((u, v, o) => { const a = u * TAU + Math.PI, r = wst + 0.012 * Math.sin(v * Math.PI) + 0.004 * Math.sin(a * 9); o.set(Math.sin(a) * r, y0 + (v - 0.5) * bh + 0.012 * Math.sin(a * 2), Math.cos(a) * r); }, { nu: 48, nv: 5, color: col(0), fill: b.fill, order: (u) => u * 0.25, alpha: b.alpha });
  const strip = (curve: (t: number, o: THREE.Vector3) => void, wdir: (t: number, tan: THREE.Vector3, o: THREE.Vector3) => void, wid: (t: number) => number, cut: 'v' | 'slant' | undefined, order: [number, number], sway: (t: number) => number, side: (u: number) => number, n = 40) =>
    c.surface((u, v, o) => { const t = cut === 'v' ? u * (1 - 0.055 * (1 - Math.abs(v * 2 - 1)) * ss(0.8, 1, u)) : cut === 'slant' ? u * (1 - 0.06 * v * ss(0.8, 1, u)) : u; curve(t, X); curve(Math.min(1, t + 0.01), E); curve(Math.max(0, t - 0.01), T); T.subVectors(E, T).normalize(); wdir(t, T, W); W.normalize(); const w = wid(t) * (v - 0.5); o.copy(X).addScaledVector(W, w); E.crossVectors(T, W); o.addScaledVector(E, 0.05 * b.width * Math.cos((v - 0.5) * Math.PI)); },
      { nu: n, nv: 6, color: (u, v) => col(side(u))(u, v), fill: b.fill, order: (u) => lerp(order[0], order[1], u), sway: (u) => sway(u), alpha: b.alpha, rest: undefined });
  b.tails.forEach((t, i) => {
    const s = Math.sin(t.ang), cu = t.curl ?? 0.12, p = i * 1.7;
    strip((x, o) => o.set(s * t.len * (0.25 * x + 0.75 * x * x) + cu * Math.sin(x * 5 + p) * x, y0 - Math.cos(t.ang) * t.len * x + 0.02 * Math.sin(x * 3), z0 + 0.05 + 0.2 * Math.sin(x * 2.2) + 0.09 * Math.sin(x * 7 + p) * x), (x, tan, o) => { o.set(1, 0, 0).applyAxisAngle(tan, 0.55 * Math.sin(x * 4.5 + p) * x + (i % 2 ? -0.25 : 0.25)); o.addScaledVector(tan, -o.dot(tan)); }, (x) => b.width * lerp(0.5, 1, ss(0, 0.22, x)), t.cut || 'v', [0.25, 0.6], (x) => x, (x) => 0.35 + 0.35 * Math.sin(x * 4.5 + p));
  });
  b.loops.forEach((l, i) => {
    const sz = b.size * l.k, ca = Math.cos(l.ang), sa = Math.sin(l.ang), tl = l.tilt ?? 0.6;
    strip((t, o) => { const x = (sz * (1 - Math.cos(t * TAU))) / 2, y = sz * 0.36 * Math.sin(t * TAU) * Math.pow(Math.sin(t * Math.PI), 0.6) * (ca < 0 ? -1 : 1); o.set(x * ca - y * sa, y0 + x * sa + y * ca * (ca < 0 ? -1 : 1) * (ca < 0 ? -1 : 1), z0 + 0.03 + 0.2 * sz * Math.sin(t * Math.PI) + (i > 1 ? -0.03 : 0.02)); }, (t, tan, o) => { o.set(0, 0, 1); E.set(-sa, ca, 0); o.addScaledVector(E, tl); o.addScaledVector(tan, -o.dot(tan)); }, (t) => b.width * lerp(0.42, 1.08, Math.pow(Math.sin(t * Math.PI), 0.7)), undefined, [0.6, 0.92], (t) => 0.3 * Math.sin(t * Math.PI), (t) => (t > 0.5 ? 0 : 0.8), 44);
  });
  c.surface((u, v, o) => { const a = u * TAU, h = (v - 0.5) * 2, r = b.width * 0.36 * Math.sqrt(1 - h * h * 0.55); o.set(Math.sin(a) * r * 1.05, y0 + h * b.width * 0.46, z0 + 0.075 + Math.cos(a) * r * 0.75); }, { nu: 18, nv: 8, color: col(0.2), fill: b.fill, order: () => 0.95, alpha: b.alpha });
}
