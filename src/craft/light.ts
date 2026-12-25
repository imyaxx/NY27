import * as THREE from 'three';
import { env, NOISE, SCATTER } from '../core/env';
import { GLYPH_FRAG, glyphIndex, STAR, DOT } from '../core/glyphs';
import { QUAD, QUAD_I, hex, type RGB } from '../flora/flora';

export interface Thread { p: THREE.Vector3[]; color: string | RGB; width?: number; order?: number; seed?: number; tip?: string | RGB }
/** Continuous luminous threads: real curves with width, growing from the root, with nodes running along. */
export class Threads {
  mesh: THREE.Mesh; u: Record<string, { value: any }>;
  constructor(list: Thread[], o: { segs?: number; nodes?: number; gain?: number; sway?: number } = {}) {
    const S = o.segs || 40, g = new THREE.InstancedBufferGeometry(), pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= S; i++) { pos.push(i / S, -1, 0, i / S, 1, 0); if (i < S) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const A = (n: string, k: number, f: (t: Thread, i: number) => number[]) => { const a = new Float32Array(list.length * k); list.forEach((t, i) => a.set(f(t, i), i * k)); g.setAttribute(n, new THREE.InstancedBufferAttribute(a, k)); };
    for (let c = 0; c < 4; c++) A('p' + c, 3, (t) => t.p[c].toArray()); A('aC', 3, (t) => hex(t.color)); A('aD', 3, (t) => hex(t.tip || t.color)); A('aM', 3, (t, i) => [t.width || 0.006, t.order || 0, t.seed ?? (i * 0.61803) % 1]); g.instanceCount = list.length;
    this.u = { uTime: env.uTime, uPxH: env.uPxH, uWind: env.uWind, uFogD: env.uFogD, uGrow: { value: 1 }, uSpreadO: { value: 0.6 }, uNodes: { value: o.nodes ?? 6 }, uGain: { value: o.gain ?? 1 }, uPull: { value: 0 }, uFadeRoot: { value: 0 }, uSwayK: { value: o.sway ?? 1 }, uTint: { value: new THREE.Vector4(1, 1, 1, 0) } };
    this.mesh = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: /* glsl */ `precision highp float; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 cameraPosition; uniform vec4 uTint;
        uniform float uTime, uPxH, uWind, uGrow, uSpreadO, uPull, uSwayK, uFogD; in vec3 position, p0, p1, p2, p3, aC, aD, aM; out vec3 vC; out float vT, vS, vG, vSeed, vF;
        vec3 bz(float t){ float s = 1. - t; vec3 p = p0*s*s*s + p1*3.*s*s*t + p2*3.*s*t*t + p3*t*t*t;
          p.x += sin(uTime * .8 + aM.z * 40. + t * 3.) * .06 * t * t * uSwayK * (1. + uWind); p.z += cos(uTime * .6 + aM.z * 70. + t * 2.) * .05 * t * t * uSwayK;
          vec3 l = vec3((floor(aM.z * 26.) - 12.5) * .3, (t - .35) * 9., (fract(aM.z * 77.) - .5) * 1.2); return mix(p, l, smoothstep(aM.z * .4, .6 + aM.z * .4, uPull)); }
        void main(){ float g = clamp(uGrow * (1. + uSpreadO) - aM.y * uSpreadO, 0., 1.); float t = position.x * g; vec3 a = (modelMatrix * vec4(bz(t), 1.)).xyz, b = (modelMatrix * vec4(bz(t + .01), 1.)).xyz;
          vec3 V = cameraPosition - a; float D = length(V); vec3 s = normalize(cross(b - a, V) + vec3(1e-6)); float w = max(aM.x * length(modelMatrix[0].xyz), .75 * D / uPxH); vF = clamp(aM.x * length(modelMatrix[0].xyz) / w * 1.4, .25, 1.) * exp(-uFogD * max(0., D - 6.));
          a += s * position.y * w; vC = mix(mix(aC, aD, t * t), uTint.rgb, uTint.a); vT = t; vS = position.y; vG = g; vSeed = aM.z; gl_Position = projectionMatrix * viewMatrix * vec4(a, 1.); if (g <= .001) gl_Position = vec4(2., 2., 2., 1.); }`,
      fragmentShader: /* glsl */ `precision highp float; in vec3 vC; in float vT, vS, vG, vSeed, vF; out vec4 o; uniform float uTime, uNodes, uGain, uFadeRoot;
        void main(){ float e = 1. - vS * vS; float n = pow(max(0., cos((vT * uNodes - uTime * .22 + vSeed * 7.) * 6.283)), 60.); float tip = smoothstep(vG - .05, vG, vT) * step(vG, .995);
          vec3 c = vC * (.55 + n * 3.2 + tip * 3.) + vec3(1., .85, .6) * n * .6; o = vec4(c * e * uGain * vF * smoothstep(0., .1, vT + 1. - uFadeRoot) * smoothstep(1.0, .93, vT * (vG > .99 ? 1. : 0.)), 1.); }` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 4;
  }
}

