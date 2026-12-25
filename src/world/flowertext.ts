import * as THREE from 'three';
import { Flora, type Head } from '../flora/flora';
import { rose, rosebud, foliage } from '../flora/species';
import { GOLD, ss, back, clamp, lerp, rng } from '../core/rng';
import type { Quality } from '../core/quality';

/** Points along the strokes of a word, evenly spread, in units where the cap height is 1. */
export function wordPoints(rows: { text: string; x: number; y: number }[], font: string, n: number, seed = 1, track = 0) {
  const S = 220, cv = document.createElement('canvas'); cv.width = 1800; cv.height = 900; const c = cv.getContext('2d', { willReadFrequently: true })!; c.font = font.replace('$', String(S)); (c as any).letterSpacing = track * S + 'px'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineWidth = S * 0.03; c.lineJoin = 'round'; for (const r of rows) { c.fillText(r.text, 900 + r.x * S, 450 - r.y * S); c.strokeText(r.text, 900 + r.x * S, 450 - r.y * S); } const d = c.getImageData(0, 0, 1800, 900).data, all: [number, number][] = [];
  for (let y = 0; y < 900; y += 3) for (let x = 0; x < 1800; x += 3) if (d[(y * 1800 + x) * 4 + 3] > 120) all.push([(x - 900) / S, (450 - y) / S]);
  const r = rng(seed); for (let i = all.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [all[i], all[j]] = [all[j], all[i]]; } let gap = Math.sqrt((all.length * 9) / S / S / n) * 0.98, out: [number, number][] = [];
  for (let t = 0; t < 14; t++) { out = []; for (const p of all) { if (out.every((o) => (o[0] - p[0]) ** 2 + (o[1] - p[1]) ** 2 > gap * gap)) { out.push(p); if (out.length >= n) break; } } if (out.length >= n) break; gap *= 0.93; } return out;
}
const PAL = [['#d80054', '#ff80b8'], ['#ff6a10', '#ffd890'], ['#f0dcff', '#ffffff'], ['#8a20e0', '#dca8ff'], ['#e0101c', '#ff9080'], ['#1a60e8', '#a8dcff'], ['#ffb010', '#fff0b8']];
/** Huge characters built from real flowers. Targets: a, then b, then thrown outwards. */
export class FlowerText {
  flora: Flora; A: THREE.Vector3[]; B: THREE.Vector3[]; s = { a: 0, b: 0, burst: 0 }; group = new THREE.Group();
  constructor(q: Quality, a: [number, number][], b: [number, number][] | null, scale: number, size: number, pal = PAL) {
    const f = (this.flora = new Flora({ ...q, grid: Math.min(0.62, q.grid * 0.55) }, 700 + a.length, { exit: 7, ao: [0, 0, -1, 0.5], rimC: '#fff2e0', rim: 0.7, body: 0.26, gain: 2, glint: 1.8, amb: 0.28 })), r = f.r, m = (p: [number, number]) => new THREE.Vector3(p[0] * scale, p[1] * scale, r.sym(0.12) * scale * 0.4); this.A = a.map(m); this.B = (b || a).map(m); const n = Math.max(this.A.length, this.B.length);
    for (let i = 0; i < n; i++) { const p = this.A[i % this.A.length], h = f.head({ p, dir: new THREE.Vector3(r.sym(0.45), r.sym(0.45) + 0.1, 1), s: size * r.range(0.8, 1.25), spin: r() * 6, order: r() }), c = pal[(i * 3 + ((p.x * 2) | 0) + 70) % pal.length], k = i % 5; if (k === 4) rosebud(f, h, { inner: c[0], tip: c[1], fill: { size: 0.03, text: '2027 ' } }); else rose(f, h, { inner: c[0], outer: c[0], tip: c[1], n: 12, fill: { size: 0.031, text: k % 2 ? '2027 ' : 'daniya ' } }); if (i % 4 === 0) foliage(f, h, { A: '#0c4a2c', B: '#5ad088', n: 4, W: 0.16, L: 0.75, fill: { size: 0.03, text: 'ny ' } }); }
    f.build(); this.group.add(f.group);
  }
  update(t: number) {
    const s = this.s, f = this.flora; this.group.visible = s.a > 0.001 && s.burst < 0.999; if (!this.group.visible) return; f.resetHeads();
    f.heads.forEach((h: Head, i) => { const o = f.specs[i].order!, x = clamp(s.a * 1.7 - o * 0.7), y = clamp(s.b * 1.8 - o * 0.8), e = back(x, 1.1), m = ss(0, 1, y), a = this.A[i % this.A.length], b = this.B[i % this.B.length], arc = Math.sin(m * Math.PI), an = i * GOLD; h.x = lerp(a.x, b.x, m) + Math.cos(an) * arc * (0.8 + o * 1.4); h.y = lerp(a.y, b.y, m) + Math.sin(an) * arc * 0.9 - arc * 0.8 + (1 - e) * -2.2 + Math.sin(t * 0.9 + i) * 0.012; h.z = lerp(a.z, b.z, m) + arc * (1.2 + o * 1.8) + (1 - x) * (o - 0.4) * 3; h.twist = arc * 3; h.s *= Math.max(1e-4, e) * (1 - s.burst); h.open = 0.3 + 0.65 * ss(0.4, 1, x) - 0.25 * arc; h.reveal = clamp(x * 4); h.glow = arc * 0.9 + s.burst * 6; if (s.burst > 0) { const l = 1 + s.burst * (1.6 + o); h.x *= l; h.y = h.y * l + s.burst * 0.8; h.z += s.burst * (o - 0.3) * 5; } }); f.push();
  }
}
