import type { Quality } from '../core/quality';
import type { Bouquet } from './bouquet';
import { Roses } from './b01-roses'; import { Sunflowers } from './b02-sunflowers'; import { SpiderLilies } from './b03-spider-lilies'; import { Peonies } from './b04-peonies';
import { Tulips } from './b05-tulips'; import { Orchids } from './b06-orchids'; import { Hydrangeas } from './b07-hydrangeas'; import { WhiteLilies } from './b08-white-lilies';
import { Ranunculus } from './b09-ranunculus'; import { Poppies } from './b10-poppies'; import { Lavender } from './b11-lavender'; import { Winter } from './b12-winter';
import { IceRoses } from './b13-ice-roses'; import { Midnight } from './b14-midnight'; import { Sakura } from './b15-sakura'; import { Fireworks } from './b16-fireworks';
export const BOUQUETS: Record<number, new (q: Quality) => Bouquet> = { 1: Roses, 2: Sunflowers, 3: SpiderLilies, 4: Peonies, 5: Tulips, 6: Orchids, 7: Hydrangeas, 8: WhiteLilies, 9: Ranunculus, 10: Poppies, 11: Lavender, 12: Winter, 13: IceRoses, 14: Midnight, 15: Sakura, 16: Fireworks };
