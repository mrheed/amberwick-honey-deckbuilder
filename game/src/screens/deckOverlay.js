// The deck viewer, laid over any screen: every card of the run (or of a fight's piles), sorted by
// family. Also the picker for the Nectar Spring's temper and the Market's removal.
import { PAL, FONT_DISPLAY } from '../render/theme.js';
import { text, button } from '../render/draw.js';
import { drawCard, CARD_W, CARD_H } from '../render/cardView.js';
import { cardDef, isUpgradable, cardName } from '../combat/cardText.js';
import { upgradeCard } from '../run/rest.js';
import { removeCard } from '../run/shop.js';

const FAMILY_ORDER = { sting: 0, wax: 1, dance: 2, royal: 3, mold: 4 };

export function makeDeckOverlay(app) {
  const ov = { open: false, mode: 'view', scroll: 0, combat: null, opts: {} };
  ov.show = (combat, opts = {}) => {
    ov.open = true;
    ov.combat = combat;
    ov.mode = opts.mode ?? 'view';
    ov.opts = opts;
    ov.scroll = 0;
  };
  ov.close = () => {
    ov.open = false;
  };
  ov.draw = (ctx, input) => {
    ctx.fillStyle = 'rgba(12,6,2,0.92)';
    ctx.fillRect(0, 0, 1280, 800);
    const cards = [...app.run.deck].filter((c) => ov.mode !== 'upgrade' || isUpgradable(c)).sort((a, b) => FAMILY_ORDER[cardDef(a).family] - FAMILY_ORDER[cardDef(b).family] || a.id.localeCompare(b.id));
    const title = ov.mode === 'upgrade' ? 'CHOOSE A CARD TO TEMPER' : ov.mode === 'remove' ? 'CHOOSE A CARD TO REMOVE' : `YOUR DECK · ${app.run.deck.length} CARDS`;
    text(ctx, title, 640, 56, { size: 34, align: 'center', color: PAL.honey, family: FONT_DISPLAY, strokeWidth: 6 });
    if (ov.combat && ov.mode === 'view') {
      const p = ov.combat.piles;
      text(ctx, `In this fight: draw ${p.draw.length} · hand ${p.hand.length} · discard ${p.discard.length} · faded ${p.faded.length}`, 640, 86, { size: 18, align: 'center', color: PAL.wax, stroke: null });
    }
    const perRow = 7;
    const s = 0.9;
    if (input && input.wheel) ov.scroll = Math.max(0, ov.scroll + input.wheel * 60);
    const rows = Math.ceil(cards.length / perRow);
    ov.scroll = Math.min(ov.scroll, Math.max(0, rows * 210 - 560));
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 100, 1280, 610);
    ctx.clip();
    cards.forEach((card, i) => {
      const x = 640 + ((i % perRow) - (perRow - 1) / 2) * 160 - (CARD_W * s) / 2;
      const y = 110 + Math.floor(i / perRow) * 210 - ov.scroll;
      const hot = input && input.over(x, y, CARD_W * s, CARD_H * s) && input.y > 100 && input.y < 710;
      const preview = ov.mode === 'upgrade' && hot ? { ...card, up: true } : card;
      drawCard(ctx, preview, x, y, s, { playable: hot && ov.mode !== 'view', honeyYield: null });
      if (hot && ov.mode !== 'view') {
        input.cursor = 'pointer';
        if (input.clicked) {
          if (ov.mode === 'upgrade') {
            upgradeCard(app.run, card.uid);
            app.audio.play('upgrade');
            if (ov.opts.onDone) ov.opts.onDone(cardName({ ...card, up: true }));
          } else if (ov.mode === 'remove') {
            removeCard(app.run, ov.opts.shop, card.uid);
            app.audio.play('buy');
          }
          ov.close();
        }
      }
    });
    ctx.restore();
    if (button(ctx, input, 1060, 726, 200, 56, ov.mode === 'view' ? 'CLOSE' : 'CANCEL', { size: 22 }) || (input && (input.pressed('Escape') || input.pressed('d')))) ov.close();
  };
  return ov;
}
