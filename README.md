# New Year 2027

A New Year gift for Daniya: one long page where a letter opens and turns into sixteen bouquets, a tree, a sleigh drawn by wolves and a field of flowers. Everything is made of small glowing characters, drawn live in 3D and moved by scrolling, forwards and backwards.

**Live: https://daniya-2027.vercel.app**

![The phone layout, from the letter to the finale](docs/evidence/phone.jpg)

## What is inside
- 16 different bouquets, each with its own flowers, wrap, ribbon and note. Swipe to turn one, tap to scatter it, tap the note to read it.
- A New Year tree with presents, Ded Moroz and Snegurochka, a sleigh and wolves, fireworks.
- One scroll-driven story: the same position always gives the same picture, in both directions.
- A separate composition for phones, and a quality level that adapts to the device.
- No sound, no video files, no downloaded 3D models, no generated media.

Built with TypeScript, Three.js, GSAP ScrollTrigger and Vite. The figures were modelled in Blender with the scripts in `blender/`.

## Run it
Needs a recent Node.js (built with version 24).

```bash
npm install
npm run dev
```

The page opens at http://localhost:5227, also from a phone on the same Wi-Fi. `npm run build` type-checks and builds into `dist/`; `npm run preview` serves that build.

Add `?q=low`, `?q=mid` or `?q=high` to force a quality level.

## Where things are
| Path | What it holds |
|---|---|
| `src/story/` | The timeline: where every scene is and how one turns into the next |
| `src/bouquets/`, `src/flora/`, `src/craft/` | Bouquets, flower species, wraps, ribbons and notes |
| `src/world/` | Letter, tree, figures, sleigh, snow, the final field |
| `src/core/` | Renderer, characters, quality levels |
| `blender/` | Sources of the figures; exports are in `public/models/`. The scripts expect the project in `~/NY27`, or its path in `NY27_ROOT` |
| `docs/` | Brief, scenes, checklist, progress and pictures |

Current state and what is still unproven: [docs/PROGRESS.md](docs/PROGRESS.md). The reference recording mentioned in the docs is not included.

## Publishing
Every push to `main` is built and published by Vercel, with the settings in `vercel.json`.

## Fonts
Bodoni Moda, Martian Mono and La Belle Aurore, under the licences in `public/fonts/`.
