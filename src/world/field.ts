import * as THREE from 'three';
import { env } from '../core/env';
import type { Engine } from '../core/engine';
import type { Quality } from '../core/quality';
import { BOUQUETS } from '../bouquets';
import type { Bouquet } from '../bouquets/bouquet';
import { back, clamp, rng, ss, GOLD } from '../core/rng';
import { hillAt } from './air';

/** The finale: near bouquets are real, lighter builds; the horizon repeats their own live renders, taken once at start. */
export class Field {
  group = new THREE.Group(); minis: { b: Bouquet; p: THREE.Vector3; s: number; o: number }[] = []; far: THREE.Mesh; fu: any; atlas: THREE.WebGLRenderTarget; s = { grow: 0, gone: 0 }; low: Quality; ids = [1, 13, 2, 7, 12, 4, 11, 5, 6, 9, 8, 10, 15, 3, 14];
  constructor(q: Quality, public mobile: boolean) { this.low = { ...q, density: q.density < 0.9 ? 0.09 : 0.2, glyph: q.density < 0.9 ? 3 : 2.1, grid: q.density < 0.9 ? 0.34 : 0.5 }; if (q.density < 0.9) this.ids = this.ids.slice(0, 11); }
  addMini(i: number) {
    const b = new BOUQUETS[this.ids[i]](this.low).build(), m = this.mobile, row = m ? [2, 3, 2, 4] : [4, 5, 6]; let k = i, r = 0; while (k >= row[r]) { k -= row[r]; r++; } const n = row[r], x = m ? (k - (n - 1) / 2) * 1.95 + (r % 2 ? 0.2 : -0.2) : (k - (n - 1) / 2) * 2.35 + (Math.abs(k - (n - 1) / 2) < 0.6 && r === 0 && n % 2 ? 1 : 0), z = m ? 5.4 - r * 2.35 : 2.2 - r * 2.3; const gap = !m && r === 0 ? Math.sign(x || 1) * 0.9 : m && r === 0 ? 0 : 0;
    const p = new THREE.Vector3(x + gap, 0, z + Math.sin(i * 7) * 0.35), s = (m ? 0.68 : 0.72) * (0.9 + 0.2 * Math.abs(Math.sin(i * 5))); if (this.ids[i] === 3) b.threads.slice(1).forEach((t) => (t.mesh.visible = false)); b.s.birth = 1; b.group.position.copy(p); this.group.add(b.group); this.minis.push({ b, p, s, o: Math.hypot(x, z) * 0.09 });
  }
  /** Renders every light bouquet once into an atlas. These are our own 3D flowers, only cached for the horizon. */
  capture(eng: Engine) {
    const N = 4, C = this.low.density < 0.15 ? 256 : 384; this.atlas = new THREE.WebGLRenderTarget(C * N, C * N, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); const cam = new THREE.OrthographicCamera(-1.75, 1.75, 2.45, -1.2, 0.1, 30), sc = new THREE.Scene(), R = eng.renderer, px = env.uPxH.value, fog = env.uFogD.value; cam.position.set(0, 1.2, 9); cam.rotation.x = -0.12; env.uFogD.value = 0; env.uPxH.value = (C / 3.65) * 9;
    R.setRenderTarget(this.atlas); R.setClearColor(0, 0); R.clear(); this.minis.forEach((m, i) => { sc.add(m.b.group); const p = m.b.group.position.clone(); m.b.group.position.set(0, 0, 0); m.b.s.time = 4; m.b.update(); const x = (i % N) * C, y = Math.floor(i / N) * C; this.atlas.viewport.set(x, y, C, C); this.atlas.scissor.set(x, y, C, C); this.atlas.scissorTest = true; R.setRenderTarget(this.atlas); R.render(sc, cam); m.b.group.position.copy(p); this.group.add(m.b.group); }); R.setRenderTarget(null); env.uPxH.value = px; env.uFogD.value = fog;
    const r = rng(33), n = this.mobile ? 170 : 260, g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); q.translate(0, 0.5, 0); g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); g.setIndex(q.index); const A = new Float32Array(n * 4), B = new Float32Array(n * 2); let c = 0;
    for (let i = 0; c < n && i < n * 6; i++) { const t = (i + 0.5) / (n * 2.2), rad = 4.5 + Math.sqrt(t) * 24, a = i * GOLD, x = Math.cos(a) * rad, z = Math.sin(a) * rad; if (z > (this.mobile ? 1.5 : 1) || z < -26) continue; if (Math.abs(x) < (this.mobile ? 4 : 8) && z > (this.mobile ? -1 : -4.5)) continue; A.set([x + r.sym(0.5), z + r.sym(0.5), (0.75 + r() * 0.75) * (this.mobile ? 1.7 : 2.15), Math.floor(r() * this.minis.length)], c * 4); B.set([clamp(rad / 29), r()], c * 2); c++; }
    // far rows first, so nearer flowers cover them without sorting every frame
    const ord = Array.from({ length: c }, (_, i) => i).sort((i, j) => A[i * 4 + 1] - A[j * 4 + 1]), A2 = new Float32Array(c * 4), B2 = new Float32Array(c * 2), Y = new Float32Array(c); ord.forEach((o, i) => { A2.set(A.subarray(o * 4, o * 4 + 4), i * 4); B2.set(B.subarray(o * 2, o * 2 + 2), i * 2); Y[i] = 0; });
    g.setAttribute('aA', new THREE.InstancedBufferAttribute(A2, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(B2, 2)); g.instanceCount = c; void hillAt;
    this.fu = { t: { value: this.atlas.texture }, uGrow: { value: 0 }, uTime: env.uTime, uFogD: env.uFogD };
    this.far = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this.fu, side: THREE.DoubleSide, transparent: true, depthWrite: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: /* glsl */ `precision highp float; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 cameraPosition; uniform float uGrow, uTime, uFogD; in vec3 position; in vec2 uv; in vec4 aA; in vec2 aB; out vec2 q; out float vF, vG;
        void main(){ float k = clamp((uGrow * 1.5 - aB.x * .9 - .05) * 3., 0., 1.); float e = 1. - pow(1. - k, 3.); vec4 w = modelMatrix * vec4(aA.x, 0., aA.y, 1.); vec3 V = cameraPosition - w.xyz; float D = length(V); vec3 X = normalize(vec3(V.z, 0., -V.x)); if (aB.y > .5) X = -X; float s = aA.z * e; w.xyz += X * position.x * s; w.y += position.y * s * 1.04 - .05; w.xyz += X * sin(uTime * .8 + aA.x) * .02 * position.y * s; q = (uv + vec2(mod(aA.w, 4.), floor(aA.w / 4.))) / 4.; vF = exp(-uFogD * max(0., D - 6.)) * (.55 + .5 * aB.y); vG = exp(-pow((k - .5) * 4., 2.)); gl_Position = projectionMatrix * viewMatrix * w; if (k <= 0.) gl_Position = vec4(2., 2., 2., 1.); }`,
      fragmentShader: `precision highp float; uniform sampler2D t; in vec2 q; in float vF, vG; out vec4 o; void main(){ vec4 c = texture(t, q); float a = smoothstep(.12, .6, c.a); if (a < .04) discard; o = vec4(c.rgb * vF * .8 * (1. + vG * 2.), a); }` })); this.far.frustumCulled = false; this.far.renderOrder = -2; this.group.add(this.far);
  }
  /** After a lost context the cached horizon has to be drawn again. */
  recapture(eng: Engine) { if (!this.far) return; const g = this.group, was = g.visible, s = this.minis.map((m) => m.b.s.birth); this.minis.forEach((m) => { m.b.s.birth = 1; m.b.group.visible = true; m.b.group.scale.setScalar(1); }); this.far.removeFromParent(); this.far.geometry.dispose(); (this.far.material as THREE.Material).dispose(); this.atlas.dispose(); this.capture(eng); this.minis.forEach((m, i) => (m.b.s.birth = s[i])); g.visible = was; }
  update(t: number, frame: number) {
    const g = this.s.grow; this.group.visible = g > 0.001; if (!this.group.visible) return; this.fu.uGrow.value = g; void frame;
    this.minis.forEach((m, i) => { const k = clamp((g * 1.3 - m.o) * 2.2); m.b.group.visible = k > 0 && !(this.mobile && i > 6); /* on a phone the back rows are live renders of the same bouquets */ if (!m.b.group.visible) return; const e = back(k, 0.9); m.b.group.scale.setScalar(m.s * (0.35 + 0.65 * e)); m.b.group.position.set(m.p.x, 1.1 * m.s * ss(0, 0.6, k), m.p.z); m.b.s.birth = ss(0, 1, k); m.b.s.time = t + i; m.b.group.rotation.y = Math.sin(i * 3) * 0.4 + Math.sin(t * 0.3 + i) * 0.05; m.b.update(); });
  }
}
