import * as THREE from 'three';
/** Uniforms shared by all materials. One object, one update per frame. */
export const env = {
  uTime: { value: 0 },
  uAtlas: { value: null as THREE.Texture },
  uPxH: { value: 900 },           // drawing buffer height / (2 tan(fov/2)): world size to pixels at distance 1
  uKey: { value: new THREE.Vector3(-0.45, 0.75, 0.6).normalize() },
  uWind: { value: 0.35 },
  uFogC: { value: new THREE.Color(0, 0, 0) },
  uFogD: { value: 0.0 },
  uGlyphScale: { value: 1 },
  uPointer: { value: new THREE.Vector3(0, 0, 0) },
};
export const NOISE = /* glsl */ `
float h11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
vec3 h31(float p){ vec3 q = fract(vec3(p) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  float n = dot(i, vec3(1., 57., 113.));
  return mix(mix(mix(h11(n), h11(n+1.), f.x), mix(h11(n+57.), h11(n+58.), f.x), f.y),
             mix(mix(h11(n+113.), h11(n+114.), f.x), mix(h11(n+170.), h11(n+171.), f.x), f.y), f.z); }
vec3 qrot(vec4 q, vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec3 flow(vec3 p){ return vec3(sin(p.y*1.7+p.z*.6), sin(p.z*1.3+p.x*1.1), sin(p.x*1.9+p.y*.8)); }
`;
/**
 * How pieces travel when they leave their object. The same field serves the tap and the exit.
 * m: 0 burst, 1 seeds spiral up, 2 heavy fall, 3 pulled into threads, 4 wind to the right,
 *    5 shatter outward, 6 rain, 7 rise and stretch into a stream
 */
export const SCATTER = /* glsl */ `
vec3 scatterP(vec3 p, vec3 r, float a, float m, float t){
  if (a <= 0.) return p;
  float k = clamp(a * 1.5 - r.x * .5, 0., 1.); float e = k * k * (3. - 2. * k);
  vec3 d = normalize(r - .5 + vec3(1e-3));
  if (m < .5) return p + (normalize(p + vec3(0., .2, 0.)) * (.5 + r.y) + d * .7) * e * 1.9 + flow(p * 2. + t * .3) * .12 * e;
  if (m < 1.5) { float an = e * (3. + r.y * 5.); float c = cos(an), s = sin(an); vec3 q = p; q.xz = mat2(c, s, -s, c) * q.xz * (1. + e * (1. + r.z)); q.y += e * (1.5 + r.z * 2.6); return q; }
  if (m < 2.5) { vec3 q = p; q.y -= k * k * (2.4 + r.y * 2.); q.xz *= 1. + e * .35; q.x += sin(k * 6. + r.z * 6.) * .22 * e; q.z += e * r.x * .8; return q; }
  if (m < 3.5) { vec3 q = p; q.xz = mix(q.xz, vec2((floor(r.x * 26.) - 12.5) * .3, (r.z - .5) * 1.2), e); q.y += (r.y - .35) * 9. * e; return q; }
  if (m < 4.5) { vec3 q = p; q.x += e * (3.5 + r.y * 4.); q.y += sin(k * 5. + r.z * 6.28) * .5 * e + e * .8 * (r.z - .2); q.z += (r.x - .3) * 2.4 * e; return q; }
  if (m < 5.5) { vec3 c = floor(p * 3.) + .5; vec3 o = normalize(p + h31(dot(c, vec3(7., 31., 17.))) - .5); return p + o * e * (2. + r.y * .6) + d * .25 * e; }
  if (m < 6.5) { vec3 q = p; q.y += e * .7 - k * k * 4.2 * (.5 + r.y); q.xz *= 1. + e * .5; return q; }
  vec3 q = p; q.y += e * (1. + r.y * 5.); q.xz *= 1. - e * .6; q.x += sin(q.y * 1.4 + r.z * 2.) * .5 * e; return q;
}`;
