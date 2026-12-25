import { Bouquet, ss, seg, clamp, Flora, tulip, tulipLeaf, stemTo, v3, sheet, bow, Note, lerp, back, dome, GOLD } from './bouquet';
/** 5. Parrot tulips in clear film. They shoot up like a fan and colour runs through them. */
export class Tulips extends Bouquet {
  name = 'Parrot tulips'; text = 'you make winter bloom'; glow = '#140722'; film: any[]; neon: any; box = { w: 2.7, top: 2.15, bottom: -1.15 };
  make() {
    const f = (this.flora = new Flora(this.q, 55, { exit: 0, scatter: 4, ao: [0, 0.7, -0.1, 1.1], C: '#a8ff2a', pale: '#4a5a3a', rimC: '#fff0d0', rim: 0.8, body: 0.3, gain: 2.6, trans: 0.8, glint: 0.8, spread: 0.4, heart: 0.3 }));
    const pal = [['#7a20ff', '#ff8a2a'], ['#a030ff', '#ff5aa0'], ['#ff7a10', '#ffd23a'], ['#6a20e0', '#d88aff'], ['#ff3a6a', '#ffb04a']];
    for (let i = 0; i < 27; i++) { const t = i / 27, a = i * GOLD, r = Math.sqrt(t + 0.02) * 0.98, p = v3(Math.cos(a) * r, 1.62 - r * r * 0.78 + f.r.sym(0.09), Math.sin(a) * r * 0.86), d = v3(p.x * 0.62 + f.r.sym(0.12), 1, p.z * 0.62 + 0.1), s = f.r.range(0.33, 0.42), c = pal[i % 5], h = f.head({ p, dir: d, s, spin: f.r() * 6, tag: 't', order: Math.abs(p.x) }); tulip(f, h, { A: c[0], B: c[1], fill: { size: 0.0255, text: 'daniya bloom ' } }); stemTo(f, h, [p.x * 0.08, -0.25, p.z * 0.08], 0.021, '#3a7a2a', '#a0e060', { size: 0.025, text: 'stem ' }); }
    dome(f, 17, { R: 0.6, c: [0, 0.3, 0], low: 0.1 }).forEach((d, i) => { const h = f.head({ p: v3(d.p.x * 0.35, 0.12, d.p.z * 0.35), dir: v3(d.dir.x * 0.5, 1, d.dir.z * 0.5), s: f.r.range(0.85, 1.1), tag: 'l', order: i }); tulipLeaf(f, h, { size: 0.026, text: 'winter ' }); });
    const L = { body: 0.12, gain: 0.7, rim: 1.4, trans: 0.2, sheen: [1.8, 60], rimC: '#cfe0ff', amb: 0.04, front: '#c8a0ff', glint: 2.4, scatter: 4 }, mk = (n: number, s: any) => { const k = this.cloth(n, L); sheet(k, { from: 0, to: 1, bottom: 0.32, yBot: -1.08, pleats: 6, depth: 0.09, crease: 0.9, A: '#5a6a9a', B: '#b0c4ff', alpha: 0.2, fill: { size: 0.022, text: '2027 ', gap: 1.6, row: 2.6 }, seed: n, edge: 'straight', dip: 0.16, ...s }); return k; };
    this.film = [mk(61, { top: 0.98, yTop: 1.22, flare: 0.82 }), mk(62, { top: 1.1, yTop: 1.02, flare: 0.92, pleats: 5, A: '#6a4a9a', B: '#ffb0e8' })];
    this.neon = this.cloth(63, { body: 0.6, gain: 2.2, rim: 0.8, sheen: [0.5, 20], front: '#d8ff6a', scatter: 4 }); const loops = Array.from({ length: 9 }, (_, i) => ({ ang: -0.35 + (i / 8) * (Math.PI + 0.7), k: 0.8 + 0.35 * Math.sin(i * 2.4), tilt: 0.5 })); bow(this.neon, { size: 0.52, width: 0.045, waist: 0.17, band: 0.06, A: '#8ad800', B: '#e2ff5a', fill: { size: 0.019, text: 'neon' }, loops, tails: [-0.5, -0.25, 0.05, 0.3, 0.55].map((a, i) => ({ ang: a, len: 0.85 + (i % 3) * 0.2, curl: 0.22, cut: 'slant' as const })) });
    this.note = new Note({ text: this.text, paper: '#1a0d2c', ink: '#d9ff7a', edge: '#a8ff2a', shape: 'card', at: [0.12, -0.03, 0.32], tilt: 0.62, hang: 0.46, w: 0.68, h: 0.4 });
  }
  pose(b: number, t: number) {
    const f = this.flora; f.heads.forEach((h, i) => { const s = f.specs[i], o = s.order; if (s.tag === 't') { const a = 0.08 + o * 0.3, k = back(seg(a, a + 0.24, b), 1.5), fan = ss(a + 0.04, a + 0.34, b); h.x *= fan; h.z *= fan; h.y = lerp(-0.1, h.y, Math.max(0, k)); h.s *= clamp(k * 1.2, 0.05, 1); h.reveal = clamp(seg(a, a + 0.08, b) * 2); h.stem = clamp(k); h.open = 0.18 + 0.82 * ss(a + 0.22, a + 0.46, b) + Math.sin(t * 0.6 + i) * 0.03; h.tint = ss(a + 0.18, a + 0.44, b); h.glow = Math.sin(h.tint * 3.14) * 0.7; h.x += Math.sin(t * 0.8 + i) * 0.012; }
      else { const a = 0.02 + (o % 6) * 0.03, k = ss(a, a + 0.25, b); h.reveal = k; h.open = k; h.s *= 0.4 + 0.6 * k; } });
    this.film.forEach((c, i) => c.set(seg(0.4 + i * 0.08, 0.7 + i * 0.08, b), ss(0.4 + i * 0.08, 0.76 + i * 0.08, b))); this.neon.set(seg(0.74, 0.96, b));
  }
}
