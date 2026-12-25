import * as THREE from 'three';
import { env } from '../core/env';
import { glyphIndex, DOT } from '../core/glyphs';
import { rng, type Rng } from '../core/rng';
import type { Quality } from '../core/quality';
import { GLYPH_FS, GLYPH_VS, SOLID_FS, SOLID_VS } from './shader';

export const PETAL = 0, DOME = 1, BALL = 2, TUBE = 3, STEM = 4;
export type RGB = [number, number, number];
const tmpC = new THREE.Color();
export const hex = (h: string | RGB): RGB => { if (typeof h !== 'string') return h; tmpC.set(h); return [tmpC.r, tmpC.g, tmpC.b]; };
export const mixC = (a: string | RGB, b: string | RGB, t: number): RGB => { const x = hex(a), y = hex(b); return [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]; };

export interface PetalSpec {
  kind?: number; az?: number; seed?: number;
  L: number; W: number; a?: number; wb?: number; wt?: number; e?: number; drop?: number; notch?: number;
  r0?: number; h0?: number; delay?: number; roll?: number;
  /** pitch from the flower axis and total bend, closed then open */
  th?: [number, number]; k?: [number, number]; cup?: [number, number]; ruffle?: number; freq?: number; curl?: number;
  A: string | RGB; B?: string | RGB; pat?: number; base?: [number, number, number];
}
export interface Fill { size: number; text?: string | number; along?: boolean; gap?: number; row?: number; skip?: number; jitter?: number; v0?: number; v1?: number }

/** Live state of one whole flower. Choreography functions write it, the shader reads it. */
export interface Head {
  x: number; y: number; z: number; s: number; q: THREE.Quaternion;
  open: number; reveal: number; tint: number; glow: number; crumple: number; twist: number; stem: number; turn: number; line: number; phase: number;
}
export interface HeadSpec { p: THREE.Vector3; dir?: THREE.Vector3; spin?: number; s: number; tag?: string; order?: number; data?: any }

export class Flora {
  petals: number[] = []; n = 0;
  gId: number[] = []; gU: number[] = []; gV: number[] = []; gM: number[] = [];
  fine: number[] = []; coarse: number[] = [];
  heads: Head[] = []; specs: HeadSpec[] = []; rest: Head[] = [];
  group = new THREE.Group(); glyphs: THREE.Mesh; solids: THREE.Mesh[] = []; fTex: THREE.DataTexture; fData: Float32Array;
  r: Rng; textPos = 0;
  u: Record<string, { value: any }>;

  constructor(public q: Quality, seed: number, look: Partial<FloraLook> = {}) {
    this.r = rng(seed);
    const l = { ...DEFAULT_LOOK, ...look };
    this.u = {
      ...env, uPetals: { value: null }, uFlowers: { value: null }, uScatter: { value: 0 }, uScatterMode: { value: l.scatter }, uExit: { value: 0 }, uExitMode: { value: l.exit },
      uSway: { value: seed * 1.7 }, uSpread: { value: l.spread }, uAO: { value: new THREE.Vector4(...l.ao) }, uColC: { value: new THREE.Vector3(...hex(l.C)) }, uPale: { value: new THREE.Vector3(...hex(l.pale)) },
      uLight: { value: new THREE.Vector4(l.body, l.gain, l.rim, l.trans) }, uGlint: { value: l.glint }, uSheen: { value: l.sheen }, uWave: { value: -3 }, uWaveK: { value: 0 },
      uLamp: { value: new THREE.Vector4(0, 0, 0, 1) }, uLampK: { value: 0 }, uAmb: { value: l.amb }, uRimC: { value: new THREE.Vector3(...hex(l.rimC)) }, uUnit: { value: 0.2 }, uBold: { value: l.bold }, uAlpha: { value: 1 }, uLoose: { value: l.loose }, uHeart: { value: l.heart },
    };
  }

