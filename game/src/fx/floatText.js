// Floating numbers and callouts: damage that pops and falls, "+2 HONEY" that rises from held
// cards, "BLOCKED" on Wax. Each pops with an overshoot so a hit lands with weight.
import { text } from '../render/draw.js';
import { ease } from '../core/tween.js';

export function makeFloatText() {
  const items = [];
  return {
    add(str, x, y, opts = {}) {
      items.push({ str, x, y, t: 0, life: opts.life ?? 1.1, color: opts.color ?? '#ffffff', size: opts.size ?? 34, vy: opts.vy ?? -50, vx: opts.vx ?? 0, gravity: opts.gravity ?? 0, delay: opts.delay ?? 0 });
    },
    update(dt) {
      for (let i = items.length - 1; i >= 0; i -= 1) {
        const it = items[i];
        if (it.delay > 0) {
          it.delay -= dt;
          continue;
        }
        it.t += dt;
        it.vy += it.gravity * dt;
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        if (it.t >= it.life) items.splice(i, 1);
      }
    },
    draw(ctx) {
      for (const it of items) {
        if (it.delay > 0) continue;
        const k = it.t / it.life;
        const pop = it.t < 0.18 ? ease.outBack(it.t / 0.18) : 1;
        const alpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.scale(pop, pop);
        text(ctx, it.str, 0, 0, { size: it.size, align: 'center', baseline: 'middle', color: it.color, alpha, strokeWidth: Math.max(4, it.size / 5) });
        ctx.restore();
      }
    },
    clear() {
      items.length = 0;
    },
  };
}
