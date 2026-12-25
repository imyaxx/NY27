import * as THREE from 'three';
import { Flora } from '../flora/flora';
import { Cloth } from '../craft/cloth';
import { Note } from '../craft/note';
import { Motes, Threads, type Mote, type Thread } from '../craft/light';
import type { Quality } from '../core/quality';
import { ss, seg, clamp } from '../core/rng';

/** What the story tells a bouquet. All values come from scroll, except time and touch. */
export interface BState { birth: number; exit: number; wave: number; time: number }
export abstract class Bouquet {
  group = new THREE.Group(); inner = new THREE.Group(); flora: Flora; cloths: Cloth[] = []; note: Note; extra: THREE.Object3D[] = []; motes: Motes[] = []; threads: Threads[] = []; glow = '#200818';
  s: BState = { birth: 0, exit: 0, wave: 0, time: 0 }; spin = 0; tap = 0; pointer = new THREE.Vector2(); ready = false;
  abstract readonly name: string; abstract readonly text: string;
  /** approximate framing box, waist at the origin */ box = { w: 2.5, top: 1.95, bottom: -1.15 };
  constructor(public q: Quality) { this.group.add(this.inner); }
  abstract make(): void;
  /** Writes flowers and cloth for birth progress b. Must be a pure function of its arguments. */
  abstract pose(b: number, t: number): void;
  build() { this.make(); this.flora?.build(); if (this.flora) this.inner.add(this.flora.group); this.cloths.forEach((c) => { c.build(); this.inner.add(c.group); }); if (this.note) this.inner.add(this.note.group); this.extra.forEach((e) => this.inner.add(e)); this.motes.forEach((m) => this.inner.add(m.mesh)); this.threads.forEach((m) => this.inner.add(m.mesh)); this.ready = true; return this; }
  cloth(seed: number, look = {}) { const c = new Cloth(this.q, seed, look); this.cloths.push(c); return c; }
  addMotes(l: Mote[], o = {}) { const m = new Motes(l, o); this.motes.push(m); return m; }
  addThreads(l: Thread[], o = {}) { const m = new Threads(l, o); this.threads.push(m); return m; }
  update() {
    if (!this.ready || !this.group.visible) return; const { birth, exit, time } = this.s; this.inner.rotation.y = this.spin;
    if (this.flora) { this.flora.resetHeads(); this.flora.u.uScatter.value = this.tap; this.flora.u.uExit.value = exit; }
    for (const c of this.cloths) { c.u.uScatter.value = this.tap; c.u.uExit.value = clamp(exit * 1.25 - 0.25); }
    for (const m of this.motes) { m.u.uScatter.value = this.tap; m.u.uExit.value = exit; } for (const m of this.threads) m.u.uPull.value = Math.max(this.tap, exit);
    this.pose(birth, time); this.flora?.push(); if (this.note) this.note.update(this.noteGrow(birth), time, clamp(Math.max(this.tap * 1.6, exit * 2)));
  }
  noteGrow(b: number) { return ss(0.86, 1, b); }
  glyphCount() { return (this.flora?.count() || 0) + this.cloths.reduce((a, c) => a + c.count(), 0); }
  /** k: 0..1 share of characters, for distance. */
  lod(k: number) { const f = (m: THREE.Mesh) => { if (!m) return; const g = m.geometry as THREE.InstancedBufferGeometry; (g as any).full ??= g.instanceCount; g.instanceCount = Math.ceil((g as any).full * k); }; f(this.flora?.glyphs); this.cloths.forEach((c) => f(c.glyphs)); const s = Math.min(2.6, 1 / Math.sqrt(k)); if (this.flora) this.flora.u.uGlyphScale = { value: s }; }
  dispose() { this.flora?.dispose(); this.cloths.forEach((c) => c.dispose()); this.note?.dispose(); [...this.extra, ...this.motes.map((m) => m.mesh), ...this.threads.map((m) => m.mesh)].forEach((e) => e.traverse((o: any) => { o.geometry?.dispose(); o.material?.dispose?.(); })); this.ready = false; this.group.clear(); this.inner.clear(); }
}
export { ss, seg, clamp };

export * from './kit';
