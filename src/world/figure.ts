import * as THREE from 'three';
import { env, NOISE, SCATTER } from '../core/env';
import { GLYPH_FRAG, glyphIndex, DOT, DASH, STAR, FLAKE } from '../core/glyphs';
import { QUAD, QUAD_I, hex } from '../flora/flora';
import { rng } from '../core/rng';
import type { Quality } from '../core/quality';

/** How one material of a figure is drawn: colour, light of the dark body, light of the characters, size, letters. */
export interface Skin { c: string; body: number; gain: number; size: number; text: string | number; emit?: number }
export interface Model { points: number; verts: number; indices: number; lo: number[]; size: number[]; bones: string[]; stride: number; bin: ArrayBuffer }
export async function loadModel(name: string): Promise<Model> {
  const base = import.meta.env.BASE_URL + 'models/' + name, [m, b] = await Promise.all([fetch(base + '.json').then((r) => r.json()), fetch(base + '.bin').then((r) => r.arrayBuffer())]);
  return { ...m, bin: b };
}
const MAXB = 18;
const HEAD = (nb: number) => /* glsl */ `precision highp float; precision highp int;
uniform mat4 viewMatrix, projectionMatrix, modelMatrix, uB[${nb}]; uniform vec3 cameraPosition, uKey, uRimC, uLo, uSize, uC[14]; uniform vec4 uS[14], uLamp, uLamp2, uPlace[8];
uniform float uTime, uPxH, uFogD, uForm, uFormMode, uGlow, uAmb, uGlyphScale, uFrost;
in vec4 aP; in vec4 aN; in uvec4 aB; ${NOISE}${SCATTER}
void skin(out vec3 p, out mat3 M, out int reg){ // positions arrive in Blender axes
  vec3 q = uLo + aP.xyz * uSize; p = vec3(q.x, q.z, -q.y); reg = int(aB.x); float w = float(aB.w) / 255.; mat4 B = uB[int(aB.y)] * w + uB[int(aB.z)] * (1. - w); p = (B * vec4(p, 1.)).xyz; M = mat3(B); }
vec3 lamp(vec4 L, vec3 wp, vec3 N, vec3 col){ vec3 l = L.xyz - wp; float q = dot(l, l); l /= sqrt(q); return (col * .8 + .2 * uRimC) * (max(dot(N, l), 0.) * .8 + .2) * L.w / (.25 + q); }
vec3 lit(int r, vec3 N, vec3 wp, float g){ vec3 col = uC[r]; vec3 V = normalize(cameraPosition - wp); if (dot(N, V) < 0.) N = -N; float d = max(dot(N, uKey), 0.), wr = dot(N, uKey) * .5 + .5, fr = pow(1. - max(dot(N, V), 0.), 2.6);
  float lum = uAmb + (1. - uAmb) * (d * .8 + wr * wr * .45); vec3 deep = col * col / max(max(col.r, max(col.g, col.b)), .02); vec4 s = uS[r]; float rk = r == 8 ? .06 : r == 2 || r == 10 ? .4 : 1.;
  vec3 c = mix(deep, col, smoothstep(.1, 1., lum)) * lum * mix(s.x, s.y, g) + rk * mix(col, uRimC, .55) * fr * mix(.18, .8, g); vec3 H = normalize(uKey + V); c += rk * uRimC * pow(max(dot(N, H), 0.), 26.) * .22; c += col * s.w * mix(.6, 1., g);
  c += (lamp(uLamp, wp, N, col) + lamp(uLamp2, wp, N, col)) * mix(.35, 1., g); return c * (1. + uGlow) * exp(-uFogD * max(0., length(cameraPosition - wp) - 6.)); }`;

