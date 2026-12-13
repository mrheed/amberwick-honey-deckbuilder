// The climb as a strip of 30 cells: every room the knight entered, coloured by its type and
// grouped by act, ending in the boss crown or the cell where the run fell.
import { PAL } from './theme.js';
import { hexPath, text } from './draw.js';
import { ROOM } from '../run/mapGen.js';
import { ACTS, FLOORS_PER_ACT, TOTAL_FLOORS } from '../data/acts.js';

export function drawRunTimeline(ctx, run, x, y, width) {
  const step = width / TOTAL_FLOORS;
  const r = Math.min(17, step * 0.52);
  for (let a = 0; a < ACTS.length; a += 1) {
    const ax = x + a * FLOORS_PER_ACT * step;
    text(ctx, `ACT ${ACTS[a].roman}`, ax + 2, y - r - 8, { size: 14, color: PAL.muted, stroke: null });
  }
  for (let f = 1; f <= TOTAL_FLOORS; f += 1) {
    const cx = x + (f - 0.5) * step;
    const entry = run.path.find((p) => p.floor === f);
    hexPath(ctx, cx, y, r);
    ctx.fillStyle = entry ? ROOM[entry.type].color : 'rgba(60,32,10,0.8)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PAL.ink;
    ctx.stroke();
    if (entry) text(ctx, ROOM[entry.type].short[0], cx, y + 1, { size: r * 0.95, align: 'center', baseline: 'middle', color: PAL.ink, stroke: null });
    const fell = run.result === 'defeat' && f === (run.deathFloor ?? -1);
    if (fell) {
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.6, y - r * 0.6);
      ctx.lineTo(cx + r * 0.6, y + r * 0.6);
      ctx.moveTo(cx + r * 0.6, y - r * 0.6);
      ctx.lineTo(cx - r * 0.6, y + r * 0.6);
      ctx.stroke();
      ctx.restore();
    }
  }
  const legend = ['fight', 'elite', 'event', 'shop', 'rest', 'treasure', 'boss'];
  legend.forEach((type, i) => {
    const lx = x + i * (width / legend.length);
    text(ctx, `${ROOM[type].short[0]} = ${ROOM[type].label}`, lx, y + r + 22, { size: 13, color: ROOM[type].color, stroke: null });
  });
}
