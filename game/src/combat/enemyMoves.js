// What foes do: runs a move's ops, and summarises a move as the intent icons shown over a foe's
// head, with the real numbers it will hit for after Buzz, Sticky, Torn Wings and Honey Nose.
import { hit } from './damage.js';
import { addStatus } from './statuses.js';
import { addCardTo } from './deck.js';
import { makeCard } from './cardText.js';
import { attackValue } from './damage.js';

export const MOVE_OPS = {
  atk(c, e, op) {
    c.lastAttacker = `${e.name}'s ${e.def.moves[e.moveKey].name}`;
    for (let i = 0; i < op.hits; i += 1) {
      if (c.result) return;
      hit(c, e, c.hero, op.n);
    }
  },
  block(c, e, op) {
    c.addBlock(e, op.n);
  },
  blockAll(c, _e, op) {
    for (const ally of c.enemies) if (ally.alive) c.addBlock(ally, op.n);
  },
  buff(c, e, op) {
    addStatus(c, e, op.s, op.n);
  },
  buffAll(c, _e, op) {
    for (const ally of c.enemies) if (ally.alive) addStatus(c, ally, op.s, op.n);
  },
  debuff(c, _e, op) {
    addStatus(c, c.hero, op.s, op.n);
  },
  steal(c, e, op) {
    const n = Math.min(c.honey, op.n);
    if (n <= 0) return;
    c.honey -= n;
    e.stolen = (e.stolen ?? 0) + n;
    c.stats.honeyStolen += n;
    c.bus.emit('steal', { target: e, n });
  },
  curse(c, e, op) {
    for (let i = 0; i < op.n; i += 1) addCardTo(c, makeCard(op.id), op.to);
    c.bus.emit('curse', { target: e, id: op.id, n: op.n, to: op.to });
  },
  summon(c, e, op) {
    const count = c.enemies.filter((x) => x.alive && x.def.id === op.id).length;
    if (count >= op.max || c.enemies.filter((x) => x.alive).length >= 4) return;
    c.spawnEnemy(op.id);
  },
  heal(c, e, op) {
    const n = Math.min(op.n, e.maxHp - e.hp);
    e.hp += n;
    c.bus.emit('heal', { target: e, n });
  },
};

export function runMove(c, e) {
  const move = e.def.moves[e.moveKey];
  c.bus.emit('enemyMove', { target: e, name: move.name });
  for (const op of move.fx) {
    if (c.result || !e.alive) break;
    MOVE_OPS[op.op](c, e, op);
  }
}

/**
 * The intent icons for a foe's next move: kind (attack, defend, buff, debuff, steal, curse,
 * summon), the number to print and, for attacks, the hit count.
 */
export function intentOf(c, e) {
  const move = e.def.moves[e.moveKey];
  if (!move) return [];
  const out = [];
  for (const op of move.fx) {
    if (op.op === 'atk') out.push({ kind: 'attack', value: attackValue(c, e, c.hero, op.n), hits: op.hits });
    else if (op.op === 'block' || op.op === 'blockAll') out.push({ kind: 'defend', value: op.n });
    else if (op.op === 'buff' || op.op === 'buffAll' || op.op === 'heal') out.push({ kind: 'buff', value: op.n, status: op.s });
    else if (op.op === 'debuff') out.push({ kind: 'debuff', value: op.n, status: op.s });
    else if (op.op === 'steal') out.push({ kind: 'steal', value: op.n });
    else if (op.op === 'curse') out.push({ kind: 'curse', value: op.n, id: op.id });
    else if (op.op === 'summon') out.push({ kind: 'summon', value: 1 });
  }
  return out;
}

/** Total damage a foe's intent will deal to the knight (for the danger line). */
export function intentDamage(c, e) {
  return intentOf(c, e).filter((i) => i.kind === 'attack').reduce((s, i) => s + i.value * i.hits, 0);
}
