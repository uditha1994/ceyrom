/** Party mode: a surprise board each turn. Cosmetic fun on top of normal rules; offline only. */
import type { BoardMods } from './physics';

export interface PartyCard {
  id: string;
  /** A typographic glyph for the card token. */
  glyph: string;
  mods: BoardMods;
}

export const PARTY_CARDS: PartyCard[] = [
  { id: 'butter', glyph: '≈', mods: { friction: 0.45 } },
  { id: 'sand', glyph: '∴', mods: { friction: 2.1 } },
  { id: 'rubber', glyph: '⟲', mods: { wall: 0.97 } },
  { id: 'dead', glyph: '▭', mods: { wall: 0.3 } },
  { id: 'heavy', glyph: '●', mods: { strikerMass: 2.2 } },
  { id: 'feather', glyph: '○', mods: { strikerMass: 0.5 } },
  { id: 'turbo', glyph: '»', mods: { speed: 1.35 } },
  { id: 'monsoon', glyph: '☂', mods: { friction: 0.6, wall: 0.92 } },
];

/** Draw a card, never the same one twice in a row. */
export function drawPartyCard(rng: () => number, previous?: string): PartyCard {
  const pool = PARTY_CARDS.filter((c) => c.id !== previous);
  return pool[Math.floor(rng() * pool.length)];
}
