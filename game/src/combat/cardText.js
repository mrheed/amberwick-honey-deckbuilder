// Reading a card instance ({ uid, id, up }): its costs, its numbers at its upgrade level and its
// rules text with the numbers filled in, so the card face always shows what it will really do.
import { CARDS } from '../data/cards.js';

let nextUid = 1;

export function makeCard(id, up = false) {
  return { uid: nextUid++, id, up };
}

export function cardDef(card) {
  return CARDS[card.id];
}

function pick(value, up) {
  return Array.isArray(value) ? value[up ? 1 : 0] : value;
}

export function energyCost(card) {
  const def = cardDef(card);
  return pick(def.cost ?? 0, card.up);
}

export function honeyCost(card) {
  return cardDef(card).honey ?? 0;
}

/** The value at index `v` of the card's table, at its upgrade level. */
export function cardValue(card, v) {
  const vals = cardDef(card).vals[v];
  return vals ? vals[card.up ? 1 : 0] : 0;
}

/** Extra Honey the card makes if held at end of turn (negative for Mold). */
export function fermentOf(card) {
  const f = cardDef(card).ferment;
  return f ? f[card.up ? 1 : 0] : 0;
}

export function cardName(card) {
  return cardDef(card).name + (card.up ? '+' : '');
}

/** Rules text with {0}, {1} and {f} replaced by this card's numbers. */
export function cardText(card) {
  const def = cardDef(card);
  return def.text.replace(/\{(\d|f)\}/g, (_, key) => String(key === 'f' ? fermentOf(card) : cardValue(card, Number(key))));
}

export function needsTarget(card) {
  return cardDef(card).target === 'enemy';
}

export function isUpgradable(card) {
  const def = cardDef(card);
  return !card.up && def.rarity !== 'curse';
}
