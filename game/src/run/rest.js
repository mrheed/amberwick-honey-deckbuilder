// The Nectar Spring: heal 30% of max HP, or temper one card into its upgraded form.
import { isUpgradable } from '../combat/cardText.js';

export const REST_HEAL_FRACTION = 0.3;

export function restHealAmount(run) {
  return Math.min(run.maxHp - run.hp, Math.ceil(run.maxHp * REST_HEAL_FRACTION));
}

export function restHeal(run) {
  const n = restHealAmount(run);
  run.hp += n;
  return n;
}

export function upgradeCard(run, uid) {
  const card = run.deck.find((c) => c.uid === uid);
  if (!card || !isUpgradable(card)) return false;
  card.up = true;
  run.stats.upgrades += 1;
  return true;
}

export function upgradableCards(run) {
  return run.deck.filter(isUpgradable);
}
