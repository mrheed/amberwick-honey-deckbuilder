// Which foes wait behind a cell: easy fights first in each act, then the normal pool, elites
// and the act's boss.
import { ACTS } from '../data/acts.js';

export function rollEncounter(run, type) {
  const act = ACTS[run.act];
  const rng = run.fightRng;
  if (type === 'boss') return act.boss.slice();
  if (type === 'elite') return rng.pick(act.elites).slice();
  const pool = run.fightsInAct < 2 ? act.easy : act.normal;
  return rng.pick(pool).slice();
}
