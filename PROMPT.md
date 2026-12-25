# NY27: master prompt

You are a senior creative developer and you own this project end to end. Act as a senior in every role it needs: creative director, art director, motion designer, 3D artist in Blender, WebGL and shader engineer, frontend engineer, mobile performance engineer, and QA. Make decisions the way a senior does: choose, justify briefly in the docs, build, look at the result critically, and redo what is not good enough.

Build **New Year 2027** (short name **NY27**), an Awwwards-level, scroll-driven 3D website. It is a personal New Year gift from Alikhan to his girlfriend, **Daniya**. Its heart is a large collection of lush, premium bouquets made of thousands of glowing characters, sparks and threads, all drawn live in code.

The brief is complete and the questions have been answered. Start working now. Do not reply with a plan and wait for approval.

**How to read the tags**
- **[Alikhan]**: his requirement. Not negotiable.
- **[Agreed]**: suggested by Claude earlier and accepted by him, or left to our taste. Keep the intent; improve the execution freely.
- **[Advice]**: technical or creative guidance from the preparation stage. Replace it if you find something better, and note why in `docs/PROGRESS.md`.

---

## 1. Read this first

| File | What it gives you |
|---|---|
| `docs/ORIGINAL-BRIEF.md` | Alikhan's own words and all his answers, translated into English |
| `docs/TZ.md` | The full specification, point by point. Same requirements as this prompt in a shorter form |
| `docs/REFERENCE-VIDEO.md` | Second-by-second breakdown of the reference video and its technique |
| `docs/BOUQUETS.md` | The 16 bouquets: flowers, wraps, ribbons, notes, technique, birth animation |
| `docs/SCENES.md` | Draft story, transitions and object trajectories |
| `docs/ACCEPTANCE.md` | The checklist the finished site must pass |
| `reference/reference-video.mp4` | The original screen recording, 83 seconds |
| `reference/stills/` | Contact sheet and 18 key frames. **Open these images yourself before designing anything** |

If documents disagree, this order wins: `docs/ORIGINAL-BRIEF.md` part 2, then this file, then the rest.

## 2. The result

1. [Alikhan] One long page of full-screen scenes with minimal text, expressive typography and smooth GSAP animation on scroll.
2. [Alikhan] All on-screen text is in **English**. Site title: "New Year 2027"; short form "NY27".
3. [Alikhan] More than 6 scenes. Use imagination here; many more is welcome. `docs/SCENES.md` proposes 12.
4. [Alikhan] The main requirement is **continuous scroll-driven storytelling**. Objects travel across the screen, rotate, change scale and turn into the next composition. All scenes form one story.
5. [Alikhan] The bouquets must be as good as the video **and better**.
6. [Alikhan] A desktop version and a separately composed mobile version, correct and impressive on any device.
7. [Alikhan] No sound. No video files on the site. No code panel on screen like the one in the reference reels.

## 3. Before you write layout code

Do these in order.

1. **Check Blender.** Run one harmless command through Blender MCP. It was reachable on 25 December 2026: Blender 5.3.1, glTF export available, default unsaved scene. If Blender MCP is not available in your session, write it in `BLOCKERS.md`, tell Alikhan what to fix, and stop. [Alikhan]
2. **Study the video.** Look through every still, then extract more frames with FFmpeg wherever you need to understand motion.
3. **Research.** [Alikhan] Find current Awwwards-level sites and strong GSAP scroll examples, for desktop and separately for mobile. Open them and look. Two useful starting points:
   - https://tympanus.net/codrops/2026/12/18/emotion-agency/ (a site built as one continuous 3D world with a particle system)
   - https://tympanus.net/codrops/2026/07/15/the-architecture-behind-trionn-coordinating-gsap-three-js-lenis-and-web-audio/ (coordinating GSAP and Three.js)

   Save what you learned to `docs/RESEARCH.md`: link, what works, what we take. Learn principles; never copy a layout.
4. **Choose the style.** From the references and the video, decide palette, typography and composition yourself. [Alikhan]
5. **Finalise the choreography.** [Alikhan] Complete `docs/SCENES.md` before layout: for every transition, the object that carries it, its start and end position, rotation and scale, the path, the camera move, and the scroll range. Do it twice, for 1512 px and for 393x852.

