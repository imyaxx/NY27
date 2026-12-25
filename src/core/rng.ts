/** Small seeded generator, so every load builds exactly the same flowers. */
export function rng(seed: number) {
  let a = (seed * 2654435761) >>> 0 || 1;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const f = next as Rng;
  f.range = (a, b) => a + (b - a) * next();
  f.sym = (v) => (next() * 2 - 1) * v;
  f.pick = (l) => l[Math.floor(next() * l.length)];
  return f;
}
export interface Rng { (): number; range(a: number, b: number): number; sym(v: number): number; pick<T>(l: T[]): T }
export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const seg = (a: number, b: number, x: number) => clamp((x - a) / (b - a));
export const TAU = Math.PI * 2;
export const GOLD = Math.PI * (3 - Math.sqrt(5));
/** Ease with a soft overshoot. */
export const back = (t: number, s = 1.4) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
export const outCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const inCubic = (t: number) => Math.pow(clamp(t), 3);
