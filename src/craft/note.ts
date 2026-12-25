import * as THREE from 'three';
import { env } from '../core/env';
export interface NoteStyle { text: string; paper: string; ink: string; edge: string; shape?: 'tag' | 'card' | 'round' | 'strip' | 'heart'; w?: number; h?: number; at: [number, number, number]; hang?: number; tilt?: number; lit?: number }

/** A small card on a thread. It hangs, swings, and can be opened. */
export class Note {
  group = new THREE.Group(); hinge = new THREE.Group(); card: THREE.Mesh; string: THREE.Mesh; u: any; w: number; h: number; hang: number;
  constructor(public s: NoteStyle) {
    const w = (this.w = s.w ?? 0.62), h = (this.h = s.h ?? 0.3), S = 900, cv = document.createElement('canvas'); cv.width = S; cv.height = Math.round((S * h) / w); this.hang = s.hang ?? 0.32;
    const c = cv.getContext('2d')!, H = cv.height, sh = s.shape || 'tag', pad = 14; c.lineWidth = 7;
    const path = (p: number) => { c.beginPath(); if (sh === 'tag') { const k = H * 0.26; c.moveTo(p + k, p); c.lineTo(S - p, p); c.lineTo(S - p, H - p); c.lineTo(p + k, H - p); c.lineTo(p, H - p - k); c.lineTo(p, p + k); c.closePath(); } else if (sh === 'round') c.ellipse(S / 2, H / 2, S / 2 - p, H / 2 - p, 0, 0, 7); else c.roundRect(p, p, S - p * 2, H - p * 2, sh === 'strip' ? 6 : 34); };
    path(pad); c.fillStyle = s.paper; c.fill(); c.strokeStyle = s.edge; c.stroke(); c.lineWidth = 2; path(pad + 18); c.globalAlpha = 0.6; c.stroke(); c.globalAlpha = 1;
    c.beginPath(); c.arc(sh === 'tag' ? 70 : S / 2, sh === 'tag' ? H / 2 : 50, 12, 0, 7); c.fillStyle = '#000'; c.fill(); c.lineWidth = 5; c.stroke();
    c.fillStyle = s.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; const words = s.text.split(' '), two = s.text.length > 15; let lines = [s.text]; if (two) { let best = 1e9; for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), m = Math.max(a.length, b.length); if (m < best) { best = m; lines = [a, b]; } } }
    let fs = two ? H * 0.36 : H * 0.5; c.font = `${fs}px "La Belle Aurore"`; const mw = Math.max(...lines.map((l) => c.measureText(l).width)), max = S * (sh === 'round' ? 0.7 : 0.76); if (mw > max) fs *= max / mw; c.font = `${fs}px "La Belle Aurore"`;
    lines.forEach((l, i) => c.fillText(l, S / 2 + (sh === 'tag' ? 26 : 0), H / 2 + (i - (lines.length - 1) / 2) * fs * 0.95 + fs * 0.12 + (sh === 'tag' ? 0 : 8)));
    const t = new THREE.CanvasTexture(cv); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    this.u = { t: { value: t }, lit: { value: s.lit ?? 0.9 }, k: { value: 1 }, uFogD: env.uFogD };
    const vs = `precision highp float; uniform mat4 modelViewMatrix, projectionMatrix; in vec3 position; in vec2 uv; out vec2 q; out float d; void main(){ q = uv; vec4 p = modelViewMatrix * vec4(position, 1.); d = -p.z; gl_Position = projectionMatrix * p; }`;
    const g = new THREE.PlaneGeometry(w, h, 12, 4); if (sh === 'tag') g.translate(w * 0.44, 0, 0); else g.translate(0, -h * 0.42, 0);
    const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, 0.018 * Math.sin((p.getX(i) / w) * 3));
    this.card = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vs, uniforms: this.u, side: THREE.DoubleSide, alphaToCoverage: true, fragmentShader: `precision highp float; in vec2 q; in float d; out vec4 o; uniform sampler2D t; uniform float lit, k, uFogD; void main(){ vec4 c = texture(t, gl_FrontFacing ? q : vec2(1. - q.x, q.y)); if (c.a < .3) discard; vec3 l = pow(c.rgb, vec3(2.2)); if (!gl_FrontFacing) l = mix(l, vec3(dot(l, vec3(.33))), .7) * .5; o = vec4(l * lit * k * exp(-uFogD * max(0., d - 6.)), c.a); }` })); this.card.renderOrder = 3;
    const sg = new THREE.CylinderGeometry(0.004, 0.004, 1, 5); sg.translate(0, -0.5, 0);
    this.string = new THREE.Mesh(sg, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { c: { value: new THREE.Color(s.edge) }, k: this.u.k }, vertexShader: `uniform mat4 modelViewMatrix, projectionMatrix; in vec3 position; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`, fragmentShader: `precision highp float; uniform vec3 c; uniform float k; out vec4 o; void main(){ o = vec4(c * .7 * k, 1.); }` }));
    { const sg = Math.sign(s.tilt ?? 0.75); this.group.position.set(s.at[0] + sg * 0.1, s.at[1], s.at[2] + 0.1); this.hang += 0.12; } this.hinge.add(this.string, this.card); this.group.add(this.hinge);
  }
  /** grow: 0..1 birth. swing: small idle angle from time. */
  update(grow: number, time: number, gone = 0) {
    const g = Math.max(0, grow) * (1 - gone); this.group.visible = g > 0.01; if (!this.group.visible) return;
    const e = g * g * (3 - 2 * g), L = this.hang * e, sw = Math.sin(time * 1.1) * 0.05 + Math.sin(e * 9) * (1 - e) * 0.7, t = this.s.tilt ?? 0.75;
    this.hinge.rotation.set(Math.sin(time * 0.8) * 0.04, 0, Math.sign(t) * 0.78 + sw); this.string.scale.set(1, Math.max(L, 0.001), 1); this.card.position.set(0, -L, 0.01); this.card.rotation.set(0, Math.sin(time * 0.7) * 0.12, -Math.sign(t) * 0.78 - t * 0.22 - sw * 0.4); this.card.scale.setScalar(Math.max(0.001, e));
  }
  dispose() { this.u.t.value.dispose(); this.card.geometry.dispose(); (this.card.material as any).dispose(); this.string.geometry.dispose(); (this.string.material as any).dispose(); }
}
