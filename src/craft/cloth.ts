import * as THREE from 'three';
import { env, NOISE, SCATTER } from '../core/env';
import { GLYPH_FRAG, glyphIndex, DOT } from '../core/glyphs';
import { rng, type Rng } from '../core/rng';
import type { Quality } from '../core/quality';
import { QUAD, QUAD_I, hex, type RGB, type Fill } from '../flora/flora';

const COMMON = /* glsl */ `
precision highp float; precision highp int;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 cameraPosition, uKey, uRimC, uFrontC;
uniform float uTime, uWind, uScatter, uScatterMode, uExit, uExitMode, uPxH, uGlyphScale, uPose, uReveal, uFogD, uSway, uAmb, uGlow, uGlint, uFlutter, uLampK; uniform vec4 uLight, uLamp; uniform vec2 uSheen;
in vec3 aPos, aPos0; in vec3 aN; in vec4 aC; in vec2 aF; // aC.a: translucency, aF: reveal order, sway weight
${NOISE}${SCATTER}
vec3 place(){ float k = clamp(uPose * 1.35 - aF.x * .35, 0., 1.2); vec3 p = mix(aPos0, aPos, k);
  float h = max(0., p.y + .1), a = uWind * .035 * h * h; p.x += sin(uTime * .9 + p.y * 1.2 + uSway) * a; p.z += cos(uTime * .7 + p.x * 1.4 + uSway) * a * .7;
  float w = aF.y * aF.y * uFlutter; p.x += sin(uTime * 1.3 - aF.y * 2.6 + uSway) * .09 * w; p.z += cos(uTime * 1.05 - aF.y * 3.1 + uSway) * .12 * w; return p; }
vec3 lit(vec3 col, vec3 n, vec3 wp, float glyph){
  vec3 V = normalize(cameraPosition - wp); vec3 N = dot(n, V) < 0. ? -n : n; float d = max(dot(N, uKey), 0.), wr = dot(N, uKey) * .5 + .5, back = max(dot(-N, uKey), 0.), fr = pow(1. - abs(dot(N, V)), 2.5);
  float lum = uAmb + (1. - uAmb) * (d * .8 + wr * wr * .45); vec3 deep = col * col / max(max(col.r, max(col.g, col.b)), .02); vec3 c = mix(deep, col, smoothstep(.1, 1., lum)) * lum * mix(uLight.x, uLight.y, glyph) + col * back * uLight.w * mix(.3, 1., glyph);
  c += mix(col, uRimC, .4) * fr * uLight.z * mix(.25, 1., glyph); vec3 H = normalize(uKey + V); c += (col * .4 + uRimC * .6) * pow(max(dot(N, H), 0.), uSheen.y) * uSheen.x;
  if (uLampK > 0.) { vec3 l = uLamp.xyz - wp; float q = dot(l, l); l /= sqrt(q); float s = max(dot(N, l), 0.); c = mix(c, col * (s * s + fr * s * 2.) * uLamp.w / (.35 + q), uLampK); }
  return c * (1. + uGlow) * exp(-uFogD * max(0., length(cameraPosition - wp) - 6.)); }
`;
const SVS = COMMON + /* glsl */ `
in vec3 position; out vec3 vC, vO; out float vR, vS, vAl;
void main(){ vec3 p = place(); vec4 w = modelMatrix * vec4(p, 1.); vC = lit(aC.rgb, normalize(mat3(modelMatrix) * aN), w.xyz, 0.); vAl = aC.a; vO = p * 7.;
  vR = uReveal * 1.06 - aF.x; vC += uFrontC * smoothstep(.06, 0., vR) * step(uReveal, .999) * .7; vS = max(uScatter, uExit); gl_Position = projectionMatrix * viewMatrix * w; if (uReveal <= 0.) gl_Position = vec4(2., 2., 2., 1.); }`;
