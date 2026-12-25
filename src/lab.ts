// Development page: one bouquet at a time, any birth value and angle, frame sheets posted to /captures.
import './fonts.css';
import * as THREE from 'three';
import { Engine } from './core/engine';
import { env } from './core/env';
import { buildAtlas } from './core/glyphs';
import { pickQuality } from './core/quality';
import { BOUQUETS } from './bouquets';

import { Figure, gallop, loadModel, stand, WOLF, MOROZ, SNOW, SLEIGH } from './world/figure';
import { Tree } from './world/tree';

const q = pickQuality(), eng = new Engine(document.getElementById('c') as HTMLCanvasElement, q);
const st = { b: 1, birth: 1, exit: 0, wave: 0, tap: 0, az: 0, el: 0.1, d: 1, time: 3, w: 0, h: 0, deco: 1, star: 1, garland: 1, gifts: 1, d2: 1 } as any;
let cur: any; const mods: any = {};
const OBJ: Record<string, () => any> = {
  tree: () => { const t = new Tree(q); return { group: t.group, box: { w: 5.6, top: 7.6, bottom: -0.3 }, glow: '#04140c', update() { Object.assign(t.s, { grow: st.birth, deco: st.deco, star: st.star, garland: st.garland, gifts: st.gifts }); t.update(st.time); t.group.rotation.y = (this as any).spin; }, dispose() {}, glyphCount: () => t.body.count() }; },
  wolf: () => { const f = new Figure(mods.wolf, q, WOLF); return { group: f.group, box: { w: 2.8, top: 1.7, bottom: -0.1 }, glow: '#060c1c', update() { gallop(f, st.wave, st.exit, st.time); f.u.uForm.value = st.birth; f.group.rotation.y = cur.spin; }, dispose() {}, glyphCount: () => 0 }; },
  ...Object.fromEntries(([['moroz', MOROZ, 2.6], ['snegurochka', SNOW, 2.3]] as any[]).map(([n, sk, h]) => [n, () => { const f = new Figure(mods[n], q, sk); f.u.uLamp.value.set(...(n === 'moroz' ? [-0.55, 2.27, 0.42] : [0.46, 2.0, 0.37]) as [number, number, number], 0.5); return { group: f.group, box: { w: 1.7, top: h * st.d2, bottom: st.d2 < 1 ? 1.0 : -0.1 }, glow: '#0a0c1c', update() { stand(f, st.time, st.exit); f.u.uForm.value = st.birth; f.group.rotation.y = cur.spin; }, dispose() {}, glyphCount: () => 0 }; }])),
  sleigh: () => { const f = new Figure(mods.sleigh, q, SLEIGH); return { group: f.group, box: { w: 3.6, top: 2.4, bottom: -0.1 }, glow: '#140408', update() { f.group.rotation.y = cur.spin; }, dispose() {}, glyphCount: () => 0 }; },
};
const load = (n: any) => { cur?.dispose(); if (cur) eng.scene.remove(cur.group); const t = performance.now(); cur = OBJ[n] ? OBJ[n]() : new BOUQUETS[n](q).build(); cur.s ??= {}; eng.scene.add(cur.group); console.info('built', n, cur.glyphCount(), Math.round(performance.now() - t) + 'ms'); };
const frame = () => {
  env.uTime.value = st.time; Object.assign(cur.s, { birth: st.birth, exit: st.exit, wave: st.wave, time: st.time }); cur.tap = st.tap; cur.spin = st.az; cur.update();
  const { w, top, bottom } = cur.box, cy = (top + bottom) / 2, t = Math.tan((eng.camera.fov * Math.PI) / 360), D = Math.max((top - bottom) / 2 / t, w / 2 / t / eng.camera.aspect) * 1.12 * st.d + 0.6;
  eng.camera.position.set(0, cy + Math.sin(st.el) * D, Math.cos(st.el) * D); eng.camera.lookAt(0, cy, 0);
  const g = new THREE.Color(cur.glow); eng.look.glowA.value.copy(g); eng.look.posA.value.set(0.5, 0.58, 0.55); eng.render();
};
const size = (w: number, h: number, d = q.dpr) => eng.resize(w, h, d);
const wait = () => new Promise((r) => setTimeout(r, 0));
const lab = {
  st, load, frame, eng, get cur() { return cur; },
  /** states: list of overrides. Renders each at w x h and posts it. */
  async shots(name: string, states: any[], w = 756, h = 860, d = 2) {
    const save = { ...st }; size(w, h, d); const out: string[] = [];
    for (let i = 0; i < states.length; i++) { if (states[i].b && states[i].b !== st.b) { st.b = states[i].b; load(st.b); } const cb = st.b; Object.assign(st, save, states[i], { b: cb }); frame(); const bl: Blob = await new Promise((r) => eng.canvas.toBlob((x) => r(x), 'image/jpeg', 0.92)); await fetch(`/__cap?name=${name}-${String(i).padStart(2, '0')}.jpg`, { method: 'POST', body: bl }); out.push(name + i); }
    Object.assign(st, save); size(innerWidth, innerHeight); return out.length;
  },
  bench(n = 60) { const gl = eng.renderer.getContext() as WebGL2RenderingContext, px = new Uint8Array(4), t = performance.now(); for (let i = 0; i < n; i++) { st.time += 0.016; frame(); } gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return ((performance.now() - t) / n).toFixed(2) + ' ms, tris ' + eng.renderer.info.render.triangles; },
};
(window as any).lab = lab;
(async () => {
  await document.fonts.load('40px "La Belle Aurore"'); env.uAtlas.value = await buildAtlas(); size(innerWidth, innerHeight);
  const p = new URLSearchParams(location.search); st.b = p.get('o') || +(p.get('b') || 1); for (const n of ['wolf', 'moroz', 'snegurochka', 'sleigh']) mods[n] = await loadModel(n); load(st.b); (window as any).ready = true;
  const loop = () => { if (!(window as any).hold) { st.time += 0.016; frame(); } requestAnimationFrame(loop); }; loop(); await wait();
})();
addEventListener('resize', () => size(innerWidth, innerHeight));
