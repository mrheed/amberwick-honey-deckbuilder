// Hover tooltips: a titled box with wrapped text, kept inside the stage.
import { PAL, font, FONT_UI } from './theme.js';
import { panel, text, wrapLines } from './draw.js';

export function drawTooltip(ctx, x, y, title, body, opts = {}) {
  const { width = 260, color = PAL.amber } = opts;
  ctx.save();
  ctx.font = font(15, 'bold', FONT_UI);
  const lines = wrapLines(ctx, body, width - 24);
  ctx.restore();
  const h = 40 + lines.length * 19;
  const bx = Math.min(1280 - width - 8, Math.max(8, x - width / 2));
  const by = Math.min(800 - h - 8, Math.max(8, y));
  panel(ctx, bx, by, width, h, { fill: 'rgba(20,10,3,0.96)', stroke: color, radius: 10 });
  text(ctx, title, bx + 12, by + 25, { size: 17, color, stroke: null });
  lines.forEach((line, i) => text(ctx, line, bx + 12, by + 46 + i * 19, { size: 15, color: PAL.cream, stroke: null }));
}
