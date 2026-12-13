// Screen shake and hit-flash: a big hit kicks the camera and flashes the struck fighter white.

export function makeShake() {
  let power = 0;
  return {
    kick(amount) {
      power = Math.min(24, power + amount);
    },
    update(dt) {
      power = Math.max(0, power - dt * 60);
    },
    apply(ctx, t) {
      if (power <= 0) return;
      ctx.translate(Math.sin(t * 91) * power * 0.6, Math.cos(t * 77) * power * 0.5);
    },
    get power() {
      return power;
    },
  };
}

/** Per-fighter flash timers: set on a hit, read by the painter to blink white. */
export function makeFlashes() {
  const timers = new Map();
  return {
    flash(uid, time = 0.18) {
      timers.set(uid, time);
    },
    update(dt) {
      for (const [uid, v] of timers) {
        if (v - dt <= 0) timers.delete(uid);
        else timers.set(uid, v - dt);
      }
    },
    level(uid) {
      return timers.get(uid) ?? 0;
    },
  };
}
