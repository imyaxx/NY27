import * as THREE from 'three';
import { Bouquet, ss, seg, clamp } from './bouquet';
import { Flora } from '../flora/flora';
import { dome, eucalyptus, filler, rose, rosebud, stemTo, v3 } from '../flora/species';
import { sheet, bow } from '../craft/wrap';
import { Note } from '../craft/note';
import { back, lerp, outCubic } from '../core/rng';

/** 1. Pink roses in smoke tulle. Born from the heart of a single macro rose. */
export class Roses extends Bouquet {
  name = 'Pink roses'; /** The single macro rose of scene 2 is this very flower. */ pre = { r: 1, o: 1 }; text = 'for you'; tulle: any[]; satin: any;
  make() {
    const f = (this.flora = new Flora(this.q, 11, { exit: 2, scatter: 0, ao: [0, 0.62, 0, 1.12], rimC: '#ffd9ec', rim: 0.75, trans: 0.3, body: 0.15, gain: 1.9, glint: 1.4, spread: 0.6 }));
    const T = 'daniya ', pal = [['#ff0070', '#ff1a8a', '#ff8ccc'], ['#e00058', '#f50a78', '#ff5aae'], ['#ff2a90', '#ff55ac', '#ffb0dc'], ['#c00054', '#e00a70', '#ff4da6'], ['#ff5f8f', '#ff8fb6', '#ffd9e6']];
    const top = f.head({ p: v3(0, 1.36, 0.42), dir: v3(0, 0.8, 0.62), s: 0.56, tag: 'hero' }); rose(f, top, { inner: pal[0][0], outer: pal[0][1], tip: pal[0][2], n: 36, fill: { size: 0.03, text: T } });
    stemTo(f, top, [0, -0.02, 0], 0.02, '#17452e', '#2d6e49', { size: 0.026, text: 'stem ' });
    dome(f, 21, { R: 0.88, sy: 0.9, c: [0, 0.72, 0], low: -0.24, jitter: 0.08, gap: 1.02 }).forEach((d, i) => {
      if (d.p.distanceTo(new THREE.Vector3(0, 1.36, 0.42)) < 0.42) return; const c = pal[(i * 3 + 1) % 5], big = i % 3 !== 2, s = big ? f.r.range(0.41, 0.49) : f.r.range(0.3, 0.35);
      const h = f.head({ p: d.p, dir: d.dir, s, spin: f.r() * 6, tag: 'rose', order: i }); rose(f, h, { inner: c[0], outer: c[1], tip: c[2], n: big ? 30 : 24, fill: { size: 0.0285, text: T } }); stemTo(f, h, [d.p.x * 0.07, -0.02, d.p.z * 0.07], 0.016, '#17452e', '#2d6e49', { size: 0.026, text: 'stem ' });
    });
    dome(f, 22, { R: 0.98, c: [0, 0.7, 0], low: -0.1, jitter: 0.1, twist: 1.1 }).forEach((d, i) => { const h = f.head({ p: d.p, dir: d.dir, s: f.r.range(0.17, 0.23), spin: f.r() * 6, tag: 'bud', order: i }); const c = pal[i % 5]; rosebud(f, h, { inner: c[0], tip: c[2], fill: { size: 0.025, text: T } }); });
    for (let i = 0; i < 19; i++) { const a = (i / 19) * 6.283 + f.r.sym(0.12), out = f.r.range(0.5, 0.95), h = f.head({ p: v3(Math.sin(a) * 0.3, 0.38 + f.r.sym(0.1), Math.cos(a) * 0.3), dir: v3(Math.sin(a) * out, f.r.range(0.45, 1.1), Math.cos(a) * out), s: f.r.range(0.78, 1.0), spin: f.r() * 6, tag: 'leaf', order: i }); eucalyptus(f, h, { fill: { size: 0.0265, text: 'love ' }, n: 7 }); }
    dome(f, 13, { R: 0.52, c: [0, 0.42, 0], low: 0.12, twist: 2.2 }).forEach((d, i) => { const h = f.head({ p: d.p, dir: d.dir, s: 0.72, tag: 'air', order: i }); filler(f, h, { color: '#f7e6ef', core: '#ffd9a0', n: 11, size: 0.07, spread: 0.42, fill: { size: 0.018 } }); });
    const tl = { body: 0.13, gain: 0.75, rim: 0.9, trans: 0.5, rimC: '#ffe9f4', front: '#ffd0e6', sheen: [0.12, 14] as [number, number], glint: 1.2, exit: 2 };
    const mk = (seed: number, s: any) => { const c = this.cloth(seed, tl); sheet(c, { from: 0, to: 1, bottom: 0.36, yBot: -1.02, pleats: 17, depth: 0.075, A: '#8f8494', B: '#efe2ec', fill: { size: 0.027, text: 'you and me ', gap: 1.25, row: 1.15 }, seed, ...s }); return c; };
    this.tulle = [mk(3, { top: 0.98, yTop: 1.12, dip: 0.34, alpha: 0.32, flare: 0.8, edgeAmp: 0.07 }), mk(4, { top: 1.08, yTop: 0.98, dip: 0.36, flare: 0.86, alpha: 0.25, pleats: 13, depth: 0.1, edgeAmp: 0.09, bottom: 0.4, yBot: -0.94, B: '#ffd7e8' }), mk(5, { top: 1.12, yTop: 0.78, dip: 0.3, flare: 0.92, alpha: 0.22, pleats: 11, depth: 0.12, edgeAmp: 0.1, bottom: 0.44, yBot: -0.84, roll: 0.08 })];
    const s = (this.satin = this.cloth(9, { body: 0.3, gain: 1.15, rim: 0.5, sheen: [0.32, 30], amb: 0.24, rimC: '#ffffff', front: '#ffffff', glint: 1.6, exit: 2 }));
    bow(s, { size: 0.62, width: 0.17, waist: 0.19, A: '#c9c6d4', B: '#ffffff', fill: { size: 0.0225, text: 'ribbon ' }, loops: [{ ang: 0.2, k: 1, tilt: 0.75 }, { ang: Math.PI - 0.24, k: 0.96, tilt: 0.75 }, { ang: -0.32, k: 0.68, tilt: 0.6 }, { ang: Math.PI + 0.36, k: 0.7, tilt: 0.6 }], tails: [{ ang: -0.3, len: 1.1 }, { ang: 0.34, len: 1.22 }] });
    this.note = new Note({ text: this.text, paper: '#1b0d17', ink: '#ffe9f3', edge: '#ffd3e6', at: [0.13, -0.04, 0.33], tilt: 0.85, hang: 0.4, w: 0.66, h: 0.31 });
  }
  pose(b: number, t: number) {
    const f = this.flora, breath = Math.sin(t * 0.8) * 0.006;
    f.heads.forEach((h, i) => {
      const s = f.specs[i], o = s.order || 0, x = h.x, y = h.y, z = h.z;
      if (s.tag === 'hero') { h.open = lerp(1, 0.94, ss(0, 0.5, b)) + breath * 3; h.open *= this.pre.o; h.reveal = this.pre.r; h.stem = ss(0.04, 0.3, b); return; }
      if (s.tag === 'rose') { // arrives as a bud on an arc, then opens
        const a = 0.24 + o * 0.022, k = seg(a, a + 0.2, b), e = outCubic(k), op = ss(a + 0.1, a + 0.36, b), side = Math.sign(x) || 1;
        h.x = lerp(x * 2.6 + side * 0.6, x, e); h.y = lerp(y + 1.1 + o * 0.03, y, e) + Math.sin(e * 3.14) * 0.25; h.z = lerp(z + 1.2, z, e); h.s *= lerp(0.25, 1, e) * (1 + breath); h.reveal = clamp(k * 5); h.open = op; h.stem = e; h.glow = (1 - op) * 0.35 * h.reveal;
      } else if (s.tag === 'bud') { const a = 0.52 + o * 0.013, k = back(seg(a, a + 0.14, b)); h.s *= Math.max(0.0001, k); h.open = 0.3 + 0.7 * ss(a, a + 0.24, b); h.reveal = clamp(k * 3); }
      else if (s.tag === 'leaf') { const a = 0.08 + (o % 7) * 0.03, k = ss(a, a + 0.26, b); h.s *= 0.35 + 0.65 * k; h.reveal = k; h.open = k; }
      else { const a = 0.34 + o * 0.02, k = ss(a, a + 0.18, b); h.s *= 0.4 + 0.6 * k; h.reveal = clamp(k * 1.5); }
    });
    this.tulle.forEach((c, i) => c.set(seg(0.02 + i * 0.05, 0.24 + i * 0.05, b), ss(0.1 + i * 0.04, 0.4 + i * 0.05, b)));
    this.satin.set(seg(0.44, 0.7, b)); f.u.uWave.value = lerp(-1.6, 2.6, this.s.wave); f.u.uWaveK.value = this.s.wave > 0 && this.s.wave < 1 ? 1.5 : 0;
  }
}
