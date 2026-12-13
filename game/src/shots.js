// The screenshot scenes behind ?shot=<name>&seed=<n>. Each plays a real run forward with the
// autopilot (sim/autopilot.js) under the real rules, stops at a chosen room, then plays out a
// moment on the actual screens, frame by frame, so every number on screen is a true count.
import { createRun, enterNode } from './run/run.js';
import { autoStep, autoRunToEnd } from './sim/autoRun.js';
import { autoTurn } from './sim/autopilot.js';
import { endPlayerTurn, runEnemyPhase, canPlay } from './combat/combat.js';
import { cardDef, honeyCost, needsTarget } from './combat/cardText.js';
import { reachableNodes } from './run/mapGen.js';
import { currentMap } from './run/run.js';

const FRAME = 1 / 60;

function step(app, seconds) {
  for (let t = 0; t < seconds; t += FRAME) app.update(FRAME);
}

/** Play the run with the autopilot until `stop(run, node)` says to stop before a room. */
function runUntil(seed, stop) {
  const run = createRun(seed);
  let guard = 0;
  while (!run.result && guard < 300) {
    if (autoStep(run, { stopBefore: stop }) === 'stopped') return run;
    guard += 1;
  }
  return run;
}

/** Enter a fight room on the real combat screen and let the autopilot play `turns` turns. */
function fightTo(app, run, type, turns) {
  const node = reachableNodes(currentMap(run), run.pos).find((n) => n.type === type);
  enterNode(run, node);
  app.run = run;
  app.go('combat', { type, seed: run.seed });
  const scr = app.current;
  for (let i = 0; i < turns && !scr.c.result; i += 1) {
    autoTurn(scr.c, { holdValue: 4 });
    endPlayerTurn(scr.c);
    if (!scr.c.result) runEnemyPhase(scr.c);
  }
  scr.floats.clear();
  scr.particles.clear();
  scr.callouts = [];
  scr.timers = [];
  scr.discarding = [];
  scr.banner = null;
  step(app, 1.2);
  return scr;
}

function bestAttack(c) {
  let best = null;
  for (const card of c.piles.hand) {
    const def = cardDef(card);
    if (!canPlay(c, card).ok || def.family !== 'sting' || honeyCost(card) > 0) continue;
    if (!best || def.fx.length > cardDef(best).fx.length || card.up) best = card;
  }
  return best;
}

export const SCENES = {
  /** Cover: the last boss of the climb, mid-turn, a sting landing while a Sweet card waits on Honey. */
  fight(app, seed) {
    const run = runUntil(seed, (r, node) => r.act === 2 && node.type === 'boss');
    const scr = fightTo(app, run, 'boss', 2);
    const c = scr.c;
    const card = bestAttack(c);
    const boss = c.enemies.find((e) => e.def.boss && e.alive) ?? c.enemies.find((e) => e.alive);
    const sweet = c.piles.hand.find((x) => honeyCost(x) > 0 && x !== card);
    if (sweet) scr.hover = sweet.uid;
    step(app, 0.3);
    if (card) scr.tryPlay(card, needsTarget(card) ? boss : null);
    if (sweet) scr.hover = sweet.uid;
    step(app, 0.27);
  },
  /** The honeycomb map of Act III, halfway up, the road so far in gold. */
  map(app, seed) {
    const run = runUntil(seed, (r, node) => r.act === 2 && node.row === 5);
    app.run = run;
    app.go('map', {});
    step(app, 0.5);
  },
  /** The rule in action: ending a turn against the Honey Bear, held cards pouring into the comb. */
  honey(app, seed) {
    const run = runUntil(seed, (r, node) => r.act === 1 && node.type === 'boss');
    const scr = fightTo(app, run, 'boss', 1);
    const c = scr.c;
    autoTurn(c, { holdValue: 6 });
    scr.endTurn();
    scr.banner = null;
    step(app, 0.3);
  },
  /** Spoils after the Honey Bear falls: Pollen, a boss Charm, three rare cards, the fight's tally. */
  reward(app, seed) {
    const run = runUntil(seed, (r, node) => r.act === 1 && node.type === 'boss');
    const scr = fightTo(app, run, 'boss', 60);
    scr.finish();
    step(app, 0.4);
  },
  /** The end of a run: why you fell, what saves you, the score as a formula. */
  end(app, seed) {
    const run = autoRunToEnd(seed);
    app.run = run;
    app.go('end', {});
    step(app, 0.3);
  },
  title(app) {
    app.go('title', {});
    step(app, 0.4);
  },
};

export function stageShot(app, name, seed) {
  app.frozen = true;
  (SCENES[name] ?? SCENES.title)(app, seed);
}
