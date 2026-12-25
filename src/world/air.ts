import * as THREE from 'three';
import { env, NOISE } from '../core/env';
import { GLYPH_FRAG, PETAL, FLAKE, DOT, STAR, glyphIndex } from '../core/glyphs';
import { QUAD, QUAD_I, hex } from '../flora/flora';
import { Motes, type Mote } from '../craft/light';
import { rng, TAU, GOLD } from '../core/rng';
import type { Quality } from '../core/quality';

const hill = /* glsl */ `float hill(vec2 p){ return .16 * sin(p.x * .55 + 1.) * cos(p.y * .47) + .07 * sin(p.x * 1.3 + p.y * .9) + .03 * sin(p.x * 3.1 - p.y * 2.3); }`;
export const hillAt = (x: number, z: number) => 0.16 * Math.sin(x * 0.55 + 1) * Math.cos(z * 0.47) + 0.07 * Math.sin(x * 1.3 + z * 0.9) + 0.03 * Math.sin(x * 3.1 - z * 2.3);

/** Everything that floats: petals above a moving line, snow below it. A box of pieces wrapped around the camera. */
export class Air {
  mesh: THREE.Mesh; u: any; s = { amount: 0, line: 50, fall: 0, wind: 0, freeze: 0, gold: 0 }; t = 0;
  constructor(q: Quality) {
    const n = Math.round(5200 * q.air), g = new THREE.InstancedBufferGeometry(), r = rng(71), A = new Float32Array(n * 4), B = new Float32Array(n * 2); g.setAttribute('position', QUAD); g.setIndex(QUAD_I); for (let i = 0; i < n; i++) { A.set([r(), r(), r(), i / n], i * 4); B.set([i % 5 === 0 ? FLAKE : i % 11 === 0 ? STAR : DOT, r()], i * 2); } g.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 2)); g.instanceCount = n;
    this.u = { ...env, uAmt: { value: 0 }, uLine: { value: 50 }, uT: { value: 0 }, uFall: { value: 0 }, uW: { value: 0 }, uC: { value: new THREE.Vector3() }, uGold: { value: 0 }, uBox: { value: new THREE.Vector3(18, 11, 18) } };
    this.mesh = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this.u, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: /* glsl */ `precision highp float; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 cameraPosition, uC, uBox; uniform float uAmt, uLine, uT, uFall, uW, uTime, uPxH, uGold; in vec3 position; in vec4 aA; in vec2 aB; out vec3 vC; out vec2 vQ; out float vA; flat out float vCell, vPx; ${NOISE}
        void main(){ float on = step(aA.w, uAmt); vec3 r = h31(aA.w * 7919. + 5.); vec3 q = aA.xyz * uBox; q.y -= (uT * .45 + uFall) * (.6 + r.x * .8); q.x += uW * (.7 + r.y) + sin(uT * .6 + r.z * 40.) * .5; q.z += cos(uT * .5 + r.y * 30.) * .4; vec3 p = mod(q - uC + uBox * .5, uBox) - uBox * .5 + uC;
          float k = smoothstep(.35, -.35, p.y - uLine + (r.x - .5) * 1.6); float D = length(cameraPosition - p); float s = mix(.1 + r.y * .06, .02 + r.y * r.y * .055, k); s *= 1. + .8 * exp(-abs(k - .5) * 8.); vPx = s * uPxH / D; float f = min(1., vPx / 1.6); if (vPx < 1.6) { s *= 1.6 / vPx; vPx = 1.6; }
          vec3 V = normalize(cameraPosition - p), X = normalize(cross(vec3(0., 1., 0.), V)), Y = cross(V, X); float a = r.z * 6.28 + uTime * (r.x - .5) * 2.; vec3 X2 = X * cos(a) + Y * sin(a), Y2 = cross(V, X2); float tl = cos(uTime * (.8 + r.y) + r.x * 6.28); Y2 = mix(Y2 * (.3 + .7 * abs(tl)), Y2, k);
          vec3 edge = (uBox * .5 - abs(p - uC)) / (uBox * .5); float ed = smoothstep(0., .22, min(edge.x, min(edge.y, edge.z))) * smoothstep(.6, 1.6, D);
          vec3 pc = mix(vec3(1., .42, .62), vec3(1., .74, .82), r.y) * (.5 + .5 * abs(tl)), sc = mix(mix(vec3(.62, .82, 1.), vec3(1.), r.z), vec3(1., .72, .3), uGold * step(r.x, .7)) * (.75 + .9 * pow(.5 + .5 * sin(uTime * (1. + r.y * 2.) + r.z * 40.), 4.)); vC = mix(pc, sc, k); vCell = k > .5 ? aB.x : ${PETAL}.; vA = on * f * ed; vQ = position.xy + .5;
          p += (X2 * position.x - Y2 * position.y) * s; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); if (vA <= .004) gl_Position = vec4(2., 2., 2., 1.); }`,
      fragmentShader: `precision highp float; precision highp sampler2D; in vec3 vC; in vec2 vQ; in float vA; flat in float vCell, vPx; out vec4 o; ${GLYPH_FRAG} void main(){ float a = glyphAlpha(vCell, vQ, vPx, 0.) * vA; o = vec4(vC * a, a * .5); }` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 8;
  }
  update(dt: number, c: THREE.Vector3) { const s = this.s; this.t += dt * (1 - s.freeze); this.u.uT.value = this.t; this.u.uAmt.value = s.amount; this.u.uLine.value = s.line; this.u.uFall.value = s.fall; this.u.uW.value = s.wind; this.u.uGold.value = s.gold; this.u.uC.value.copy(c); this.mesh.visible = s.amount > 0.002; }
}

