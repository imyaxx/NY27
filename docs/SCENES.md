# Story and choreography

Alikhan approved the order envelope, rose and first bouquet, garden, tree, sleigh, finale, and asked for more than six scenes. The split into 12 and the details below are Claude's proposal. Before layout, complete it with exact positions, paths, camera moves and scroll ranges for 1512 px and for 393x852.

**Idea:** a letter for Daniya becomes a flower, the flower becomes a garden, the garden is covered by winter, winter brings the tree and guests, and at midnight everything blooms again.

**The guide:** the butterfly from the video, redrawn in our own way. It leads the eye, touches things and wakes them up. It is not a menu or a counter.

| # | Scene | On screen | How it turns into the next one | Text |
|---|---|---|---|---|
| 1 | **The letter** | An envelope woven from characters with a heart seal, slowly turning in the dark | Scroll breaks the seal, the flap opens, the letter rises towards the camera | New Year 2027 |
| 2 | **One rose** | The letter dissolves into streams, which condense into stem, leaves and bud | The bud opens; the camera flies into its centre until petals fill the screen | For Daniya |
| 3 | **First bouquet** | The macro rose turns out to be the heart of bouquet 1; tulle closes, the bow ties, the note swings | A petal comes off, the camera follows, it warms to gold | none, the note speaks |
| 4 | **Warm garden** | Bouquets 2, 4, 9, 10. The camera moves along a curved path; each one gets its full moment in the centre | Poppy petals fly forward and stretch into red threads | Warm |
| 5 | **Red threads** | Bouquet 3 alone. Threads leave the screen, a field of spider lilies behind | The threads turn cold and become stems of the next garden | Wild |
| 6 | **Blue hour** | Bouquets 7, 11, 5, 6, 8. Violet and blue light, slow and deep | Lily light goes out; bouquets 14 and 15 appear by moving light and wind | Tender |
| 7 | **First snow** | Falling sakura petals from bouquet 15 turn into snow in mid-air. The ground turns white | A snow whirl rises and draws a trunk and tiers | Winter |
| 8 | **The tree** | Star ignites, branches, spiral garland `DANIYA 2027`, crystals, small bouquets, presents. The camera circles it and rises | From the star's height we see lights running through the forest | Make a wish |
| 9 | **The wolves** | Glowing white wolves run towards us and past us, pulling the sleigh with Ded Moroz and the presents | The sleigh turns and stops; snow dust settles into a figure | none |
| 10 | **Snegurochka** | She stands beside Ded Moroz, both with staffs. Her staff freezes bouquets 12 and 13 out of the air | Both strike the ground; a ring of light spreads and stops the snow | For you |
| 11 | **Midnight** | Huge numbers made of flowers: 2026 falls apart and gathers into 2027, clock light sweeps | The numbers burst into fireworks, which become bouquet 16 | 2027 |
| 12 | **Everything blooms** | Fireworks fall as seeds; a field of all bouquets grows to the horizon, the tree glows far away, the guests on the horizon | The field gathers into her name. End of the page, quiet life continues | Happy New Year, Daniya |

## Rules

1. Each transition has a carrier: a real object that is visible on both sides of it. No cuts, no crossfades to black.
2. Vary the movement: into, out of, around, along, rising, falling. Two neighbouring transitions never use the same trick.
3. Rhythm: dense scenes alternate with quiet ones. After the garden the viewer needs air; the snow gives it.
4. Each bouquet has a moment when it is large, still and unobstructed, so it can be admired.
5. Text has its own reserved zone in every composition, and trajectories go around it.
6. Scroll lengths are tuned by hand. A bouquet needs enough distance to be born and seen; no scene should feel like waiting.

## Vertical version, 393x852

- Compose from top to bottom: height and depth replace width. Bouquets fill the width and may leave the frame; the note comes close to the thumb zone.
- The garden path rises like a spiral instead of moving sideways.
- The wolves run from the top distance down towards the viewer, not across.
- The tree is taller than the screen: we climb from the presents to the star.
- 2026 and 2027 stand as two stacked rows of two digits.
- Text sits inside the safe areas; the lower bar never covers it.
- Shorter scroll ranges, fewer objects at once, the same story.

## Final choreography as built

Positions are in story units: 86.2 in total. One unit is 0.74 of the canvas height on desktop and 0.62 on a phone. The source of truth is `src/story/story.ts`; this section describes it as of 2026-12-25.

