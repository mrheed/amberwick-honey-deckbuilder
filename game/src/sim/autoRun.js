// Plays a whole run with the autopilot, room by room, using the real rules. The screenshot
// scenes stop it at a chosen floor; the balance simulator lets it run to the end.
import { createRun, enterNode, advanceAct, absorbCombatStats, floorNumber, addLog } from '../run/run.js';
import { rollEncounter } from '../run/encounters.js';
import { rollSpoils, takeCard } from '../run/rewards.js';
import { restHeal, upgradeCard } from '../run/rest.js';
import { stockShop, buyCard, removeCard } from '../run/shop.js';
import { rollEvent, applyChoice } from '../run/eventRoom.js';
import { rollCharm } from '../run/rewards.js';
import { createCombat } from '../combat/combat.js';
import { makeBus } from '../core/bus.js';
import { autoCombat, autoPickNode, autoPickCard, autoPickUpgrade } from './autopilot.js';
import { cardDef } from '../combat/cardText.js';

/** Start a fight in the current room for `run` (shared by the game and the autopilot). */
export function beginFight(run, type, bus = makeBus()) {
  const enemyIds = rollEncounter(run, type);
  const rng = run.fightRng.fork(`f${floorNumber(run)}`);
  return createCombat({ run, enemyIds, rng, bus, kind: type });
}

/** Close a won or lost fight into the run. */
export function settleFight(run, c) {
  absorbCombatStats(run, c.stats);
  run.hp = Math.max(0, c.hero.hp);
  if (run.charms.includes('everComb')) run.keptHoney = Math.min(10, c.honey);
  if (c.result === 'lose') {
    run.result = 'defeat';
    run.killedBy = c.killedBy;
    run.deathFloor = floorNumber(run);
    run.deathFoes = c.enemies.map((e) => e.name);
    run.deathHoney = c.honey;
    return;
  }
  if (run.charms.includes('clover')) run.hp = Math.min(run.maxHp, run.hp + 6);
  run.stats.fights += 1;
  if (c.kind === 'elite') run.stats.elites += 1;
  if (c.kind === 'boss') run.stats.bosses += 1;
  if (c.kind !== 'boss') run.fightsInAct += 1;
}

/**
 * Advance the run one room. `stopBefore(run, node)` may return true to stop just before
 * entering a room (the scenes use it). Returns 'stopped', 'over' or 'ok'.
 */
export function autoStep(run, opts = {}) {
  if (run.result) return 'over';
  const node = autoPickNode(run);
  if (opts.stopBefore && opts.stopBefore(run, node)) return 'stopped';
  const type = enterNode(run, node);
  if (type === 'fight' || type === 'elite' || type === 'boss') {
    const c = beginFight(run, type);
    autoCombat(c);
    settleFight(run, c);
    addLog(run, `F${floorNumber(run)} ${type}: ${c.result}`);
    if (run.result) return 'over';
    const spoils = rollSpoils(run, type);
    run.pollen += spoils.pollen;
    run.stats.pollenEarned += spoils.pollen;
    const card = autoPickCard(spoils.cards);
    if (card) takeCard(run, card);
    if (spoils.charm) run.charms.push(spoils.charm);
    if (type === 'boss') advanceAct(run);
  } else if (type === 'rest') {
    if (run.hp < run.maxHp * 0.6) restHeal(run);
    else {
      const card = autoPickUpgrade(run);
      if (card) upgradeCard(run, card.uid);
      else restHeal(run);
    }
  } else if (type === 'shop') {
    const shop = stockShop(run);
    const junk = run.deck.find((c) => cardDef(c).rarity === 'curse') ?? run.deck.find((c) => c.id === 'jab');
    if (junk) removeCard(run, shop, junk.uid);
    const want = autoPickCard(shop.cards.map((x) => x.card));
    if (want) buyCard(run, shop, shop.cards.findIndex((x) => x.card === want));
  } else if (type === 'treasure') {
    const id = rollCharm(run);
    if (id) run.charms.push(id);
  } else if (type === 'event') {
    const ev = rollEvent(run);
    applyChoice(run, ev.choices[0]);
  }
  return run.result ? 'over' : 'ok';
}

export function autoRunToEnd(seed) {
  const run = createRun(seed);
  let guard = 0;
  while (!run.result && guard < 200) {
    autoStep(run);
    guard += 1;
  }
  return run;
}
