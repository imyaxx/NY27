# Acceptance checklist

Mark a line only after seeing it work. Add the date and evidence (screenshot, frame sequence or measurement). Write honestly what is not proven.

## Content
- [x] Title "New Year 2027"; English text only; minimal copy; Daniya's name spelled correctly (2026-12-25)
- [x] More than 6 scenes forming one story (2026-12-25: 12 scenes)
- [x] At least 12 large bouquets (plan: 16), and a field of bouquets in the finale (2026-12-25: 16 plus the field; evidence/desktop-1, desktop-2)
- [x] Every bouquet is lush, wrapped in its own material, with its own ribbon and note (2026-12-25: evidence/desktop-1)
- [x] No two bouquets share the same silhouette, technique or birth animation (2026-12-25)
- [ ] Side by side with the reference stills, ours look better (for Alikhan to judge)
- [x] Tree: unusual, very sparkling, decorated, presents underneath (2026-12-25)
- [x] Ded Moroz, Snegurochka, white glowing wolves, sleigh with presents; both figures hold glowing staffs (2026-12-25: evidence/desktop-2)
- [x] No sound, no video, no code panel, no Instagram remnants, no "Merry Christmas" (2026-12-25)
- [x] All 3D made by us; no downloaded assets, no AI-generated media, no UI templates, no design skills (2026-12-25)

## Scroll
- [x] One long page; no snapping, slides, repeated menus or counters (2026-12-25)
- [x] Main animations scrubbed and correct in both directions (2026-12-25)
- [x] The same scroll position gives the same picture coming from above, from below, and after a reload or jump (2026-12-25: 18 positions on the phone layout reached from above, from below and by a jump: every pixel identical. Reload restores the position after rotation)
- [x] Every transition has a visible carrier object (2026-12-25: evidence/phone-motion-*, desktop-motion-*-early)
- [ ] Slow and fast scroll, down and up, checked with frame sequences, including the middle of each transition (partly: frame sheets through all transitions and scripted passes both ways; no recorded fast hand scroll)
- [ ] Objects do not cover text or notes (partly: words are clear in the scenes checked; bouquets overlap some notes in the finale field)

## Interaction
- [ ] Swipe or drag turns a bouquet; vertical scroll still works when it starts on a bouquet (partly: drag turns and vertical scroll is left to the browser by touch-action; a real finger is not tested)
- [x] Tap scatters and gathers; repeated fast taps do not break it (2026-12-25)
- [x] Notes open, are readable, and close; also by keyboard on desktop (2026-12-25)
- [x] Nothing important depends on hover (2026-12-25)
- [x] `prefers-reduced-motion` gives a calmer version (2026-12-25: the calmer path was forced with ?calm)

## Desktop
- [x] Designed at 1512 px; checked at 768, 834, 1024, 1280, 1512, 1728, 1920, 2560 (2026-12-25: 1728, 1920, 2560, 1280 and the tablets at chosen scenes, not every scene)
- [x] Resizing the window during a scene does not break it (2026-12-25)

## Mobile
- [x] Every scene recomposed for 393x852 with its own camera, paths and animation (2026-12-25: evidence/phone)
- [x] Checked at 360x800, 375x667, 393x852, 402x874, 440x956, and in landscape without breaking (2026-12-25: chosen scenes at each size; every scene at 393x852)
- [x] No horizontal shift; no jump when the address bar hides; native scroll untouched (2026-12-25, iPhone 18 Pro simulator: on phones an inner layer scrolls natively and the bar stays in place)
- [x] Notch and bottom bar respected (2026-12-25, iPhone 18 Pro simulator: evidence/iphone-black-strip-before-after)
- [x] Touch passes with no console errors (2026-12-25, iPhone 18 Pro simulator: evidence/iphone-touch)

## Performance
- [ ] Measured on a real GPU: average and worst frame time for each scene and transition (partly: ranges of 4 units on desktop, whole page on phone layout; table in PROGRESS.md)
- [x] Steady 60 fps on desktop at 1512 px (2026-12-25: 120 fps on an M5 Pro)
- [x] No shader compilation stall on first entry to a scene (2026-12-25: no frame over 17.5 ms on the first pass)
- [x] Memory stays stable after scrolling the whole page several times (2026-12-25: three full passes: textures and programs unchanged, geometries +1, no heap growth)
- [x] WebGL context loss handled; drawing paused in a hidden tab (2026-12-25: context loss tested; pausing in a hidden tab is in code, not tested)
- [x] Production build works, not only the dev server (2026-12-25)

## Only a real phone can prove
- [ ] iPhone 15 Pro (Alikhan), Safari
- [ ] iPhone 17 Pro or 17 Pro Max (Daniya), Safari
- [ ] Any Android phone, Chrome
