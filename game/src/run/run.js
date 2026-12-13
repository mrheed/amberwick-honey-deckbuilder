// A run: the climb from the Clover Meadow to the Paper Nest. Holds the knight's HP, Pollen,
// deck and charms, the three act maps, where the knight stands and the tallies for the score.
import { makeRng } from '../core/rng.js';
import { HERO } from '../data/hero.js';
import { STARTER_DECK } from '../data/cards.js';
import { STARTER_CHARM } from '../data/charms.js';
import { ACTS, FLOORS_PER_ACT, ACT_COUNT } from '../data/acts.js';
import { makeCard } from '../combat/cardText.js';
import { generateMap, findNode } from './mapGen.js';

export function createRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed,
    rng,
    mapRng: rng.fork('map'),
    lootRng: rng.fork('loot'),
    fightRng: rng.fork('fight'),
    heroName: HERO.name,
    hp: HERO.maxHp,
    maxHp: HERO.maxHp,
    pollen: HERO.startPollen,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    charms: [STARTER_CHARM],
    act: 0,
    maps: [],
    pos: null,
    room: null,
    fightsInAct: 0,
    keptHoney: 0,
    result: null,
    killedBy: null,
    log: [],
    path: [],
    stats: { floors: 0, fights: 0, elites: 0, bosses: 0, honeyMade: 0, honeySpent: 0, honeyStolen: 0, cardsPlayed: 0, cardsHeld: 0, damageDealt: 0, damageTaken: 0, pollenEarned: 0, turns: 0, kills: 0, cardsAdded: 0, upgrades: 0, removed: 0 },
  };
  for (let a = 0; a < ACT_COUNT; a += 1) run.maps.push(generateMap(run.mapRng, a));
  return run;
}

export function currentMap(run) {
  return run.maps[run.act];
}

export function actInfo(run) {
  return ACTS[run.act];
}

/** The floor number across the whole climb, 1..30. */
export function floorNumber(run) {
  const inAct = run.pos ? run.pos.row + 1 : 0;
  return run.act * FLOORS_PER_ACT + inAct;
}

/** Step onto a cell: record it and return its room type. */
export function enterNode(run, node) {
  run.pos = { row: node.row, col: node.col };
  currentMap(run).visited.push({ row: node.row, col: node.col });
  run.room = node.type;
  run.stats.floors = floorNumber(run);
  run.path.push({ floor: floorNumber(run), type: node.type, act: run.act });
  return node.type;
}

export function currentNode(run) {
  return run.pos ? findNode(currentMap(run), run.pos.row, run.pos.col) : null;
}

/** After the boss: the next act (heal most of the way) or victory. */
export function advanceAct(run) {
  if (run.act >= ACT_COUNT - 1) {
    run.result = 'victory';
    return false;
  }
  run.act += 1;
  run.pos = null;
  run.fightsInAct = 0;
  run.hp = Math.min(run.maxHp, run.hp + Math.ceil((run.maxHp - run.hp) * 0.75));
  return true;
}

export function addLog(run, line) {
  run.log.push(line);
  if (run.log.length > 40) run.log.shift();
}

/** Fold one fight's tallies into the run's. */
export function absorbCombatStats(run, cs) {
  run.stats.honeyMade += cs.honeyMade;
  run.stats.honeySpent += cs.honeySpent;
  run.stats.honeyStolen += cs.honeyStolen;
  run.stats.cardsPlayed += cs.cardsPlayed;
  run.stats.cardsHeld += cs.cardsHeld;
  run.stats.damageDealt += cs.damageDealt;
  run.stats.damageTaken += cs.damageTaken;
  run.stats.turns += cs.turns;
  run.stats.kills += cs.kills;
}