const SFS = /* glsl */ `precision highp float; in vec3 vC, vO; in float vR, vS, vAl; out vec4 o; uniform float uAlpha; ${NOISE}
void main(){ if (vR < 0.) discard; if (vS > .001 && vn(vO) < vS * 2.6 + .05) discard; o = vec4(vC, vAl * uAlpha); }`;
const GVS = COMMON + /* glsl */ `
in vec3 position; in vec3 aT; in vec4 aM; uniform float uUnit, uTextFlow; out vec2 vQ; out vec3 vC; flat out float vCell, vPx;
void main(){ vec3 p = place(), r = h31(aM.z * 3.7 + dot(aPos, vec3(71.3, 37.9, 53.1))); float rv = clamp((uReveal * 1.08 - aF.x - r.x * .04) * 14., 0., 1.);
  p = scatterP(p, r, uScatter, uScatterMode, uTime); p = scatterP(p, r.yzx, uExit, uExitMode, uTime);
  vec4 w = modelMatrix * vec4(p, 1.); mat3 M = mat3(modelMatrix); vec3 N = normalize(M * aN), V = normalize(cameraPosition - w.xyz), T = normalize(M * aT);
  vec3 c = lit(aC.rgb, N, w.xyz, 1.); if (dot(N, V) < 0.) N = -N; float loose = clamp(max(uScatter, uExit) * 2., 0., 1.);
  N = normalize(mix(N, V, .22 + .7 * loose)); float cell = aM.x; vec3 X = normalize(T - N * dot(T, N)), Y = cross(N, X); vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  if (dot(aM.w > 127.5 ? X : Y, up) < 0.) { X = -X; Y = -Y; cell = mod(aM.w + .5, 128.) - .5; }
  float s = aM.y * uUnit * uGlyphScale * length(M[0]) * rv; vPx = s * uPxH / length(cameraPosition - w.xyz);
  float tw = pow(max(0., sin(r.z * 90. + uTime * (1. + r.y * 2.) + dot(V, vec3(17., 11., 5.)) * 3.)), 24.) * step(r.x, .4);
  c *= .8 + r.y * .4; c += (c + .3 * uRimC) * tw * uGlint; c += uFrontC * smoothstep(.09, 0., uReveal * 1.06 - aF.x) * step(uReveal, .999) * 1.6;
  vC = c; vCell = cell; vQ = position.xy + .5; w.xyz += (X * position.x - Y * position.y) * s + N * s * .28;
  gl_Position = projectionMatrix * viewMatrix * w; if (rv <= .01 || vPx < .35) gl_Position = vec4(2., 2., 2., 1.); }`;
const GFS = /* glsl */ `precision highp float; precision highp sampler2D; in vec2 vQ; in vec3 vC; flat in float vCell, vPx; out vec4 o; ${GLYPH_FRAG}
void main(){ float a = glyphAlpha(vCell, vQ, vPx, 0.); if (a < .12) discard; o = vec4(vC, a); }`;

export interface ClothLook { body: number; gain: number; rim: number; trans: number; sheen: [number, number]; amb: number; rimC: string; front: string; glint: number; flutter: number; scatter: number; exit: number }
const DEF: ClothLook = { body: 0.3, gain: 1, rim: 0.5, trans: 0.3, sheen: [0.1, 20], amb: 0.2, rimC: '#ffffff', front: '#ffe6b0', glint: 0.5, flutter: 1, scatter: 0, exit: 0 };
export type Surf = (u: number, v: number, out: THREE.Vector3) => void;
export interface SurfOpts {
  nu: number; nv: number; rest?: Surf; color: (u: number, v: number) => RGB; order?: (u: number, v: number) => number; sway?: (u: number, v: number) => number;
  alpha?: number; fill?: Fill; solid?: boolean; keep?: (u: number, v: number) => boolean;
}
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), D = new THREE.Vector3(), R0 = new THREE.Vector3(), N = new THREE.Vector3();

