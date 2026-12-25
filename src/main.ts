import './style.css';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Engine } from './core/engine';
import { env } from './core/env';
import { buildAtlas } from './core/glyphs';
import { pickQuality } from './core/quality';
import { Story } from './story/story';
import { clamp } from './core/rng';

gsap.registerPlugin(ScrollTrigger, SplitText); ScrollTrigger.config({ ignoreMobileResize: true }); gsap.ticker.lagSmoothing(0);
const TOTAL = 86.2, $ = <T extends HTMLElement>(s: string) => document.querySelector(s) as T;
const canvas = $<HTMLCanvasElement>('#c'), page = $('#page'), dialog = $<HTMLDialogElement>('#note'), read = $<HTMLButtonElement>('#read');
const q = pickQuality(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches || (import.meta.env.DEV && location.search.includes('calm')), portrait = innerWidth / innerHeight < 0.8, touch = matchMedia('(pointer: coarse)').matches;
/** Pixels of page per unit of story: shorter on a phone, where a thumb travels less. */
const unit = () => Math.max(420, canvas.clientHeight) * (portrait ? 0.62 : 0.74);
let fixedH = 0; const setHeight = () => { fixedH = TOTAL * unit() + canvas.clientHeight; page.style.height = fixedH + 'px'; }; setHeight();
const eng = new Engine(canvas, q), story = new Story(eng, q, portrait, calm), pos = { u: 0 }; let scale = 1, ready = false, lost = false, override: number | null = null;
eng.camera.fov = portrait ? 34 : 30;
const size = () => eng.resize(canvas.clientWidth, canvas.clientHeight, q.dpr * scale);

/**
 * Frame governor: resolution goes first, never the flowers.
 * A phone in Low Power Mode is held at 30 fps by the system, and fewer pixels cannot change that. So when the lowest step
 * is not clearly faster than the full one, sharpness comes back and stays until frames get much slower still.
 */
const gov = { sum: 0, n: 0, good: 0, steps: [1, 0.85, 0.74, 0.64], i: 0, skip: 90, max: 0, from: 0, hold: 0 };
const govern = (ms: number) => {
  if (gov.skip-- > 0 || ms > 250) return; gov.sum += ms; if (++gov.n < 45) return;
  const a = gov.sum / gov.n, last = gov.steps.length - 1; gov.sum = gov.n = 0;
  if (gov.hold && a < gov.hold * 1.4) return;
  if (gov.i === last && gov.from && a > gov.from * 0.85) { gov.i = 0; gov.hold = a; gov.from = 0; }
  else if (a > 19.5 && gov.i < last) { if (!gov.i) gov.from = a; gov.hold = 0; gov.i++; gov.good = 0; }
  else if (a < 17.4 && gov.i > gov.max && ++gov.good > 10) { gov.i--; gov.good = 0; gov.max = gov.i + 1; gov.from = 0; }
  else return;
  scale = gov.steps[gov.i]; gov.skip = 20; size();
};

/**
 * Safari and Chrome bring their bar back at the end of the page: the finale makes room for it.
 * Below the end of the page Safari paints only the page colour, so on a phone the picture melts into that colour and no edge is seen.
 */
const NIGHT = [5, 4, 7], SNOW = [13, 18, 32]; let bar = 0, tint = ''; const makeRoom = (u: number, dt: number) => { const vv = window.visualViewport, H = canvas.clientHeight, seen = vv ? vv.height * vv.scale : innerHeight, hid = portrait && touch ? Math.min(0.16, Math.max(0, 1 - seen / H)) : 0; bar += (hid - bar) * (1 - Math.exp(-dt * 7)); const k = Math.min(1, Math.max(0, (u - 79.6) / 2.4)); const phone = portrait && touch ? 1 : 0; eng.bar = (bar + 0.035 * phone) * k * k * (3 - 2 * k); eng.melt.set(bar, phone);
  const c = NIGHT.map((n, i) => Math.round(n + (SNOW[i] - n) * k * phone)), css = `rgb(${c})`; if (css !== tint) { tint = css; eng.page.set(c[0], c[1], c[2]).divideScalar(255); if (phone) document.documentElement.style.background = css; } };
const pt = { x: 0, y: 0, tx: 0, ty: 0, gust: 0 };
const frame = (_t: number, ms: number) => {
  if (lost || document.hidden || !ready) return; const dt = Math.min(0.05, ms / 1000); govern(ms); const k = 1 - Math.exp(-dt * 4); pt.x += (pt.tx - pt.x) * k; pt.y += (pt.ty - pt.y) * k; pt.gust *= Math.exp(-dt * 1.4); env.uPointer.value.set(pt.x, pt.y, 0);
  makeRoom(override ?? pos.u, dt);
  draw(override ?? pos.u, (window as any).__still ? 0 : dt);
};
const draw = (u: number, dt: number) => { story.update(u, dt); env.uWind.value += pt.gust; eng.render(); const n = story.active(u); if (n !== act) { if (act && story.spin[act]) { gsap.killTweensOf(story.spin, String(act)); story.spin[act] = 0; } act = n; read.disabled = !n; } };
let act = 0;

/** Words are built from separate letters and follow the same story clock. */
function words() {
  document.querySelectorAll<HTMLElement>('.t').forEach((el, j) => {
    const a = +el.dataset.in!, b = +el.dataset.out!, ch: HTMLElement[] = []; if (el.classList.contains('t-hint')) ch.push(...el.querySelectorAll<HTMLElement>('.w')); else el.querySelectorAll<HTMLElement>('.w').forEach((w) => ch.push(...(new SplitText(w, { type: 'chars', charsClass: 'ch', aria: 'none' }).chars as HTMLElement[]))); ch.forEach((c) => { const k = ({ W: -0.13, Y: -0.09, F: -0.05 } as any)[c.textContent || '']; if (k) c.style.marginRight = k + 'em'; }); const tl = story.tl, n = ch.length, odd = j % 2;
    if (a >= 0) { tl.set(el, { visibility: 'visible' }, a); tl.fromTo(ch, calm ? { opacity: 0 } : { opacity: 0, yPercent: odd ? 70 : -60, rotationX: odd ? -70 : 60, z: -120 }, { opacity: 1, yPercent: 0, rotationX: 0, z: 0, duration: 0.5, ease: 'power2.out', stagger: { each: 0.35 / n, from: odd ? 'start' : 'end' }, immediateRender: true }, a); }
    if (b < 900) { tl.fromTo(ch, { opacity: 1, xPercent: 0, yPercent: 0, rotationZ: 0 }, { opacity: 0, xPercent: (i: number) => (calm ? 0 : Math.sin(i * 2.4) * 60), yPercent: (i: number) => (calm ? 0 : -50 - ((i * 37) % 60)), rotationZ: (i: number) => (calm ? 0 : Math.sin(i * 5) * 24), duration: 0.45, ease: 'power1.in', stagger: 0.25 / n, immediateRender: false }, b); tl.set(el, { visibility: 'hidden' }, b + 0.75); }
  });
}

const v = new THREE.Vector3(), mid = new THREE.Vector3();
const toScreen = (o: THREE.Object3D, dx = 0, dy = 0) => { o.updateWorldMatrix(true, false); v.set(dx, dy, 0).applyMatrix4(o.matrixWorld).project(eng.camera); return { x: (v.x * 0.5 + 0.5) * canvas.clientWidth, y: (0.5 - v.y * 0.5) * canvas.clientHeight }; };
let lastFocus: HTMLElement | null = null;
function openNote(n: number) {
  const s = story.b[n].note.s, card = dialog.querySelector('.card') as HTMLElement, p = dialog.querySelector('p')!, c = story.b[n].note.card, at = toScreen(c); p.textContent = s.text; dialog.style.setProperty('--paper', s.paper); dialog.style.setProperty('--ink', s.ink); dialog.style.setProperty('--line', s.edge); lastFocus = document.activeElement as HTMLElement; dialog.showModal(); openAt = scrollY;
  gsap.killTweensOf(card); gsap.fromTo(card, calm ? { opacity: 0 } : { x: at.x - innerWidth / 2, y: at.y - innerHeight / 2, scale: 0.16, rotation: -34, rotationY: 80, transformPerspective: 900, opacity: 1 }, { x: 0, y: 0, scale: 1, rotation: -2, rotationY: 0, opacity: 1, duration: calm ? 0.2 : 0.8, ease: 'power3.out' });
}
let openAt = 0; const closeNote = () => { if (!dialog.open || dialog.dataset.c) return; dialog.dataset.c = '1'; gsap.to(dialog.querySelector('.card'), { scale: 0.7, y: 60, rotation: 5, opacity: 0, duration: 0.28, ease: 'power2.in', onComplete: () => { delete dialog.dataset.c; dialog.close(); lastFocus?.blur?.(); } }); };
dialog.addEventListener('click', closeNote); dialog.addEventListener('cancel', (e) => { e.preventDefault(); closeNote(); }); addEventListener('scroll', () => { if (dialog.open && Math.abs(scrollY - openAt) > 90) closeNote(); }, { passive: true }); read.addEventListener('click', () => act && openNote(act));

/** Tap scatters and gathers, a sideways drag turns, a vertical drag stays an ordinary page scroll. */
function input() {
  let id = -1, x0 = 0, y0 = 0, lx = 0, t0 = 0, drag = false, vx = 0, n = 0, base = 0;
  addEventListener('pointerdown', (e) => { if (dialog.open || (e.target as HTMLElement).closest('button,dialog') || !e.isPrimary) return; id = e.pointerId; x0 = lx = e.clientX; y0 = e.clientY; t0 = performance.now(); drag = false; vx = 0; n = act; if (n) { base = story.spin[n] || 0; gsap.killTweensOf(story.spin, String(n)); } });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') { const tx = (e.clientX / innerWidth) * 2 - 1; pt.gust = Math.min(1.2, pt.gust + Math.abs(tx - pt.tx) * 0.8); pt.tx = tx; pt.ty = 1 - (e.clientY / innerHeight) * 2; }
    if (e.pointerId !== id || !n) return; const dx = e.clientX - x0, dy = e.clientY - y0; if (!drag && Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(dy) * 1.4) { drag = true; x0 = e.clientX; } if (drag) { story.spin[n] = base + (e.clientX - x0) * 0.0085; vx = vx * 0.6 + (e.clientX - lx) * 0.4; } lx = e.clientX;
  });
  const up = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; if (drag && n) { const end = story.spin[n] + vx * 0.09; gsap.to(story.spin, { [n]: end, duration: 1.4, ease: 'power3.out' }); gsap.to(story.spin, { [n]: Math.round(end / (Math.PI * 2)) * Math.PI * 2, duration: 2.6, delay: 2.4, ease: 'sine.inOut' }); return; }
    if (e.type === 'pointercancel' || !n || performance.now() - t0 > 450 || Math.hypot(e.clientX - x0, e.clientY - y0) > 10 || n !== act) return; const b = story.b[n], g = b.note.card.geometry; if (!g.boundingBox) g.computeBoundingBox(); g.boundingBox!.getCenter(mid); const c = toScreen(b.note.card, mid.x, mid.y), o = toScreen(b.group), top = toScreen(b.group, 0, b.box.top), pxu = Math.abs(o.y - top.y) / b.box.top; if (b.note.group.visible && Math.hypot(c.x - e.clientX, (c.y - e.clientY) * 1.3) < Math.max(40, b.note.w * 0.62 * pxu)) return openNote(n);
    if (Math.abs(e.clientX - o.x) < b.box.w * 0.52 * pxu && e.clientY > top.y - 20 && e.clientY < o.y - b.box.bottom * pxu) { gsap.killTweensOf(b, 'tap'); gsap.timeline().to(b, { tap: calm ? 0.2 : portrait ? 0.34 : 0.5, duration: 0.95, ease: 'power2.out' }).to(b, { tap: 0, duration: 1.7, ease: 'power2.inOut' }); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
}

canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; }); canvas.addEventListener('webglcontextrestored', () => { lost = false; gov.skip = 60; story.field.recapture(eng); size(); });
(async () => {
  size(); await Promise.all([document.fonts.load('40px "La Belle Aurore"'), document.fonts.load('500 40px "Bodoni Moda"'), document.fonts.load('italic 400 40px "Bodoni Moda"'), document.fonts.load('italic 700 40px "Bodoni Moda"'), document.fonts.load('700 40px "Bodoni Moda"')]); env.uAtlas.value = await buildAtlas();
  const title = $('.t-title'); title.style.visibility = 'visible'; let shown = 0, last = performance.now(), done = false, goal = 0;
  // The loader is the envelope itself: it is woven out of words while the garden is being grown.
  const weave = () => { if (done) return; const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; shown += (goal - shown) * (1 - Math.exp(-dt * 7)); story.letter.s.weave = shown; title.style.opacity = String(0.15 + 0.85 * shown); story.update(0, dt); story.onlyLetter(() => eng.render()); };
  await story.build(async (k) => { goal = Math.max(0.04, k); weave(); await new Promise((r) => requestAnimationFrame(r)); });
  goal = 1; done = true; words(); story.tl.progress(1).progress(0);
  const tw = gsap.fromTo(pos, { u: 0 }, { u: TOTAL, ease: 'none', scrollTrigger: { trigger: page, start: 'top top', end: () => '+=' + TOTAL * unit(), scrub: calm ? true : touch ? 0.25 : 0.6, invalidateOnRefresh: true } }), stg = tw.scrollTrigger!, settle = () => { if (!calm) stg.getTween?.()?.progress?.(1); }; stg.update(); settle(); pos.u = stg.progress * TOTAL;
  const back = sessionStorage.getItem('ny-u'); if (back) { sessionStorage.removeItem('ny-u'); scrollTo(0, +back * unit()); ScrollTrigger.update(); settle(); pos.u = +back; }
  // Whatever is still unwoven is finished in motion, never in one jump.
  const from = shown, op = 0.15 + 0.85 * shown, rest = { k: 0 }, lit = () => { story.letter.s.weave = from + (1 - from) * rest.k; story.intro = rest.k; title.style.opacity = rest.k < 1 ? String(op + (1 - op) * rest.k) : ''; }; lit(); gsap.to(rest, { k: 1, duration: 0.5 + 0.9 * (1 - from), ease: 'sine.inOut', onUpdate: lit });
  ready = true; input(); gsap.ticker.add(frame); document.documentElement.classList.add('ready');
  let w = innerWidth, h = innerHeight, to = 0; addEventListener('resize', () => { if (touch && innerWidth === w) return; const p = stg.progress, ch = innerWidth !== w || innerHeight !== h; w = innerWidth; h = innerHeight; if (!ch) return; setHeight(); size(); ScrollTrigger.refresh(); scrollTo(0, p * TOTAL * unit()); gov.skip = 40; clearTimeout(to); to = window.setTimeout(() => { if (w / h < 0.8 !== portrait && !(window as any).__still) { sessionStorage.setItem('ny-u', String(p * TOTAL)); location.reload(); } }, 700); });
  if (import.meta.env.DEV) (window as any).ny = { story, eng, pos, gov, q, THREE, set u(x: number | null) { override = x; }, draw, size, unit,
    /** Renders exact story positions and posts them for frame sheets. */
    async shots(name: string, us: number[], W?: number, H?: number, d = 1.5) { ready = false; const ow = canvas.style.cssText; if (W && H) { canvas.style.width = W + 'px'; canvas.style.height = H + 'px'; eng.resize(W, H, d); } for (let i = 0; i < us.length; i++) { story.time = 10 + us[i] * 0.7; draw(us[i], 0); const b: Blob = await new Promise((r) => canvas.toBlob((x) => r(x!), 'image/jpeg', 0.9)); await fetch(`/__cap?name=${name}-${String(i).padStart(2, '0')}.jpg`, { method: 'POST', body: b }); } canvas.style.cssText = ow; size(); ready = true; return us.length; } };
  void clamp;
})();
