import { GLYPH_FRAG } from '../core/glyphs';
import { NOISE, SCATTER } from '../core/env';

/**
 * Every petal, leaf, seed head and stem is evaluated here from eight texels of botanical
 * parameters, so flowers really open: the GPU bends each petal, JavaScript only moves whole flowers.
 */
const SURF = /* glsl */ `
precision highp float; precision highp int; precision highp sampler2D;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 cameraPosition;
uniform sampler2D uPetals, uFlowers;
uniform float uTime, uWind, uScatter, uScatterMode, uExit, uExitMode, uPxH, uGlyphScale, uSway, uSpread;
uniform vec4 uAO;
${NOISE}${SCATTER}
vec4 T0, T1, T2, T3, T4, T5, T6, T7, F0, F1, F2, F3, F4; float gOpen;
void loadPetal(float id){
  int i = int(id + .5); ivec2 b = ivec2((i % 128) * 8, i / 128);
  T0 = texelFetch(uPetals, b, 0); T1 = texelFetch(uPetals, b + ivec2(1,0), 0); T2 = texelFetch(uPetals, b + ivec2(2,0), 0); T3 = texelFetch(uPetals, b + ivec2(3,0), 0);
  T4 = texelFetch(uPetals, b + ivec2(4,0), 0); T5 = texelFetch(uPetals, b + ivec2(5,0), 0); T6 = texelFetch(uPetals, b + ivec2(6,0), 0); T7 = texelFetch(uPetals, b + ivec2(7,0), 0);
  int f = int(T0.x + .5);
  F0 = texelFetch(uFlowers, ivec2(0, f), 0); F1 = texelFetch(uFlowers, ivec2(1, f), 0); F2 = texelFetch(uFlowers, ivec2(2, f), 0); F3 = texelFetch(uFlowers, ivec2(3, f), 0); F4 = texelFetch(uFlowers, ivec2(4, f), 0); T0.z += F4.x * (T0.y < .5 ? T3.z * 2. - 1. : 1.);
  float o = clamp(F2.x * (1. + uSpread) - T3.z * uSpread, 0., 1.4); gOpen = o < 1. ? o * o * (3. - 2. * o) : o;
}
float widthAt(float v){
  float a = T1.z;
  if (v < a) { float x = v / max(a, .001); return T1.y * mix(T1.w, 1., x * (2. - x)); }
  float x = (v - a) / max(1. - a, .001); return T1.y * (T2.x + (1. - T2.x) * sqrt(max(0., 1. - pow(x, T2.y))));
}
vec3 petalP(vec2 uv){
  float u = uv.x, v = uv.y, az = T0.z; vec3 er = vec3(cos(az), 0., sin(az)), et = vec3(-sin(az), 0., cos(az));
  int kind = int(T0.y + .5);
  if (kind == 1) { float an = u * 3.14159265; return vec3(cos(an) * T1.y * v, T3.y + T1.x * (1. - v * v), sin(an) * T1.y * v); }
  if (kind == 2) { float an = u * 3.14159265, ph = v * 3.14159265; return er * T3.x + vec3(cos(an) * sin(ph) * T1.y, T3.y - cos(ph) * T1.x, sin(an) * sin(ph) * T1.y); }
  float th0 = mix(T4.x, T4.y, gOpen), ka = mix(T4.z, T4.w, gOpen), cu = T7.w * gOpen;
  #define TH(s) (th0 + ka * (s) + cu * (s) * (s) * (s) * (s))
  vec3 t1 = vec3(TH(v * .1127), TH(v * .5), TH(v * .8873)), wg = vec3(5., 8., 5.) / 18.;
  float x = dot(sin(t1), wg) * v, y = dot(cos(t1), wg) * v;
  float au = abs(u), Lu = T1.x * (1. - T2.z * pow(au, 2.4) - T2.w * exp(-u * u * 22.));
  float th = TH(v); vec3 nn = -cos(th) * er + sin(th) * vec3(0., 1., 0.);
  vec3 p = er * (T3.x + x * Lu) + vec3(0., T3.y + y * Lu, 0.);
  if (kind == 3) { float an = u * 3.14159265, r = T1.y * (v > T1.z ? T2.x : 1.) * (v > .985 ? .35 : 1.); return p + (cos(an) * et + sin(an) * nn) * r; }
  float w = widthAt(v), c = mix(T5.x, T5.y, gOpen); c = abs(c) < .02 ? .02 : c;
  float tw = T3.w + F3.y * v, a = c * u; vec2 l = vec2(sin(a), 1. - cos(a)) * w / c;
  l = mat2(cos(tw), sin(tw), -sin(tw), cos(tw)) * l;
  float rf = T5.z * gOpen * v * v * (.25 + .75 * au);
  l.y += rf * (sin(T5.w * u * 3.14 + T0.w * 40.) + .5 * sin(T5.w * 2.3 * u + T0.w * 90. + v * 3.));
  if (F3.x > .001) { vec3 q = vec3(u * 3.1 + T0.w * 50., v * 4.2, T0.w * 20.); l += (vec2(vn(q), vn(q + 9.)) - .5) * F3.x * T1.x * (.3 + v); }
  return p + l.x * et + l.y * nn;
}
// Object space, before scatter.
vec3 surf(vec2 uv){
  if (T0.y > 3.5) { // stem: a tube from the waist to the flower, it follows the flower wherever it goes
    float g = F3.z, v = uv.y * g; vec3 b = T3.xyz, e = F0.xyz + qrot(F1, vec3(0., T4.y, 0.)) * F0.w; vec3 m = mix(b, e, .5) + vec3((b.x - e.x) * .32, abs(e.y - b.y) * .12, (b.z - e.z) * .32);
    vec3 p = mix(mix(b, m, v), mix(m, e, v), v), d = normalize(mix(m - b, e - m, v) + vec3(1e-4, 1e-4, 0.));
    vec3 s = normalize(cross(d, vec3(.13, 0., .99))), t = cross(d, s); float an = uv.x * 3.14159265;
    return p + (s * cos(an) + t * sin(an)) * T1.y * (g > 0. ? 1. : 0.);
  }
  vec3 p = petalP(uv); return F0.xyz + qrot(F1, p * F0.w);
}
void frame(vec2 uv, out vec3 p, out vec3 du, out vec3 dv, out vec3 n){
  p = surf(uv); vec2 e = vec2(uv.x > .5 ? -.04 : .04, uv.y > .5 ? -.04 : .04);
  du = (surf(uv + vec2(e.x, 0.)) - p) / e.x; dv = (surf(uv + vec2(0., e.y)) - p) / e.y; n = cross(dv, du);
  int k = int(T0.y + .5); if (k == 1 || k == 2 || k == 3 || k == 4) n = k == 2 ? n : -n;
  float l = length(n); n = l > 1e-9 ? n / l : vec3(0., 1., 0.);
}
vec3 wind(vec3 p){ float h = max(0., p.y + .1), a = uWind * .035 * h * h;
  p.x += sin(uTime * .9 + p.y * 1.2 + uSway) * a + sin(uTime * 2.3 + p.z * 3.) * a * .22; p.z += cos(uTime * .7 + p.x * 1.4 + uSway) * a * .7; return p; }
`;

