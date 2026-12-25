import * as THREE from 'three';
import { env, NOISE } from '../core/env';
import { GLYPH_FRAG, glyphIndex, DOT } from '../core/glyphs';
import { QUAD, QUAD_I, hex } from '../flora/flora';
import { rng } from '../core/rng';

/** The visible carriers of the story: pieces of one object fly along a path and settle as the next one. */
export interface StreamOpts {
  n: number; a: (r: () => number, i: number) => THREE.Vector3; b: (r: () => number, i: number) => THREE.Vector3; via: [THREE.Vector3, THREE.Vector3];
  ca: string[]; cb: string[]; cell: (number | string)[]; size: number; swirl?: number; spread?: number; stagger?: number; solid?: boolean; gain?: number; order?: (i: number, r: () => number) => number; seed?: number; tail?: number; land?: number;
}
export class Stream {
  mesh: THREE.Mesh; u: Record<string, { value: any }>;
  constructor(o: StreamOpts) {
    const r = rng(o.seed || 3), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', QUAD); g.setIndex(QUAD_I); const A = new Float32Array(o.n * 4), B = new Float32Array(o.n * 4), C = new Float32Array(o.n * 3), D = new Float32Array(o.n * 3), M = new Float32Array(o.n * 2);
    for (let i = 0; i < o.n; i++) { const a = o.a(r, i), b = o.b(r, i), k = o.order ? o.order(i, r) : r(); A.set([a.x, a.y, a.z, k], i * 4); B.set([b.x, b.y, b.z, r()], i * 4); C.set(hex(o.ca[(r() * o.ca.length) | 0]), i * 3); D.set(hex(o.cb[(r() * o.cb.length) | 0]), i * 3); const c = o.cell[(r() * o.cell.length) | 0]; M.set([typeof c === 'string' ? glyphIndex(c) : c ?? DOT, o.size * (0.55 + r() * 0.9)], i * 2); }
    const at = (n: string, a: Float32Array, k: number) => g.setAttribute(n, new THREE.InstancedBufferAttribute(a, k)); at('aA', A, 4); at('aB', B, 4); at('aC', C, 3); at('aD', D, 3); at('aM', M, 2); g.instanceCount = o.n;
    this.u = { ...env, uK: { value: 0 }, uVA: { value: o.via[0] }, uVB: { value: o.via[1] }, uSwirl: { value: o.swirl ?? 1.5 }, uSpread: { value: o.spread ?? 0.6 }, uStag: { value: o.stagger ?? 0.5 }, uGain: { value: o.gain ?? 1.2 }, uLand: { value: o.land ?? 1 }, uTail: { value: o.tail ?? 0 } };
    this.mesh = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this.u, side: THREE.DoubleSide, ...(o.solid ? { alphaToCoverage: true } : { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      vertexShader: /* glsl */ `precision highp float; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 cameraPosition, uVA, uVB; uniform float uK, uTime, uPxH, uSwirl, uSpread, uStag, uGlyphScale, uLand, uTail, uFogD; in vec3 position, aC, aD; in vec4 aA, aB; in vec2 aM; out vec3 vC; out vec2 vQ; flat out float vCell, vPx; ${NOISE}
        vec3 path(float t){ float s = 1. - t; return aA.xyz*s*s*s + uVA*3.*s*s*t + uVB*3.*s*t*t + aB.xyz*t*t*t; }
        void main(){ vec3 r = h31(aB.w * 917.3 + 1.); float raw = uK * (1. + uStag) - aA.w * uStag, k = clamp(raw, 0., 1.); float e = k * k * (3. - 2. * k), m = 4. * e * (1. - e); vec3 p = path(e); vec3 d = normalize(path(min(1., e + .02)) - path(max(0., e - .02)) + 1e-5);
          vec3 sx = normalize(cross(d, vec3(.13, 1., .07))), sy = cross(d, sx); float an = r.x * 6.283 + e * uSwirl * 6.283 + uTime * .25 * m; p += (sx * cos(an) + sy * sin(an)) * m * uSpread * (.25 + r.y); p += flow(p * 1.5 + uTime * .4) * .06 * m;
          vec4 w = modelMatrix * vec4(p, 1.); float D = length(cameraPosition - w.xyz); float vis = smoothstep(0., .04, raw) * mix(1., smoothstep(1. + uStag * .01, .93, k), uLand); float s = aM.y * uGlyphScale * vis; vPx = s * uPxH / D; vQ = position.xy + .5; vCell = aM.x;
          vec3 V = normalize(cameraPosition - w.xyz), X = normalize(cross(vec3(0., 1., 0.), V)), Y = cross(V, X); float a = r.z * 6.283 + uTime * (r.y - .5) * 2.4 + e * 9. * (r.x - .5); vec3 X2 = X * cos(a) + Y * sin(a), Y2 = cross(V, X2);
          ${o.solid ? 'float tl = cos(uTime * (.6 + r.x) + r.y * 6.28 + e * 8.); Y2 = normalize(Y2 * (.35 + .65 * abs(tl)) + V * .6 * tl) ;' : ''}
          vC = mix(aC, aD, smoothstep(.25, .8, e)) * (.7 + .6 * r.y) * (1. + (1. - m) * .2) * exp(-uFogD * max(0., D - 6.)); ${o.solid ? 'vC *= .45 + .9 * abs(dot(normalize(cross(X2, Y2)), normalize(vec3(-.4, .7, .6))));' : 'vC *= .55 + .9 * pow(.5 + .5 * sin(uTime * (1. + r.y * 3.) + r.z * 40.), 3.);'}
          w.xyz += (X2 * position.x - Y2 * position.y) * s; gl_Position = projectionMatrix * viewMatrix * w; if (vis <= .01) gl_Position = vec4(2., 2., 2., 1.); }`,
      fragmentShader: /* glsl */ `precision highp float; precision highp sampler2D; in vec3 vC; in vec2 vQ; flat in float vCell, vPx; out vec4 o; uniform float uGain; ${GLYPH_FRAG}
        void main(){ float a = glyphAlpha(vCell, vQ, vPx, 0.); ${o.solid ? 'if (a < .15) discard; o = vec4(vC * uGain * (.6 + .5 * vQ.y), a);' : 'float h = exp(-dot(vQ - .5, vQ - .5) * 26.) * .2; o = vec4(vC * (a * 1.5 + h) * uGain, 1.);'} }` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = o.solid ? 3 : 5; this.set(0);
  }
  set(k: number) { this.u.uK.value = k; this.mesh.visible = k > 0.0005 && k < 0.9995; }
}
