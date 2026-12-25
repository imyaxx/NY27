# Acceptance checklist

Mark a line only after seeing it work. Add the date and evidence (screenshot, frame sequence or measurement). Write honestly what is not proven.

## Content
- [ ] Title "New Year 2027"; English text only; minimal copy; Daniya's name spelled correctly
- [ ] More than 6 scenes forming one story
- [ ] At least 12 large bouquets (plan: 16), and a field of bouquets in the finale
- [ ] Every bouquet is lush, wrapped in its own material, with its own ribbon and note
- [ ] No two bouquets share the same silhouette, technique or birth animation
- [ ] Side by side with the reference stills, ours look better
- [ ] Tree: unusual, very sparkling, decorated, presents underneath
- [ ] Ded Moroz, Snegurochka, white glowing wolves, sleigh with presents; both figures hold glowing staffs
- [ ] No sound, no video, no code panel, no Instagram remnants, no "Merry Christmas"
- [ ] All 3D made by us; no downloaded assets, no AI-generated media, no UI templates, no design skills

## Scroll
- [ ] One long page; no snapping, slides, repeated menus or counters
- [ ] Main animations scrubbed and correct in both directions
- [ ] The same scroll position gives the same picture coming from above, from below, and after a reload or jump
- [ ] Every transition has a visible carrier object
- [ ] Slow and fast scroll, down and up, checked with frame sequences, including the middle of each transition
- [ ] Objects do not cover text or notes

## Interaction
- [ ] Swipe or drag turns a bouquet; vertical scroll still works when it starts on a bouquet
- [ ] Tap scatters and gathers; repeated fast taps do not break it
- [ ] Notes open, are readable, and close; also by keyboard on desktop
- [ ] Nothing important depends on hover
- [ ] `prefers-reduced-motion` gives a calmer version

## Desktop
- [ ] Designed at 1512 px; checked at 768, 834, 1024, 1280, 1512, 1728, 1920, 2560
- [ ] Resizing the window during a scene does not break it

## Mobile
- [ ] Every scene recomposed for 393x852 with its own camera, paths and animation
- [ ] Checked at 360x800, 375x667, 393x852, 402x874, 440x956, and in landscape without breaking
- [ ] No horizontal shift; no jump when the address bar hides; native scroll untouched
- [ ] Notch and bottom bar respected
- [ ] Touch emulation passes with no console errors

## Performance
- [ ] Measured on a real GPU: average and worst frame time for each scene and transition
- [ ] Steady 60 fps on desktop at 1512 px
- [ ] No shader compilation stall on first entry to a scene
- [ ] Memory stays stable after scrolling the whole page several times
- [ ] WebGL context loss handled; drawing paused in a hidden tab
- [ ] Production build works, not only the dev server

## Only a real phone can prove
- [ ] iPhone 15 Pro (Alikhan), Safari
- [ ] iPhone 17 Pro or 17 Pro Max (Daniya), Safari
- [ ] Any Android phone, Chrome
