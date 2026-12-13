// Easing curves and a tiny tween list: cards glide to their slots, numbers pop, panels slide in.

export const ease = {
  linear: (t) => t,
  outCubic: (t) => 1 - (1 - t) ** 3,
  inCubic: (t) => t * t * t,
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  outBack: (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
  },
  outElastic: (t) => {
    if (t === 0 || t === 1) return t;
    return 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
  },
};

/** Move `value` toward `target` with critically damped smoothing; frame-rate independent. */
export function approach(value, target, rate, dt) {
  return target + (value - target) * Math.exp(-rate * dt);
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/** A list of running tweens, each calling `apply(eased)` until done, then `done()`. */
export function makeTweens() {
  const list = [];
  return {
    add(duration, apply, curve = ease.outCubic, done = null, delay = 0) {
      list.push({ t: -delay, duration, apply, curve, done });
    },
    update(dt) {
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const tw = list[i];
        tw.t += dt;
        if (tw.t < 0) continue;
        const k = Math.min(1, tw.t / tw.duration);
        tw.apply(tw.curve(k));
        if (k >= 1) {
          list.splice(i, 1);
          if (tw.done) tw.done();
        }
      }
    },
    get busy() {
      return list.length > 0;
    },
    clear() {
      list.length = 0;
    },
  };
}
