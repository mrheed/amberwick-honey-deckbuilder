// Under every fighter: the name plate, an HP bar that drains with a pale "ghost" of the last
// hit, a Wax shield badge and the row of status chips with their stacks.
import { PAL } from './theme.js';
import { text, bar, waxShield, roundRect } from './draw.js';
import { statusList } from '../combat/statuses.js';

/** Draw status chips centred on x; returns the chip rects for tooltips. */
export function drawStatusChips(ctx, fighter, x, y, maxW = 220) {
  const list = statusList(fighter);
  const chipW = 64;
  const perRow = Math.max(1, Math.floor(maxW / (chipW + 4)));
  const rects = [];
  list.forEach((s, i) => {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, list.length - row * perRow);
    const cx = x - (inRow * (chipW + 4)) / 2 + (i % perRow) * (chipW + 4);
    const cy = y + row * 24;
    roundRect(ctx, cx, cy, chipW, 21, 10);
    ctx.fillStyle = 'rgba(15,8,3,0.85)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = s.def.color;
    ctx.stroke();
    const short = s.def.name.length > 6 ? s.def.name.split(' ').map((w) => w.slice(0, 5)).join(' ').slice(0, 6) : s.def.name;
    text(ctx, `${short} ${s.n}`, cx + chipW / 2, cy + 15, { size: 12.5, align: 'center', color: s.def.color, stroke: null, maxWidth: chipW - 6 });
    rects.push({ x: cx, y: cy, w: chipW, h: 21, status: s });
  });
  return rects;
}

/** The HP block for a fighter centred at x with its top at y. `ghost` is the HP shown before the last hit. */
export function drawFighterPlate(ctx, fighter, x, y, w, opts = {}) {
  const { ghostHp = fighter.hp, name = null, title = null, nameSize = 18 } = opts;
  if (name) text(ctx, name, x, y - 6, { size: nameSize, align: 'center', color: PAL.cream, strokeWidth: 5 });
  if (title) text(ctx, title, x, y - 6 - nameSize, { size: 13, align: 'center', color: PAL.muted, strokeWidth: 4 });
  const frac = Math.max(0, fighter.hp / fighter.maxHp);
  bar(ctx, x - w / 2, y, w, 22, frac, fighter.block > 0 ? '#5aa8e0' : PAL.hp, `${fighter.hp} / ${fighter.maxHp}`, { ghost: ghostHp / fighter.maxHp, block: fighter.block });
  if (fighter.block > 0) waxShield(ctx, x - w / 2 - 4, y + 11, 17, fighter.block);
  return drawStatusChips(ctx, fighter, x, y + 28, Math.max(w, 140));
}
