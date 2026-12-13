// Spoils after a won fight: Pollen, a Charm from elites and bosses, and a choice of three cards
// (or skip). The fight's tally sits on the left: what you played, held and banked.
import { PAL, FONT_DISPLAY } from '../render/theme.js';
import { text, panel, button } from '../render/draw.js';
import { drawCombBackdrop } from '../render/background.js';
import { drawHud } from '../render/hud.js';
import { drawCard, CARD_W, CARD_H } from '../render/cardView.js';
import { drawCharmBadge } from '../art/charmIcons.js';
import { CHARMS } from '../data/charms.js';
import { rollSpoils, takeCard } from '../run/rewards.js';
import { advanceAct } from '../run/run.js';
import { CARDS } from '../data/cards.js';
import { drawEnemyArt } from '../art/enemyArt.js';
import { paragraph } from '../render/draw.js';

export function makeRewardScreen(app) {
  const scr = { name: 'reward', t: 0, spoils: null, picked: null, combat: null, kind: 'fight' };
  scr.enter = ({ kind, combat, spoils = null }) => {
    scr.kind = kind;
    scr.combat = combat;
    scr.spoils = spoils ?? rollSpoils(app.run, kind);
    app.run.pollen += scr.spoils.pollen;
    app.run.stats.pollenEarned += scr.spoils.pollen;
    if (scr.spoils.charm) app.run.charms.push(scr.spoils.charm);
    scr.picked = null;
    scr.t = 0;
  };
  scr.update = (dt) => {
    scr.t += dt;
  };
  scr.leave = () => {
    if (scr.kind === 'boss') {
      const more = advanceAct(app.run);
      if (!more) {
        app.go('end', {});
        return;
      }
      app.go('actIntro', {});
      return;
    }
    app.go('map', {});
  };
  scr.draw = (ctx, input) => {
    const run = app.run;
    drawCombBackdrop(ctx, scr.t);
    drawHud(ctx, input, run, { t: scr.t });
    const title = scr.kind === 'boss' ? 'THE BOSS FALLS!' : scr.kind === 'elite' ? 'ELITE DEFEATED' : 'VICTORY';
    text(ctx, title, 640, 118, { size: 52, align: 'center', color: PAL.honey, family: FONT_DISPLAY, strokeWidth: 8 });
    const cs = scr.combat ? scr.combat.stats : null;
    panel(ctx, 30, 150, 300, 300, { fill: 'rgba(28,14,4,0.92)', stroke: PAL.amber });
    text(ctx, 'THIS FIGHT', 50, 184, { size: 20, color: PAL.honey, strokeWidth: 4 });
    if (cs) {
      const rows = [['Turns', cs.turns], ['Cards played', cs.cardsPlayed], ['Cards held → honey', cs.cardsHeld], ['Honey made', cs.honeyMade], ['Honey spent', cs.honeySpent], ['Honey stolen', cs.honeyStolen], ['Damage dealt', cs.damageDealt], ['Damage taken', cs.damageTaken]];
      rows.forEach(([k, v], i) => {
        text(ctx, k, 50, 216 + i * 28, { size: 16, color: PAL.cream, stroke: null });
        text(ctx, String(v), 310, 216 + i * 28, { size: 18, align: 'right', color: PAL.honey, stroke: null });
      });
    }
    // the fallen foes, centre stage
    if (scr.combat) {
      const foes = scr.combat.enemies.filter((e) => !e.fled).slice(0, 3);
      foes.forEach((e, i) => {
        const x = 640 + (i - (foes.length - 1) / 2) * 170;
        ctx.save();
        ctx.globalAlpha = 0.9;
        drawEnemyArt(ctx, e.def.art, x, 400, e.def.size * (foes.length > 1 ? 0.5 : 0.62), 0.5 + i, { hurt: 0.4 });
        ctx.restore();
      });
      const lead = foes.find((e) => e.def.boss || e.def.elite) ?? foes[0];
      if (lead) text(ctx, `${lead.name}, ${lead.title}: defeated in ${scr.combat.stats.turns} turns`, 640, 446, { size: 19, align: 'center', color: PAL.wax, strokeWidth: 5 });
    }
    // pollen and charm
    panel(ctx, 950, 150, 300, 300, { fill: 'rgba(28,14,4,0.92)', stroke: PAL.amber });
    text(ctx, 'SPOILS', 970, 184, { size: 20, color: PAL.honey, strokeWidth: 4 });
    text(ctx, `+${scr.spoils.pollen} POLLEN`, 970, 224, { size: 26, color: '#ffe14a', strokeWidth: 5 });
    if (scr.spoils.charm) {
      const ch = CHARMS[scr.spoils.charm];
      drawCharmBadge(ctx, ch, 994, 276, 22);
      text(ctx, ch.name, 1026, 270, { size: 18, color: PAL.wax, strokeWidth: 4, maxWidth: 210 });
      paragraph(ctx, ch.text, 970, 304, 262, { size: 15, color: PAL.cream, align: 'left', lineHeight: 19 });
      text(ctx, ch.rarity === 'boss' ? 'BOSS CHARM' : 'CHARM', 970, 400, { size: 13, color: ch.rarity === 'boss' ? '#ff7b5c' : '#9be0ff', stroke: null });
    } else text(ctx, 'Elites and bosses drop Charms.', 970, 270, { size: 14, color: PAL.muted, stroke: null });
    // card choice
    text(ctx, scr.picked ? 'Added to your deck.' : 'CHOOSE A CARD FOR YOUR DECK', 640, 488, { size: 24, align: 'center', color: PAL.wax, strokeWidth: 5 });
    const cards = scr.spoils.cards;
    cards.forEach((card, i) => {
      const x = 640 + (i - (cards.length - 1) / 2) * 210 - CARD_W * 0.6;
      const y = 515;
      const hot = !scr.picked && input && input.over(x, y, CARD_W * 1.2, CARD_H * 1.2);
      const s = hot ? 1.26 : 1.2;
      drawCard(ctx, card, x - (s - 1.2) * CARD_W * 0.5, y - (s - 1.2) * CARD_H, s, { playable: hot, dim: scr.picked && scr.picked !== card, selected: scr.picked === card, honeyYield: 2 });
      text(ctx, CARDS[card.id].rarity.toUpperCase(), x + CARD_W * 0.6, y - 8, { size: 13, align: 'center', color: CARDS[card.id].rarity === 'rare' ? '#ffd84a' : CARDS[card.id].rarity === 'uncommon' ? '#9be0ff' : PAL.muted, stroke: null });
      if (hot) input.cursor = 'pointer';
      if ((hot && input.clicked) || (!scr.picked && input && input.pressed(String(i + 1)))) {
        scr.picked = card;
        takeCard(run, card);
        app.audio.play('pick');
      }
    });
    if (button(ctx, input, 1040, 690, 210, 58, scr.picked ? 'CONTINUE' : 'SKIP CARD', { size: 22, color: scr.picked ? PAL.amber : '#c98b2a' }) || (input && input.pressed('Enter'))) scr.leave();
  };
  return scr;
}
