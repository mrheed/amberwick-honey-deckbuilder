// Particles: honey droplets that fly to the comb, wax flakes, sparks on a hit, confetti petals
// when a boss falls. Plain arrays, updated and drawn each frame.
import { dropPath } from '../render/draw.js';

export function makeParticles(rand = Math.random) {
  const list = [];
  return {
    burst(x, y, n, opts = {}) {
      const { color = '#ffc94a', speed = 220, life = 0.7, size = 5, gravity = 500, kind = 'spark', spread = Math.PI * 2, angle = -Math.PI / 2 } = opts;
      for (let i = 0; i < n; i += 1) {
        const a = angle + (rand() - 0.5) * spread;
        const v = speed * (0.4 + rand() * 0.6);
        list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: life * (0.6 + rand() * 0.4), t: 0, color, size: size * (0.6 + rand() * 0.6), gravity, kind, spin: rand() * 6 });
      }
    },
    /** A droplet that flies from (x, y) to (tx, ty) along an arc (Honey to the comb). */
    flyTo(x, y, tx, ty, opts = {}) {
      const { color = '#ffc94a', life = 0.75, size = 7, delay = 0, kind = 'drop' } = opts;
      list.push({ x, y, sx: x, sy: y, tx, ty, t: -delay, life, color, size, kind, arc: -120 - rand() * 80, homing: true });
    },
    update(dt) {
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const p = list[i];
        p.t += dt;
        if (p.t < 0) continue;
        if (p.homing) {
          const k = Math.min(1, p.t / p.life);
          const e = k * k * (3 - 2 * k);
          p.x = p.sx + (p.tx - p.sx) * e;
          p.y = p.sy + (p.ty - p.sy) * e + p.arc * Math.sin(Math.PI * k);
        } else {
          p.vy += p.gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.spin += dt * 8;
        }
        if (p.t >= p.life) list.splice(i, 1);
      }
    },
    draw(ctx) {
      for (const p of list) {
        if (p.t < 0) continue;
        const alpha = p.homing ? 1 : Math.max(0, 1 - p.t / p.life);
        ctx.save();
        ctx.globalAlpha = alpha;
        if (p.kind === 'drop') {
          dropPath(ctx, p.x, p.y, p.size);
          ctx.fillStyle = p.color;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#1b0f06';
          ctx.stroke();
        } else if (p.kind === 'petal') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.spin);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        }
        ctx.restore();
      }
    },
    get count() {
      return list.length;
    },
    clear() {
      list.length = 0;
    },
  };
}