/** A Blender figure drawn with characters. Several copies (a wolf pack) share the buffers. */
export class Figure {
  group = new THREE.Group(); u: Record<string, { value: any }>; bones: THREE.Matrix4[]; glyphs: THREE.Mesh; solid: THREE.Mesh;
  constructor(public m: Model, q: Quality, skins: Skin[], o: { rim?: string; share?: Figure; amb?: number; seed?: number } = {}) {
    const nb = Math.min(MAXB, m.bones.length), S = m.stride, nv = m.verts, np = m.points; this.bones = m.bones.map(() => new THREE.Matrix4());
    const fill = (k: number) => skins[Math.min(k, skins.length - 1)];
    this.u = { ...env, uB: { value: this.bones }, uLo: { value: new THREE.Vector3(...(m.lo as [number, number, number])) }, uSize: { value: new THREE.Vector3(...(m.size as [number, number, number])) },
      uC: { value: Array.from({ length: 14 }, (_, i) => new THREE.Vector3(...hex(fill(i).c))) }, uS: { value: Array.from({ length: 14 }, (_, i) => { const s = fill(i); return new THREE.Vector4(s.body, s.gain, s.size * (q.density < 0.9 ? 1.45 : 1), s.emit || 0); }) },
      uRimC: { value: new THREE.Vector3(...hex(o.rim || '#dff0ff')) }, uLamp: { value: new THREE.Vector4(0, 0, 0, 0) }, uLamp2: { value: new THREE.Vector4(0, 0, 0, 0) }, uForm: { value: 1 }, uFormMode: { value: 1 }, uGlow: { value: 0 }, uAmb: { value: o.amb ?? 0.22 }, uFrost: { value: 0 } };
    let gs: THREE.BufferGeometry, gg: THREE.InstancedBufferGeometry;
    if (o.share) { gs = o.share.solid.geometry; gg = o.share.glyphs.geometry as THREE.InstancedBufferGeometry; }
    else {
      const at = (Inst: any, Attr: any, off: number, n: number, g: THREE.BufferGeometry) => { const buf = m.bin.slice(off, off + n * S), i16 = new Uint16Array(n * 4), i8 = new Int8Array(n * 4), u8 = new Uint8Array(n * 4), t8 = new Int8Array(n * 4), dv = new DataView(buf);
        for (let i = 0; i < n; i++) { const b = i * S; for (let c = 0; c < 3; c++) { i16[i * 4 + c] = dv.getUint16(b + c * 2, true); i8[i * 4 + c] = dv.getInt8(b + 6 + c); t8[i * 4 + c] = dv.getInt8(b + 13 + c); } for (let c = 0; c < 4; c++) u8[i * 4 + c] = dv.getUint8(b + 9 + c); } void Inst;
        g.setAttribute('aP', new Attr(i16, 4, true)); g.setAttribute('aN', new Attr(i8, 4, true)); const B = new Attr(u8, 4, false); B.gpuType = THREE.IntType; g.setAttribute('aB', B); g.setAttribute('aT', new Attr(t8, 4, true)); return u8; };
      gs = new THREE.BufferGeometry(); at(null, THREE.BufferAttribute, 0, nv, gs); gs.setIndex(new THREE.BufferAttribute(new Uint32Array(m.bin.slice((nv + np) * S)), 1)); gs.setAttribute('position', gs.attributes.aP);
      gg = new THREE.InstancedBufferGeometry(); gg.setAttribute('position', QUAD); gg.setIndex(QUAD_I); const reg = at(null, THREE.InstancedBufferAttribute, nv * S, np, gg), r = rng(o.seed || 5), M = new Uint8Array(np * 4);
      for (let i = 0; i < np; i++) { const s = fill(reg[i * 4]), t = s.text; M[i * 4] = typeof t === 'number' ? t : t[(r() * t.length) | 0] === ' ' ? DOT : glyphIndex(t[(r() * t.length) | 0]); if (M[i * 4] === undefined) M[i * 4] = DOT; M[i * 4 + 1] = r() * 255; M[i * 4 + 2] = r() * 255; }
      gg.setAttribute('aM', new THREE.InstancedBufferAttribute(M, 4)); gg.instanceCount = q.density < 0.9 ? Math.round(np * 0.55) : np;
    }
    const mk = (g: THREE.BufferGeometry, v: string, f: string, x = {}) => { const k = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this.u, vertexShader: v, fragmentShader: f, alphaToCoverage: true, ...x })); k.frustumCulled = false; this.group.add(k); return k; };
    this.solid = mk(gs, HEAD(nb) + /* glsl */ `out vec3 vC, vO; void main(){ vec3 p; mat3 M; int r; skin(p, M, r); vec3 n = vec3(aN.x, aN.z, -aN.y); vec4 w = modelMatrix * vec4(p, 1.); vC = lit(r, normalize(mat3(modelMatrix) * M * n), w.xyz, 0.); vO = p * 6.; gl_Position = projectionMatrix * viewMatrix * w; if (uForm <= .01) gl_Position = vec4(2., 2., 2., 1.); }`,
      `precision highp float; in vec3 vC, vO; out vec4 o; uniform float uForm; ${NOISE} void main(){ if (uForm < 1. && vn(vO) > uForm * 1.3 - .25) discard; o = vec4(vC, 1.); }`, { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }); this.solid.renderOrder = 1;
    this.glyphs = mk(gg, HEAD(nb) + /* glsl */ `in vec3 position; in vec4 aT; in vec4 aM; out vec2 vQ; out vec3 vC; flat out float vCell, vPx;
      void main(){ vec3 p; mat3 M; int r; skin(p, M, r); vec3 h = h31(aM.y * 1.7 + aM.z * 311.3 + aP.x * 77.); mat3 G = mat3(modelMatrix) * M; vec3 N = normalize(G * vec3(aN.x, aN.z, -aN.y)), T = normalize(G * vec3(aT.x, aT.z, -aT.y));
        float e = 1. - uForm; p = scatterP(p, h, e, uFormMode, uTime); vec4 w = modelMatrix * vec4(p, 1.); vec3 V = normalize(cameraPosition - w.xyz); vC = lit(r, N, w.xyz, 1.); if (dot(N, V) < 0.) N = -N; N = normalize(mix(N, V, .16 + .7 * clamp(e * 3., 0., 1.)));
        vec3 X = normalize(T - N * dot(T, N)), Y = cross(N, X); vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); if (dot(Y, up) < 0.) { X = -X; Y = -Y; }
        float s = uS[r].z * (.8 + h.y * .4) * uGlyphScale * length(modelMatrix[0].xyz) * smoothstep(0., .12, uForm); vPx = s * uPxH / length(cameraPosition - w.xyz);
        float tw = pow(max(0., sin(h.z * 90. + uTime * (1. + h.y * 2.) + dot(V, vec3(17., 11., 5.)) * 3.)), 24.) * step(h.x, .3); vC *= .75 + h.x * .5; vC += (vC + uRimC * .25) * tw * 1.4 + uRimC * e * .35;
        vCell = aM.x; vQ = position.xy + .5; w.xyz += (X * position.x - Y * position.y) * s + N * s * .3; gl_Position = projectionMatrix * viewMatrix * w; if (uForm <= .01 || vPx < .35) gl_Position = vec4(2., 2., 2., 1.); }`,
      `precision highp float; precision highp sampler2D; in vec2 vQ; in vec3 vC; flat in float vCell, vPx; out vec4 o; ${GLYPH_FRAG} void main(){ float a = glyphAlpha(vCell, vQ, vPx, 0.); if (a < .12) discard; o = vec4(vC, a); }`, { side: THREE.DoubleSide }); this.glyphs.renderOrder = 2;
  }
  bone(n: string) { return this.bones[this.m.bones.indexOf(n)]; }
}

