// Between acts: the next act's name, its boss, and how much the knight healed on the way up.
import { PAL, FONT_DISPLAY } from '../render/theme.js';
import { text, button } from '../render/draw.js';
import { drawBackground } from '../render/background.js';
import { drawEnemyArt } from '../art/enemyArt.js';
import { ACTS } from '../data/acts.js';
import { ENEMIES } from '../data/enemies.js';

export function makeActIntro(app) {
  const scr = { name: 'actIntro', t: 0 };
  scr.enter = () => {
    scr.t = 0;
  };
  scr.update = (dt) => {
    scr.t += dt;
  };
  scr.draw = (ctx, input) => {
    const act = ACTS[app.run.act];
    drawBackground(ctx, app.run.act);
    ctx.fillStyle = 'rgba(10,5,2,0.55)';
    ctx.fillRect(0, 0, 1280, 800);
    text(ctx, `ACT ${act.roman}`, 640, 220, { size: 40, align: 'center', color: PAL.wax, family: FONT_DISPLAY, strokeWidth: 6 });
    text(ctx, act.name.toUpperCase(), 640, 300, { size: 70, align: 'center', color: PAL.honey, family: FONT_DISPLAY, strokeWidth: 10 });
    const boss = ENEMIES[act.boss[0]];
    drawEnemyArt(ctx, boss.art, 640, 600, boss.size * 0.7, scr.t, {});
    text(ctx, `Waiting at the top: ${boss.name}, ${boss.title}`, 640, 650, { size: 24, align: 'center', color: '#ff9a7a', strokeWidth: 5 });
    text(ctx, `HP restored to ${app.run.hp}/${app.run.maxHp} on the climb`, 640, 684, { size: 18, align: 'center', color: PAL.cream, stroke: null });
    if (button(ctx, input, 540, 710, 200, 58, 'ONWARD', { size: 22 }) || (input && input.pressed('Enter'))) app.go('map', {});
  };
  return scr;
}
