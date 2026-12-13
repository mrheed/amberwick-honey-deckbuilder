// How each foe picks its next move: a fixed cycle (readable patterns a player can learn) or a
// weighted roll that never repeats a move too many times in a row.

export function chooseFirstMove(c, e) {
  const ai = e.def.ai;
  if (ai.type === 'cycle') {
    e.cycleAt = ai.randomStart ? Math.floor(c.rng.next() * ai.order.length) : 0;
    e.moveKey = ai.order[e.cycleAt];
  } else e.moveKey = rollWeighted(c, e);
  e.history = [];
}

export function chooseNextMove(c, e) {
  const ai = e.def.ai;
  e.history.push(e.moveKey);
  if (ai.type === 'cycle') {
    e.cycleAt = (e.cycleAt + 1) % ai.order.length;
    e.moveKey = ai.order[e.cycleAt];
  } else e.moveKey = rollWeighted(c, e);
}

function rollWeighted(c, e) {
  const ai = e.def.ai;
  const limit = ai.noRepeat ?? 99;
  const recent = (e.history ?? []).slice(-limit);
  const entries = Object.entries(ai.w).filter(([key]) => !(recent.length >= limit && recent.every((k) => k === key)));
  return c.rng.weighted(entries);
}
