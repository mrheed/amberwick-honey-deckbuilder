// The top bar shared by every screen of a run: the knight's name and HP, Pollen, where the
// knight is in the climb (act, floor), the charm belt and the Deck and Map buttons.
import { PAL, FONT_DISPLAY } from './theme.js';
import { text, roundRect, button } from './draw.js';
import { drawCharmBadge } from '../art/charmIcons.js';
import { CHARMS } from '../data/charms.js';
import { ACTS, TOTAL_FLOORS } from '../data/acts.js';
import { HERO } from '../data/hero.js';
import { floorNumber } from '../run/run.js';

export const HUD_H = 54;

function heart(ctx, x, y, r) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.4, y - r * 0.2, x - r * 0.7, y - r * 1.2, x, y - r * 0.45);
  ctx.bezierCurveTo(x + r * 0.7, y - r * 1.2, x + r * 1.4, y - r * 0.2, x, y + r * 0.9);
  ctx.fillStyle = PAL.hp;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  ctx.restore();
}

function pollenIcon(ctx, x, y, r) {
  ctx.save();
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.arc(x + Math.cos(i * 1.047) * r * 0.55, y + Math.sin(i * 1.047) * r * 0.55, r * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe14a';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(x, y, r * 0.5, 0, Math.PI * 2);
  ctx.fillStyle = '#f5a623';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  ctx.restore();
}

/** Draw the bar; returns { deck, map, charmHover } where deck/map are true when clicked. */
export function drawHud(ctx, input, run, opts = {}) {
  const { hp = run.hp, t = 0 } = opts;
  const g = ctx.createLinearGradient(0, 0, 0, HUD_H);
  g.addColorStop(0, '#4a2a10');
  g.addColorStop(1, '#2a1607');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, HUD_H);
  ctx.fillStyle = PAL.amber;
  ctx.fillRect(0, HUD_H - 3, 1280, 3);
  text(ctx, HERO.name.toUpperCase(), 16, 25, { size: 22, color: PAL.cream, family: FONT_DISPLAY, strokeWidth: 4 });
  text(ctx, HERO.title, 16, 45, { size: 13, color: PAL.muted, stroke: null });
  heart(ctx, 196, 27, 13);
  text(ctx, `${hp}/${run.maxHp}`, 216, 36, { size: 24, color: '#ff8a7a', strokeWidth: 4 });
  pollenIcon(ctx, 330, 27, 15);
  text(ctx, `${run.pollen}`, 352, 36, { size: 24, color: '#ffe14a', strokeWidth: 4 });
  text(ctx, 'POLLEN', 352, 50, { size: 10, color: PAL.muted, stroke: null });
  const act = ACTS[run.act];
  roundRect(ctx, 430, 8, 390, 38, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fill();
  text(ctx, `ACT ${act.roman} · ${act.name.toUpperCase()}`, 446, 34, { size: 18, color: PAL.wax, strokeWidth: 4, maxWidth: 250 });
  text(ctx, `FLOOR ${Math.max(1, floorNumber(run))}/${TOTAL_FLOORS}`, 808, 34, { size: 18, align: 'right', color: PAL.honey, strokeWidth: 4 });
  // charms
  let charmHover = null;
  const shown = run.charms.slice(0, 8);
  shown.forEach((id, i) => {
    const x = 846 + i * 34;
    drawCharmBadge(ctx, CHARMS[id], x, 27, 15);
    if (input && Math.hypot(input.x - x, input.y - 27) < 16) charmHover = { charm: CHARMS[id], x, y: 46 };
  });
  const deck = button(ctx, input, 1118, 9, 76, 36, `DECK ${run.deck.length}`, { size: 15, color: '#c98b2a', hotkey: null });
  const map = button(ctx, input, 1200, 9, 70, 36, 'MAP', { size: 16, color: '#c98b2a' });
  return { deck, map, charmHover };
}
