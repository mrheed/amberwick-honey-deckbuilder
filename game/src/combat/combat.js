// One fight: the knight, the foes, the piles, Energy and Honey, and the turn order.
// Player turn: Wax melts, Venom bites, Energy refills, draw 5, play cards. End turn: held cards
// become Honey (combat/honeyRule.js), drones sting, then each foe acts on the intent it showed.
import { ENEMIES, TWIN_NAMES } from '../data/enemies.js';
import { BASE_ENERGY, BASE_DRAW, BASE_HONEY_CAP } from '../data/keywords.js';
import { makePiles, drawCards, removeFromHand } from './deck.js';
import { cardDef, energyCost, honeyCost } from './cardText.js';
import { resolveCard } from './effects.js';
import { tickTurnStart, tickTurnEnd, addStatus } from './statuses.js';
import { chooseFirstMove, chooseNextMove } from './enemyAI.js';
import { runMove } from './enemyMoves.js';
import { convertHeldCards } from './honeyRule.js';
import { dronesSting, summonDrones } from './drones.js';
import { charmsOnCombatStart, charmsEnergyBonus, charmsOnTurnStart, charmsDrawBonus, charmsOnSweetPlayed } from './charmHooks.js';

let enemyUid = 1;

function makeEnemy(c, id, slot) {
  const def = ENEMIES[id];
  const hp = c.rng.int(def.hp[0], def.hp[1]);
  const twins = c.enemies ? c.enemies.filter((e) => e.def.id === id).length : 0;
  const name = id === 'yellowjacket' ? TWIN_NAMES[twins % 2] : def.name;
  return { uid: `e${enemyUid++}`, def, name, title: def.title, hp, maxHp: hp, block: 0, st: { ...(def.statuses ?? {}) }, alive: true, slot, stolen: 0, isHero: false };
}

export function createCombat({ run, enemyIds, rng, bus, kind = 'fight' }) {
  const c = {
    run,
    kind,
    rng,
    bus,
    hero: { uid: 'hero', isHero: true, name: run.heroName, hp: run.hp, maxHp: run.maxHp, block: 0, st: {} },
    droneSrc: { uid: 'drone', isHero: true, isDrone: true, hp: 1, block: 0, st: {} },
    enemies: [],
    piles: makePiles(run.deck, rng),
    energy: 0,
    maxEnergy: BASE_ENERGY,
    honey: 0,
    honeyCap: BASE_HONEY_CAP,
    drones: 0,
    turn: 0,
    phase: 'player',
    result: null,
    killedBy: null,
    lastAttacker: null,
    firstStingUsed: false,
    lastForecast: null,
    stats: { damageDealt: 0, damageTaken: 0, honeyMade: 0, honeySpent: 0, honeyStolen: 0, cardsPlayed: 0, cardsHeld: 0, kills: 0, turns: 0, maxHit: 0 },
  };
  c.hasCharm = (id) => run.charms.includes(id);
  c.addBlock = (fighter, n) => {
    if (n <= 0) return;
    fighter.block += n;
    bus.emit('block', { target: fighter, n });
  };
  c.gainHoney = (n, source, card = null) => {
    const room = c.honeyCap - c.honey;
    const got = Math.max(0, Math.min(n, room));
    c.honey += got;
    c.stats.honeyMade += got;
    bus.emit('honey', { n: got, lost: n - got, source, card });
    return got;
  };
  c.spendHoney = (n, card = null) => {
    const spent = Math.min(c.honey, n);
    c.honey -= spent;
    c.stats.honeySpent += spent;
    bus.emit('honeySpend', { n: spent, card });
  };
  c.spawnEnemy = (id) => {
    const used = new Set(c.enemies.filter((e) => e.alive).map((e) => e.slot));
    let slot = 0;
    while (used.has(slot)) slot += 1;
    const e = makeEnemy(c, id, slot);
    c.enemies.push(e);
    chooseFirstMove(c, e);
    bus.emit('spawn', { target: e });
    return e;
  };
  enemyIds.forEach((id, slot) => {
    const e = makeEnemy(c, id, slot);
    c.enemies.push(e);
  });
  for (const e of c.enemies) chooseFirstMove(c, e);
  charmsOnCombatStart(c);
  startPlayerTurn(c);
  return c;
}

