// The end of a run, won or lost: the banner, why you fell and what would have saved you, the
// score written as a formula, the run's tallies and the deck you built. Any key climbs again.
import { PAL, FONT_DISPLAY, FAMILY } from '../render/theme.js';
import { text, panel, roundRect } from '../render/draw.js';
import { drawCombBackdrop } from '../render/background.js';
import { drawCard } from '../render/cardView.js';
import { drawHero } from '../art/heroArt.js';
import { drawEnemyArt } from '../art/enemyArt.js';
import { drawCharmBadge } from '../art/charmIcons.js';
import { CHARMS } from '../data/charms.js';
import { ENEMIES } from '../data/enemies.js';
import { scoreBreakdown } from '../run/score.js';
import { cardDef } from '../combat/cardText.js';
import { TOTAL_FLOORS } from '../data/acts.js';
import { deathAdvice } from '../run/deathAdvice.js';
import { drawRunTimeline } from '../render/runTimeline.js';
import { saveRun } from '../run/records.js';

export function makeEndScreen(app) {
  const scr = { name: 'end', t: 0 };
  scr.enter = () => {
    scr.t = 0;
    scr.saved = app.frozen ? null : saveRun(app.run, scoreBreakdown(app.run).total);
    app.audio.music(app.run.result === 'victory' ? 'title' : 'none');
    app.audio.play(app.run.result === 'victory' ? 'victory' : 'defeat');
  };
  scr.update = (dt) => {
    scr.t += dt;
  };
  scr.draw = (ctx, input) => {
    const run = app.run;
    const won = run.result === 'victory';
    drawCombBackdrop(ctx, scr.t, won ? '#3a2a08' : '#2a0e08');
    text(ctx, won ? 'AMBERWICK IS SAVED' : `FALLEN ON FLOOR ${run.deathFloor ?? run.stats.floors} OF ${TOTAL_FLOORS}`, 640, 78, { size: 54, align: 'center', color: won ? PAL.honey : '#ff7b5c', family: FONT_DISPLAY, strokeWidth: 8 });
    // why you fell
    panel(ctx, 30, 108, 590, 190, { fill: 'rgba(28,14,4,0.94)', stroke: won ? PAL.honey : '#ff4b3a' });
    if (won) {
      drawHero(ctx, 120, 280, 0.75, scr.t, {});
      text(ctx, 'The Paper Tyrant is torn down.', 220, 156, { size: 22, color: PAL.wax, strokeWidth: 4 });
      text(ctx, `Bombelle climbs home with ${run.hp} HP and a comb full of honey.`, 220, 190, { size: 16, color: PAL.cream, stroke: null, maxWidth: 380 });
    } else {
      const killerId = Object.keys(ENEMIES).find((id) => run.killedBy && run.killedBy.startsWith(ENEMIES[id].name));
      if (killerId) drawEnemyArt(ctx, ENEMIES[killerId].art, 112, 282, ENEMIES[killerId].size * 0.45, scr.t, {});
      text(ctx, 'WHY YOU FELL', 220, 146, { size: 16, color: '#ff9a8a', stroke: null });
      text(ctx, run.killedBy ?? 'The climb', 220, 176, { size: 24, color: PAL.cream, strokeWidth: 4, maxWidth: 390 });
      const advice = deathAdvice(run, killerId);
      text(ctx, 'WHAT SAVES YOU', 220, 214, { size: 16, color: '#9dff7a', stroke: null });
      advice.forEach((line, i) => text(ctx, line, 220, 240 + i * 22, { size: 16, color: PAL.wax, stroke: null, maxWidth: 390 }));
    }
    // score formula
    const sb = scoreBreakdown(run);
    panel(ctx, 650, 108, 600, 300, { fill: 'rgba(28,14,4,0.94)', stroke: PAL.amber });
    text(ctx, 'SCORE', 672, 146, { size: 24, color: PAL.honey, strokeWidth: 4 });
    const rowH = Math.min(30, 196 / sb.lines.length);
    sb.lines.forEach((l, i) => {
      const y = 178 + i * rowH;
      text(ctx, l.label, 672, y, { size: 18, color: PAL.cream, stroke: null });
      text(ctx, `${l.count} × ${l.each}`, 1010, y, { size: 18, align: 'right', color: PAL.wax, stroke: null });
      text(ctx, `= ${l.points}`, 1230, y, { size: 20, align: 'right', color: PAL.honey, stroke: null });
    });
    roundRect(ctx, 672, 370, 558, 3, 1);
    ctx.fillStyle = PAL.amber;
    ctx.fill();
    if (scr.saved && scr.saved.isBest) text(ctx, 'NEW BEST!', 672, 400, { size: 22, color: '#9dff7a', strokeWidth: 4 });
    text(ctx, `TOTAL ${sb.total}`, 1230, 400, { size: 26, align: 'right', color: PAL.honey, strokeWidth: 5 });
    // tallies
    panel(ctx, 30, 312, 590, 96, { fill: 'rgba(28,14,4,0.94)', stroke: PAL.amber });
    const s = run.stats;
    const tallies = [['Cards played', s.cardsPlayed], ['Cards held', s.cardsHeld], ['Honey made', s.honeyMade], ['Honey stolen', s.honeyStolen], ['Damage dealt', s.damageDealt], ['Turns', s.turns]];
    tallies.forEach(([k, v], i) => {
      const x = 50 + (i % 3) * 196;
      const y = 346 + Math.floor(i / 3) * 40;
      text(ctx, String(v), x, y, { size: 24, color: PAL.honey, strokeWidth: 4 });
      text(ctx, k, x + 64, y - 2, { size: 15, color: PAL.cream, stroke: null });
    });
    // deck and charms
    text(ctx, `THE DECK YOU BUILT · ${run.deck.length} CARDS`, 40, 446, { size: 20, color: PAL.wax, strokeWidth: 4 });
    const fams = {};
    for (const c of run.deck) fams[cardDef(c).family] = (fams[cardDef(c).family] ?? 0) + 1;
    let fx = 420;
    for (const [fam, n] of Object.entries(fams)) {
      text(ctx, `${FAMILY[fam].label} ${n}`, fx, 446, { size: 16, color: FAMILY[fam].main, strokeWidth: 4 });
      fx += 100;
    }
    const best = [...run.deck].sort((a, b) => rank(b) - rank(a)).slice(0, 7);
    best.forEach((card, i) => drawCard(ctx, card, 40 + i * 150, 462, 0.82, { honeyYield: null }));
    run.charms.slice(0, 10).forEach((id, i) => drawCharmBadge(ctx, CHARMS[id], 1110 + (i % 4) * 40, 480 + Math.floor(i / 4) * 40, 16));
    drawRunTimeline(ctx, run, 50, 690, 1180);
    text(ctx, 'PRESS ANY KEY OR CLICK TO CLIMB AGAIN', 640, 782, { size: 20, align: 'center', color: PAL.honey, strokeWidth: 5 });
    if (input && scr.t > 0.6 && (input.clicked || input.keys.size > 0)) app.go('title', {});
  };
  return scr;
}

function rank(card) {
  const r = { rare: 4, uncommon: 3, common: 2, starter: 1, curse: 0 }[cardDef(card).rarity] ?? 0;
  return r * 2 + (card.up ? 1 : 0);
}
