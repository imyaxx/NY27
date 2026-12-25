# Progress

Updated 2026-12-25. The whole story is built and runs from the letter to the finale on desktop and phone layouts.

## Where things are
- `src/story/story.ts`: stations of all bouquets (`DESK`, `PHONE`), carriers between scenes, the one master timeline, camera.
- `src/bouquets/`: 16 bouquets. `src/world/`: letter, tree, figures, sleigh, snow, field, flower words. `src/craft/`: cloth, wraps, notes, light, streams. `src/core/`: renderer, glyph atlas, quality tiers.
- `blender/*.py`: sources of the wolf, Ded Moroz, Snegurochka and sleigh. Exports are in `public/models`.
- Evidence: `docs/evidence`. Frame sheets: `ny.shots(name, [positions], w, h, dpr)` in the dev console, then `tools/sheet.sh name cols width`.

## Run
- `npm run dev`: port 5227. `npm run build`, then `npm run preview -- --port 5228`: the production build. Both are reachable from a phone on the same Wi-Fi.
- `?q=low|mid|high` forces a quality tier. `?calm` (dev only) shows the reduced motion version.

## Live
- https://daniya-2027.vercel.app, Vercel project `daniya-2027`, published 2026-12-25 at Alikhan's request. Public by link, marked noindex.
- Source: https://github.com/imyaxx/NY27 (public). Vercel builds it with the settings in `vercel.json`; a push to `main` updates the live site.
- `reference/` (the recorded Instagram reels and stills from them) is not in the repository: it is other people's work, and the video is over GitHub's 100 MB limit. It stays on Alikhan's Mac.

## Measured on 2026-12-25 (Apple M5 Pro, 120 Hz display)
| What | Average | Worst | Frames over 25 ms |
|---|---|---|---|
| Desktop 1512x860 at 2x, high tier, 0 to 84 | 8.3 ms | 10.5 ms | 0 |
| Same, finale 84 to 86 | 9.7 ms | 17.5 ms | 0 |
| Production, phone layout 393x852 at 2x, whole page down and up | 8.33 ms | 10.4 ms | 0 |

These are frame intervals capped by the display. Render plus readback on the phone layout costs 1.1 to 3.1 ms before the finale and 3.8 to 5.1 ms in it, on this Mac. A phone is slower; that is not measured.

## Sharpness pass, 2026-12-25 (Alikhan saw a pixelated picture on his phone)
- Phone drew at 2x on a 3x screen: now up to 3x. Characters on the phone were 1.5 times larger and 2.25 times fewer: now 1.12.
- Character edges were two pixels wide, so 4 coverage samples showed as dither: now one pixel.
- The governor halved resolution for any 30 fps phone, including Low Power Mode, and kept it: now it restores sharpness when fewer pixels do not help, and never goes under 0.64. Checked with a simulated frame sequence, not on a phone.
- Render plus readback on this Mac: phone at 3x 1.6 to 3.5 ms, finale 5.1 ms (2.0M triangles). Desktop at 2x 2.5 to 6.3 ms, finale 10.6 ms (5.1M triangles), so the desktop finale may fall under 120 fps.
- Pictures: `evidence/phone-sharpness-before.jpg` (enlarged twice), `evidence/phone-sharpness-after.jpg` (3x, not enlarged).

## Safari engine on this Mac (WKWebView, macOS 27.3.1, production build, 393x852 at 2x)
- 16 positions look right (`evidence/safari-engine-phone.jpg`). No JavaScript errors or warnings.
- Whole page down and up: 16.7 ms average, 20 ms worst, at a 60 Hz cap. Load about 4.4 s.
- Synthetic touch events: a tap on the note opens it, a tap closes it, a tap on the bouquet scatters it.
- This is the same engine family as iPhone Safari, but not iOS, its address bar or a phone's GPU.

## Bugs found by checking
- The open envelope flap leaned towards the viewer and cut through the rising letter, found by Alikhan on his iPhone (fixed: it folds back behind the letter; on desktop the raised letter also stays in frame).
- Reduced motion crashed the start of the page (fixed).
- Sparks, snow and forest lights were culled and invisible (fixed).
- The last loading frame showed every object at once (fixed).
- The lamp of bouquet 14 ignored the bouquet's rotation, so it stayed dark on desktop (fixed).

## Not proven
- Any real phone. The iPhone Simulator was used later, see below.
- After a lost WebGL context the picture comes back, but the console prints harmless "object does not belong to this context" warnings.
- Rotating a phone between portrait and landscape reloads the page and returns to the same place in the story.

## iPhone Simulator pass (2026-12-25)
- iPhone 18 Pro simulator, real Safari, live site scrolled by finger from start to end: every scene passed through drew correctly (3.4 s sheet: `docs/evidence/iphone-simulator-pass.jpg`), the letter is clean, a note opens and closes on tap, a short scroll back from the end undoes the finale.
- Found: at the very end Safari brings its bottom bar back and it cut the notes of the two front bouquets. Fixed: `makeRoom` in `src/main.ts` and `Engine.bar` shrink the finale from the line of the name down while the bar is visible. Before and after: `docs/evidence/iphone-simulator-finale-bar.jpg`. Checked with the bar hidden and shown. Deployed on 2026-12-25, later replaced by the full-height picture described below.
- The simulator uses the Mac's GPU, so it says nothing about smoothness on a real iPhone.

## Opening fix and full phone test (2026-12-25)
- Found by Alikhan: on first load the right part of the envelope came late. The back was woven from left to right, and at the end of loading everything unwoven, the title, the glow and a stray butterfly appeared in one frame.
- Fixed: the back grows from the middle, both side folds come together, the seal lands last (`src/world/letter.ts`); the rest is finished by a short tween with the title and glow (`src/main.ts`, `Story.intro`); the butterfly is hidden until its flight begins. `docs/evidence/iphone-opening-before-after.jpg` (top before, bottom after).
- iPhone 18 Pro simulator, Safari, 1206x2262 canvas. Automatic scroll down, up, fast down, fast up. Before: 7080 frames, worst 20 ms. After: 3121 frames, worst 21 ms. No frame over 25 ms, no errors, no lost context, resolution never lowered. Ready in 1.5 s from a local server.
- Touch (`docs/evidence/iphone-touch.jpg`): turning, scattering, returning from the home screen, rotating to landscape and back at the same place.
- The simulator runs on the Mac's GPU: smoothness on a real iPhone is still unproven. Deployed on 2026-12-25 (`index-UNaKiIj7.js`, live file identical to `dist`); opening and finale checked on the live site in the simulator.
- Later the same day: the black strip under the picture is gone. Safari cuts anything fixed over a scrolling document above its bar, but paints a standing document down to the edge of the screen. So on touch screens the document stands still and `#pane` scrolls natively inside it (`.still` in `src/style.css`, top of `src/main.ts`); the canvas is taller than the screen, and `Engine.seen` keeps the composed frame above the bar while the same view continues behind it. This replaces `makeRoom` and the earlier attempt to melt the edge into the page colour. Side effect: Safari's bar no longer folds while scrolling. Checked in the iPhone simulator: whole page down and up, 3120 frames, worst 23 ms, no errors; turn, scatter, note open and close, rotation both ways. Desktop keeps normal page scrolling and looks the same. Not checked on a real iPhone or any Android. `docs/evidence/iphone-black-strip-before-after.jpg`. Deployed 2026-12-25; every live file matches the build.