export function startPlayerTurn(c) {
  c.turn += 1;
  c.stats.turns = c.turn;
  c.phase = 'player';
  c.stungThisTurn = false;
  c.hero.block = 0;
  tickTurnStart(c, c.hero);
  if (c.result) return;
  c.energy = c.maxEnergy + charmsEnergyBonus(c);
  c.turnEnergy = c.energy;
  if (c.hero.st.favor) addStatus(c, c.hero, 'buzz', c.hero.st.favor);
  if (c.hero.st.doctrine) summonDrones(c, c.hero.st.doctrine);
  if (c.hero.st.crystal) c.gainHoney(c.hero.st.crystal, 'power');
  charmsOnTurnStart(c);
  drawCards(c, BASE_DRAW + charmsDrawBonus(c));
  c.bus.emit('turnStart', { turn: c.turn });
}

/** Whether a card in hand can be played now, and why not. */
export function canPlay(c, card) {
  const def = cardDef(card);
  if (c.phase !== 'player' || c.result) return { ok: false, reason: 'Not your turn' };
  if (def.unplayable) return { ok: false, reason: 'Unplayable' };
  if (energyCost(card) > c.energy) return { ok: false, reason: 'Not enough Energy' };
  if (honeyCost(card) > c.honey) return { ok: false, reason: `Needs ${honeyCost(card)} Honey` };
  return { ok: true, reason: '' };
}

/** Play the hand card with `uid` at the foe `targetUid` (or none). Returns true when played. */
export function playCard(c, uid, targetUid = null) {
  const card = c.piles.hand.find((x) => x.uid === uid);
  if (!card || !canPlay(c, card).ok) return false;
  const def = cardDef(card);
  let target = c.enemies.find((e) => e.uid === targetUid && e.alive) ?? null;
  if (def.target === 'enemy' && !target) target = c.enemies.find((e) => e.alive) ?? null;
  removeFromHand(c, uid);
  c.energy -= energyCost(card);
  const sweet = honeyCost(card);
  if (sweet > 0) c.spendHoney(sweet, card);
  c.stats.cardsPlayed += 1;
  c.bus.emit('play', { card, def, target });
  if (def.family === 'sting' && !c.stungThisTurn) {
    c.stungThisTurn = true;
    for (const e of c.enemies) if (e.alive && e.st.watchful) addStatus(c, e, 'buzz', e.st.watchful);
  }
  resolveCard(c, card, def, target);
  if (sweet > 0 && !c.result) charmsOnSweetPlayed(c);
  if (def.fade || def.family === 'royal') c.piles.faded.push(card);
  else c.piles.discard.push(card);
  return true;
}

/** End the knight's turn: the hive's rule, drones, end-of-turn powers, then the foes' phase begins. */
export function endPlayerTurn(c) {
  if (c.phase !== 'player' || c.result) return null;
  const fc = convertHeldCards(c);
  c.lastForecast = fc;
  if (c.hero.st.hivemind) c.addBlock(c.hero, Math.floor(c.honey / 2));
  dronesSting(c);
  const keep = [];
  for (const card of c.piles.hand) {
    const def = cardDef(card);
    if (def.keep) keep.push(card);
    else c.piles.discard.push(card);
  }
  c.piles.hand = keep;
  tickTurnEnd(c, c.hero);
  c.bus.emit('turnEnd', { forecast: fc });
  if (c.result) return fc;
  c.phase = 'enemy';
  for (const e of c.enemies) {
    if (!e.alive) continue;
    e.block = 0;
    tickTurnStart(c, e);
  }
  return fc;
}

/** The foes that will act this phase, in order. */
export function enemyQueue(c) {
  return c.enemies.filter((e) => e.alive).map((e) => e.uid);
}

export function enemyAct(c, uid) {
  const e = c.enemies.find((x) => x.uid === uid);
  if (!e || !e.alive || c.result) return;
  if (e.st.thief && e.stolen > 0 && e.hp <= e.maxHp * 0.3) {
    e.alive = false;
    e.fled = true;
    c.bus.emit('flee', { target: e, n: e.stolen });
    if (c.enemies.every((x) => !x.alive)) c.result = 'win';
    return;
  }
  runMove(c, e);
  if (e.alive) {
    tickTurnEnd(c, e);
    chooseNextMove(c, e);
  }
}

export function finishEnemyPhase(c) {
  if (c.result) return;
  startPlayerTurn(c);
}

/** Run a whole foe phase at once (autopilot and tests). */
export function runEnemyPhase(c) {
  for (const uid of enemyQueue(c)) enemyAct(c, uid);
  finishEnemyPhase(c);
}