const COLOR = /* glsl */ `
uniform float uHeart; uniform vec3 uColC, uPale; uniform vec4 uLight; // body, glyph gain, rim, translucency
uniform vec3 uKey; uniform float uFogD, uGlint, uSheen, uWave, uWaveK; uniform vec4 uLamp; uniform float uLampK, uAmb; uniform vec3 uRimC;
vec3 petalColor(vec2 uv, float side){
  float u = uv.x, v = uv.y, k = floor(T6.w + .01), f = T6.w - k; vec3 A = T6.rgb, B = T7.rgb, c = mix(A, B, smoothstep(.05, 1., v));
  float au = abs(u);
  if (k < .5) {}
  else if (k < 1.5) c = mix(A, B, smoothstep(.62, 1., max(v, au * v)));
  else if (k < 2.5) { float n = vn(vec3(u * 7. + T0.w * 60., v * 1.7, T0.w * 9.)); c = mix(A, B, smoothstep(.42, .62, n + (v - .5) * .5)); c = mix(c, uColC, smoothstep(.5, .72, vn(vec3(u * 11., v * 2.4 + 5., T0.w * 31.))) * smoothstep(.1, .5, v) * smoothstep(1., .6, v)); }
  else if (k < 3.5) { float s = smoothstep(.62, .75, vn(vec3(u * 13. + T0.w * 9., v * 15., 3.))) * smoothstep(.75, .3, v); c = mix(mix(A, B, smoothstep(.2, .9, v)), uColC, s); }
  else if (k < 4.5) c = mix(uColC, c, smoothstep(.05, .42, v));
  else if (k < 5.5) c = mix(c, B * 1.25, smoothstep(.16, .02, au) * .8 * smoothstep(1., .5, v));
  else if (k < 6.5) c = side < 0. ? mix(uColC, uColC * .6, v) : c;
  else if (k < 7.5) c = v < .32 ? B * .35 : mix(A, B, smoothstep(.45, .8, v) * smoothstep(1.02, .86, v));
  else if (k < 8.5) c = mix(c, uColC, smoothstep(.2, .6, sin(v * 19. + T0.w * 30.)) * .55);
  float ink = clamp(F2.z * 2.2 - vn(vec3(uv * 3., T0.w * 40.)) * .7 - (1. - v) * .3 - T0.w * .2, 0., 1.);
  return mix(uPale, c, ink);
}
// Shading of a point: dark hearts, bright rims, occlusion by depth inside the bouquet.
float gRim;
vec3 shade(vec3 col, vec3 n, vec3 wp, vec3 op, vec2 uv, float glyph){
  vec3 V = normalize(cameraPosition - wp); float fc = dot(n, V); vec3 N = fc < 0. ? -n : n; float kind = T0.y;
  float d = max(dot(N, uKey), 0.), wrapd = dot(N, uKey) * .5 + .5, back = max(dot(-N, uKey), 0.);
  float ao = mix(.1, 1., smoothstep(.3, 1.04, length((op - uAO.xyz) * vec3(1., .92, 1.)) / uAO.w));
  float base = kind < .5 ? mix(uHeart, 1., smoothstep(.02, .86, uv.y)) : 1.;
  float fr = pow(1. - abs(dot(N, V)), 3.);
  float rim = kind < .5 ? smoothstep(.8, 1., uv.y) : 0.; gRim = rim;
  float L = uAmb + (1. - uAmb) * (d * .75 + wrapd * wrapd * .45);
  float lum = L * base * ao; vec3 deep = col * col / max(max(col.r, max(col.g, col.b)), .02); vec3 c = mix(deep, col, smoothstep(.25, 1.05, lum)) * lum * mix(uLight.x, uLight.y, glyph);
  c += deep * back * uLight.w * base * ao * mix(.35, 1., glyph);
  c += mix(col, uRimC, .22) * (rim * .8 + fr * .6) * uLight.z * ao * mix(.22, 1., glyph);
  vec3 H = normalize(uKey + V); c += (col * .5 + .5) * pow(max(dot(N, H), 0.), 24.) * uSheen * ao;
  if (uLampK > 0.) { vec3 l = uLamp.xyz - wp; float q = dot(l, l); l /= sqrt(q); float s = max(dot(N, l), 0.); float g = pow(1. - abs(dot(N, V)), 2.); c = mix(c, col * (s * s * 1.6 + g * s * 2.5 + rim * s * 2.2) * uLamp.w / (.35 + q) * ao, uLampK); }
  if (uWaveK > 0.) { float w = exp(-pow((op.y * .6 + op.x * .55 - uWave) * 3.2, 2.)); c *= 1. + w * uWaveK * mix(.6, 1.6, glyph); }
  c *= 1. + F2.w * mix(.5, 1., glyph);
  return c * exp(-uFogD * max(0., length(cameraPosition - wp) - 6.));
}`;