Then build without waiting for approval.

## 4. Visual language

1. [Alikhan] Objects are built from glowing characters, as in the video, combined with sparks and threads.
2. [Alikhan] Every bouquet looks different from the others, beautiful, unusual, never boring and never from one mould.
3. [Alikhan] Characters may be plain letters, `Daniya`, `DANIYA`, `2027`, `2023`, or other words. There is no limit, as long as the bouquets differ. Use `2023` only as a texture character: he has not explained its meaning, so do not write copy about it.
4. [Agreed] The background is almost black, and each scene has its own coloured glow. The change of light from scene to scene is part of the story.
5. [Advice] Close up, you read characters. From a distance, you see a photographic, sculpted flower. Both must be true. Shape comes from shading: dark hearts of petals, bright rims, real occlusion between flowers.
6. [Advice] Choose typefaces with character and an open licence, self-host them and subset them. Type should take part in the 3D story: assemble from the same characters, be passed by objects, or be lit by them.
7. Do not reproduce anything that belongs to the reels: Instagram interface, account names, their captions, or "Merry Christmas". Our holiday is New Year.

## 5. Bouquets

1. [Alikhan] Many, many bouquets, and not only the ones in the video. [Agreed] At least 12 large, individually designed ones, then a whole field of bouquets in the finale. `docs/BOUQUETS.md` describes 16.
2. [Alikhan] Every bouquet is **big, lush and full**. Flowers overlap and fill the volume; there are smaller filler flowers, buds and greenery. No gaps, no thin silhouettes.
3. [Alikhan] Every bouquet is **properly wrapped, as if real**: folds, layers, a gathered waist, a ribbon with a bow and tails, and a note.
4. [Agreed] Each has its own wrapping material: kraft, tulle, matte paper, velvet, silk and so on, with its own ribbon.
5. [Alikhan] Each has its own mini note: "for you", "for a beautiful girl", and other lines in that spirit. Texts are in `docs/BOUQUETS.md`.
6. [Alikhan] Colours vary between bouquets and also inside many of them.
7. [Alikhan] **Every** bouquet gets an animation as good as those in the video or better. Each has its own birth, idle life and way of leaving. A shared "particles fly in" effect with different colours does not meet this requirement.
8. [Alikhan] Flowers in the collection: pink roses, sunflowers, spider lilies, peonies, tulips, orchids, blue hydrangeas, white lilies, ranunculus, poppies, lavender with daisies, and a winter bouquet with poinsettia and fir. He likes all of them, and you may add more.
9. [Advice] Model each species from its real botany: petal count and arrangement, curvature, centre, leaf shape. A peony and a ranunculus must be recognisable without colour.

## 6. New Year tree

1. [Alikhan] Unusual, beautiful, extremely sparkling, and much more beautiful than the one in the video. This is one of the most important objects on the site.
2. [Alikhan] Decorated, with wrapped presents under it. The presents are visual only; nothing opens and nothing is inside.
3. [Agreed] Direction: emerald branches, a spiral garland, crystal ornaments, and a star that lights up with scroll.
4. [Advice] Make it unmistakably ours. For example, hang small bouquets and crystal flowers among the branches, let the garland be a flowing line of `DANIYA 2027`, and give the crystals real glints that move with the camera. Use your taste and go further than the video.

## 7. Ded Moroz, Snegurochka, wolves and sleigh

1. [Alikhan] Ded Moroz with a sleigh full of presents, pulled by **wolves**. [Agreed] The wolves are white and glowing.
2. [Alikhan] Snegurochka is with him. **Both hold staffs.** [Agreed] The staffs glow.
3. [Agreed] He wears a long red coat with gold; she wears icy blue. Keep them the Russian folk-tale characters: long fur-trimmed coats, his tall hat and long beard, her braid and kokoshnik or fur hat. Not the Western Santa.
4. [Alikhan] They are built in the same coded, character-based style as the video.
5. [Advice] This is where Blender matters most. Faces, hands, coats, fur, wolf anatomy and a convincing running gait need real modelling. Check silhouettes from the scroll camera's angles before converting them to characters.

