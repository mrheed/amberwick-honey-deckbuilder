// The Energy orb (bottom left of the fight) and the draw and discard piles with their counts.
import { PAL, FONT_DISPLAY } from './theme.js';
import { text } from './draw.js';
import { drawCardBack } from './cardView.js';

export function drawEnergyOrb(ctx, x, y, energy, max, t, flash = 0) {
  const r = 50;
  ctx.save();
  ctx.shadowColor = energy > 0 ? '#ffb81c' : '#000';
  ctx.shadowBlur = energy > 0 ? 24 + Math.sin(t * 3) * 6 : 0;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(x - 16, y - 18, 6, x, y, r);
  g.addColorStop(0, energy > 0 ? '#fff6b8' : '#8a7a60');
  g.addColorStop(0.5, energy > 0 ? '#ffb81c' : '#5a4a38');
  g.addColorStop(1, energy > 0 ? '#a34e00' : '#2a2018');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 5;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  // hexagon facets
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    ctx.lineTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
  const s = 1 + flash * 0.3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  text(ctx, `${energy}/${max}`, 0, 4, { size: 36, align: 'center', baseline: 'middle', color: PAL.cream, strokeWidth: 6, family: FONT_DISPLAY });
  ctx.restore();
  text(ctx, 'ENERGY', x, y + r + 20, { size: 17, align: 'center', color: PAL.honey, strokeWidth: 4 });
}

export function drawPile(ctx, x, y, count, label, color, hot = false) {
  drawCardBack(ctx, x + 4, y + 4, 0.34, -0.06);
  drawCardBack(ctx, x, y, 0.34, 0.04);
  text(ctx, String(count), x + 26, y + 38, { size: 26, align: 'center', baseline: 'middle', color: PAL.cream, strokeWidth: 5 });
  text(ctx, label, x + 26, y + 90, { size: 14, align: 'center', color: hot ? PAL.cream : color, strokeWidth: 4 });
}
