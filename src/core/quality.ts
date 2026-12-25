export interface Quality { tier: 'high' | 'mid' | 'low'; dpr: number; samples: number; bloomMips: number; density: number; glyph: number; grid: number; air: number; mobile: boolean }
/** density: share of characters. glyph: size of a character. Fewer but larger letters keep a bouquet full. */
export function pickQuality(): Quality {
  const u = new URLSearchParams(location.search).get('q');
  const touch = matchMedia('(pointer: coarse)').matches, small = Math.min(screen.width, screen.height) < 700 || innerWidth < 700;
  const mobile = small || (touch && innerWidth < 900);
  const weak = (navigator.hardwareConcurrency || 8) <= 4 || ((navigator as any).deviceMemory || 8) <= 3;
  const tier = (u as any) || (mobile ? (weak ? 'low' : 'mid') : weak ? 'mid' : 'high');
  const d = window.devicePixelRatio || 1;
  if (tier === 'high') return { tier, dpr: Math.min(Math.max(d, 1.5), 2), samples: 4, bloomMips: 6, density: 1, glyph: 0.9, grid: 1, air: 1, mobile };
  if (tier === 'mid') return { tier, dpr: Math.min(d, 3), samples: 4, bloomMips: 6, density: 0.42, glyph: 1.12, grid: 0.9, air: 0.5, mobile };
  return { tier: 'low', dpr: Math.min(d, 2), samples: 4, bloomMips: 5, density: 0.26, glyph: 1.5, grid: 0.6, air: 0.3, mobile };
}