/** A piece of fabric, paper or card: a dark sculpted surface with characters lying on it, in two poses. */
export class Cloth {
  mesh = { pos: [], pos0: [], n: [], c: [], f: [], idx: [] } as Record<string, number[]>;
  gl = { pos: [], pos0: [], n: [], t: [], c: [], f: [], m: [] } as Record<string, number[]>;
  group = new THREE.Group(); u: Record<string, { value: any }>; r: Rng; glyphs: THREE.Mesh; tp = 0;
  constructor(public q: Quality, seed: number, look: Partial<ClothLook> = {}) {
    const l = { ...DEF, ...look }; this.r = rng(seed);
    this.u = { ...env, uScatter: { value: 0 }, uScatterMode: { value: l.scatter }, uExit: { value: 0 }, uExitMode: { value: l.exit }, uPose: { value: 1 }, uReveal: { value: 1 }, uSway: { value: seed }, uAmb: { value: l.amb }, uGlow: { value: 0 }, uGlint: { value: l.glint }, uFlutter: { value: l.flutter },
      uLight: { value: new THREE.Vector4(l.body, l.gain, l.rim, l.trans) }, uSheen: { value: new THREE.Vector2(...l.sheen) }, uRimC: { value: new THREE.Vector3(...hex(l.rimC)) }, uFrontC: { value: new THREE.Vector3(...hex(l.front)) }, uUnit: { value: 0.2 / 255 }, uAlpha: { value: 1 }, uLamp: { value: new THREE.Vector4(0, 0, 0, 1) }, uLampK: { value: 0 } };
  }
  surface(fn: Surf, o: SurfOpts) {
    const q = this.q, nu = Math.max(2, Math.round(o.nu * (q.grid > 0.9 ? 1 : 0.8))), nv = Math.max(2, Math.round(o.nv * (q.grid > 0.9 ? 1 : 0.8))), rest = o.rest || fn, ord = o.order || ((u, v) => v), sw = o.sway || (() => 0), e = 0.004;
    const nrm = (u: number, v: number, t?: THREE.Vector3) => { fn(u, v, A); fn(u + (u > 0.5 ? -e : e), v, B); fn(u, v + (v > 0.5 ? -e : e), C); B.sub(A).multiplyScalar(u > 0.5 ? -1 : 1); C.sub(A).multiplyScalar(v > 0.5 ? -1 : 1); if (t) t.copy(B); N.crossVectors(B, C); if (N.lengthSq() < 1e-14) N.set(0, 0, 1); N.normalize(); };
    if (o.solid !== false) {
      const b = this.mesh.pos.length / 3;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const u = i / nu, v = j / nv; nrm(u, v); rest(u, v, R0); const c = o.color(u, v);
        this.mesh.pos.push(A.x, A.y, A.z); this.mesh.pos0.push(R0.x, R0.y, R0.z); this.mesh.n.push(N.x, N.y, N.z); this.mesh.c.push(c[0], c[1], c[2], o.alpha ?? 1); this.mesh.f.push(ord(u, v), sw(u, v));
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (o.keep && !o.keep((i + 0.5) / nu, (j + 0.5) / nv)) continue; const a = b + j * (nu + 1) + i; this.mesh.idx.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); }
    }
    const g = o.fill; if (!g) return this;
    const size = g.size * q.glyph, cw = size * 0.62 * (g.gap || 1), rh = size * 0.92 * (g.row || 1), text = typeof g.text === 'string' ? g.text : null, r = this.r;
    let lv = 0; fn(0.5, 0, A); for (let j = 1; j <= 20; j++) { fn(0.5, j / 20, B); lv += B.distanceTo(A); A.copy(B); }
    const lenU = (v: number) => { let s = 0; fn(0, v, A); for (let i = 1; i <= 24; i++) { fn(i / 24, v, B); s += B.distanceTo(A); A.copy(B); } return s; };
    const put = (u: number, v: number, i: number, n: number, t0: number) => {
      if (g.skip && r() < g.skip) return; if (o.keep && !o.keep(u, v)) return;
      let cell = typeof g.text === 'number' ? g.text : DOT, b = cell; if (text) { const ch = text[(t0 + i) % text.length]; if (ch === ' ') return; cell = glyphIndex(ch); const c2 = text[(t0 + n - 1 - i) % text.length]; b = c2 === ' ' ? cell : glyphIndex(c2); }
      nrm(u, v, D); if (g.along) { fn(u, v, A); fn(u, v + (v > 0.5 ? -e : e), C); D.copy(C).sub(A).multiplyScalar(v > 0.5 ? -1 : 1); fn(u, v, A); } rest(u, v, R0); const c = o.color(u, v); if (D.lengthSq() < 1e-14) D.set(1, 0, 0); D.normalize();
      const G = this.gl; G.pos.push(A.x, A.y, A.z); G.pos0.push(R0.x, R0.y, R0.z); G.n.push(N.x, N.y, N.z); G.t.push(D.x, D.y, D.z); G.c.push(c[0], c[1], c[2], 1); G.f.push(ord(u, v), sw(u, v)); G.m.push(cell, Math.min(255, (size / 0.2) * 255 * (1 + r.sym(g.jitter ?? 0.1))), r() * 255, (g.along ? 128 : 0) + (b & 127));
    };
    if (g.along) { const lu = lenU(0.5), cols = Math.max(1, Math.round(lu / rh)), rows = Math.max(1, Math.round(lv / cw)); for (let i = 0; i < cols; i++) { const t0 = this.tp; this.tp += rows + 1; for (let j = 0; j < rows; j++) put((i + 0.5) / cols, (j + 0.5) / rows, j, rows, t0); } }
    else { const rows = Math.max(1, Math.round(lv / rh)); for (let j = 0; j < rows; j++) { const v = (j + 0.5) / rows, cols = Math.max(1, Math.round(lenU(v) / cw)), t0 = this.tp; this.tp += cols + 1; for (let i = 0; i < cols; i++) put((i + 0.5) / cols, v, i, cols, t0); } }
    return this;
  }
  /** One loose character, for things that are not surfaces: needles, frost, seeds. */
  point(p: THREE.Vector3, n: THREE.Vector3, t: THREE.Vector3, c: RGB, order: number, sway: number, cell: number, size: number, from: THREE.Vector3 = p) {
    const G = this.gl; G.pos.push(p.x, p.y, p.z); G.pos0.push(from.x, from.y, from.z); G.n.push(n.x, n.y, n.z); G.t.push(t.x, t.y, t.z); G.c.push(c[0], c[1], c[2], 1); G.f.push(order, sway); G.m.push(cell, Math.min(255, (size / 0.2) * 255), this.r() * 255, cell & 127); return this;
  }
  build() {
    const f = (a: number[], n: number) => new THREE.InstancedBufferAttribute(new Float32Array(a), n);
    if (this.mesh.idx.length) {
      const m = new THREE.BufferGeometry(), M = this.mesh, at = (n: string, a: number[], k: number) => m.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
      at('position', M.pos, 3); at('aPos', M.pos, 3); at('aPos0', M.pos0, 3); at('aN', M.n, 3); at('aC', M.c, 4); at('aF', M.f, 2); m.setIndex(M.idx);
      const s = new THREE.Mesh(m, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: SVS, fragmentShader: SFS, uniforms: this.u, side: THREE.DoubleSide, alphaToCoverage: true, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 })); s.frustumCulled = false; s.renderOrder = 1; this.group.add(s);
    }
    const G = this.gl, n = G.f.length / 2; if (n) {
      for (let i = n - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); for (const [k, w] of [['pos', 3], ['pos0', 3], ['n', 3], ['t', 3], ['c', 4], ['f', 2], ['m', 4]] as [string, number][]) for (let c = 0; c < w; c++) { const a = G[k], x = a[i * w + c]; a[i * w + c] = a[j * w + c]; a[j * w + c] = x; } }
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', QUAD); g.setIndex(QUAD_I);
      const i8 = (a: number[]) => { const o = new Int8Array((a.length / 3) * 4); for (let i = 0; i < a.length / 3; i++) for (let c = 0; c < 3; c++) o[i * 4 + c] = Math.round(a[i * 3 + c] * 127); return new THREE.InstancedBufferAttribute(o, 4, true); };
      g.setAttribute('aPos', f(G.pos, 3)); g.setAttribute('aPos0', f(G.pos0, 3)); g.setAttribute('aN', i8(G.n)); g.setAttribute('aT', i8(G.t)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(new Uint16Array(G.c.map((x) => Math.min(65535, x * 65535))), 4, true)); g.setAttribute('aF', f(G.f, 2)); g.setAttribute('aM', new THREE.InstancedBufferAttribute(new Uint8Array(G.m), 4)); g.instanceCount = n;
      this.glyphs = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: GVS, fragmentShader: GFS, uniforms: this.u, side: THREE.DoubleSide, alphaToCoverage: true })); this.glyphs.frustumCulled = false; this.glyphs.renderOrder = 2; this.group.add(this.glyphs);
    }
    this.mesh = this.gl = null; return this;
  }
  count() { return this.glyphs ? (this.glyphs.geometry as THREE.InstancedBufferGeometry).instanceCount : 0; }
  set(reveal: number, pose = 1) { this.u.uReveal.value = reveal; this.u.uPose.value = pose; this.group.visible = reveal > 0.001; }
  dispose() { this.group.traverse((o: any) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }
}
