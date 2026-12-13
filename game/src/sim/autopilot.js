// A simple player for the screenshot scenes and the balance simulator: it reads intents, blocks
// what is coming, kills what it can, and holds cards whose play is worth less than their Honey.
import { cardDef, energyCost, honeyCost, cardValue } from '../combat/cardText.js';
import { canPlay, playCard, endPlayerTurn, runEnemyPhase } from '../combat/combat.js';
import { intentDamage } from '../combat/enemyMoves.js';
import { attackValue } from '../combat/damage.js';
import { reachableNodes } from '../run/mapGen.js';
import { currentMap } from '../run/run.js';

const CARD_TIER = {
  royalJelly: 9, meadFrenzy: 9, stockpile: 8, longWinter: 8, crystalComb: 8, honeyFlood: 8, waxFortress: 7, goldenHour: 7, stingerStorm: 8,
  hornetLesson: 7, glaze: 7, queensFavor: 7, swarmDoctrine: 7, hiveMind: 6, sweetTooth: 6, pollenBurst: 6, combCrash: 6, venomSwarm: 6,
  diveBomb: 6, barbedStab: 5, wingClip: 5, propolis: 5, holdCell: 6, patientComb: 6, droneEscort: 5, amberTrap: 5, sip: 5, nectarStrike: 5,
  doublePrick: 4, swiftSting: 4, stickySlap: 4, smokePuff: 4, waxSeal: 4, scoutDance: 4, roundDance: 4, pollenPouch: 4, bumbleBash: 4, lastSting: 5,
  venomGlands: 5, droneBarrage: 3, buzzCall: 3, waggleMap: 3, nectarSea: 5, combWall: 5, foragerHum: 3,
};

function incoming(c) {
  return c.enemies.filter((e) => e.alive).reduce((s, e) => s + intentDamage(c, e), 0);
}

function bestTarget(c, dmg) {
  const alive = c.enemies.filter((e) => e.alive);
  const killable = alive.filter((e) => e.hp + e.block <= attackValue(c, c.hero, e, dmg));
  const pool = killable.length ? killable : alive;
  return pool.reduce((a, b) => (intentDamage(c, b) > intentDamage(c, a) || (a.hp > b.hp && intentDamage(c, b) === intentDamage(c, a)) ? b : a), pool[0]);
}

function valueOf(c, card) {
  const def = cardDef(card);
  const need = Math.max(0, incoming(c) - c.hero.block);
  let v = 0;
  let target = null;
  for (const op of def.fx) {
    const n = op.v !== undefined ? cardValue(card, op.v) : op.n ?? 0;
    if (op.op === 'dmg' || op.op === 'dmgHoney') {
      const base = op.op === 'dmgHoney' ? n + Math.floor(c.honey / op.per) : n;
      target = bestTarget(c, base);
      const total = attackValue(c, c.hero, target, base) * (op.hits ?? 1);
      const wall = target ? target.hp + target.block : 0;
      v += Math.min(wall, total);
      if (target && total >= wall) v += 10 + intentDamage(c, target) * 1.5;
    } else if (op.op === 'dmgAll') v += n * (op.hits ?? 1) * c.enemies.filter((e) => e.alive).length * 0.9;
    else if (op.op === 'flood') v += c.honey * n * c.enemies.filter((e) => e.alive).length * 0.8 - c.honey * 0.4;
    else if (op.op === 'dmgWax') v += c.hero.block * 0.9;
    else if (op.op === 'block') v += Math.min(n, need) * 1.15 + 0.5;
    else if (op.op === 'blockPerHand') v += Math.min(n * (c.piles.hand.length - 1), need) * 1.15;
    else if (op.op === 'doubleBlock') v += Math.min(c.hero.block + n, need);
    else if (op.op === 'draw') v += n * 2.5;
    else if (op.op === 'energy') v += n * 5;
    else if (op.op === 'honey') v += n * 0.6;
    else if (op.op === 'honeyPerHand') v += n * c.piles.hand.length * 0.6;
    else if (op.op === 'status') v += n * (op.s === 'venom' ? 2 : 3);
    else if (op.op === 'power') v += 14 - c.turn * 2;
    else if (op.op === 'drone') v += n * 5;
    else if (op.op === 'droneVolley') v += c.drones * n;
    else if (op.op === 'loseHp') v -= 5;
  }
  if (def.target === 'enemy' && !target) target = bestTarget(c, 6);
  v -= honeyCost(card) * 0.25;
  return { v, target };
}

/** Play one turn: keep playing the best card while it beats the Honey it would make if held. */
export function autoTurn(c, opts = {}) {
  const holdValue = opts.holdValue ?? 3;
  let guard = 0;
  while (!c.result && guard < 20) {
    guard += 1;
    let best = null;
    for (const card of c.piles.hand) {
      if (!canPlay(c, card).ok) continue;
      const { v, target } = valueOf(c, card);
      const cost = energyCost(card);
      const score = v - cost * 0.5;
      if (score > holdValue && (!best || score > best.score)) best = { card, target, score };
    }
    if (!best) break;
    playCard(c, best.card.uid, best.target ? best.target.uid : null);
  }
}

/** Fight to the end; returns the result. */
export function autoCombat(c, opts = {}) {
  let turns = 0;
  while (!c.result && turns < 60) {
    autoTurn(c, opts);
    if (c.result) break;
    endPlayerTurn(c);
    if (c.result) break;
    runEnemyPhase(c);
    turns += 1;
  }
  return c.result ?? 'lose';
}

/** Choose the next map cell: springs when hurt, elites when healthy, shops when rich. */
export function autoPickNode(run) {
  const options = reachableNodes(currentMap(run), run.pos);
  const hpFrac = run.hp / run.maxHp;
  const scoreOf = (n) => {
    if (n.type === 'boss') return 100;
    if (n.type === 'rest') return hpFrac < 0.55 ? 30 : 4;
    if (n.type === 'elite') return hpFrac > 0.7 ? 14 : -10;
    if (n.type === 'shop') return run.pollen > 140 ? 16 : 2;
    if (n.type === 'treasure') return 20;
    if (n.type === 'event') return 8;
    return 10;
  };
  return options.reduce((a, b) => (scoreOf(b) > scoreOf(a) ? b : a), options[0]);
}

export function autoPickCard(cards) {
  let best = null;
  for (const card of cards) {
    const t = (CARD_TIER[card.id] ?? 0) + (card.up ? 1 : 0);
    if (!best || t > best.t) best = { card, t };
  }
  return best && best.t >= 4 ? best.card : null;
}

export function autoPickUpgrade(run) {
  let best = null;
  for (const card of run.deck) {
    if (card.up || cardDef(card).rarity === 'curse') continue;
    const t = CARD_TIER[card.id] ?? (card.id === 'lance' ? 6 : 1);
    if (!best || t > best.t) best = { card, t };
  }
  return best ? best.card : null;
}
