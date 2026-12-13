// Statuses on fighters: adding them, and their ticks at the start and end of a fighter's turn.
import { STATUSES } from '../data/keywords.js';
import { loseHp } from './damage.js';

/** Statuses that count down by 1 at the end of their holder's turn. */
const COUNTDOWN = ['sticky', 'torn'];

export function addStatus(c, fighter, id, n) {
  if (!fighter || fighter.hp <= 0 || n === 0) return;
  fighter.st[id] = (fighter.st[id] ?? 0) + n;
  if (fighter.st[id] <= 0) delete fighter.st[id];
  c.bus.emit('status', { target: fighter, id, n, name: STATUSES[id]?.name ?? id });
}

/** Venom bites at the start of the holder's turn, then weakens by 1. */
export function tickTurnStart(c, fighter) {
  const venom = fighter.st.venom ?? 0;
  if (venom > 0) {
    loseHp(c, fighter, venom, 'venom');
    fighter.st.venom = venom - 1;
    if (fighter.st.venom <= 0) delete fighter.st.venom;
  }
  if (fighter.st.shell && fighter.hp > 0) {
    fighter.block += fighter.st.shell;
    c.bus.emit('block', { target: fighter, n: fighter.st.shell });
  }
}

export function tickTurnEnd(c, fighter) {
  for (const id of COUNTDOWN) {
    if (fighter.st[id]) {
      fighter.st[id] -= 1;
      if (fighter.st[id] <= 0) delete fighter.st[id];
    }
  }
}

/** The statuses of a fighter as a list for the HUD, buffs first. */
export function statusList(fighter) {
  return Object.entries(fighter.st)
    .filter(([, n]) => n > 0)
    .map(([id, n]) => ({ id, n, def: STATUSES[id] ?? { name: id, color: '#fff', bad: false, text: '' } }))
    .sort((a, b) => Number(a.def.bad) - Number(b.def.bad));
}