export const WOLF: Skin[] = [
  { c: '#d3e8ff', body: 0.2, gain: 1.5, size: 0.034, text: DASH, emit: 0.13 }, { c: '#f6fbff', body: 0.32, gain: 1.6, size: 0.032, text: DASH, emit: 0.18 }, { c: '#141a26', body: 0.8, gain: 0.8, size: 0.012, text: DOT }, { c: '#7fe6ff', body: 3, gain: 6, size: 0.012, text: DOT, emit: 5 },
  { c: '#5a6fa8', body: 0.4, gain: 0.8, size: 0.016, text: DASH }, { c: '#d01830', body: 0.6, gain: 1.8, size: 0.02, text: 'NY27', emit: 0.3 }, { c: '#ffc040', body: 1, gain: 3, size: 0.018, text: STAR, emit: 1 }];
export const MOROZ: Skin[] = [
  { c: '#d0101c', body: 0.32, gain: 1.35, size: 0.031, text: 'DANIYA2027' }, { c: '#eef6ff', body: 0.42, gain: 1.2, size: 0.03, text: DASH, emit: 0.05 }, { c: '#f0b48c', body: 0.85, gain: 1.05, size: 0.009, text: DOT }, { c: '#e6eefc', body: 0.36, gain: 1.3, size: 0.026, text: DASH, emit: 0.05 },
  { c: '#ffb93a', body: 0.5, gain: 2.3, size: 0.021, text: STAR, emit: 0.2 }, { c: '#8a1220', body: 0.5, gain: 1.3, size: 0.02, text: 'NY' }, { c: '#cfe4ff', body: 0.5, gain: 1.8, size: 0.018, text: DOT, emit: 0.35 }, { c: '#a6e4ff', body: 1.2, gain: 3, size: 0.026, text: FLAKE, emit: 1.6 }, { c: '#12203a', body: 0.9, gain: 1, size: 0.006, text: DOT }, { c: '#e8eefc', body: 0.4, gain: 1, size: 0.02, text: DASH }, { c: '#ec9078', body: 0.85, gain: 1.05, size: 0.009, text: DOT }];
