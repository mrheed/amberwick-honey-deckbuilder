// The title: the game's name, its one rule, the knight and her foes, and three cards that teach
// the loop (play, hold, spend). Enter or click starts a run.
import { PAL, FONT_DISPLAY } from '../render/theme.js';
import { text, panel, button, honeyDrop, paragraph } from '../render/draw.js';
import { drawCombBackdrop } from '../render/background.js';
import { drawHero } from '../art/heroArt.js';
import { drawEnemyArt } from '../art/enemyArt.js';
import { ENEMIES } from '../data/enemies.js';
import { HIVE_RULE } from '../data/keywords.js';
import { HERO } from '../data/hero.js';
import { CARDS } from '../data/cards.js';
import { CHARMS } from '../data/charms.js';
import { loadRecords } from '../run/records.js';

const ROSTER = ['mantis', 'bear', 'waspQueen', 'hornetCaptain', 'spider', 'robberFly'];

export function makeTitleScreen(app) {
  const scr = { name: 'title', t: 0 };
  scr.enter = () => {
    scr.records = app.frozen ? null : loadRecords();
    app.audio.music('title');
  };
  scr.update = (dt) => {
    scr.t += dt;
  };
  scr.draw = (ctx, input) => {
    const t = scr.t;
    drawCombBackdrop(ctx, t);
    text(ctx, 'AMBERWICK', 640, 116, { size: 96, align: 'center', color: PAL.honey, family: FONT_DISPLAY, strokeWidth: 12 });
    text(ctx, HIVE_RULE, 640, 166, { size: 30, align: 'center', color: PAL.wax, strokeWidth: 6 });
    text(ctx, 'a roguelike deckbuilder of the hive', 640, 198, { size: 18, align: 'center', color: PAL.muted, stroke: null });
    // foes in a row behind the knight
    ROSTER.forEach((id, i) => {
      const def = ENEMIES[id];
      const x = 760 + (i % 3) * 170;
      if (i < 3) drawEnemyArt(ctx, def.art, x, 430, def.size * 0.5, t + i, {});
    });
    ['mantis', 'bear', 'waspQueen'].forEach((id, i) => {
      const def = ENEMIES[id];
      text(ctx, def.name, 760 + i * 170, 458, { size: 17, align: 'center', color: PAL.cream, strokeWidth: 4 });
      text(ctx, def.title, 760 + i * 170, 476, { size: 13, align: 'center', color: PAL.muted, stroke: null });
    });
    drawHero(ctx, 330, 420, 1.05, t, {});
    text(ctx, `${HERO.name}, ${HERO.title}`, 330, 456, { size: 20, align: 'center', color: PAL.cream, strokeWidth: 4 });
    text(ctx, `"${HERO.quote}"`, 330, 478, { size: 15, align: 'center', color: PAL.muted, stroke: null });
    // the loop, in three cards
    const steps = [
      ['1 · PLAY', 'Spend 3 Energy a turn on Sting, Wax and Dance cards. Read each foe\'s intent first.'],
      ['2 · HOLD', 'Every card you do NOT play becomes 2 Honey at end of turn. The comb holds 20.'],
      ['3 · SPEND', 'Sweet cards cost Honey: Royal Jelly, Glaze, Mead Frenzy. Thieves steal what you bank.'],
    ];
    steps.forEach(([head, body], i) => {
      const x = 130 + i * 350;
      panel(ctx, x, 500, 320, 130, { fill: 'rgba(28,14,4,0.92)', stroke: PAL.amber });
      honeyDrop(ctx, x + 28, 532, 11);
      text(ctx, head, x + 48, 540, { size: 22, color: PAL.honey, strokeWidth: 4 });
      paragraph(ctx, body, x + 16, 556, 290, { size: 15, color: PAL.cream, align: 'left', lineHeight: 19 });
    });
    const counts = `${Object.values(CARDS).filter((c) => c.rarity !== 'curse').length} cards · ${Object.keys(ENEMIES).length} foes · ${Object.keys(CHARMS).length} charms · 3 acts · 30 floors`;
    if (scr.records && scr.records.runs > 0) text(ctx, `Climbs ${scr.records.runs} · wins ${scr.records.wins} · best floor ${scr.records.bestFloor}/30 · best score ${scr.records.bestScore}`, 1268, 778, { size: 13, align: 'right', color: PAL.honey, stroke: null });
    text(ctx, counts, 640, 660, { size: 17, align: 'center', color: PAL.wax, stroke: null });
    if (button(ctx, input, 520, 680, 240, 64, 'BEGIN THE CLIMB', { size: 24, pulse: (Math.sin(t * 3) + 1) / 2 }) || (input && (input.pressed('Enter') || input.pressed(' ')))) app.newRun();
    text(ctx, 'Mouse: click cards and foes · Keys: 1-9 cards, Tab target, E end turn, D deck, M map, N mute', 12, 778, { size: 13, color: PAL.muted, stroke: null });
  };
  return scr;
}
