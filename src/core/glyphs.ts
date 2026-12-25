import * as THREE from 'three';

/** One signed distance atlas for every character on the site, built in the browser. */
const CELL = 64, COLS = 16, ROWS = 8, PAD = 9;
export const DOT = 0, STAR = 1, HEART = 2, DASH = 3, FLAKE = 4, PETAL = 5, RING = 6, SQUARE = 7;
export const glyphIndex = (ch: string) => {
  const c = ch.charCodeAt(0);
  return c > 32 && c < 127 ? c - 32 + 8 : DOT;
};

function edt1d(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array) {
  let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s = 0;
    do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
    k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
  }
  k = 0;
  for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = q - v[k]; d[q] = r * r + f[v[k]]; }
}
function edt(g: Float64Array, w: number, h: number) {
  const n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; edt1d(f, h, d, v, z); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; edt1d(f, w, d, v, z); for (let x = 0; x < w; x++) g[y * w + x] = d[x]; }
}

export async function buildAtlas(): Promise<THREE.DataTexture> {
  await document.fonts.load('600 40px "Martian Mono"');
  const cv = document.createElement('canvas'); cv.width = cv.height = CELL;
  const c = cv.getContext('2d', { willReadFrequently: true })!;
  const W = CELL * COLS, H = CELL * ROWS, out = new Uint8Array(W * H);
  const m = CELL / 2;
  const special: Record<number, () => void> = {
    [DOT]: () => { c.beginPath(); c.arc(m, m, 17, 0, 7); c.fill(); },
    [STAR]: () => {
      c.beginPath();
      for (let i = 0; i < 8; i++) { const r = i % 2 ? 4.5 : 27, a = (i * Math.PI) / 4; c.lineTo(m + Math.sin(a) * r, m - Math.cos(a) * r); }
      c.closePath(); c.fill();
    },
    [HEART]: () => { c.beginPath(); c.moveTo(m, m + 19); c.bezierCurveTo(m - 38, m - 6, m - 16, m - 30, m, m - 9); c.bezierCurveTo(m + 16, m - 30, m + 38, m - 6, m, m + 19); c.fill(); },
    [DASH]: () => { c.beginPath(); c.ellipse(m, m, 25, 4.5, 0, 0, 7); c.fill(); },
    [FLAKE]: () => {
      c.lineWidth = 5; c.lineCap = 'round';
      for (let i = 0; i < 6; i++) { c.save(); c.translate(m, m); c.rotate((i * Math.PI) / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -22); c.moveTo(-7, -20); c.lineTo(0, -13); c.lineTo(7, -20); c.stroke(); c.restore(); }
    },
    [PETAL]: () => { c.beginPath(); c.moveTo(m, m + 22); c.bezierCurveTo(m - 26, m + 2, m - 18, m - 24, m - 4, m - 20); c.lineTo(m, m - 14); c.lineTo(m + 4, m - 20); c.bezierCurveTo(m + 18, m - 24, m + 26, m + 2, m, m + 22); c.fill(); },
    [RING]: () => { c.lineWidth = 6; c.beginPath(); c.arc(m, m, 16, 0, 7); c.stroke(); },
    [SQUARE]: () => c.fillRect(m - 17, m - 17, 34, 34),
  };
  for (let i = 0; i < COLS * ROWS; i++) {
    c.clearRect(0, 0, CELL, CELL); c.fillStyle = c.strokeStyle = '#fff';
    if (i < 8) special[i]();
    else {
      c.font = '600 47px "Martian Mono"'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      c.fillText(String.fromCharCode(i - 8 + 32), m, m + 15);
    }
    const px = c.getImageData(0, 0, CELL, CELL).data, a = new Float64Array(CELL * CELL), b = new Float64Array(CELL * CELL);
    for (let k = 0; k < a.length; k++) {
      const v = px[k * 4 + 3] / 255;
      a[k] = v >= 1 ? 0 : v <= 0 ? 1e20 : Math.max(0, 0.5 - v) ** 2;
      b[k] = v <= 0 ? 0 : v >= 1 ? 1e20 : Math.max(0, v - 0.5) ** 2;
    }
    edt(a, CELL, CELL); edt(b, CELL, CELL);
    const ox = (i % COLS) * CELL, oy = Math.floor(i / COLS) * CELL;
    for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
      const k = y * CELL + x, d = Math.sqrt(b[k]) - Math.sqrt(a[k]);
      out[(oy + y) * W + ox + x] = Math.max(0, Math.min(255, Math.round(127.5 + (d / PAD) * 127.5)));
    }
  }
  const t = new THREE.DataTexture(out, W, H, THREE.RedFormat, THREE.UnsignedByteType);
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  t.unpackAlignment = 1;
  return t;
}

/** Shared by every glyph fragment shader. vCell: atlas cell, vQ: 0..1 inside the quad, vPx: size on screen in pixels. */
export const GLYPH_FRAG = /* glsl */ `
uniform sampler2D uAtlas;
float glyphAlpha(float cell, vec2 q, float px, float bold){
  vec2 c = vec2(mod(cell + .5, 16.) - .5, floor((cell + .5) / 16.));
  vec2 uv = (c + clamp(q, .02, .98)) / vec2(16., 8.);
  float lod = max(0., log2(64. / max(px, 1.)) - .7);
  float d = textureLod(uAtlas, uv, min(lod, 3.)).r - .5 + bold;
  float w = clamp(2. / max(px, 1.), .02, .5); // an edge about one pixel wide, so coverage has no visible dither
  float a = smoothstep(-w, w, d);
  float dotA = smoothstep(.5, .28, length(q - .5));
  return mix(dotA * .8, a, smoothstep(4., 8., px));
}`;
