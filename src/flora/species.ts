import * as THREE from 'three';
import { Flora, PETAL, DOME, BALL, TUBE, STEM, hex, mixC, type Fill, type RGB } from './flora';
import { GOLD, TAU, lerp, ss } from '../core/rng';
import { DOT, DASH, STAR } from '../core/glyphs';

export type Pal = (string | RGB)[];
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** Garden rose: spiral petals, a wound heart, outer petals that roll their edges back. */
export function rose(f: Flora, h: number, o: { inner: string; outer: string; tip: string; n?: number; fill: Fill; full?: number }) {
  const r = f.r, n = o.n || 30;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), q = Math.pow(t, 0.8), c = mixC(o.outer, o.inner, ss(0.15, 0.75, t));
    f.petal(h, {
      az: i * GOLD + r.sym(0.18), L: lerp(1.02, 0.5, q) * r.range(0.93, 1.06), W: lerp(0.62, 0.24, q), a: 0.72, wb: 0.32, wt: 0.86, e: 3, drop: lerp(0.2, 0.08, t), notch: r.range(-0.05, 0.05),
      r0: lerp(0.07, 0.015, t), h0: lerp(0, 0.1, t), delay: t * 0.85, roll: r.sym(0.1) + 0.1,
      th: [lerp(0.5, 0.2, t), lerp(1.12, 0.12, Math.pow(t, 0.72))], k: [lerp(-0.85, -0.45, t), lerp(0.25, -0.28, ss(0, 0.6, t))], cup: [lerp(1.5, 2.6, t), lerp(0.55, 2.5, ss(0.05, 0.9, t))],
      ruffle: lerp(0.055, 0.006, t), freq: r.range(1.4, 2.6), curl: lerp(1.35, 0.1, ss(0, 0.7, t)), A: mixC(c, '#000000', 0.12), B: mixC(o.tip, c, ss(0.1, 0.95, t) * 0.8),
    }, t > 0.86 ? { ...o.fill, size: o.fill.size * 0.85 } : o.fill);
  }
  for (let i = 0; i < 5; i++) f.petal(h, { az: (i / 5) * TAU, L: 0.42, W: 0.09, a: 0.3, wb: 0.8, wt: 0, e: 1.2, r0: 0.05, h0: -0.03, th: [0.5, 1.9], k: [-0.4, 0.5], cup: [0.6, 0.6], A: '#0d3a22', B: '#2f7a4b' }, { ...o.fill, size: o.fill.size * 0.9 }, false);
}
/** Unopened rose with green sepals. */
export function rosebud(f: Flora, h: number, o: { inner: string; tip: string; fill: Fill }) {
  for (let i = 0; i < 9; i++) { const t = i / 8; f.petal(h, { az: i * GOLD, L: lerp(1.08, 0.95, t), W: 0.46, a: 0.42, wb: 0.42, wt: 0.12, e: 1.9, drop: 0.1, r0: 0.02, th: [0.66, lerp(0.78, 0.6, t)], k: [-1.5, lerp(-1.15, -1.35, t)], cup: [1.9, 1.8], curl: lerp(0.75, 0, t), delay: t, A: mixC(o.inner, '#000', 0.25), B: o.tip }, o.fill); }
  for (let i = 0; i < 5; i++) f.petal(h, { az: (i / 5) * TAU + 0.4, L: 0.75, W: 0.13, a: 0.25, wb: 0.9, wt: 0, e: 1.1, r0: 0.05, th: [0.6, 0.95], k: [-0.7, -0.2], cup: [0.9, 0.7], A: '#0e3d24', B: '#3f9460' }, o.fill, false);
}
/** Eucalyptus sprig: paired round leaves on a bending stem. */
export function eucalyptus(f: Flora, h: number, o: { A?: string; B?: string; fill: Fill; n?: number }) {
  const n = o.n || 7, r = f.r; f.petal(h, { kind: TUBE, L: 1, W: 0.014, a: 1, wt: 1, th: [0, 0], k: [0.35, 0.35], A: '#29543f' }, null, false);
  for (let i = 0; i < n; i++) for (let s = 0; s < 2; s++) { const t = (i + 0.8) / n, x = Math.sin(t * 0.35) * t * 0.5; f.petal(h, { az: i * 1.35 + s * Math.PI + r.sym(0.25), L: lerp(0.34, 0.2, t) * r.range(0.85, 1.12), W: lerp(0.17, 0.1, t), a: 0.45, wb: 0.12, wt: 0, e: 2.4, r0: x * 0.3, h0: t * 0.97, th: [0.25, r.range(0.8, 1.3)], k: [0, 0.35], cup: [0.9, 0.35], delay: t, pat: 5, A: o.A || '#123c2e', B: o.B || '#5fa088' }, o.fill, false); }
}
/** Pointed foliage, ruscus-like. */
export function foliage(f: Flora, h: number, o: { A: string; B: string; fill: Fill; n?: number; W?: number; L?: number; bend?: number }) {
  const n = o.n || 9, r = f.r; f.petal(h, { kind: TUBE, L: 1, W: 0.013, a: 1, wt: 1, k: [0.3, o.bend ?? 0.4], A: o.A }, null, false);
  for (let i = 0; i < n; i++) { const t = (i + 0.6) / n; f.petal(h, { az: i * GOLD, L: (o.L || 0.36) * r.range(0.8, 1.15) * (1 - t * 0.35), W: o.W || 0.075, a: 0.4, wb: 0.15, wt: 0, e: 1.4, h0: t * 0.95, r0: t * t * 0.08, th: [0.2, r.range(0.55, 1.05)], k: [0, 0.6], cup: [0.8, 0.5], delay: t, pat: 5, A: o.A, B: o.B }, o.fill, false); }
}
/** Cloud of tiny flowers on hair-thin stems: gypsophila, waxflower. */
export function filler(f: Flora, h: number, o: { color: string; core?: string; n?: number; size?: number; spread?: number; fill: Fill; petals?: number }) {
  const r = f.r, n = o.n || 14, sp = o.spread ?? 0.55, sz = o.size || 0.1, pn = o.petals || 5;
  for (let i = 0; i < n; i++) {
    const az = i * GOLD, rr = Math.sqrt((i + 0.5) / n) * sp, y = 0.75 + r.range(-0.15, 0.25) - rr * 0.35, x = Math.cos(az) * rr, z = Math.sin(az) * rr;
    f.petal(h, { kind: TUBE, az, L: Math.hypot(rr, y), W: 0.006, a: 1, wt: 1, th: [0, Math.atan2(rr, y)], A: '#2e5c42' }, null, false);
    for (let p = 0; p < pn; p++) { const a = (p / pn) * TAU + i, ox = x + Math.cos(a) * sz * 0.12, oz = z + Math.sin(a) * sz * 0.12; void ox; void oz;
      f.petal(h, { kind: BALL, az, r0: rr + Math.cos(a) * sz * 0.45, h0: y + Math.sin(a) * sz * 0.4, L: sz * 0.3, W: sz * 0.36, A: p ? o.color : o.core || o.color, delay: r() }, { ...o.fill, text: o.fill.text ?? DOT }, false); }
  }
}
export function stemTo(f: Flora, h: number, base: [number, number, number], w: number, A: string, B: string, fill: Fill | null, drop = 0) {
  f.petal(h, { kind: STEM, L: 1, W: w, base, th: [drop, 0], A, B }, fill, false);
}
export interface Spot { p: THREE.Vector3; dir: THREE.Vector3; k: number }
/** Uneven dome of positions: golden spiral, jitter, a few relaxation steps so flowers overlap but do not merge. */
export function dome(f: Flora, n: number, o: { c?: [number, number, number]; R: number; sy?: number; low?: number; jitter?: number; lift?: number; gap?: number; twist?: number }): Spot[] {
  const r = f.r, c = o.c || [0, 0.75, 0], low = o.low ?? -0.15, L: Spot[] = [], pts: THREE.Vector3[] = [];
  for (let i = 0; i < n; i++) { const y = lerp(0.99, low, n > 1 ? (i + 0.35) / n : 0), a = i * GOLD + (o.twist || 0) + r.sym(0.3), k = Math.sqrt(1 - y * y); pts.push(v3(Math.cos(a) * k, y, Math.sin(a) * k)); }
  const min = (o.gap ?? 1) * Math.sqrt((TAU * 2 * (1 - low) / 2) / n) * 0.92, d = v3();
  for (let s = 0; s < 14; s++) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { d.subVectors(pts[i], pts[j]); const l = d.length(); if (l < min && l > 1e-5) { d.multiplyScalar(((min - l) / l) * 0.25); pts[i].add(d).normalize(); pts[j].sub(d).normalize(); if (pts[i].y < low) pts[i].y = low; if (pts[j].y < low) pts[j].y = low; } }
  for (const p of pts) { const k = 1 + r.sym(o.jitter ?? 0.06), dir = p.clone(); dir.y += o.lift ?? 0.35; dir.normalize(); L.push({ p: v3(c[0] + p.x * o.R * k, c[1] + p.y * o.R * (o.sy ?? 1) * k, c[2] + p.z * o.R * k), dir, k }); }
  return L;
}
export { PETAL, DOME, BALL, TUBE, STEM, DOT, DASH, STAR, hex, mixC, v3 };
