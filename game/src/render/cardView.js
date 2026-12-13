// A card face, drawn at any scale: Energy cost orb (top left), Honey cost drop for Sweet cards
// (top right), name banner, art window, family ribbon, rules text, and along the bottom the
// hive's rule priced for this very card: "HELD: +2 HONEY".
import { PAL, FAMILY, FONT_UI, FONT_DISPLAY } from './theme.js';
import { roundRect, text, paragraph, honeyDrop, withAlpha } from './draw.js';
import { drawCardIcon } from '../art/cardIcons.js';
import { cardDef, cardName, cardText, energyCost, honeyCost } from '../combat/cardText.js';

export const CARD_W = 150;
export const CARD_H = 212;

/**
 * Draw `card` with its top-left at (x, y) scaled by s. opts: playable (glow), dim, honeyYield
 * (the Honey it would make if held; null hides the strip), angle (radians, about its centre),
 * energyShort / honeyShort (cost shown in red).
 */
export function drawCard(ctx, card, x, y, s = 1, opts = {}) {
  const def = cardDef(card);
  const fam = FAMILY[def.family];
  const { playable = false, dim = false, honeyYield = null, angle = 0, energyShort = false, honeyShort = false, selected = false } = opts;
  ctx.save();
  ctx.translate(x + (CARD_W * s) / 2, y + (CARD_H * s) / 2);
  ctx.rotate(angle);
  ctx.scale(s, s);
  ctx.translate(-CARD_W / 2, -CARD_H / 2);
  // glow
  if (playable || selected) {
    ctx.save();
    ctx.shadowColor = selected ? '#ffffff' : '#ffd84a';
    ctx.shadowBlur = selected ? 30 : 18;
    roundRect(ctx, 0, 0, CARD_W, CARD_H, 12);
    ctx.fillStyle = selected ? '#ffffff' : '#ffd84a';
    ctx.fill();
    ctx.restore();
  }
  // frame
  roundRect(ctx, 0, 0, CARD_W, CARD_H, 12);
  const g = ctx.createLinearGradient(0, 0, 0, CARD_H);
  g.addColorStop(0, fam.main);
  g.addColorStop(1, fam.deep);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  // name banner
  roundRect(ctx, 8, 8, CARD_W - 16, 30, 7);
  ctx.fillStyle = PAL.ink;
  ctx.fill();
  const name = cardName(card);
  text(ctx, name, CARD_W / 2 + 8, 29, { size: name.length > 13 ? 14 : 16, align: 'center', color: card.up ? '#9dff7a' : PAL.cream, stroke: null, family: FONT_DISPLAY, maxWidth: CARD_W - 50 });
  // art window
  roundRect(ctx, 10, 44, CARD_W - 20, 70, 8);
  const ag = ctx.createRadialGradient(CARD_W / 2, 74, 6, CARD_W / 2, 80, 70);
  ag.addColorStop(0, withAlpha(fam.main, 0.55));
  ag.addColorStop(1, '#2a1709');
  ctx.fillStyle = ag;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  ctx.save();
  roundRect(ctx, 10, 44, CARD_W - 20, 70, 8);
  ctx.clip();
  drawCardIcon(ctx, def.art, CARD_W / 2, 80, 1);
  ctx.restore();
  // family ribbon
  roundRect(ctx, CARD_W / 2 - 34, 106, 68, 17, 8);
  ctx.fillStyle = PAL.ink;
  ctx.fill();
  text(ctx, def.family === 'royal' ? 'ROYAL · POWER' : fam.label, CARD_W / 2, 119, { size: 11, align: 'center', color: fam.main, stroke: null, maxWidth: 64 });
  // text box
  roundRect(ctx, 9, 127, CARD_W - 18, honeyYield === null ? 76 : 58, 7);
  ctx.fillStyle = '#fff4d8';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  const body = cardText(card);
  const size = body.length > 46 ? 12.5 : 14;
  paragraph(ctx, body, 13, 132, CARD_W - 26, { size, color: PAL.ink, lineHeight: size * 1.18, family: FONT_UI });
  // the rule, priced on the card
  if (honeyYield !== null) {
    roundRect(ctx, 9, 189, CARD_W - 18, 17, 6);
    ctx.fillStyle = honeyYield < 0 ? '#5a6b3a' : '#3a2208';
    ctx.fill();
    const label = honeyYield < 0 ? `HELD: ${honeyYield} HONEY (ROT)` : `HELD: +${honeyYield} HONEY`;
    text(ctx, label, CARD_W / 2, 202, { size: 12, align: 'center', color: honeyYield < 0 ? '#d9f0a0' : PAL.honey, stroke: null });
  }
  // cost orb
  const cost = energyCost(card);
  if (cost >= 0) {
    ctx.beginPath();
    ctx.arc(14, 14, 18, 0, Math.PI * 2);
    const og = ctx.createRadialGradient(9, 8, 2, 14, 14, 18);
    og.addColorStop(0, energyShort ? '#ff9a8a' : '#fff3b0');
    og.addColorStop(1, energyShort ? '#a3221a' : '#e08a00');
    ctx.fillStyle = og;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = PAL.ink;
    ctx.stroke();
    text(ctx, String(cost), 14, 15, { size: 22, align: 'center', baseline: 'middle', color: PAL.cream, stroke: PAL.ink, strokeWidth: 4 });
  }
  const sweet = honeyCost(card);
  if (sweet > 0) {
    honeyDrop(ctx, CARD_W - 14, 16, 14);
    text(ctx, String(sweet), CARD_W - 14, 21, { size: 17, align: 'center', baseline: 'middle', color: honeyShort ? '#ff5a4a' : PAL.ink, stroke: PAL.wax, strokeWidth: 3 });
  }
  if (dim) {
    roundRect(ctx, 0, 0, CARD_W, CARD_H, 12);
    ctx.fillStyle = 'rgba(10,5,2,0.45)';
    ctx.fill();
  }
  ctx.restore();
}

/** The face-down back of a card (draw pile). */
export function drawCardBack(ctx, x, y, s = 1, angle = 0) {
  ctx.save();
  ctx.translate(x + (CARD_W * s) / 2, y + (CARD_H * s) / 2);
  ctx.rotate(angle);
  ctx.scale(s, s);
  ctx.translate(-CARD_W / 2, -CARD_H / 2);
  roundRect(ctx, 0, 0, CARD_W, CARD_H, 12);
  ctx.fillStyle = '#5a3412';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  ctx.save();
  roundRect(ctx, 8, 8, CARD_W - 16, CARD_H - 16, 8);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,201,74,0.5)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 9; r += 1) {
    for (let c = 0; c < 6; c += 1) {
      const hx = c * 28 + (r % 2) * 14;
      const hy = r * 25;
      ctx.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const a = (Math.PI / 3) * i + Math.PI / 6;
        ctx.lineTo(hx + Math.cos(a) * 14, hy + Math.sin(a) * 14);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.restore();
}
