// Strange Cells: pick an event for the cell and apply the chosen outcome's ops to the run.
import { EVENTS } from '../data/events.js';
import { rewardPool } from '../data/cards.js';
import { makeCard, isUpgradable } from '../combat/cardText.js';
import { rollCharm } from './rewards.js';

export function rollEvent(run) {
  return run.lootRng.pick(EVENTS);
}

/** Apply a choice; returns the lines that describe what happened. */
export function applyChoice(run, choice) {
  const rng = run.lootRng;
  const lines = [];
  for (const op of choice.ops) {
    if (op.op === 'heal') {
      const n = Math.min(op.n, run.maxHp - run.hp);
      run.hp += n;
      lines.push(`Healed ${n} HP.`);
    } else if (op.op === 'hp') {
      run.hp = Math.max(1, run.hp + op.n);
      lines.push(`${op.n} HP.`);
    } else if (op.op === 'maxHp') {
      run.maxHp += op.n;
      run.hp += op.n;
      lines.push(`+${op.n} Max HP.`);
    } else if (op.op === 'pollen') {
      run.pollen = Math.max(0, run.pollen + op.n);
      if (op.n > 0) run.stats.pollenEarned += op.n;
      lines.push(`${op.n > 0 ? '+' : ''}${op.n} Pollen.`);
    } else if (op.op === 'charm') {
      const id = rollCharm(run);
      if (id) {
        run.charms.push(id);
        lines.push('A Charm joins your belt.');
      }
    } else if (op.op === 'upgradeRandom') {
      const pool = run.deck.filter(isUpgradable);
      for (let i = 0; i < op.n && pool.length; i += 1) {
        const card = pool.splice(Math.floor(rng.next() * pool.length), 1)[0];
        card.up = true;
        run.stats.upgrades += 1;
      }
      lines.push(`Upgraded ${op.n} card(s).`);
    } else if (op.op === 'addCard') {
      run.deck.push(makeCard(op.id));
      lines.push('A card was added to your deck.');
    } else if (op.op === 'cardRare') {
      run.deck.push(makeCard(rng.pick(rewardPool('rare'))));
      run.stats.cardsAdded += 1;
      lines.push('A rare card was added to your deck.');
    } else if (op.op === 'purge') {
      const i = run.deck.findIndex((c) => c.id === 'mold' || c.id === 'web');
      if (i >= 0) {
        run.deck.splice(i, 1);
        lines.push('The rot is gone from your deck.');
      } else {
        run.maxHp += 1;
        run.hp += 1;
        lines.push('+1 Max HP.');
      }
    } else if (op.op === 'removeRandomBasic') {
      const i = run.deck.findIndex((c) => c.id === 'jab' || c.id === 'shield');
      if (i >= 0) run.deck.splice(i, 1);
      lines.push('A basic card burned away.');
    } else if (op.op === 'gamble') {
      if (run.pollen < op.stake) {
        lines.push('Not enough Pollen to bet.');
        continue;
      }
      run.pollen -= op.stake;
      if (rng.chance(0.5)) {
        run.pollen += op.win;
        lines.push(`You win ${op.win} Pollen!`);
      } else lines.push('The dice roll against you.');
    }
  }
  return lines;
}
