// THE HIVE'S ONE RULE: at the end of your turn every card still in your hand turns into Honey.
// This file prices it (2 per card, Ferment adds, Mold rots), forecasts it for the HUD so the
// choice is visible before you make it, and applies it when the turn ends.
import { HONEY_PER_HELD_CARD } from '../data/keywords.js';
import { fermentOf, cardDef } from './cardText.js';

/** Honey one held card will make this turn. */
export function honeyFromCard(c, card) {
  if (card.id === 'mold') return fermentOf(card);
  let n = HONEY_PER_HELD_CARD + fermentOf(card);
  n += c.hero.st.stockpile ?? 0;
  if (c.hasCharm('amberLocket')) n += 1;
  return Math.max(0, n);
}

/** What ending the turn right now would bank: per-card yields, the total, and what the comb can hold. */
export function forecastHoney(c) {
  const per = c.piles.hand.map((card) => ({ uid: card.uid, n: honeyFromCard(c, card) }));
  const raw = per.reduce((s, p) => s + p.n, 0);
  const room = c.honeyCap - c.honey;
  const banked = Math.max(-c.honey, Math.min(raw, room));
  const winterWax = (c.hero.st.winter ?? 0) * c.piles.hand.length;
  return { per, raw, banked, lost: Math.max(0, raw - room), cards: c.piles.hand.length, winterWax };
}

/** Apply the rule: each held card yields Honey (announced card by card), Long Winter adds Wax. */
export function convertHeldCards(c) {
  const fc = forecastHoney(c);
  for (const card of c.piles.hand) {
    const n = honeyFromCard(c, card);
    const def = cardDef(card);
    if (n > 0) c.gainHoney(n, 'held', card);
    else if (n < 0) c.spendHoney(Math.min(c.honey, -n), card);
    c.bus.emit('heldCard', { card, n, name: def.name });
  }
  c.stats.cardsHeld += fc.cards;
  if (fc.winterWax > 0) c.addBlock(c.hero, fc.winterWax);
  return fc;
}