export const SNOW: Skin[] = [
  { c: '#4aa8f2', body: 0.34, gain: 1.4, size: 0.027, text: 'daniya2027' }, { c: '#f2faff', body: 0.45, gain: 1.25, size: 0.026, text: DASH, emit: 0.06 }, { c: '#f7c4a8', body: 0.95, gain: 1.05, size: 0.0075, text: DOT }, { c: '#e8bd72', body: 0.5, gain: 1.25, size: 0.018, text: DASH }, { c: '#e8f6ff', body: 0.6, gain: 2.3, size: 0.018, text: FLAKE, emit: 0.3 },
  { c: '#f2faff', body: 0.5, gain: 1.2, size: 0.018, text: DOT }, { c: '#cfe4ff', body: 0.5, gain: 1.8, size: 0.016, text: DOT, emit: 0.35 }, { c: '#8fe0ff', body: 1.2, gain: 3, size: 0.02, text: FLAKE, emit: 1.4 }, { c: '#1c4a86', body: 0.9, gain: 1, size: 0.005, text: DOT }, { c: '#fff', body: 0.4, gain: 1, size: 0.02, text: DASH }, { c: '#f5a092', body: 0.9, gain: 1, size: 0.0075, text: DOT }, { c: '#2a7ad8', body: 0.5, gain: 1.6, size: 0.017, text: STAR, emit: 0.1 }, { c: '#ffffff', body: 0.8, gain: 1.6, size: 0.012, text: DOT, emit: 0.35 }];
export const SLEIGH: Skin[] = [
  { c: '#7a0a1c', body: 0.42, gain: 1.35, size: 0.034, text: 'NewYear2027' }, { c: '#ffbf45', body: 0.6, gain: 2, size: 0.026, text: DOT, emit: 0.35 }, { c: '#cfe6ff', body: 0.55, gain: 1.7, size: 0.028, text: DASH, emit: 0.3 }, { c: '#a81030', body: 0.4, gain: 1.2, size: 0.032, text: 'NY27' }, { c: '#b0621c', body: 0.38, gain: 1.35, size: 0.034, text: 'gifts' },
  { c: '#e0182c', body: 0.45, gain: 1.6, size: 0.026, text: 'joy' }, { c: '#10a05c', body: 0.45, gain: 1.6, size: 0.026, text: 'love' }, { c: '#f2ecff', body: 0.45, gain: 1.4, size: 0.026, text: 'you' }, { c: '#ffd36a', body: 0.7, gain: 2, size: 0.018, text: STAR, emit: 0.25 }, { c: '#3a6cff', body: 0.45, gain: 1.7, size: 0.026, text: 'wish' }, { c: '#ffd890', body: 2, gain: 4, size: 0.02, text: STAR, emit: 3 }];

