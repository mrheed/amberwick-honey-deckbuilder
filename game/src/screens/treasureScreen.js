// The Amber Cache: a sealed cell holding one Charm.
import { PAL, FONT_DISPLAY } from '../render/theme.js';
import { text, button, hexPath } from '../render/draw.js';
import { drawCombBackdrop } from '../render/background.js';
import { drawHud } from '../render/hud.js';
import { drawCharmBadge } from '../art/charmIcons.js';
import { CHARMS } from '../data/charms.js';
import { rollCharm } from '../run/rewards.js';

export function makeTreasureScreen(app) {
  const scr = { name: 'treasure', t: 0, charm: null };
  scr.enter = () => {
    scr.charm = rollCharm(app.run);
    if (scr.charm) app.run.charms.push(scr.charm);
    scr.t = 0;
    app.audio.play('victory');
  };
  scr.update = (dt) => {
    scr.t += dt;
  };
  scr.draw = (ctx, input) => {
    drawCombBackdrop(ctx, scr.t);
    drawHud(ctx, input, app.run, { t: scr.t });
    text(ctx, 'AMBER CACHE', 640, 130, { size: 46, align: 'center', color: PAL.honey, family: FONT_DISPLAY, strokeWidth: 7 });
    hexPath(ctx, 640, 360, 130);
    ctx.fillStyle = 'rgba(255,170,40,0.85)';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = PAL.ink;
    ctx.stroke();
    if (scr.charm) {
      const ch = CHARMS[scr.charm];
      drawCharmBadge(ctx, ch, 640, 360, 60);
      text(ctx, ch.name, 640, 540, { size: 30, align: 'center', color: PAL.wax, strokeWidth: 5 });
      text(ctx, ch.text, 640, 576, { size: 19, align: 'center', color: PAL.cream, stroke: null });
    } else text(ctx, 'Empty. Someone got here first.', 640, 540, { size: 24, align: 'center', color: PAL.muted });
    if (button(ctx, input, 540, 640, 200, 58, 'CONTINUE', { size: 22 }) || (input && input.pressed('Enter'))) app.go('map', {});
  };
  return scr;
}