| Scene | Units | Carrier out |
|---|---|---|
| Letter | 0 to 3.6 | ink characters |
| One rose | 3.6 to 7.5 | macro flight into the rose |
| First bouquet | 7.5 to 11.3 | petals |
| Warm garden: 2, 9, 4, 10 | 10.7 to 23 | seeds, a line of text, wind petals, a petal storm |
| Red threads: 3 | 22.9 to 26.9 | the threads turn blue |
| Blue hour: 7, 11, 5, 6, 8, 14 | 27.2 to 45.4 | beads, rain, wings, moths, pollen, embers |
| First snow: 15 | 45 to 49.5 | petals become snow, then a whirl |
| Tree | 48.6 to 55 | the camera rises to the forest |
| Wolves | 55.3 to 60.7 | snow dust |
| Snegurochka: 12, 13 | 60.5 to 69.8 | staff strike and ring of light |
| Midnight: 16 | 69.9 to 79.6 | the numbers burst |
| Everything blooms | 79.4 to 86.2 | the field gathers into the name |

### Bouquets
x, y, z and heading in radians. 12, 13 and 16 stand in the winter land, relative to the tree.

| Bouquet | Desktop | Phone | Birth | Exit |
|---|---|---|---|---|
| 1 | 0, 0, 0, 0 | 0, 0, 0, 0 | 7.5 to 9.1 | 10.2 to 11.3 |
| 2 | 7.2, 0, -1.5, 0.15 | 2.6, 4.6, -1.6, 0.5 | 10.7 to 12.3 | 13.2 to 14.3 |
| 9 | 13.6, 0.5, -5.5, 0.45 | 2.4, 9.2, -5, 1.25 | 13.6 to 15.2 | 16.1 to 17.1 |
| 4 | 18.2, 0, -11.2, 0.8 | -0.8, 13.8, -6.6, 2.0 | 16.8 to 18.2 | 19.1 to 20.1 |
| 10 | 20.4, 0.3, -18.4, 1.1 | -3.6, 18.4, -4.2, 2.7 | 19.5 to 21.1 | 21.9 to 23.0 |
| 3 | 8.9, 0.3, -25, 1.1 | -8.2, 18.4, 5.6, 2.7 | 22.9 to 24.5 | 25.7 to 26.9 |
| 7 | 8.9, -7.5, -25, 1.4 | -8.2, 10.4, 5.6, 3.0 | 27.2 to 28.6 | 29.5 to 30.6 |
| 11 | 10.1, -7.8, -31.6, 1.6 | -11.2, 8.4, 7.6, 3.3 | 30.1 to 31.5 | 32.4 to 33.5 |
| 5 | 6.4, -7.8, -31.6, 1.6 + Math.PI | -11.8, 8.4, 11, 3.3 + Math.PI | 33.1 to 34.8 | 35.7 to 36.8 |
| 6 | 6.4, -0.8, -32.4, 4.35 | -11.8, 16, 11.4, 6.2 | 36.1 to 37.8 | 38.6 to 39.7 |
| 8 | 17, -0.8, -28.2, 4.3 | -11.1, 16, 21.8, 6.2 | 39.0 to 40.6 | 41.4 to 42.4 |
| 14 | 14, -0.8, -21.2, 4.0 | -15, 13.4, 21.2, 6.0 | 41.9 to 43.6 | 44.4 to 45.4 |
| 15 | 9.1, 0.9, -15.4, 3.7 | -16.4, 8.6, 18.6, 5.8 | 45.0 to 46.5 | 47.4 to 48.8 |
| 12 | by the tree | by the tree | 63.6 to 65.2 | stays |
| 13 | by the tree | by the tree | 66.5 to 68.0 | stays |
| 16 | by the tree | by the tree | 76.8 to 78.5 | stays |

### Camera and text
- Each bouquet is framed by its own box, with a slow turn of about 0.34 radians during its still moment.
- Desktop shifts the subject off centre and puts the word on the free side. The phone keeps it centred, with words below, or above for the rose, winter and the finale.
- On a phone the vertical composition is locked to that of 393x852, so shorter phones and tablets keep the same order from top to bottom.
- The garden bends sideways on desktop and climbs on a phone. The wolves cross the desktop frame and come from the top of the phone frame. The year is one row on desktop and two rows on a phone.