const PIV: Record<string, [string | null, number, number, number]> = { spine: [null, 0, 0.93, -0.2], chest: ['spine', 0, 0.92, 0], neck: ['chest', 0, 1.02, 0.5], head: ['neck', 0, 1.22, 0.76], jaw: ['head', 0, 1.19, 0.93], tail1: ['spine', 0, 0.98, -0.64], tail2: ['tail1', 0, 0.88, -0.9] };
for (const [s, x] of [['l', -0.11], ['r', 0.11]] as [string, number][]) { PIV['f' + s + '1'] = ['chest', x, 0.92, 0.36]; PIV['f' + s + '2'] = ['f' + s + '1', x, 0.54, 0.29]; PIV['f' + s + '3'] = ['f' + s + '2', x, 0.21, 0.36]; PIV['b' + s + '1'] = ['spine', x, 0.86, -0.48]; PIV['b' + s + '2'] = ['b' + s + '1', x, 0.54, -0.385]; PIV['b' + s + '3'] = ['b' + s + '2', x, 0.33, -0.635]; }
const R = new THREE.Matrix4(), A = new THREE.Matrix4(), EU = new THREE.Euler();
/** Rotary gallop. ph: cycles, run: 0 standing to 1 full stretch, t: idle time. Forward is +z. */
export function gallop(f: Figure, ph: number, run: number, t: number) {
  const T = Math.PI * 2, sn = (k: number) => Math.sin((ph + k) * T), cs = (k: number) => Math.cos((ph + k) * T), up = (x: number) => Math.max(0, x), still = 1 - run, rot: Record<string, [number, number, number]> = {}; const flex = sn(0.06);
  rot.spine = [-0.17 * flex * run, 0, 0]; rot.chest = [0.3 * flex * run + 0.012 * Math.sin(t * 2) * still, 0, 0]; rot.neck = [0.3 * run - 0.2 * flex * run, 0.12 * Math.sin(t * 0.5) * still, 0]; rot.head = [-0.24 * run + 0.08 * flex * run, 0.2 * Math.sin(t * 0.5 + 0.4) * still, 0]; rot.jaw = [0.16 * run + 0.05 * (1 + Math.sin(t * 5)) * still, 0, 0]; rot.tail1 = [0.36 * run + 0.18 * sn(0.3) * run - 0.3 * still, 0.16 * Math.sin(t * 1.6) * still, 0]; rot.tail2 = [0.2 * sn(0.18) * run, 0.12 * Math.sin(t * 1.6 - 0.7) * still, 0];
  for (const [s, k] of [['l', 0], ['r', 0.11]] as [string, number][]) {
    rot['f' + s + '1'] = [(0.02 - 0.86 * sn(0.52 + k)) * run, 0, 0]; rot['f' + s + '2'] = [(1.15 * up(cs(0.46 + k)) + 0.08) * run, 0, 0]; rot['f' + s + '3'] = [(0.95 * up(cs(0.4 + k)) - 0.1) * run, 0, 0];
    rot['b' + s + '1'] = [(-0.12 - 0.8 * sn(k)) * run, 0, 0]; rot['b' + s + '2'] = [(1.05 * up(cs(k - 0.04)) - 0.15) * run, 0, 0]; rot['b' + s + '3'] = [(-0.85 * up(cs(k - 0.02)) + 0.3 * up(-sn(k))) * run, 0, 0];
  }
  for (const n of f.m.bones) { const [pa, x, y, z] = PIV[n], r = rot[n] || [0, 0, 0], B = f.bone(n); EU.set(r[0], r[1], r[2]); R.makeRotationFromEuler(EU); A.makeTranslation(x, y, z).multiply(R).multiply(R.makeTranslation(-x, -y, -z)); if (pa) B.multiplyMatrices(f.bone(pa), A); else { B.copy(A); B.elements[13] += (0.1 * sn(0.3) - 0.06) * run; } }
}
/** Breathing, a turn of the head, and the staff hand lifting to strike. */
export function stand(f: Figure, t: number, lift: number, turn = 0) {
  const set = (n: string, x: number, y: number, z: number, rx: number, ry: number, rz: number, dy = 0) => { EU.set(rx, ry, rz); R.makeRotationFromEuler(EU); f.bone(n).makeTranslation(x, y + dy, z).multiply(R).multiply(A.makeTranslation(-x, -y, -z)); }, b = Math.sin(t * 1.1) * 0.006;
  set('body', 0, 0, 0, 0, 0, b * 0.6); set('hem', 0, 0.4, 0, Math.sin(t * 0.7) * 0.012, 0, Math.sin(t * 0.9) * 0.012); set('head', 0, 1.42, 0, 0.02 + b, turn + Math.sin(t * 0.45) * 0.07, 0); set('armR', 0, 1.3, 0, -0.03 * lift, 0, 0, lift * 0.26); set('armL', 0, 1.3, 0, b * 2, 0, b * 2);
}
