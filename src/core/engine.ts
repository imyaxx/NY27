import * as THREE from 'three';
import { env } from './env';
import type { Quality } from './quality';

const FS = /* glsl */ `out vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
const raw = (frag: string, uniforms: any, extra: any = {}) => new THREE.RawShaderMaterial({
  glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms, ...extra,
  vertexShader: `precision highp float; in vec3 position;\n${FS}`,
  fragmentShader: `precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 o;\n${frag}`,
});

/** Renderer, linear HDR target with multisampling, a restrained bloom pyramid and the final grade. */
export class Engine {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.05, 160);
  hdr: THREE.WebGLRenderTarget;
  mips: THREE.WebGLRenderTarget[] = [];
  tri = new THREE.Mesh(new THREE.BufferGeometry());
  fsScene = new THREE.Scene(); fsCam = new THREE.Camera();
  down: THREE.RawShaderMaterial; up: THREE.RawShaderMaterial; out: THREE.RawShaderMaterial; bg: THREE.Mesh;
  look = {
    bloom: { value: 0.28 }, glowA: { value: new THREE.Color(0, 0, 0) }, glowB: { value: new THREE.Color(0, 0, 0) },
    posA: { value: new THREE.Vector3(0.5, 0.5, 0.6) }, posB: { value: new THREE.Vector3(0.5, 0.1, 0.5) },
    flash: { value: 0 }, aspect: { value: 1 }, uTime: env.uTime,
  };
  w = 1; h = 1; dpr = 1; /** where the subject sits on screen, in shares of the frame */ shift = new THREE.Vector2(); /** share of the frame hidden by the browser bar below; the picture shrinks from the line `top` so nothing in front is cut */ bar = 0; top = 0.154; /** x: where the visible picture ends above the browser bar, y: how much its lower edge melts into the page colour */ melt = new THREE.Vector2(); /** the page colour behind the browser bars, 0..1 */ page = new THREE.Vector3(5 / 255, 4 / 255, 7 / 255);

  constructor(public canvas: HTMLCanvasElement, public q: Quality) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
    this.renderer.autoClear = false;
    this.renderer.info.autoReset = false;
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.tri.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.tri.frustumCulled = false; this.fsScene.add(this.tri);
    this.hdr = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: q.samples, depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    for (let i = 0; i < q.bloomMips; i++) this.mips.push(new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }));
    this.down = raw(`uniform sampler2D t; uniform vec2 px; uniform float first;
      void main(){ vec3 c = texture(t, vUv).rgb * 4.;
        c += texture(t, vUv + px).rgb + texture(t, vUv - px).rgb + texture(t, vUv + vec2(px.x, -px.y)).rgb + texture(t, vUv + vec2(-px.x, px.y)).rgb; c /= 8.;
        if (first > .5) { c = min(c, vec3(6.)); float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.3, 1.6, l); }
        o = vec4(c, 1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
    this.up = raw(`uniform sampler2D t; uniform vec2 px; uniform float k;
      void main(){ vec3 c = texture(t, vUv + vec2(px.x, 0.)).rgb + texture(t, vUv - vec2(px.x, 0.)).rgb + texture(t, vUv + vec2(0., px.y)).rgb + texture(t, vUv - vec2(0., px.y)).rgb;
        c += .5 * (texture(t, vUv + px * .7).rgb + texture(t, vUv - px * .7).rgb + texture(t, vUv + vec2(px.x, -px.y) * .7).rgb + texture(t, vUv + vec2(-px.x, px.y) * .7).rgb);
        o = vec4(c / 6. * k, 1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } }, { blending: THREE.AdditiveBlending, transparent: true });
    this.out = raw(`uniform sampler2D t, b; uniform float bloom, flash, uTime; uniform vec2 melt; uniform vec3 page;
      float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      vec3 tone(vec3 x){ // soft shoulder that keeps hue: compress the peak, let the hottest light drift to white
        float m = max(x.r, max(x.g, x.b)); float n = m < .55 ? m : .55 + .45 * (1. - exp(-(m - .55) / .75));
        vec3 c = x * (n / max(m, 1e-4)); return mix(c, vec3(n), smoothstep(1.2, 7., m) * .65); }
      void main(){ vec3 c = texture(t, vUv).rgb + texture(b, vUv).rgb * bloom; vec2 q = vUv - .5; c += flash * vec3(1., .8, .62) * exp(-dot(q, q) * 7.); c *= 1. - dot(q, q) * .45; c = tone(c);
        c = mix(12.92 * c, 1.055 * pow(max(c, vec3(1e-5)), vec3(1. / 2.4)) - .055, step(.0031308, c)); float low = 1. - clamp((vUv.y - melt.x - .003) / .15, 0., 1.), sky = clamp((vUv.y - .93) / .07, 0., 1.); c = mix(c, page, melt.y * max(low * low, sky * sky));
        o = vec4(c + (h(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * .011, 1.); }`,
      { t: { value: null }, b: { value: null }, bloom: this.look.bloom, flash: this.look.flash, uTime: env.uTime, melt: { value: this.melt }, page: { value: this.page } });
    const L = this.look;
    this.bg = new THREE.Mesh(this.tri.geometry, raw(`uniform vec3 glowA, glowB, posA, posB; uniform float aspect, uTime;
      void main(){ vec2 p = vUv; vec2 s = aspect > 1. ? vec2(aspect, 1.) : vec2(1., 1. / aspect);
        float a = length((p - posA.xy) * s) / posA.z, b = length((p - posB.xy) * s) / posB.z;
        o = vec4(vec3(.0011, .0010, .0014) + glowA * exp(-a * a * 1.6) + glowB * exp(-b * b * 1.6), 1.); }`,
      { glowA: L.glowA, glowB: L.glowB, posA: L.posA, posB: L.posB, aspect: L.aspect, uTime: env.uTime }));
    this.bg.frustumCulled = false; this.bg.renderOrder = -1000; this.scene.add(this.bg);
  }

  resize(w: number, h: number, dpr: number) {
    this.w = w; this.h = h; this.dpr = dpr;
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false);
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    this.hdr.setSize(W, H);
    let a = Math.max(2, W >> 1), b = Math.max(2, H >> 1);
    for (const m of this.mips) { m.setSize(a, b); a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); }
    this.look.aspect.value = w / h;
    this.camera.aspect = w / h;
  }

  private pass(mat: THREE.Material, target: THREE.WebGLRenderTarget | null) {
    this.tri.material = mat; this.renderer.setRenderTarget(target); this.renderer.render(this.fsScene, this.fsCam);
  }

  /** Compile everything against the real target, so entering a scene does not stall. */
  warm(objs: THREE.Object3D[]) {
    const was = objs.map((o) => o.visible); objs.forEach((o) => (o.visible = true));
    this.renderer.setRenderTarget(this.hdr); this.renderer.compile(this.scene, this.camera);
    objs.forEach((o, i) => (o.visible = was[i])); this.renderer.setRenderTarget(null);
  }

  render() {
    const r = this.renderer; r.info.reset();
    this.camera.updateProjectionMatrix(); const pe = this.camera.projectionMatrix.elements; pe[8] -= this.shift.x * 2; pe[9] -= this.shift.y * 2; if (this.bar > 0.0005) { const f = (1 - this.bar - this.top) / (1 - this.top); pe[0] *= f; pe[5] *= f; pe[8] *= f; pe[9] = pe[9] * f - (1 - 2 * this.top) * (1 - f); } this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert(); this.camera.updateMatrixWorld();
    env.uPxH.value = (this.h * this.dpr) / (2 * Math.tan((this.camera.fov * Math.PI) / 360));
    r.setRenderTarget(this.hdr); r.clear(true, true, false); r.render(this.scene, this.camera);
    let src: THREE.Texture = this.hdr.texture, sw = this.hdr.width, sh = this.hdr.height;
    this.mips.forEach((m, i) => {
      this.down.uniforms.t.value = src; this.down.uniforms.px.value.set(1 / sw, 1 / sh); this.down.uniforms.first.value = i ? 0 : 1;
      this.pass(this.down, m); src = m.texture; sw = m.width; sh = m.height;
    });
    for (let i = this.mips.length - 1; i > 0; i--) {
      const s = this.mips[i]; this.up.uniforms.t.value = s.texture; this.up.uniforms.px.value.set(1.4 / s.width, 1.4 / s.height); this.up.uniforms.k.value = 0.82;
      this.pass(this.up, this.mips[i - 1]);
    }
    this.out.uniforms.t.value = this.hdr.texture; this.out.uniforms.b.value = this.mips[0].texture;
    this.pass(this.out, null);
  }
}
