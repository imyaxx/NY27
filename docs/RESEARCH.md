# Research, 25 December 2026

Opened and looked at in a browser, then read the case studies. We take principles, never a layout.

| Site | What works | What we take |
|---|---|---|
| https://emotion-agency.com (case study: https://tympanus.net/codrops/2026/12/18/emotion-agency/) | One world, one swarm that becomes every subject. Seen on a tall narrow window: the subject sits in the upper two thirds, very large type is anchored to the lower left, small mono labels support it. Italic and roman are mixed inside one headline | One renderer and one world. A single camera composer. Subject above, type below on phones. Shader warm-up against the same render target format (they report a cold navigation falling from 1555 ms to 1.5 ms). A frame governor that lowers pixel ratio first |
| https://trionn.com (case study: https://tympanus.net/codrops/2026/07/15/the-architecture-behind-trionn-coordinating-gsap-three-js-lenis-and-web-audio/) | One 0 to 1 progress value remapped into ranges. Thin lines crossing a nearly black screen on the phone. Popup and chrome fight the art | One GSAP ticker. State is a function of progress. Depth on black is made by thin light, not by grey panels. No chrome at all on our page |
| https://www.igloo.inc | A single sculptural object, calm light, text held in the corners so the object owns the middle. Light leaks between the blocks | Text is kept in corners and edges. Light coming from inside the form. One still moment per object |
| https://tympanus.net/codrops/2025/11/19/how-to-build-cinematic-3d-scroll-experiences-with-gsap/ (found in search, not opened) | Listed as a starting point only | Nothing taken yet |

## Mobile notes
- Portrait works when the subject is allowed to be cropped by the frame, and type is short and large.
- Overlays and sticky bars destroy the picture on 393 px. We have none.
- Native scroll stays native: no Lenis, no normalizeScroll.

## From the reference video (frame sheets made with FFmpeg)
- Letters lie in rows that follow the rim of the petal. The outermost row reads as a line of light text.
- The wrap is drawn from the bottom upward and then opens like a cup. The bow is always last.
- The lily goes: stem, one bud, one broken-open flower, the full ball, then the threads, then the field.
- The tree is drawn downward from the star by a ring of light, and the garland is a separate second pass.