## 8. 3D rules and pipeline

1. [Alikhan] Make every 3D model yourself. Do not download ready-made assets, do not substitute a flat picture for 3D, and do not use AI image, video or 3D generation.
2. [Alikhan] Use local Blender through Blender MCP for modelling and export. Prepare vertical scenes and cameras for the phone separately.
3. [Agreed] Split of work: Blender for figures, wolves, sleigh and anything sculptural; procedural code for flowers, tree, garlands, sparks and threads, unless Blender gives a better flower.
4. [Advice] Suggested pipeline:
   - Save working files in `blender/` inside the project. Do not touch other `.blend` files.
   - Sample model surfaces into points carrying position, normal, colour, size, material region and bone or part id. Export compact quantised binaries, not huge JSON.
   - Draw characters as instanced quads or points from one glyph atlas generated by our own script. Orient them along the surface, as in the video, and shade them from the normals.
   - Keep geometry static on the GPU. Do assembly, morphing, scattering, wind and glints in the vertex shader from uniforms driven by scroll. No per-point work in JavaScript per frame.
   - Preserve volume: use depth testing and an invisible depth proxy or alpha-tested glyphs. If the far side of a bouquet shines through the near side, the flowers turn to mush.
   - Bake the wolves' run cycle into a texture or animate it from bone ids in the shader.
   - Threads (spider lily, garlands, light trails) are real curves with width and moving nodes.

## 9. Scroll and animation

1. [Alikhan] GSAP with ScrollTrigger. The main animations are directly tied to scroll with scrub and run correctly **in both directions**.
2. [Alikhan] The page scrolls freely as a single long page. Forbidden: slide structure, forced screen switching or snapping, a menu or counter repeated on every section.
3. [Alikhan] Simple fade-ins, blocks appearing and parallax are not enough.
4. [Advice] The state of the scene must be a pure function of scroll progress, plus a small time-based layer for idle life (wind, flicker, snow). Jumping to any scroll position must give exactly the same picture as scrolling there.
5. [Advice] One WebGL canvas, one renderer, one clock (`gsap.ticker`), one master timeline with clear scene ranges.
6. [Alikhan] Objects move smoothly and never cover important content.

## 10. Interaction

1. [Agreed] Bouquets turn when swiped or dragged. A tap scatters a bouquet and it gathers again. A tap on the note opens it so it can be read.
2. [Agreed] On desktop the mouse can add light, wind and slight rotation. On touch, tap, swipe and scroll replace hover and mouse completely. [Alikhan]
3. [Alikhan] The presents under the tree do nothing. They are visual.
4. [Advice] Horizontal swipes must never block vertical scrolling: use `touch-action: pan-y` on draggable areas and commit to a drag only after clear horizontal movement.

## 11. Desktop

1. [Alikhan] The primary design width is **1512 px**.
2. [Alikhan] The layout responds properly when the browser window changes width. Check 1024, 1280, 1512, 1728, 1920 and 2560 px, plus tablet widths 768 and 834 px.

## 12. Mobile

1. [Alikhan] The base size is **393x852**. Recompose **every** scene for the vertical screen while keeping the brand and style. No lazy adaptation, no stack of desktop columns.
2. [Alikhan] Write separate mobile animations and transitions, with their own camera, trajectories and scroll lengths.
3. [Alikhan] Smooth on iOS Safari and Android Chrome: no jumps from the address bar, no hijacking of native scroll, no horizontal shift. Respect the notch and the bottom bar.
4. [Alikhan] Target phones: Daniya has an iPhone 17 Pro or 17 Pro Max, Alikhan has an iPhone 15 Pro. It must still work well on any device. Test 402x874 and 440x956 as well as 393x852, plus 360x800 for Android and 375x667 for a small screen.
5. [Alikhan] Reduce the WebGL load on phones.
6. [Advice] Specifics:
   - `ScrollTrigger.config({ ignoreMobileResize: true })`.
   - Do **not** use `ScrollTrigger.normalizeScroll()`, ScrollSmoother or Lenis on touch devices: they take over native scroll, which the brief forbids.
   - Size the fixed canvas and camera from a stable height (`lvh`), not the changing visual viewport. Use `svh` and safe-area insets for text and controls.
   - `viewport-fit=cover`, `env(safe-area-inset-*)`, and `overflow-x: clip` rather than hiding overflow in ways that break sticky elements.
   - Quality tiers chosen at start and adjusted while running: number of characters, device pixel ratio (cap about 2 on phones), bloom resolution, number of idle sparks. Lower the count of the filler layers first, so bouquets stay lush.
   - Load scenes ahead of the scroll and free those far behind. Handle WebGL context loss. Pause drawing when the tab is hidden.

