// Enemy intents, drawn over each foe's head before it acts: a red stinger with the exact hit
// ("8×2"), a blue shield for Wax, an orange arrow for buffs, a green drip for debuffs, a honey
// drop with a hand for theft, a mold blob for cards it will push into your deck.
import { PAL } from './theme.js';
import { text, roundRect, honeyDrop, waxShield } from './draw.js';
import { STATUSES } from '../data/keywords.js';

const KIND_COLOR = { attack: '#ff4b3a', defend: PAL.block, buff: '#ff9e2c', debuff: '#93d64a', steal: PAL.honey, curse: '#9aab6a', summon: '#e9dcc0' };

function stingerIcon(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.6);
  ctx.beginPath();
  ctx.moveTo(-r, -r * 0.5);
  ctx.lineTo(r * 1.1, 0);
  ctx.lineTo(-r, r * 0.5);
  ctx.closePath();
  ctx.fillStyle = '#ff4b3a';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  ctx.restore();
}

function arrowIcon(ctx, x, y, r, color, down = false) {
  ctx.save();
  ctx.translate(x, y);
  if (down) ctx.rotate(Math.PI);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.9, 0);
  ctx.lineTo(r * 0.35, 0);
  ctx.lineTo(r * 0.35, r);
  ctx.lineTo(-r * 0.35, r);
  ctx.lineTo(-r * 0.35, 0);
  ctx.lineTo(-r * 0.9, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  ctx.restore();
}

function blobIcon(ctx, x, y, r, color) {
  ctx.save();
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(x + Math.cos(i * 1.6) * r * 0.45, y + Math.sin(i * 1.6) * r * 0.35, r * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PAL.ink;
    ctx.stroke();
  }
  ctx.restore();
}

/** Label printed beside an intent icon. */
export function intentLabel(it) {
  if (it.kind === 'attack') return it.hits > 1 ? `${it.value}×${it.hits}` : `${it.value}`;
  if (it.kind === 'steal') return `-${it.value}`;
  if (it.kind === 'curse') return `+${it.value}`;
  if (it.kind === 'defend') return `${it.value}`;
  if (it.kind === 'buff' || it.kind === 'debuff') return it.status ? `${STATUSES[it.status]?.name ?? ''}` : '';
  return '';
}

/**
 * Draw a foe's intents centred at (x, y) with its move name below. Returns the drawn width.
 * Attack numbers are big; the rest compact.
 */
export function drawIntents(ctx, intents, moveName, x, y, t, opts = {}) {
  const { big = true } = opts;
  const items = intents.map((it) => ({ it, label: intentLabel(it) }));
  const r = big ? 17 : 13;
  const size = big ? 26 : 20;
  ctx.save();
  ctx.font = `bold ${size}px sans-serif`;
  const widths = items.map(({ it, label }) => r * 2 + 6 + (label && (it.kind === 'attack' || it.kind === 'steal' || it.kind === 'defend' || it.kind === 'curse') ? ctx.measureText(label).width + 4 : 0));
  ctx.restore();
  const total = widths.reduce((a, b) => a + b, 0) + (items.length - 1) * 6;
  let cx = x - total / 2;
  const bob = Math.sin(t * 3) * 3;
  roundRect(ctx, cx - 10, y - r - 8 + bob, total + 20, r * 2 + 16, 12);
  ctx.fillStyle = 'rgba(20,10,4,0.82)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = items.some((i) => i.it.kind === 'attack') ? '#ff4b3a' : 'rgba(255,240,200,0.5)';
  ctx.stroke();
  items.forEach(({ it, label }, i) => {
    const ix = cx + r;
    const iy = y + bob;
    if (it.kind === 'attack') stingerIcon(ctx, ix, iy, r);
    else if (it.kind === 'defend') waxShield(ctx, ix, iy, r);
    else if (it.kind === 'buff') arrowIcon(ctx, ix, iy, r, KIND_COLOR.buff);
    else if (it.kind === 'debuff') arrowIcon(ctx, ix, iy, r, KIND_COLOR.debuff, true);
    else if (it.kind === 'steal') honeyDrop(ctx, ix, iy + 2, r * 0.75);
    else if (it.kind === 'curse') blobIcon(ctx, ix, iy, r, KIND_COLOR.curse);
    else if (it.kind === 'summon') blobIcon(ctx, ix, iy, r, KIND_COLOR.summon);
    if (label && (it.kind === 'attack' || it.kind === 'steal' || it.kind === 'defend' || it.kind === 'curse')) {
      text(ctx, label, ix + r + 4, iy + 2, { size, baseline: 'middle', color: KIND_COLOR[it.kind] === PAL.block ? '#d8f0ff' : KIND_COLOR[it.kind], strokeWidth: 5 });
    }
    cx += widths[i] + 6;
  });
  if (moveName) text(ctx, moveName, x, y + r + 26 + bob, { size: big ? 16 : 13, align: 'center', color: PAL.wax, strokeWidth: 4 });
  return total;
}
