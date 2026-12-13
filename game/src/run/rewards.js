// Spoils after a fight: Pollen, a choice of three cards (better odds after elites and bosses)
// and a Charm from elites, caches and bosses.
import { CARDS, rewardPool, RARITY_WEIGHTS } from '../data/cards.js';
import { CHARMS } from '../data/charms.js';
import { makeCard } from '../combat/cardText.js';

export function rollRarity(rng, kind) {
  if (kind === 'boss') return 'rare';
  const w = { ...RARITY_WEIGHTS };
  if (kind === 'elite') {
    w.uncommon += 18;
    w.rare += 12;
  }
  return rng.weighted(Object.entries(w));
}

/** Three different cards to choose from. */
export function rollCardChoices(run, kind, count = 3) {
  const rng = run.lootRng;
  const out = [];
  let guard = 0;
  while (out.length < count && guard < 60) {
    guard += 1;
    const id = rng.pick(rewardPool(rollRarity(rng, kind)));
    if (out.some((c) => c.id === id)) continue;
    const up = run.act >= 1 && rng.chance(0.12 * run.act);
    out.push(makeCard(id, up));
  }
  return out;
}

export function rollCharm(run, rarities = ['common', 'uncommon']) {
  const pool = Object.values(CHARMS).filter((c) => rarities.includes(c.rarity) && !run.charms.includes(c.id));
  if (!pool.length) return null;
  return run.lootRng.pick(pool).id;
}

export function pollenFor(run, kind) {
  const rng = run.lootRng;
  let n = kind === 'boss' ? 90 : kind === 'elite' ? rng.int(30, 40) : rng.int(13, 21);
  if (run.charms.includes('satchel')) n = Math.round(n * 1.25);
  return n;
}

/** Everything a won fight gives, ready for the reward screen. */
export function rollSpoils(run, kind) {
  return {
    pollen: pollenFor(run, kind),
    cards: rollCardChoices(run, kind),
    charm: kind === 'elite' ? rollCharm(run) : kind === 'boss' ? rollCharm(run, ['boss']) : null,
    kind,
  };
}

export function takeCard(run, card) {
  run.deck.push({ ...card });
  run.stats.cardsAdded += 1;
}

export function cardRarity(card) {
  return CARDS[card.id].rarity;
}
