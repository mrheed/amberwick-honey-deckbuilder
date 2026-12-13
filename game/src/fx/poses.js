// Short body animations per fighter: a forward lunge when attacking and a recoil when hit.
// Each is a 0..1 curve that rises and falls over a fraction of a second.

export function makePoses() {
  const timers = new Map();
  const start = (uid, kind, length) => timers.set(`${uid}:${kind}`, { t: 0, length });
  return {
    lunge(uid) {
      start(uid, 'lunge', 0.32);
    },
    hurt(uid) {
      start(uid, 'hurt', 0.28);
    },
    update(dt) {
      for (const [key, v] of timers) {
        v.t += dt;
        if (v.t >= v.length) timers.delete(key);
      }
    },
    get(uid, kind) {
      const v = timers.get(`${uid}:${kind}`);
      if (!v) return 0;
      return Math.sin(Math.PI * (v.t / v.length));
    },
  };
}