  head(spec: HeadSpec): number {
    const q = new THREE.Quaternion(), d = (spec.dir || new THREE.Vector3(0, 1, 0)).clone().normalize();
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), spec.spin || 0));
    const h: Head = { x: spec.p.x, y: spec.p.y, z: spec.p.z, s: spec.s, q, open: 1, reveal: 1, tint: 1, glow: 0, crumple: 0, twist: 0, stem: 1, turn: 0, line: 0, phase: 0 };
    this.heads.push(h); this.rest.push({ ...h, q: q.clone() }); this.specs.push(spec); return this.heads.length - 1;
  }

  /** Adds one petal to a flower. Lengths are relative to the flower's own scale. */
  petal(f: number, s: PetalSpec, fill: Fill | null, fine = true): number {
    const id = this.n++, k = s.kind || 0, A = hex(s.A), B = hex(s.B || s.A), th = s.th || [0, 0], kk = s.k || [0, 0], c = s.cup || [0.4, 0.4], b = s.base || [0, 0, 0];
    this.petals.push(
      f, k, s.az || 0, s.seed ?? this.r(), s.L, s.W, s.a ?? 0.5, s.wb ?? 0.35, s.wt ?? 0, s.e ?? 2, s.drop ?? 0, s.notch ?? 0,
      k === STEM ? b[0] : s.r0 || 0, k === STEM ? b[1] : s.h0 || 0, k === STEM ? b[2] : s.delay || 0, s.roll || 0, th[0], th[1], kk[0], kk[1],
      c[0], c[1], s.ruffle || 0, s.freq || 3, A[0], A[1], A[2], s.pat || 0, B[0], B[1], B[2], s.curl || 0);
    (fine ? this.fine : this.coarse).push(id);
    if (fill) this.write(id, f, s, fill);
    return id;
  }

  /** Lays characters in rows on the petal, so a row reads as a line of text and describes the form. */
  private write(id: number, f: number, s: PetalSpec, o: Fill) {
    const q = this.q, sc = this.rest[f].s, k = s.kind || 0, size = o.size * q.glyph, cw = size * 0.62 * (o.gap || 1), rh = size * 0.92 * (o.row || 1);
    let L = s.L * sc; const text = typeof o.text === 'string' ? o.text : null, cell = typeof o.text === 'number' ? o.text : DOT;
    const r = this.r, jit = o.jitter ?? 0.12, v0 = o.v0 ?? 0, v1 = o.v1 ?? 1;
    if (k === STEM) L = Math.hypot(this.rest[f].x - (s.base?.[0] || 0), this.rest[f].y - (s.base?.[1] || 0), this.rest[f].z - (s.base?.[2] || 0));
    if (k === BALL) L = Math.PI * s.L * sc; if (k === DOME) L = Math.hypot(s.W, s.L) * sc;
    const w = (v: number) => {
      const W = s.W * sc * (k === STEM ? 1 / sc : 1);
      if (k === DOME) return Math.PI * W * v; if (k === BALL) return Math.PI * W * Math.sin(v * Math.PI); if (k >= TUBE) return Math.PI * W;
      const a = s.a ?? 0.5, wb = s.wb ?? 0.35, wt = s.wt ?? 0, e = s.e ?? 2;
      if (v < a) { const x = v / a; return W * (wb + (1 - wb) * x * (2 - x)); }
      const x = (v - a) / (1 - a); return W * (wt + (1 - wt) * Math.sqrt(Math.max(0, 1 - Math.pow(x, e))));
    };
    const put = (u: number, v: number, i: number, n: number, t0: number) => {
      if (o.skip && r() < o.skip) return;
      let g = cell, b = cell; if (text) { const ch = text[(t0 + i) % text.length]; if (ch === ' ') return; g = glyphIndex(ch); const c2 = text[(t0 + n - 1 - i) % text.length]; b = c2 === ' ' ? g : glyphIndex(c2); }
      this.gId.push(id); this.gU.push(u); this.gV.push(v); this.gM.push(g, Math.min(255, Math.round((size / 0.2) * 255 * (1 + r.sym(jit)))), Math.floor(r() * 255), (o.along ? 128 : 0) + (b & 127));
    };
    if (o.along) {
      const wm = s.W * sc * (k === STEM ? 1 / sc : 1) * (k >= 1 ? Math.PI : 1), cols = Math.max(1, Math.round((2 * wm) / rh)), rows = Math.max(1, Math.round(((v1 - v0) * L) / cw));
      for (let i = 0; i < cols; i++) { const u0 = cols === 1 ? 0 : ((i + 0.5) / cols) * 2 - 1, t0 = this.textPos; this.textPos += rows + 3; for (let j = 0; j < rows; j++) { const v = v0 + ((j + 0.5) / rows) * (v1 - v0); if (k === PETAL && Math.abs(u0) * s.W * sc > w(v) + rh * 0.3) continue; put(k === PETAL ? Math.max(-0.97, Math.min(0.97, (u0 * s.W * sc) / Math.max(w(v), 1e-5))) : u0, v, j, rows, t0); } }
      return;
    }
    const rows = Math.max(1, Math.round(((v1 - v0) * L) / rh));
    for (let j = 0; j < rows; j++) {
      const v = v0 + ((j + (k === PETAL ? 0.85 : 0.5)) / rows) * (v1 - v0), ww = w(v), cols = Math.max(1, Math.round((2 * ww) / cw)), sh = k === PETAL ? 0 : r(), t0 = this.textPos; this.textPos += cols + 1;
      for (let i = 0; i < cols; i++) { let u = ((i + 0.5 + sh) / cols) * 2 - 1; if (u > 1) u -= 2; put(u, v, i, cols, t0); }
    }
  }

  build() {
    const W = 1024, rows = Math.ceil(this.n / 128), d = new Float32Array(W * rows * 4); d.set(this.petals);
    const pt = new THREE.DataTexture(d, W, rows, THREE.RGBAFormat, THREE.FloatType); pt.needsUpdate = true; this.u.uPetals.value = pt;
    this.fData = new Float32Array(this.heads.length * 20);
    this.fTex = new THREE.DataTexture(this.fData, 5, this.heads.length, THREE.RGBAFormat, THREE.FloatType); this.u.uFlowers.value = this.fTex;
    // Glyphs are shuffled, so drawing a prefix gives an even, thinner version for distance.
    const N = this.gId.length, ord = new Uint32Array(N); for (let i = 0; i < N; i++) ord[i] = i;
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)), t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
    const P = new Float32Array(N * 3), M = new Uint8Array(N * 4);
    for (let i = 0; i < N; i++) { const k = ord[i]; P[i * 3] = this.gId[k]; P[i * 3 + 1] = this.gU[k]; P[i * 3 + 2] = this.gV[k]; for (let c = 0; c < 4; c++) M[i * 4 + c] = this.gM[k * 4 + c]; }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', QUAD); g.setIndex(QUAD_I);
    // The size byte holds 0..0.2 units; aM is not normalised, so the shader divides through uUnit.
    g.setAttribute('aP', new THREE.InstancedBufferAttribute(P, 3)); g.setAttribute('aM', new THREE.InstancedBufferAttribute(M, 4)); g.instanceCount = N;
    this.u.uUnit.value = 0.2 / 255;
    const mat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: GLYPH_VS, fragmentShader: GLYPH_FS, uniforms: this.u, side: THREE.DoubleSide, alphaToCoverage: true });
    this.glyphs = new THREE.Mesh(g, mat); this.glyphs.frustumCulled = false; this.glyphs.renderOrder = 2; this.group.add(this.glyphs);
    const solid = (ids: number[], nu: number, nv: number) => {
      if (!ids.length) return;
      const s = new THREE.InstancedBufferGeometry(), pos: number[] = [], idx: number[] = [];
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push((i / nu) * 2 - 1, j / nv, 0);
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; idx.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); }
      s.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); s.setIndex(idx); s.setAttribute('aId', new THREE.InstancedBufferAttribute(new Float32Array(ids), 1)); s.instanceCount = ids.length;
      const m = new THREE.Mesh(s, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: SOLID_VS, fragmentShader: SOLID_FS, uniforms: this.u, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2, alphaToCoverage: true }));
      m.frustumCulled = false; m.renderOrder = 1; this.solids.push(m); this.group.add(m);
    };
    const gr = this.q.grid; solid(this.fine, Math.round(12 * gr), Math.round(12 * gr)); solid(this.coarse, Math.max(4, Math.round(6 * gr)), Math.max(3, Math.round(5 * gr)));
    this.petals = this.gId = this.gU = this.gV = this.gM = null; this.push();
    return this;
  }
  count() { return (this.glyphs.geometry as THREE.InstancedBufferGeometry).instanceCount; }

  push() {
    const d = this.fData;
    for (let i = 0, k = 0; i < this.heads.length; i++, k += 20) {
      const h = this.heads[i], q = h.q; d[k] = h.x; d[k + 1] = h.y; d[k + 2] = h.z; d[k + 3] = h.s; d[k + 4] = q.x; d[k + 5] = q.y; d[k + 6] = q.z; d[k + 7] = q.w;
      d[k + 8] = h.open; d[k + 9] = h.reveal; d[k + 10] = h.tint; d[k + 11] = h.glow; d[k + 12] = h.crumple; d[k + 13] = h.twist; d[k + 14] = h.stem; d[k + 15] = 0; d[k + 16] = h.turn; d[k + 17] = h.line; d[k + 18] = h.phase;
    }
    this.fTex.needsUpdate = true;
  }
  /** Back to the rest pose before a choreography function runs, so every frame is a pure function of its inputs. */
  resetHeads() { for (let i = 0; i < this.heads.length; i++) { const h = this.heads[i], r = this.rest[i], q = h.q; q.copy(r.q); Object.assign(h, r); h.q = q; } }
  dispose() { this.glyphs.geometry.dispose(); (this.glyphs.material as THREE.Material).dispose(); this.solids.forEach((s) => { s.geometry.dispose(); (s.material as THREE.Material).dispose(); }); this.u.uPetals.value.dispose(); this.fTex.dispose(); }
}
export const QUAD = new THREE.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3);
export const QUAD_I = new THREE.BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1);

export interface FloraLook {
  scatter: number; exit: number; spread: number; ao: [number, number, number, number]; C: string | RGB; pale: string | RGB; rimC: string | RGB;
  body: number; gain: number; rim: number; trans: number; glint: number; sheen: number; amb: number; bold: number; loose: number; heart: number;
}
const DEFAULT_LOOK: FloraLook = { scatter: 0, exit: 0, spread: 0.7, ao: [0, 0.75, 0, 1.25], C: '#ffffff', pale: '#cfd6e6', rimC: '#ffffff', body: 0.16, gain: 1.7, rim: 0.9, trans: 0.25, glint: 1.2, sheen: 0.12, amb: 0.2, bold: 0, loose: 0.22, heart: 0.06 };
