// A Strange Cell: an event with its story and two or three priced choices.
import { PAL, FONT_DISPLAY } from '../render/theme.js';
import { text, panel, button, paragraph } from '../render/draw.js';
import { drawCombBackdrop } from '../render/background.js';
import { drawHud } from '../render/hud.js';
import { rollEvent, applyChoice } from '../run/eventRoom.js';

export function makeEventScreen(app) {
  const scr = { name: 'event', t: 0, ev: null, result: null };
  scr.enter = () => {
    scr.ev = rollEvent(app.run);
    scr.result = null;
  };
  scr.update = (dt) => {
    scr.t += dt;
  };
  scr.draw = (ctx, input) => {
    const run = app.run;
    drawCombBackdrop(ctx, scr.t, '#241532');
    drawHud(ctx, input, run, { t: scr.t });
    panel(ctx, 240, 110, 800, 560, { fill: 'rgba(24,12,30,0.94)', stroke: '#9b62e0' });
    text(ctx, 'STRANGE CELL', 640, 150, { size: 16, align: 'center', color: '#c9a8ff', stroke: null });
    text(ctx, scr.ev.title, 640, 196, { size: 40, align: 'center', color: PAL.wax, family: FONT_DISPLAY, strokeWidth: 6 });
    paragraph(ctx, scr.ev.text, 300, 230, 680, { size: 20, color: PAL.cream, lineHeight: 28 });
    if (scr.result) {
      scr.result.forEach((line, i) => text(ctx, line, 640, 380 + i * 34, { size: 24, align: 'center', color: PAL.honey, strokeWidth: 4 }));
      if (button(ctx, input, 540, 580, 200, 58, 'CONTINUE', { size: 22 }) || (input && input.pressed('Enter'))) app.go('map', {});
      return;
    }
    scr.ev.choices.forEach((choice, i) => {
      if (button(ctx, input, 320, 360 + i * 84, 640, 64, `${i + 1}. ${choice.label}`, { size: 21, color: '#c9a8ff' }) || (input && input.pressed(String(i + 1)))) {
        scr.result = applyChoice(run, choice);
        if (!scr.result.length) scr.result = ['You move on.'];
        app.audio.play('pick');
      }
    });
  };
  return scr;
}
