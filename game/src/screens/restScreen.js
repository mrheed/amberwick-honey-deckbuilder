// The Nectar Spring: heal 30% of max HP, or temper one card (opens the deck to pick it).
import { PAL, FONT_DISPLAY } from '../render/theme.js';
import { text, panel, button, honeyDrop } from '../render/draw.js';
import { drawCombBackdrop } from '../render/background.js';
import { drawHud } from '../render/hud.js';
import { drawHero } from '../art/heroArt.js';
import { restHeal, restHealAmount } from '../run/rest.js';

export function makeRestScreen(app) {
  const scr = { name: 'rest', t: 0, done: null };
  scr.enter = () => {
    scr.done = null;
  };
  scr.update = (dt) => {
    scr.t += dt;
  };
  scr.draw = (ctx, input) => {
    const run = app.run;
    drawCombBackdrop(ctx, scr.t, '#1a2a12');
    drawHud(ctx, input, run, { t: scr.t });
    text(ctx, 'THE NECTAR SPRING', 640, 120, { size: 46, align: 'center', color: '#9dff7a', family: FONT_DISPLAY, strokeWidth: 7 });
    for (let i = 0; i < 5; i += 1) honeyDrop(ctx, 560 + i * 40, 190 + Math.sin(scr.t * 2 + i) * 6, 12);
    drawHero(ctx, 640, 470, 1, scr.t, {});
    if (scr.done) {
      text(ctx, scr.done, 640, 560, { size: 28, align: 'center', color: PAL.honey, strokeWidth: 5 });
      if (button(ctx, input, 540, 620, 200, 58, 'CONTINUE', { size: 22 }) || (input && input.pressed('Enter'))) app.go('map', {});
      return;
    }
    const heal = restHealAmount(run);
    panel(ctx, 250, 540, 360, 160, { fill: 'rgba(28,14,4,0.92)', stroke: '#79c357' });
    text(ctx, 'DRINK', 430, 584, { size: 28, align: 'center', color: '#9dff7a', strokeWidth: 5 });
    text(ctx, `Heal ${heal} HP (30% of max)`, 430, 620, { size: 18, align: 'center', color: PAL.cream, stroke: null });
    panel(ctx, 670, 540, 360, 160, { fill: 'rgba(28,14,4,0.92)', stroke: PAL.amber });
    text(ctx, 'TEMPER', 850, 584, { size: 28, align: 'center', color: PAL.honey, strokeWidth: 5 });
    text(ctx, 'Upgrade one card in your deck', 850, 620, { size: 18, align: 'center', color: PAL.cream, stroke: null });
    if (button(ctx, input, 330, 640, 200, 46, 'HEAL  (1)', { size: 20, color: '#79c357' }) || (input && input.pressed('1'))) {
      restHeal(run);
      scr.done = `Healed ${heal} HP.`;
      app.audio.play('heal');
    }
    if (button(ctx, input, 750, 640, 200, 46, 'UPGRADE  (2)', { size: 20 }) || (input && input.pressed('2'))) app.openDeck(null, { mode: 'upgrade', onDone: (name) => (scr.done = `${name} tempered.`) });
  };
  return scr;
}
