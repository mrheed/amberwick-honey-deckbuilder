// The Honey comb: the hive's rule made visible. One hexagon cell per Honey the comb can hold,
// filled cells glowing amber, and the cells that ending the turn NOW would fill shown as pale
// "incoming" cells, with the forecast written underneath: "END TURN: 3 held → +6".
import { PAL, FONT_DISPLAY } from './theme.js';
import { hexPath, text, panel, honeyDrop } from './draw.js';

export const COMB_X = 18;
export const COMB_Y = 108;
export const COMB_W = 188;

/** Where the next filled cell sits, for honey particles to fly to. */
export function combCellPos(index, cap) {
  const cols = 5;
  const r = 15;
  const w = r * Math.sqrt(3);
  const rows = Math.ceil(cap / cols);
  const row = Math.floor(index / cols);
  const col = index % cols;
  const x = COMB_X + 22 + col * w + (row % 2 ? w / 2 : 0);
  const y = COMB_Y + 70 + (rows - 1 - row) * r * 1.5;
  return { x, y, r };
}

/**
 * Draw the comb panel. `shown` is the displayed honey (animated toward the real value),
 * `forecast` from combat/honeyRule.js, `sweetNeeds` the Sweet costs in hand.
 */
export function drawHoneyComb(ctx, { honey, shown, cap, forecast, sweetNeeds = [], t = 0, pulse = 0 }) {
  const rows = Math.ceil(cap / 5);
  const h = 104 + rows * 22.5 + 70;
  panel(ctx, COMB_X, COMB_Y, COMB_W, h, { fill: 'rgba(28,14,4,0.9)', stroke: PAL.amber, lineWidth: 3, glow: pulse > 0 ? PAL.honey : null });
  honeyDrop(ctx, COMB_X + 24, COMB_Y + 30, 13);
  text(ctx, 'HONEY', COMB_X + 42, COMB_Y + 32, { size: 20, color: PAL.honey, family: FONT_DISPLAY, strokeWidth: 4 });
  text(ctx, `${Math.round(shown)}/${cap}`, COMB_X + COMB_W - 10, COMB_Y + 33, { size: 24, align: 'right', color: PAL.cream, strokeWidth: 5 });
  text(ctx, 'unplayed cards → honey', COMB_X + COMB_W / 2, COMB_Y + 52, { size: 13, align: 'center', color: PAL.muted, stroke: null });
  const incoming = forecast ? Math.max(0, forecast.banked) : 0;
  for (let i = 0; i < cap; i += 1) {
    const { x, y, r } = combCellPos(i, cap);
    hexPath(ctx, x, y, r - 1.5);
    if (i < Math.floor(shown)) {
      const g = ctx.createLinearGradient(x, y - r, x, y + r);
      g.addColorStop(0, '#ffd866');
      g.addColorStop(1, '#e08a00');
      ctx.fillStyle = g;
    } else if (i < honey + incoming) {
      ctx.fillStyle = `rgba(255,216,102,${0.28 + 0.18 * Math.sin(t * 5)})`;
    } else ctx.fillStyle = 'rgba(60,32,10,0.9)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = i < honey + incoming && i >= Math.floor(shown) ? PAL.honey : '#7a4a14';
    ctx.stroke();
  }
  let y = COMB_Y + 70 + rows * 22.5 + 8;
  if (forecast) {
    const lost = forecast.lost > 0 ? ` (${forecast.lost} spills)` : '';
    text(ctx, 'END TURN NOW:', COMB_X + 12, y, { size: 14, color: PAL.muted, stroke: null });
    y += 22;
    const sign = forecast.banked >= 0 ? '+' : '';
    text(ctx, `${forecast.cards} held → ${sign}${forecast.banked}${lost}`, COMB_X + 12, y, { size: 19, color: forecast.banked > 0 ? PAL.honey : '#d9f0a0', strokeWidth: 4, maxWidth: COMB_W - 20 });
    y += 24;
  }
  const after = honey + (forecast ? Math.max(0, forecast.banked) : 0);
  const unique = [...new Set(sweetNeeds)].sort((a, b) => a - b).slice(0, 2);
  for (const need of unique) {
    const ready = honey >= need;
    const next = !ready && after >= need;
    const label = ready ? `${need}-honey card: READY` : next ? `${need}-honey card: next turn` : `${need}-honey card: ${need - honey} short`;
    text(ctx, label, COMB_X + 12, y, { size: 13, color: ready ? '#9dff7a' : next ? PAL.honey : '#ff9a8a', stroke: null, maxWidth: COMB_W - 20 });
    y += 18;
  }
  return COMB_Y + h;
}
