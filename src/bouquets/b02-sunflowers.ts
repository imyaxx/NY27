import * as THREE from 'three';
import { Bouquet, ss, seg, clamp, Flora, dome, sunflower, wheat, filler, foliage, stemTo, v3, sheet, bow, Note, comet, lerp, back, TAU } from './bouquet';
const Y = new THREE.Vector3(0, 1, 0), T = new THREE.Vector3(), Q = new THREE.Quaternion();
/** 2. Sunflowers in torn kraft. A comet winds the paper up, then heads turn to you one by one. */
export class Sunflowers extends Bouquet {
  name = 'Sunflowers'; text = 'my sunshine'; glow = '#1d1002'; kraft: any[]; amber: any; tail: any; seeds: any;
  make() {
    const f = (this.flora = new Flora(this.q, 22, { exit: 1, scatter: 1, ao: [0, 0.6, 0, 1.12], rimC: '#fff0b0', rim: 0.45, body: 0.17, gain: 2.3, trans: 0.3, glint: 0.7, spread: 0.5, heart: 0.16 }));
    const W = 'gold sun 2027 ', tones = [['#ffc400', '#ffdc2a'], ['#ffae00', '#ffcf20'], ['#ff8a00', '#ffb41a'], ['#ffd21a', '#fff06a']];
    [v3(0.02, 1.12, 0.66), v3(-0.6, 1.22, 0.4), v3(0.6, 1.3, 0.34), v3(-0.18, 1.62, 0.12), v3(-0.62, 0.68, 0.66), v3(0.66, 0.74, 0.62), v3(0.04, 0.52, 0.86), v3(-0.98, 0.94, 0.02), v3(1.0, 0.98, -0.02), v3(0.36, 1.62, -0.24), v3(-0.5, 1.45, -0.42), v3(0.62, 1.1, -0.6), v3(-0.5, 0.9, -0.76), v3(0.1, 1.2, -0.86)].forEach((p, i) => {
      const d = p.clone().sub(v3(0, 0.55, 0)).normalize(), c = tones[i % 4], h = f.head({ p, dir: d, s: [0.62, 0.5, 0.52, 0.47, 0.42, 0.45, 0.36, 0.42, 0.4, 0.42, 0.44, 0.46, 0.44, 0.44][i], spin: f.r() * 6, tag: 'sun', order: i });
      sunflower(f, h, { A: c[0], B: c[1], core: '#1c0a02', ring: '#c2470a', fill: { size: 0.027, text: W }, seeds: { size: 0.023, text: 'oo2027' } }); stemTo(f, h, [p.x * 0.07, 0, p.z * 0.07], 0.026, '#2c5a1c', '#5a9a3a', { size: 0.026, text: 'stem ' }, -0.05);
    });
    dome(f, 26, { R: 0.94, c: [0, 0.66, 0], low: -0.2, twist: 0.7, jitter: 0.1 }).forEach((d, i) => { const h = f.head({ p: d.p.clone().multiplyScalar(0.55).add(v3(0, 0.18, 0)), dir: d.dir, s: i % 3 === 1 ? f.r.range(0.46, 0.56) : f.r.range(0.62, 0.78), spin: f.r() * 6, tag: 'fill', order: i }); if (i % 3 === 0) wheat(f, h, { size: 0.02, text: 'gold' }); else if (i % 3 === 1) filler(f, h, { color: '#fffdf2', core: '#ffe27a', n: 12, size: 0.085, spread: 0.32, fill: { size: 0.019 } }); else foliage(f, h, { A: '#123c1c', B: '#5fae4a', n: 10, W: 0.09, L: 0.4, fill: { size: 0.025, text: 'leaf ' } }); });
    const k = { body: 0.34, gain: 0.85, rim: 0.25, trans: 0.1, sheen: [0.03, 8], front: '#ffd23a', rimC: '#ffd9a0', exit: 1, glint: 0.2 };
    const a = this.cloth(31, k), b = this.cloth(32, k), c = this.cloth(33, k), fill = { size: 0.027, text: 'wrap gold ' };
    sheet(a, { from: 0.16, to: 0.9, top: 1.02, yTop: 1.2, bottom: 0.4, yBot: -1.05, pleats: 9, depth: 0.07, crease: 0.55, dip: 0.5, edge: 'torn', edgeAmp: 0.05, A: '#7a4a22', B: '#c98d50', fill, seed: 2, flare: 0.85, order: 'around' });
    sheet(b, { from: -0.42, to: 0.12, top: 0.93, yTop: 0.94, bottom: 0.44, yBot: -0.96, pleats: 8, depth: 0.06, crease: 0.6, dip: 0.42, edge: 'torn', edgeAmp: 0.045, A: '#8a5628', B: '#d79c5c', fill, seed: 3, flare: 0.8, waist: 0.19, order: 'around' });
    sheet(c, { from: -0.06, to: 0.45, top: 0.97, yTop: 0.86, bottom: 0.47, yBot: -0.9, pleats: 7, depth: 0.06, crease: 0.6, dip: 0.36, edge: 'torn', edgeAmp: 0.045, A: '#6e4320', B: '#b97c42', fill, seed: 5, flare: 0.78, waist: 0.2, order: 'around' }); this.kraft = [a, b, c];
    this.amber = this.cloth(34, { body: 0.3, gain: 1.3, rim: 0.35, sheen: [0.3, 18], front: '#ffe08a', rimC: '#ffe0a0', exit: 1 });
    bow(this.amber, { size: 0.66, width: 0.25, waist: 0.2, band: 0.17, A: '#c25a04', B: '#ff9a1a', fill: { size: 0.024, text: 'gold ' }, loops: [{ ang: 0.12, k: 1, tilt: 0.9 }, { ang: Math.PI - 0.16, k: 1.02, tilt: 0.9 }], tails: [{ ang: -0.24, len: 1.12, curl: 0.05, cut: 'slant' }, { ang: 0.27, len: 1.02, curl: 0.06, cut: 'slant' }] });
    this.note = new Note({ text: this.text, paper: '#e9c48c', ink: '#4a1f04', edge: '#8a4f1e', shape: 'round', at: [-0.12, -0.05, 0.36], tilt: -0.7, hang: 0.44, w: 0.58, h: 0.36, lit: 0.55 });
    this.tail = this.addMotes(comet((t) => { const a = t * TAU * 3.2, r = 0.25 + t * 0.95; return v3(Math.sin(a) * r, -1.3 + t * 3.1, Math.cos(a) * r); }, 900, 'gold bloom seed sun ', ['#ffd23a', '#ffb020', '#fff0a0'], 0.05, 0.16, f.r), { gain: 1.6 }); this.tail.u.uWindow.value = 0.09;
  }
  pose(b: number, t: number) {
    const f = this.flora; f.heads.forEach((h, i) => { const s = f.specs[i], o = s.order || 0;
      if (s.tag === 'sun') { const a = 0.3 + o * 0.034, k = ss(a, a + 0.14, b), turn = back(seg(a + 0.04, a + 0.24, b), 1.1), y = h.y; h.y = lerp(0.25, y, k); h.x *= lerp(0.25, 1, k); h.z *= lerp(0.25, 1, k); h.stem = k; h.reveal = clamp(k * 2); h.open = ss(a + 0.06, a + 0.22, b); h.s *= 0.35 + 0.65 * k;
        T.set(h.x * 0.55 + this.pointer.x * 0.35, 0.3 + (h.y - 0.8) * 0.35 + this.pointer.y * 0.3, h.z >= -0.25 ? 1 : -1).normalize(); Q.setFromUnitVectors(Y, T); const q0 = h.q.clone(); T.set(h.x, -0.5, h.z * 0.4 + 0.2).normalize(); const down = new THREE.Quaternion().setFromUnitVectors(Y, T); h.q.copy(down).slerp(q0.slerp(Q, 0.72), turn); h.q.multiply(new THREE.Quaternion().setFromAxisAngle(Y, i * 1.7 + Math.sin(t * 0.4 + i) * 0.03));
      } else { const a = 0.24 + (o % 9) * 0.03, k = ss(a, a + 0.22, b); h.s *= 0.3 + 0.7 * k; h.reveal = k; h.open = k; } });
    this.kraft.forEach((c, i) => c.set(ss(0.02 + i * 0.05, 0.3 + i * 0.05, b), ss(0.16 + i * 0.03, 0.42 + i * 0.03, b))); this.amber.set(seg(0.76, 0.95, b)); this.tail.u.uFront.value = b * 2.6; this.tail.mesh.visible = b > 0 && b < 0.62;
  }
}