export const SOLID_VS = SURF + COLOR + /* glsl */ `
in vec3 position; in float aId; out vec3 vC; out vec2 vUV; out float vK, vS; out vec3 vO;
void main(){
  loadPetal(aId); vec2 uv = position.xy; vec3 p, du, dv, n; frame(uv, p, du, dv, n);
  vec3 op = p; p = wind(p); vec4 w = modelMatrix * vec4(p, 1.); vec3 wn = normalize(mat3(modelMatrix) * n);
  float side = dot(wn, cameraPosition - w.xyz); vC = shade(petalColor(uv, side), wn, w.xyz, op, uv, 0.);
  vUV = uv; vK = F2.y * (1. - step(.02, F4.y)); vS = max(uScatter, uExit); vO = op * 9. + T0.w * 30.;
  gl_Position = projectionMatrix * viewMatrix * w; if (F2.y <= .002 || F0.w <= .0001) gl_Position = vec4(2., 2., 2., 1.);
}`;
export const SOLID_FS = /* glsl */ `precision highp float; in vec3 vC; in vec2 vUV; in float vK, vS; in vec3 vO; out vec4 o; uniform float uAlpha;
${NOISE}
void main(){ float r = vn(vO); if (vUV.y > vK * 1.05 + (r - .5) * .12 * step(vK, .98)) discard; if (vS > .001 && r < vS * 2.6 + .05) discard; o = vec4(vC, uAlpha); }`;