export interface Mote { p: THREE.Vector3; from?: THREE.Vector3; color: string | RGB; size: number; cell?: number | string; order?: number }
/** Billboard sparks and letters that carry light. window > 0 shows only what is near the front, like a comet. */
export class Motes {
  mesh: THREE.Mesh; u: Record<string, { value: any }>;
  constructor(list: Mote[], o: { mode?: number; gain?: number; twinkle?: number; drift?: number; ease?: number; droop?: number } = {}) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', QUAD); g.setIndex(QUAD_I);
    const A = (n: string, k: number, f: (t: Mote, i: number) => number[]) => { const a = new Float32Array(list.length * k); list.forEach((t, i) => a.set(f(t, i), i * k)); g.setAttribute(n, new THREE.InstancedBufferAttribute(a, k)); };
    A('aPos', 3, (t) => t.p.toArray()); A('aPos0', 3, (t) => (t.from || t.p).toArray()); A('aC', 3, (t) => hex(t.color)); A('aM', 4, (t, i) => [typeof t.cell === 'string' ? glyphIndex(t.cell) : t.cell ?? DOT, t.size, (i * 0.61803) % 1, t.order || 0]); g.instanceCount = list.length;
    this.u = { ...env, uScatter: { value: 0 }, uScatterMode: { value: o.mode || 0 }, uExit: { value: 0 }, uFront: { value: 1 }, uWindow: { value: 0 }, uPose: { value: 1 }, uGain: { value: o.gain ?? 1 }, uTw: { value: o.twinkle ?? 0.6 }, uDrift: { value: o.drift ?? 0 }, uStag: { value: o.ease ?? 0.3 }, uDroop: { value: o.droop ?? 0 }, uTint: { value: new THREE.Vector4(1, 1, 1, 0) } };
    this.mesh = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this.u, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `precision highp float; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 cameraPosition; uniform vec4 uTint; uniform float uTime, uPxH, uScatter, uScatterMode, uExit, uFront, uWindow, uPose, uTw, uDrift, uStag, uGlyphScale, uFogD, uDroop;
        in vec3 position, aPos, aPos0, aC; in vec4 aM; out vec3 vC; out vec2 vQ; flat out float vCell, vPx; ${NOISE}${SCATTER}
        void main(){ vec3 r = h31(aM.z * 913.7 + 3.); float k = clamp(uPose * (1. + uStag) - aM.w * uStag, 0., 1.); k = 1. - pow(1. - k, 3.); vec3 p = mix(aPos0, aPos, k); p.y -= uDroop * k * k * length(aPos.xz - aPos0.xz);
          p += flow(vec3(r * 9.) + uTime * .5) * uDrift; p = scatterP(p, r, uScatter, uScatterMode, uTime); p = scatterP(p, r.yzx, uExit, uScatterMode, uTime);
          float a = uWindow > 0. ? exp(-pow(max(0., aM.w - uFront) * 60., 2.)) * exp(-max(0., uFront - aM.w) / uWindow) : smoothstep(0., .04, uFront * 1.05 - aM.w);
          float tw = 1. - uTw + uTw * 1.8 * pow(.5 + .5 * sin(uTime * (1. + r.y * 3.) + r.z * 40.), 3.); vec4 w = modelMatrix * vec4(p, 1.); float D = length(cameraPosition - w.xyz);
          float s = aM.y * length(modelMatrix[0].xyz) * (a > .01 ? .4 + .6 * a : 0.) * (.7 + .3 * uGlyphScale); vPx = s * uPxH / D; float f = min(1., vPx / 1.6); if (vPx < 1.6) { s *= 1.6 / max(vPx, .01); vPx = 1.6; }
          vC = mix(aC, uTint.rgb, uTint.a) * a * tw * f * f * exp(-uFogD * max(0., D - 6.)); vCell = aM.x; vQ = vec2(position.x, -position.y) + .5; vQ.y = 1. - vQ.y; vec4 v = viewMatrix * w; v.xy += position.xy * vec2(1., -1.) * s; gl_Position = projectionMatrix * v; if (a <= .01) gl_Position = vec4(2., 2., 2., 1.); }`,
      fragmentShader: /* glsl */ `precision highp float; precision highp sampler2D; in vec3 vC; in vec2 vQ; flat in float vCell, vPx; out vec4 o; uniform float uGain; ${GLYPH_FRAG}
        void main(){ float a = glyphAlpha(vCell, vQ, vPx, 0.); float h = exp(-dot(vQ - .5, vQ - .5) * 26.) * .22; o = vec4(vC * (a * 1.6 + h) * uGain, 1.); }` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 5;
  }
}
/** Motes laid along a path as words, for comets and light trails. */
export function comet(path: (t: number) => THREE.Vector3, n: number, words: string, colors: string[], size: number, spread: number, r: () => number): Mote[] {
  const L: Mote[] = []; for (let i = 0; i < n; i++) { const t = i / n, p = path(t), k = spread * (0.3 + r()); p.x += (r() - 0.5) * k; p.y += (r() - 0.5) * k; p.z += (r() - 0.5) * k; L.push({ p, color: colors[i % colors.length], size: size * (0.6 + r() * 0.8), cell: r() < 0.35 ? STAR : words[i % words.length] === ' ' ? DOT : words[i % words.length], order: t }); } return L;
}
