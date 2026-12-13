// Balance check: play many seeded runs with the autopilot and report how far they get.
import { autoRunToEnd } from '../game/src/sim/autoRun.js';
const n = Number(process.argv[2] ?? 200);
let wins = 0; const floors = []; const killers = {};
for (let s = 1; s <= n; s += 1) {
  const run = autoRunToEnd(s);
  if (run.result === 'victory') wins += 1;
  floors.push(run.stats.floors);
  if (run.killedBy) { const k = run.killedBy.split("'")[0]; killers[k] = (killers[k] ?? 0) + 1; }
}
floors.sort((a, b) => a - b);
console.log(`runs ${n} wins ${wins} median floor ${floors[n >> 1]} p25 ${floors[n >> 2]} p75 ${floors[(3 * n) >> 2]}`);
console.log(Object.entries(killers).sort((a, b) => b[1] - a[1]).slice(0, 10));
