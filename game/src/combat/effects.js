// The card effect resolver: runs a card's ops (data/cards.js) against the fight. Each op is one
// small rule, so new cards are new rows of data, not new code.
import { cardValue, makeCard } from './cardText.js';
import { hit, loseHp } from './damage.js';
import { addStatus } from './statuses.js';
import { drawCards, addCardTo } from './deck.js';
import { summonDrones, droneVolley } from './drones.js';

function liveEnemies(c) {
  return c.enemies.filter((e) => e.alive);
}

function val(card, op) {
  return op.v !== undefined ? cardValue(card, op.v) : op.n ?? 0;
}

/** Bonus damage on the first STING of the fight (Stinger Whetstone). */
function stingBonus(c, card) {
  if (card.family !== 'sting' || c.firstStingUsed) return 0;
  c.firstStingUsed = true;
  return c.hasCharm('whetstone') ? 8 : 0;
}

export const OPS = {
  dmg(c, card, op, target, def) {
    const hits = op.hits ?? 1;
    let base = val(card, op) + stingBonus(c, def);
    for (let i = 0; i < hits; i += 1) {
      if (!target || !target.alive) target = liveEnemies(c)[0];
      if (!target) return;
      hit(c, c.hero, target, base);
      base = val(card, op);
    }
  },
  dmgAll(c, card, op, _t, def) {
    const hits = op.hits ?? 1;
    let bonus = stingBonus(c, def);
    for (let i = 0; i < hits; i += 1) {
      for (const e of liveEnemies(c)) hit(c, c.hero, e, val(card, op) + bonus);
      bonus = 0;
    }
  },
  dmgHoney(c, card, op, target) {
    if (target && target.alive) hit(c, c.hero, target, val(card, op) + Math.floor(c.honey / op.per));
  },
  dmgWax(c, _card, _op, target) {
    if (target && target.alive) hit(c, c.hero, target, c.hero.block);
  },
  flood(c, card, op) {
    const spent = c.honey;
    c.spendHoney(spent);
    if (spent <= 0) return;
    for (const e of liveEnemies(c)) hit(c, c.hero, e, spent * val(card, op));
  },
  block(c, card, op) {
    c.addBlock(c.hero, val(card, op));
  },
  doubleBlock(c) {
    c.addBlock(c.hero, c.hero.block);
  },
  blockPerHand(c, card, op) {
    c.addBlock(c.hero, val(card, op) * c.piles.hand.length);
  },
  draw(c, card, op) {
    drawCards(c, val(card, op));
  },
  energy(c, card, op) {
    c.energy += val(card, op);
    c.bus.emit('energy', { n: val(card, op) });
  },
  honey(c, card, op) {
    const n = val(card, op);
    if (n >= 0) c.gainHoney(n, 'card');
    else c.spendHoney(Math.min(c.honey, -n));
  },
  honeyPerHand(c, card, op) {
    c.gainHoney(val(card, op) * c.piles.hand.length, 'card');
  },
  status(c, card, op, target) {
    const n = val(card, op);
    if (op.to === 'all') for (const e of liveEnemies(c)) addStatus(c, e, op.s, n);
    else if (op.to === 'self') addStatus(c, c.hero, op.s, n);
    else addStatus(c, target && target.alive ? target : liveEnemies(c)[0], op.s, n);
  },
  power(c, card, op) {
    addStatus(c, c.hero, op.s, val(card, op));
  },
  cap(c, _card, op) {
    c.honeyCap += op.n;
  },
  drone(c, card, op) {
    summonDrones(c, val(card, op));
  },
  droneVolley(c, card, op, target) {
    droneVolley(c, target, val(card, op));
  },
  loseHp(c, _card, op) {
    loseHp(c, c.hero, op.n, 'self');
  },
  addCard(c, _card, op) {
    addCardTo(c, makeCard(op.id), op.to ?? 'discard');
  },
};

/** Run every op of a card. `target` is the chosen enemy for single-target cards. */
export function resolveCard(c, card, def, target) {
  for (const op of def.fx) {
    if (c.result) break;
    const fn = OPS[op.op];
    if (!fn) throw new Error(`unknown card op ${op.op}`);
    fn(c, card, op, target, def);
  }
  // Venom Glands: stings also poison.
  if (def.family === 'sting' && c.hero.st.glands && !c.result) {
    const tgt = target && target.alive ? target : liveEnemies(c)[0];
    if (def.target === 'all') for (const e of liveEnemies(c)) addStatus(c, e, 'venom', c.hero.st.glands);
    else if (tgt) addStatus(c, tgt, 'venom', c.hero.st.glands);
  }
}