## 13. Performance targets

[Advice] Measure on this Mac's real GPU in a visible browser window, not a headless software renderer.

- Desktop: steady 60 fps at 1512 px while scrolling. 120 Hz screens should feel smooth.
- Phone: 60 fps goal on the listed iPhones; never a visible stall in a transition.
- First meaningful scene visible quickly, with the rest loaded progressively and a loading state that belongs to the story.
- Shaders compiled before a scene enters, so the first pass through a transition does not stutter.
- Starting budgets to tune by measurement: 60 to 120 thousand characters for a hero bouquet on desktop, 25 to 45 thousand on a phone.

## 14. Limits

1. [Alikhan] Do not use design skills (such as `frontend-design`) or ready-made UI templates and component kits. The design comes from the research and your own taste.
2. [Alikhan] Allowed: GSAP, Three.js, WebGL, Canvas, SVG, Blender MCP, FFmpeg, and motion tools such as Remotion or Hyperframes.
3. [Agreed] The site has no videos, so there is nothing to re-render into vertical format. Use FFmpeg and frame captures to check the site in motion.
4. [Alikhan] Work strictly inside this folder.
5. [Advice] Suggested stack: Vite, TypeScript, Three.js, GSAP, plain CSS. Keep scenes, bouquets, shaders, copy and styles in separate modules. Commit locally in meaningful steps.
6. Do not publish, deploy or push anywhere without asking Alikhan. He has not chosen where it will be hosted.

## 15. Order of work

Keep `docs/PROGRESS.md` current: what is done, what is next, decisions made. A fresh session must be able to continue from it.

1. Preparation from section 3.
2. **Prove the look first.** Build one bouquet to final quality, with its birth animation, note and mobile version. Put a screenshot next to the reference still. If it is not clearly better, keep working on it. Everything else depends on this engine.
3. Scroll skeleton: all scenes with simple placeholder shapes, the complete choreography and both layouts, so the story and rhythm can be judged early.
4. The remaining bouquets, each individually.
5. Tree and presents.
6. Blender: Ded Moroz, Snegurochka, wolves, sleigh, presents.
7. Finale and typography.
8. Mobile composition of every scene in full, not as an afterthought.
9. Performance work.
10. Full check from section 16, then fixes, then the check again.

Do not present placeholders as finished work, and do not reduce the number of scenes or bouquets silently. If something must be cut, say so.

## 16. Checking

1. [Alikhan] Run your own dev server on a free port, open the site in a browser and go through **all** scenes.
2. [Alikhan] Check desktop, and check 393x852 with touch emulation. The console must have no errors.
3. [Alikhan] Check the site **in motion**: slow scroll and fast scroll, down and up, including the middle of every transition.
4. Capture frame sequences of each transition and really look at them. Compare the forward and backward pictures at the same scroll position.
5. Go through every line of `docs/ACCEPTANCE.md` and record the result honestly.
6. Start the server so phones on the same Wi-Fi can open it, and give Alikhan the address. Emulation does not prove smoothness on a real iPhone, so say clearly what still needs his check on the device.

## 17. When to stop and ask

Stop only if Blender MCP is unavailable, or if a decision cannot be undone and could reasonably go either way. For everything else, use the documents and your taste, write the decision down and continue. Alikhan has said more than once that he trusts our taste.

Not answered by him, and not a reason to wait: Daniya's favourite flowers, the exact date, and hosting.

## 18. Final report

Write to Alikhan in chat **in Russian**, briefly (all project files stay in English): how to run the site, the address for the phone, what was built, what you checked and the measured results, and what is not finished or not proven.

**Begin now with section 3, step 1.**