export const GLYPH_VS = SURF + COLOR + /* glsl */ `
in vec3 position; in vec3 aP; in vec4 aM; // aP: petal id, u, v. aM: glyph, size, random, row direction
out vec2 vQ; out vec3 vC; flat out float vCell, vPx; out float vA;
uniform float uUnit, uLoose;
void main(){
  loadPetal(aP.x); vec2 uv = aP.yz; vec3 p, du, dv, n; frame(uv, p, du, dv, n); vec3 r = h31(aP.x * 7.13 + aM.z * 255. + uv.x * 91.7 + uv.y * 37.3);
  float rv = clamp((F2.y * 1.18 - mix(uv.y, r.x, .3)) * 7., 0., 1.);
  bool al = aM.w > 127.5; float cell = aM.x; vec3 op = p; vec3 T = normalize(al ? dv : du); r = mix(h31(aP.x * 3.17 + 5.), r, uLoose);
  p = wind(p);
  p = scatterP(p, r, uScatter, uScatterMode, uTime); p = scatterP(p, r.yzx, uExit, uExitMode, uTime);
  vec4 w = modelMatrix * vec4(p, 1.); mat3 M = mat3(modelMatrix); vec3 N = normalize(M * n), V = normalize(cameraPosition - w.xyz); T = normalize(M * T);
  if (F4.y > .001 && T0.y < 3.5) { float q = fract(T3.z * .82 + uv.x * .05 + uv.y * .11 + T0.w * .05); float k = clamp(F4.y * 1.7 - (1. - q) * .7, 0., 1.); k = k * k * (3. - 2. * k); vec3 l = vec3((q - .5) * 7.5, F0.y + sin(q * 9. + F4.z) * .16, F0.z + .5); vec4 lw = modelMatrix * vec4(l, 1.); w = mix(w, lw, k); N = normalize(mix(N, V, k)); T = normalize(mix(T, vec3(1., 0., 0.), k)); }
  float side = dot(N, V); vec3 c = shade(petalColor(uv, side), N, w.xyz, op, uv, 1.); if (side < 0.) N = -N;
  float loose = clamp(max(uScatter, uExit) * 2., 0., 1.);
  N = normalize(mix(N, V, .22 + .7 * loose)); vec3 X = normalize(T - N * dot(T, N)), Y = cross(N, X);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); if (dot(al ? X : Y, up) < 0.) { X = -X; Y = -Y; cell = mod(aM.w + .5, 128.) - .5; }
  float s = aM.y * uUnit * uGlyphScale * length(M[0]) * min(F0.w > 0. ? 1. : 0., 1.) * rv * mix(1., .75, loose);
  float dist = length(cameraPosition - w.xyz); vPx = s * uPxH / dist;
  float tw = pow(max(0., sin(r.z * 90. + uTime * (1. + r.y * 2.) + dot(V, vec3(17., 11., 5.)) * 3.)), 24.) * step(r.x, .5);
  c *= .82 + r.y * .36; c += (c + .25 * uRimC) * tw * uGlint; c *= 1. + loose * .6;
  float edge = 1. - rv; c *= 1. + edge * 2.;
  vC = c; vCell = cell; vQ = position.xy + .5; vA = 1.;
  w.xyz += (X * position.x - Y * position.y) * s + N * s * .28; vQ.y = position.y + .5;
  gl_Position = projectionMatrix * viewMatrix * w; if (rv <= .01 || vPx < .35 || dist < .12) gl_Position = vec4(2., 2., 2., 1.);
}`;
export const GLYPH_FS = /* glsl */ `precision highp float; precision highp sampler2D; in vec2 vQ; in vec3 vC; flat in float vCell, vPx; in float vA; out vec4 o; uniform float uBold;
${GLYPH_FRAG}
void main(){ float a = glyphAlpha(vCell, vQ, vPx, uBold) * vA; if (a < .12) discard; o = vec4(vC, a); }`;
