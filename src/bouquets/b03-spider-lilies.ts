import * as THREE from 'three';
import { Bouquet, ss, seg, clamp, Flora, dome, spider, v3, sheet, bow, Note, lerp, back, TAU, stemTo, DOT, STAR } from './bouquet';
import type { Thread, Mote } from '../craft/light';
/** 3. Red spider lilies in black lacquer. Dots and continuous threads, no letters except in the nodes. */
export class SpiderLilies extends Bouquet {
  name = 'Red spider lilies'; text = 'one of a kind'; glow = '#1c0004'; lac: any[]; cord: any; th: any; fine: any; tips: any; box = { w: 2.9, top: 2.3, bottom: -1.15 };
  make() {
    const f = (this.flora = new Flora(this.q, 33, { exit: 3, scatter: 3, ao: [0, 0.75, 0, 1.0], rimC: '#ff8060', rim: 1.0, body: 0.24, gain: 2.3, trans: 0.5, glint: 1.6, spread: 0.5, heart: 0.2, loose: 0.6 }));
    const T: Thread[] = [], F: Thread[] = [], M: Mote[] = [];
    dome(f, 13, { R: 0.86, sy: 0.95, c: [0, 0.78, 0], low: -0.05, jitter: 0.12, gap: 1.05, lift: 0.5 }).concat([v3(0.05, 0.62, 0.8), v3(-0.38, 0.95, 0.72)].map((p) => ({ p, dir: v3(p.x, 0.5, 0.75).normalize(), k: 1 }))).forEach((d, i) => {
      const hub = f.head({ p: d.p, dir: d.dir, s: 0.3, tag: 'hub', order: i }); stemTo(f, hub, [d.p.x * 0.07, 0, d.p.z * 0.07], 0.022, '#14401e', '#3f9a4a', { size: 0.017, text: DOT });
      const X = v3(1, 0, 0).applyQuaternion(f.rest[hub].q), Z = v3(0, 0, 1).applyQuaternion(f.rest[hub].q), n = i % 3 ? 6 : 7, s = f.r.range(0.29, 0.36);
      for (let k = 0; k < n; k++) { const a = (k / n) * TAU + f.r.sym(0.2), o = X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Z, Math.sin(a)), dir = o.clone().addScaledVector(d.dir, 0.42).normalize(), p = d.p.clone().addScaledVector(o, 0.07), h = f.head({ p, dir, s, spin: f.r() * 6, tag: 'floret', order: i, data: k }); spider(f, h, { A: ['#c80010', '#e00018', '#a8000c'][i % 3], B: ['#ff2a18', '#ff4a2a', '#ff1030'][i % 3], fill: { size: 0.0165, text: DOT } });
        for (let m = 0; m < 6; m++) { const up = d.dir.clone().multiplyScalar(0.5).addScaledVector(o, 0.9).add(v3(f.r.sym(0.25), f.r.sym(0.2), f.r.sym(0.25))), long = i % 2 === 0 && m === 0 && d.dir.y > 0.2, L = long ? f.r.range(2.4, 4) : f.r.range(0.42, 0.72); const e = p.clone().addScaledVector(up, L * 0.5).add(long ? v3(o.x * 0.5, L, 0) : d.dir.clone().multiplyScalar(L * 0.85)); (long ? F : T).push({ p: [p, p.clone().addScaledVector(up, L * 0.3), p.clone().addScaledVector(up, L * 0.62), e], color: '#d00a14', tip: long ? '#ff2a20' : '#ff7a50', width: long ? 0.007 : 0.005, order: i / 13 }); M.push({ p: e, from: p, color: '#ffd070', size: long ? 0.06 : 0.036, cell: m % 2 ? DOT : STAR, order: i / 13 }); } }
    });
    this.th = this.addThreads(T, { nodes: 3, gain: 0.62, sway: 0.4 }); this.fine = this.addThreads(F, { nodes: 9, gain: 1.5, sway: 1.4, segs: 56 }); this.tips = this.addMotes(M, { mode: 3, gain: 1.3 });
    const L = { body: 0.5, gain: 0.9, rim: 0.9, trans: 0, sheen: [1.5, 34], rimC: '#ff4a4a', amb: 0.06, front: '#ff2020', glint: 1, exit: 3 }, mk = (n: number, s: any) => { const c = this.cloth(n, L); sheet(c, { from: 0, to: 1, bottom: 0.3, yBot: -1.08, pleats: 7, depth: 0.1, crease: 0.85, A: '#0c090c', B: '#1c1218', fill: { size: 0.024, text: DOT, gap: 1.9, row: 2.3 }, seed: n, edge: 'point', edgeAmp: 0.12, ...s }); return c; };
    this.lac = [mk(41, { top: 0.62, yTop: 1.02, dip: 0.3, flare: 0.8 }), mk(42, { from: 0.08, to: 0.7, top: 0.82, yTop: 0.86, dip: 0.2, flare: 0.95, pleats: 5 }), mk(43, { from: -0.45, to: 0.2, top: 0.78, yTop: 0.62, dip: 0.12, flare: 0.95, pleats: 5 })];
    this.cord = this.cloth(44, { body: 0.4, gain: 1.6, rim: 0.6, sheen: [0.4, 20], front: '#ff6a4a', exit: 3 }); bow(this.cord, { size: 0.5, width: 0.034, waist: 0.17, band: 0.05, A: '#c00010', B: '#ff2a2a', fill: { size: 0.02, text: DOT }, loops: [{ ang: 0.5, k: 1, tilt: 0.5 }, { ang: Math.PI - 0.5, k: 0.95, tilt: 0.5 }, { ang: 0.02, k: 1.25, tilt: 0.5 }, { ang: Math.PI, k: 1.2, tilt: 0.5 }], tails: [{ ang: -0.22, len: 1.55, curl: 0.16, cut: 'slant' }, { ang: 0.12, len: 1.7, curl: 0.14, cut: 'slant' }, { ang: 0.4, len: 1.35, curl: 0.2, cut: 'slant' }] });
    this.note = new Note({ text: this.text, paper: '#140204', ink: '#ff5a48', edge: '#ff2a20', shape: 'strip', at: [0.1, -0.03, 0.3], tilt: 0.45, hang: 0.5, w: 0.62, h: 0.24 });
  }
  pose(b: number, t: number) {
    const f = this.flora; f.heads.forEach((h, i) => { const s = f.specs[i], o = s.order, a = 0.12 + o * 0.026; if (s.tag === 'hub') { h.stem = ss(o * 0.02, 0.2 + o * 0.03, b); return; }
      const k = back(seg(a + 0.1, a + 0.28, b), 2.2); h.s *= 0.25 + 0.75 * Math.max(0, k); h.reveal = clamp(seg(a + 0.07, a + 0.13, b) * 2); h.open = ss(a + 0.1, a + 0.3, b) + Math.sin(t * 0.7 + i) * 0.015; h.glow = (1 - ss(a + 0.12, a + 0.36, b)) * 1.4; h.turn = Math.sin(t * 0.3 + o) * 0.03; });
    this.lac.forEach((c, i) => c.set(seg(0.02 + i * 0.04, 0.26 + i * 0.05, b), ss(0.1, 0.4 + i * 0.05, b))); this.cord.set(seg(0.6, 0.86, b)); const g = seg(0.3, 0.72, b); this.th.u.uGrow.value = g; this.fine.u.uGrow.value = seg(0.5, 1, b); this.tips.u.uPose.value = g; this.tips.u.uFront.value = seg(0.34, 0.95, b);
  }
}
