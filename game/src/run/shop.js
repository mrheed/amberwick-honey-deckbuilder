// The Pollen Market: five cards, two charms and a card-removal service, priced by rarity.
import { rollCardChoices, rollCharm } from './rewards.js';
import { CARDS } from '../data/cards.js';
import { CHARMS } from '../data/charms.js';

const CARD_PRICE = { common: 48, uncommon: 72, rare: 145 };
const CHARM_PRICE = { common: 140, uncommon: 175, boss: 260 };
export const REMOVE_PRICE = 75;

export function stockShop(run) {
  const rng = run.lootRng;
  const cards = rollCardChoices(run, 'fight', 5).map((card) => ({ card, price: Math.round(CARD_PRICE[CARDS[card.id].rarity] * (0.9 + rng.next() * 0.2)), sold: false }));
  const charms = [];
  for (let i = 0; i < 2; i += 1) {
    const id = rollCharm(run);
    if (id && !charms.some((c) => c.id === id)) charms.push({ id, price: CHARM_PRICE[CHARMS[id].rarity], sold: false });
  }
  return { cards, charms, removeUsed: false };
}

export function buyCard(run, shop, index) {
  const item = shop.cards[index];
  if (!item || item.sold || run.pollen < item.price) return false;
  run.pollen -= item.price;
  run.deck.push({ ...item.card });
  run.stats.cardsAdded += 1;
  item.sold = true;
  return true;
}

export function buyCharm(run, shop, index) {
  const item = shop.charms[index];
  if (!item || item.sold || run.pollen < item.price) return false;
  run.pollen -= item.price;
  run.charms.push(item.id);
  if (item.id === 'crackedComb') { /* applied each fight */ }
  item.sold = true;
  return true;
}

export function removeCard(run, shop, uid) {
  if (shop.removeUsed || run.pollen < REMOVE_PRICE) return false;
  const i = run.deck.findIndex((c) => c.uid === uid);
  if (i < 0) return false;
  run.deck.splice(i, 1);
  run.pollen -= REMOVE_PRICE;
  run.stats.removed += 1;
  shop.removeUsed = true;
  return true;
}
