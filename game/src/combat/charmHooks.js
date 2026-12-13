// Where charms touch a fight: the start of combat, the start of each turn and Sweet cards.
import { addStatus } from './statuses.js';
import { summonDrones } from './drones.js';
import { addCardTo } from './deck.js';
import { makeCard } from './cardText.js';
import { hit } from './damage.js';

export function charmsOnCombatStart(c) {
  if (c.hasCharm('crackedComb')) c.honeyCap += 10;
  if (c.hasCharm('queenCrown')) c.honeyCap -= 8;
  if (c.hasCharm('thimble')) c.gainHoney(6, 'charm');
  if (c.hasCharm('whistle')) summonDrones(c, 1);
  if (c.hasCharm('propolisPlate')) c.addBlock(c.hero, 8);
  if (c.hasCharm('smoker')) for (const e of c.enemies) addStatus(c, e, 'sticky', 1);
  if (c.hasCharm('starJar')) addCardTo(c, makeCard('mold'), 'draw');
  if (c.hasCharm('everComb') && c.run.keptHoney > 0) c.gainHoney(c.run.keptHoney, 'charm');
}

export function charmsEnergyBonus(c) {
  let n = 0;
  if (c.hasCharm('queenCrown')) n += 1;
  if (c.hasCharm('starJar')) n += 1;
  if (c.hasCharm('royalSeal') && c.turn % 3 === 0) n += 1;
  return n;
}

export function charmsOnTurnStart(c) {
  if (c.hasCharm('candle') && c.honey >= 10) c.addBlock(c.hero, 5);
  if (c.hasCharm('hexDie')) c.gainHoney(c.enemies.filter((e) => e.alive).length, 'charm');
}

export function charmsDrawBonus(c) {
  return c.turn === 1 && c.hasCharm('compass') ? 2 : 0;
}

export function charmsOnSweetPlayed(c) {
  if (!c.hasCharm('dipper')) return;
  const alive = c.enemies.filter((e) => e.alive);
  if (alive.length) hit(c, c.hero, alive[Math.floor(c.rng.next() * alive.length)], 4);
}
