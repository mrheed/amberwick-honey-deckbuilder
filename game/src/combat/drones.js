// Drones: worker bees that orbit the knight and sting a random foe at the end of each turn.
import { MAX_DRONES, DRONE_DAMAGE } from '../data/keywords.js';
import { hit } from './damage.js';

export function summonDrones(c, n) {
  const before = c.drones;
  c.drones = Math.min(MAX_DRONES, c.drones + n);
  if (c.drones > before) c.bus.emit('drones', { n: c.drones - before, total: c.drones });
}

/** End-of-turn drone stings, each at a random living foe. */
export function dronesSting(c) {
  for (let i = 0; i < c.drones; i += 1) {
    const alive = c.enemies.filter((e) => e.alive);
    if (!alive.length) return;
    const tgt = alive[Math.floor(c.rng.next() * alive.length)];
    c.bus.emit('droneFly', { index: i, target: tgt });
    hit(c, c.droneSrc, tgt, DRONE_DAMAGE);
  }
}

/** Drone Volley: every drone stings the chosen foe now. */
export function droneVolley(c, target, each) {
  for (let i = 0; i < c.drones; i += 1) {
    const tgt = target && target.alive ? target : c.enemies.find((e) => e.alive);
    if (!tgt) return;
    c.bus.emit('droneFly', { index: i, target: tgt });
    hit(c, c.droneSrc, tgt, each);
  }
}
