import * as THREE from 'three';
import type { RGB } from "../flora/flora";
import { Bouquet, ss, seg, clamp, Flora, floret, foliage, mixC, v3, sheet, bow, Note, lerp, dome, GOLD, back } from './bouquet';
/** 7. Blue hydrangeas in indigo velvet. Colour spreads through pale spheres like ink in water. */
export class Hydrangeas extends Bouquet {
  name = 'Blue hydrangeas'; text = 'my calm'; glow = '#04102a'; vel: any[]; rib: any; box = { w: 2.75, top: 1.95, bottom: -1.1 };
  make() {
    const f = (this.flora = new Flora(this.q, 77, { exit: 6, scatter: 6, ao: [0, 0.6, 0, 1.18], pale: '#c9d6e8', rimC: '#d8ecff', rim: 0.55, body: 0.26, gain: 1.5, trans: 0.35, glint: 0.8, spread: 0.3, heart: 0.3, loose: 0.05 }));
    const pal: RGB[][] = [['#1030e0', '#4a7aff'], ['#5a30e0', '#a08aff'], ['#0a8ac0', '#7af0e0'], ['#1a4aff', '#8ac0ff'], ['#8a50e0', '#e0b0ff']].map((p) => p.map((c) => mixC(c, c, 0)) as RGB[]);
    [[v3(0, 1.02, 0.52), 0.5], [v3(-0.68, 0.98, 0.2), 0.46], [v3(0.7, 1.04, 0.14), 0.47], [v3(-0.02, 1.48, -0.12), 0.45], [v3(-0.42, 0.5, 0.66), 0.38], [v3(0.48, 0.52, 0.64), 0.39], [v3(-0.55, 1.18, -0.55), 0.44], [v3(0.52, 1.1, -0.58), 0.46], [v3(0, 0.72, -0.86), 0.42]].forEach(([c, R]: any, j) => { const n = Math.round(R * R * 330), p = pal[j % 5], p2 = pal[(j + 2) % 5];
      for (let i = 0; i < n; i++) { const y = 1 - ((i + 0.5) / n) * 1.72, a = i * GOLD, k = Math.sqrt(Math.max(0, 1 - y * y)), d = v3(Math.cos(a) * k, y, Math.sin(a) * k).applyAxisAngle(v3(1, 0, 0), 0.35 * Math.sign(c.z)), bump = f.r.range(0.93, 1.05), m = clamp(0.5 + 0.6 * d.y + f.r.sym(0.35)), h = f.head({ p: c.clone().addScaledVector(d, R * bump), dir: d.clone().add(v3(f.r.sym(0.3), f.r.sym(0.3), f.r.sym(0.3))), s: f.r.range(0.078, 0.104), spin: f.r() * 6, tag: 'fl', order: j, data: { d, c, R } }); floret(f, h, mixC(p[0], p2[0], m * 0.5), mixC(p[1], p2[1], m * 0.6), { size: 0.022, text: 'daniya', gap: 1.05 }); } });
    dome(f, 18, { R: 0.95, c: [0, 0.5, 0], low: -0.1 }).forEach((d, i) => { const h = f.head({ p: d.p.clone().multiplyScalar(0.45).add(v3(0, 0.12, 0)), dir: v3(d.dir.x * 1.3, 0.75, d.dir.z * 1.3), s: f.r.range(0.85, 1.05), tag: 'leaf', order: i }); foliage(f, h, { A: '#0c3a30', B: '#4aa88a', n: 7, W: 0.17, L: 0.44, fill: { size: 0.025, text: 'calm ' } }); });
    const L = { body: 0.5, gain: 0.75, rim: 1.3, trans: 0, sheen: [0.05, 4], rimC: '#5a78ff', front: '#6a90ff', glint: 0.15, exit: 6, amb: 0.08 }, mk = (n: number, s: any) => { const k = this.cloth(n, L); sheet(k, { from: 0, to: 1, bottom: 0.42, yBot: -1.02, pleats: 8, depth: 0.1, A: '#10124a', B: '#2a2f9a', fill: { size: 0.023, text: 'calm ' }, seed: n, dip: 0.36, roll: 0.12, edgeAmp: 0.05, ...s }); return k; };
    this.vel = [mk(81, { top: 0.98, yTop: 0.98, flare: 0.78 }), mk(82, { top: 1.06, yTop: 0.7, flare: 0.85, pleats: 6, depth: 0.13, bottom: 0.47, yBot: -0.92 })];
    this.rib = this.cloth(83, { body: 0.34, gain: 0.95, rim: 0.3, sheen: [0.04, 6], front: '#c0fff0', exit: 6 }); bow(this.rib, { size: 0.6, width: 0.3, waist: 0.2, band: 0.2, A: '#4aa0a8', B: '#a8f0e0', fill: { size: 0.023, text: 'ribbon ' }, loops: [{ ang: 0.05, k: 0.95, tilt: 1 }, { ang: Math.PI - 0.05, k: 0.95, tilt: 1 }], tails: [{ ang: -0.16, len: 0.95, curl: 0.04, cut: 'v' }, { ang: 0.2, len: 1.08, curl: 0.04, cut: 'v' }] });
    this.note = new Note({ text: this.text, paper: '#dff2ff', ink: '#10246a', edge: '#7ab0e0', shape: 'round', at: [0.12, -0.08, 0.4], tilt: 0.7, hang: 0.44, w: 0.5, h: 0.34, lit: 0.5 });
  }
  pose(b: number, t: number) {
    const f = this.flora, src = this._s.set(-1.2, 1.7, 0.9); f.heads.forEach((h, i) => { const s = f.specs[i], o = s.order; if (s.tag === 'fl') { const D = s.data, a = 0.06 + o * 0.035, k = ss(a, a + 0.2, b), e = back(seg(a + 0.05 + (i % 17) * 0.004, a + 0.2 + (i % 17) * 0.004, b), 1.8), R = D.R * lerp(0.05, 1, k); h.x = D.c.x + (h.x - D.c.x) * (R / D.R); h.z = D.c.z + (h.z - D.c.z) * (R / D.R); h.y = lerp(D.c.y - 0.6, D.c.y, k) + (h.y - D.c.y) * (R / D.R); h.s *= Math.max(0.001, e); h.reveal = clamp(k * 4); h.open = clamp(e, 0, 1.1); const dist = Math.hypot(h.x - src.x, h.y - src.y, h.z - src.z), ink = seg(0.36, 0.86, b) * 4.4; h.tint = clamp((ink - dist + 0.5) * 0.9) * (0.93 + 0.07 * Math.sin(t * 0.5 + h.x * 3 + h.y * 2)); h.glow = Math.exp(-Math.pow((ink - dist) * 2.4, 2)) * 0.9 * (b < 0.99 ? 1 : 0) + 0.12 * Math.max(0, Math.sin(t * 0.6 + h.x * 2.2 - h.y * 1.7)); }
      else { const a = 0.02 + (o % 6) * 0.04, k = ss(a, a + 0.25, b); h.reveal = k; h.open = k; h.s *= 0.5 + 0.5 * k; } });
    this.vel.forEach((c, i) => c.set(ss(0.1 + i * 0.08, 0.4 + i * 0.08, b), ss(0.16 + i * 0.08, 0.52 + i * 0.08, b))); this.rib.set(seg(0.7, 0.93, b));
  }
  _s = new THREE.Vector3();
}