/** Snow made of words, soft hills, light pools around lamps and one travelling ring of light. */
export class Ground {
  group = new THREE.Group(); u: any; s = { show: 0, ring: 0, warm: 0, bloom: 0 };
  constructor(q: Quality, size: number, public y: number) {
    const n = Math.round(46000 * (q.density < 0.9 ? 0.42 : 1)), g = new THREE.InstancedBufferGeometry(), r = rng(91), A = new Float32Array(n * 4), text = 'NEW YEAR 2027 DANIYA '; g.setAttribute('position', QUAD); g.setIndex(QUAD_I); for (let i = 0; i < n; i++) { const R = Math.pow((i + 0.5) / n, 0.72) * size, a = i * GOLD, c = text[i % text.length]; A.set([Math.cos(a) * R, Math.sin(a) * R, i % 3 ? (i % 2 ? DOT : STAR) : c === ' ' ? DOT : glyphIndex(c), r()], i * 4); } g.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
    this.u = { ...env, uShow: { value: 0 }, uRing: { value: 0 }, uRingC: { value: new THREE.Vector3() }, uWarm: { value: 0 }, uBloom: { value: 0 }, uSize: { value: size }, uLA: { value: new THREE.Vector4(0, 1, 0, 0) }, uLB: { value: new THREE.Vector4(0, 1, 0, 0) }, uGS: { value: q.density < 0.9 ? 1.5 : 1 } };
    const light = /* glsl */ `uniform vec4 uLA, uLB; uniform vec3 uRingC; uniform float uRing, uWarm, uBloom, uShow, uSize; vec3 shade(vec3 w, vec2 l, float k){ float R = length(l) / uSize; vec3 c = mix(vec3(.05, .09, .19), vec3(.02, .04, .1), R) * (1. + .5 * k); vec3 a = uLA.xyz - w; c += vec3(1., .62, .25) * uLA.w / (1. + dot(a, a) * .35); vec3 b = uLB.xyz - w; c += vec3(.45, .8, 1.) * uLB.w / (.6 + dot(b, b) * .5); float d = length(w.xz - uRingC.xz) - uRing; c += (vec3(.4, .85, 1.) * exp(-d * d * 5.) * 2.6 + vec3(.25, .6, 1.) * smoothstep(0., -5., d) * smoothstep(-9., -2., d) * .25) * step(.01, uRing); return c * smoothstep(1., .72, R) * uShow; }`;
    const pg = new THREE.PlaneGeometry(size * 2, size * 2, 64, 64); pg.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(pg, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this.u, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthWrite: true, vertexShader: `precision highp float; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; in vec3 position; out vec3 vW; out vec2 vL; ${hill} void main(){ vec3 p = position; vL = p.xz; p.y += hill(p.xz) - .02; vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`, fragmentShader: `precision highp float; in vec3 vW; in vec2 vL; out vec4 o; ${light} void main(){ float a = smoothstep(1., .7, length(vL) / uSize) * uShow; o = vec4(shade(vW, vL, 0.) * .3, a); }` })); m.renderOrder = -10; m.frustumCulled = false;
    const k = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this.u, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: /* glsl */ `precision highp float; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 cameraPosition; uniform float uTime, uPxH, uGS; in vec3 position; in vec4 aA; out vec3 vC; out vec2 vQ; flat out float vCell, vPx; ${hill}${light}
      void main(){ vec3 p = vec3(aA.x, hill(aA.xy) + .015, aA.y); vec4 w = modelMatrix * vec4(p, 1.); float on = smoothstep(0., .15, uShow * 1.15 - aA.w); float s = (.05 + .06 * aA.w) * uGS * on; float D = length(cameraPosition - w.xyz); vPx = s * uPxH / D; float f = min(1., vPx / 2.); float an = aA.w * 1.2 - .6; vec3 X = vec3(cos(an), 0., sin(an)), Z = vec3(-sin(an), 0., cos(an)); vec3 V = normalize(cameraPosition - w.xyz); Z = normalize(Z - V * .0 + vec3(0., -.45, 0.));
        float tw = pow(max(0., sin(aA.w * 900. + uTime * (.6 + aA.w) + dot(V, vec3(17., 11., 5.)) * 6.)), 20.); vec3 c = shade(w.xyz, aA.xy, 1.); vC = c * (1.1 + aA.w) * f + c * tw * 5.; vCell = aA.z; vQ = position.xy + .5; w.xyz += (X * position.x + Z * -position.y * -1.) * s; vQ.y = 1. - vQ.y; vQ.y = position.y + .5; gl_Position = projectionMatrix * viewMatrix * w; if (on <= .01 || vPx < .4) gl_Position = vec4(2., 2., 2., 1.); }`,
      fragmentShader: `precision highp float; precision highp sampler2D; in vec3 vC; in vec2 vQ; flat in float vCell, vPx; out vec4 o; ${GLYPH_FRAG} void main(){ o = vec4(vC * glyphAlpha(vCell, vQ, vPx, 0.), 1.); }` })); k.renderOrder = 0; k.frustumCulled = false; this.group.add(m, k);
  }
  update() { const s = this.s; this.group.visible = s.show > 0.002; this.u.uShow.value = s.show; this.u.uRing.value = s.ring; this.u.uWarm.value = s.warm; this.u.uBloom.value = s.bloom; }
}

/** Distant firs with small lights that switch on in a running line. */
export function forest(q: Quality, spots: THREE.Vector3[]) {
  const r = rng(55), L: Mote[] = [], per = q.density < 0.9 ? 90 : 190; spots.forEach((p, j) => { const H = r.range(2.6, 4.8), R = H * 0.3; for (let i = 0; i < per; i++) { const h = Math.sqrt(i / per), a = i * GOLD, tier = 1 - ((1 - h) * 6 % 1) * 0.35, rr = R * h * tier * r.range(0.85, 1); const lamp = i % 7 === 0; L.push({ p: new THREE.Vector3(p.x + Math.cos(a) * rr, p.y + (1 - h) * H + 0.2, p.z + Math.sin(a) * rr), color: lamp ? ['#ffc060', '#ffe6b0', '#ff7a5a'][i % 3] : i % 2 ? '#0c5a48' : '#1c7a78', size: lamp ? 0.075 : 0.12, cell: lamp ? STAR : 'NY27DANIYA'[i % 10], order: j / spots.length }); } }); void TAU; void hex; return new Motes(L, { gain: 1.5, twinkle: 0.5 });
}
