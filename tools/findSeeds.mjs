// Lists seeds whose autopilot run reaches a given floor, with how it ended.
import { autoRunToEnd } from '../game/src/sim/autoRun.js';
const want = Number(process.argv[2] ?? 30);
const out = [];
for (let s = 1; s <= 400; s += 1) {
  const run = autoRunToEnd(s);
  if (run.stats.floors >= want) out.push(`${s}:${run.result}:${run.stats.floors}:${run.killedBy ?? ''}:hp${run.hp}`);
}
console.log(out.join('\n'));
