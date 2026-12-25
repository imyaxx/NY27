import * as THREE from 'three';
import { env } from '../core/env';
import { HEART, STAR, DOT } from '../core/glyphs';
import { Cloth } from '../craft/cloth';
import { hex, mixC } from '../flora/flora';
import { ss, lerp, TAU, clamp } from '../core/rng';
import type { Quality } from '../core/quality';

const W = 2.5, H = 1.62;
/** Envelope woven from words, a wax heart, and the letter inside. */
export class Letter {
  group = new THREE.Group(); env = new THREE.Group(); back: Cloth; front: Cloth; flap: Cloth; hinge = new THREE.Group(); sealG = new THREE.Group(); seal: Cloth; paper: THREE.Mesh; pu: any; cloths: Cloth[];
  s = { weave: 0, seal: 0, open: 0, rise: 0, gone: 0, fade: 0 };
  constructor(q: Quality) {
    const L = { body: 0.2, gain: 1.7, rim: 0.4, sheen: [0.16, 16] as [number, number], rimC: '#ffe6d8', front: '#ffe0b0', glint: 1, amb: 0.16, exit: 2 }, A = hex('#8a4a48'), B = hex('#ffcfb4'), mk = (n: number, l = {}) => new Cloth(q, n, { ...L, ...l }), size = 0.034;
    this.back = mk(601); this.back.surface((u, v, o) => o.set((u - 0.5) * W, (v - 0.5) * H, -0.17), { nu: 20, nv: 14, color: (u, v) => mixC(A, hex('#5a3034'), 0.6 * Math.abs(v - 0.5) + 0.3), fill: { size, text: 'happy new year daniya ' }, order: (u, v) => 0.9 * Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) }); // from the middle outwards, both sides at once, ahead of the folds
    const tri = (a: number[], b: number[], c: number[], z: number, k: number, w: number) => (u: number, v: number, o: THREE.Vector3) => { const x = lerp(lerp(a[0], b[0], u), c[0], v), y = lerp(lerp(a[1], b[1], u), c[1], v); o.set(x, y, z + 0.05 * Math.sin(u * Math.PI) * (1 - v) * k + w * v); };
    const edge = (u: number, v: number, k = 0) => { const e = Math.min(u, 1 - u) * (1 - v); return mixC(mixC(A, B, 0.45 + 0.5 * v + k), '#ffffff', e < 0.014 ? 0.7 : 0); }, w2 = W / 2, h2 = H / 2;
    this.front = mk(602); for (const sg of [-1, 1]) this.front.surface(tri([sg * w2, sg * -h2], [sg * w2, sg * h2], [sg * 0.12, -0.02], 0.02, 1, 0.02), { nu: 20, nv: 20, color: (u, v) => edge(u, v, -0.15), fill: { size, text: 'for you with love ' }, order: (_u, v) => 0.3 + v * 0.62 });
    this.front.surface(tri([-w2, -h2], [w2, -h2], [0, 0.14], 0.045, 1, 0.03), { nu: 34, nv: 24, color: (u, v) => edge(u, v), fill: { size, text: 'daniya new year 2027 ' }, order: (_u, v) => 0.3 + v * 0.62 });
    this.flap = mk(603); this.flap.surface(tri([-w2, 0], [w2, 0], [0, -h2 * 1.2], 0.0, 1, 0.07), { nu: 34, nv: 24, color: (u, v) => edge(u, v, 0.05), fill: { size, text: 'a letter for daniya ' }, order: (_u, v) => 0.36 + v * 0.62 });
    this.seal = mk(604, { body: 0.4, gain: 1.7, sheen: [0.9, 24], rimC: '#ffd0d0', front: '#ffb0a0', exit: 5, glint: 2 }); this.seal.surface((u, v, o) => { const a = u * TAU, r = Math.sqrt(v) * 0.0135, x = 16 * Math.pow(Math.sin(a), 3), y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); o.set(x * r, y * r + 0.02, 0.11 * Math.sqrt(1 - v * 0.96) - 0.02); }, { nu: 48, nv: 14, color: (u, v) => mixC('#e0102c', '#ff5a5a', v > 0.86 ? 0.9 : v * 0.3), fill: { size: 0.026, text: 'love ' }, order: (_u, v) => v });
    this.cloths = [this.back, this.front, this.flap, this.seal]; this.cloths.forEach((c) => c.build());
    this.hinge.add(this.flap.group); this.sealG.add(this.seal.group); this.env.add(this.back.group, this.front.group, this.hinge, this.sealG);
    const cv = document.createElement('canvas'); cv.width = 1400; cv.height = 940; const c = cv.getContext('2d')!; c.fillStyle = '#fff4e6'; c.fillRect(0, 0, 1400, 940); c.strokeStyle = '#e8b8a0'; c.lineWidth = 3; c.strokeRect(46, 46, 1308, 848); c.strokeRect(58, 58, 1284, 824); c.fillStyle = '#4a1626'; c.textAlign = 'center'; c.font = '170px "La Belle Aurore"'; c.fillText('Daniya,', 700, 300); c.font = '84px "La Belle Aurore"'; ['I could not choose', 'just one bouquet for you.', 'So here are all of them.'].forEach((l, i) => c.fillText(l, 700, 445 + i * 108)); c.font = '92px "La Belle Aurore"'; c.fillText('Alikhan', 1080, 820);
    const t = new THREE.CanvasTexture(cv); t.anisotropy = 8; this.pu = { t: { value: t }, k: { value: 0 }, lit: { value: 0.8 }, uTime: env.uTime }; const g = new THREE.PlaneGeometry(W * 0.92, H * 0.93, 20, 14);
    this.paper = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this.pu, side: THREE.DoubleSide, alphaToCoverage: true, vertexShader: `precision highp float; uniform mat4 modelViewMatrix, projectionMatrix; uniform float k, uTime; in vec3 position; in vec2 uv; out vec2 q; out float b; void main(){ q = uv; vec3 p = position; float c = sin(uv.x * 3.14 + .3) ; p.z += .05 * c + .02 * sin(uv.y * 5. + uTime * .8); b = .86 + .14 * cos(uv.x * 4. - .8); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
      fragmentShader: `precision highp float; in vec2 q; in float b; out vec4 o; uniform sampler2D t; uniform float k, lit; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 4375.5); } void main(){ vec2 c = q * vec2(64., 43.); float n = h(floor(c)) * .5 + (1. - q.y) * .5; float d = k * 1.15; if (n < d - .001) { discard; } vec3 l = pow(texture(t, q).rgb, vec3(2.2)); float e = smoothstep(.09, 0., n - d) * step(.001, k); o = vec4(l * lit * b + vec3(1.6, .5, .5) * e, 1.); }` })); this.paper.renderOrder = 2; this.env.add(this.paper); this.group.add(this.env);
    this.hinge.position.set(0, h2, 0.03); this.sealG.position.set(0, -0.16, 0.14); void STAR; void DOT; void HEART;
  }
  update(t: number) {
    const s = this.s; this.group.visible = s.gone < 0.999 || s.fade < 0.999; if (!this.group.visible) return; this.cloths.forEach((c) => c.set(s.weave)); this.seal.set(clamp(s.weave * 2 - 1)); this.seal.u.uExit.value = s.seal; this.sealG.scale.setScalar(1 + 0.04 * Math.sin(t * 2) * (1 - s.seal)); this.sealG.visible = s.seal < 0.999;
    // The open flap leans away from the viewer and hangs from the back panel, so the letter always rises in front of it.
    this.hinge.rotation.x = -s.open * 3.42; this.hinge.position.z = lerp(0.03, -0.19, ss(0.3, 0.8, s.open));
    for (const c of [this.back, this.front, this.flap]) c.u.uExit.value = s.fade; const o = s.rise; this.paper.visible = s.open > 0.001 && s.gone < 0.999; 
    // Straight up until the lower edge has left the pocket, then forward, then down in front of the envelope.
    const up = ss(0, 0.5, o) - ss(0.56, 1, o); this.env.position.y = -0.62 * up; /* the envelope sinks a little, so the raised letter stays in frame */ this.paper.position.set(0, up * 1.54, -0.1 + ss(0.48, 0.86, o) * 1.25); this.paper.rotation.x = -0.28 * Math.sin(ss(0.5, 1, o) * Math.PI);
    this.pu.k.value = s.gone; this.pu.lit.value = 0.32 + 0.5 * ss(0.3, 1, o);
    this.env.rotation.set(Math.sin(t * 0.5) * 0.03, Math.sin(t * 0.4) * 0.06 * (1 - ss(0.4, 1, o)), Math.sin(t * 0.37) * 0.015);
  }
}

/** The guide. Wings are cloth covered with her name; the flight path comes from scroll, the flapping from time. */
export class Butterfly {
  group = new THREE.Group(); L = new THREE.Group(); R = new THREE.Group(); c: Cloth; c2: Cloth; prev = new THREE.Vector3(); s = { on: 0 };
  constructor(q: Quality) {
    const mk = (sg: number) => { const c = new Cloth(q, 620 + sg, { body: 0.4, gain: 2.2, rim: 0.8, sheen: [0.4, 12], rimC: '#fff0d0', front: '#fff', glint: 3, amb: 0.45, scatter: 0 }), col = (u: number, v: number) => (v > 0.88 ? hex('#fff2d8') : v > 0.72 && Math.sin(u * 60) > 0.3 ? hex('#301018') : mixC('#ff3a8a', '#ffb347', v * 0.9 + 0.15 * Math.sin(u * 40)));
      const wing = (a0: number, a1: number, R0: number, k: number) => c.surface((u, v, o) => { const a = lerp(a0, a1, u), r = v * R0 * (0.62 + 0.38 * Math.sin(u * Math.PI) + k * Math.pow(1 - u, 4) * 0.5 + 0.03 * Math.sin(u * 28) * v); o.set(sg * Math.cos(a) * r, 0.05 * Math.sin(v * 3) * R0, -Math.sin(a) * r); }, { nu: 22, nv: 12, color: col, fill: { size: 0.034, text: 'daniya ' }, order: (_u, v) => v }); wing(1.15, -0.05, 0.62, 1); wing(0.05, -1.25, 0.44, 0.5); return c.build(); };
    this.c = mk(1); this.c2 = mk(-1); this.R.add(this.c.group); this.L.add(this.c2.group);
    const b = new Cloth(q, 625, { body: 0.6, gain: 1.4 }); b.surface((u, v, o) => { const a = u * TAU, r = 0.03 * Math.sin(Math.min(1, v * 1.15) * Math.PI * 0.95 + 0.1); o.set(Math.cos(a) * r, Math.sin(a) * r, lerp(-0.24, 0.2, v)); }, { nu: 8, nv: 10, color: () => hex('#ffd0a0'), fill: { size: 0.018, text: 'ny ' } }); for (const g of [-1, 1]) b.surface((u, v, o) => { o.set(g * (0.01 + v * v * 0.13) + (u - 0.5) * 0.007, 0.02 + v * 0.05, -0.22 - v * 0.2); }, { nu: 1, nv: 8, color: () => hex('#ffe0b0') }); b.build(); this.group.add(this.L, this.R, b.group);
  }
  /** p: position, dir: direction of flight. */
  update(p: THREE.Vector3, dir: THREE.Vector3, t: number, size: number) {
    this.group.visible = this.s.on > 0.01; if (!this.group.visible) return; const f = Math.pow(Math.abs(Math.sin(t * 4.6)), 0.8) * 1.15 - 0.18 + 0.2 * Math.sin(t * 0.9); this.R.rotation.z = f; this.L.rotation.z = -f; this.group.position.copy(p); this.group.position.y += Math.sin(t * 4.6 * 2) * 0.03 + Math.sin(t * 1.3) * 0.08; this.group.position.x += Math.sin(t * 0.9) * 0.06; const h = Math.atan2(-dir.x, -dir.z); this.group.rotation.set(0.75 + Math.sin(t) * 0.1, h, 0, 'YXZ'); this.group.scale.setScalar(size * this.s.on);
  }
}
