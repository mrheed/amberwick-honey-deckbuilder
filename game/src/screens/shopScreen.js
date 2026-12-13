// The Pollen Market: buy cards and charms with Pollen, or pay to remove one card from the deck.
import { PAL, FONT_DISPLAY } from '../render/theme.js';
import { text, panel, button } from '../render/draw.js';
import { drawCombBackdrop } from '../render/background.js';
import { drawHud } from '../render/hud.js';
import { drawCard, CARD_W, CARD_H } from '../render/cardView.js';
import { drawCharmBadge } from '../art/charmIcons.js';
import { CHARMS } from '../data/charms.js';
import { stockShop, buyCard, buyCharm, REMOVE_PRICE } from '../run/shop.js';
import { drawInsect } from '../art/insectArt.js';

export function makeShopScreen(app) {
  const scr = { name: 'shop', t: 0, shop: null };
  scr.enter = () => {
    scr.shop = stockShop(app.run);
  };
  scr.update = (dt) => {
    scr.t += dt;
  };
  scr.draw = (ctx, input) => {
    const run = app.run;
    drawCombBackdrop(ctx, scr.t, '#1e2a1a');
    drawHud(ctx, input, run, { t: scr.t });
    text(ctx, 'THE POLLEN MARKET', 640, 112, { size: 44, align: 'center', color: PAL.honey, family: FONT_DISPLAY, strokeWidth: 7 });
    text(ctx, '"Fresh cards, old charms. Pollen only." — Madame Thrum, cuckoo-bee merchant', 640, 142, { size: 16, align: 'center', color: PAL.wax, stroke: null });
    drawInsect(ctx, 'cuckoo', 1160, 330, 0.9, scr.t, {});
    scr.shop.cards.forEach((item, i) => {
      const x = 90 + i * 172;
      const y = 180;
      const afford = run.pollen >= item.price;
      const hot = !item.sold && input && input.over(x, y, CARD_W, CARD_H);
      if (!item.sold) drawCard(ctx, item.card, x, y - (hot ? 8 : 0), 1, { playable: hot && afford, dim: !afford, honeyYield: 2 });
      else text(ctx, 'SOLD', x + CARD_W / 2, y + CARD_H / 2, { size: 30, align: 'center', color: PAL.muted });
      text(ctx, item.sold ? '' : `${item.price} P`, x + CARD_W / 2, y + CARD_H + 30, { size: 22, align: 'center', color: afford ? '#ffe14a' : '#ff8a7a', strokeWidth: 4 });
      if (hot) input.cursor = 'pointer';
      if (hot && input.clicked) app.audio.play(buyCard(run, scr.shop, i) ? 'buy' : 'deny');
    });
    scr.shop.charms.forEach((item, i) => {
      const x = 90 + i * 330;
      const y = 470;
      const ch = CHARMS[item.id];
      const afford = run.pollen >= item.price;
      panel(ctx, x, y, 310, 110, { fill: 'rgba(28,14,4,0.92)', stroke: item.sold ? '#5b4a38' : PAL.amber });
      if (item.sold) {
        text(ctx, 'SOLD', x + 155, y + 64, { size: 28, align: 'center', color: PAL.muted });
        return;
      }
      drawCharmBadge(ctx, ch, x + 36, y + 40, 24);
      text(ctx, ch.name, x + 70, y + 36, { size: 18, color: PAL.wax, strokeWidth: 4, maxWidth: 230 });
      text(ctx, ch.text, x + 16, y + 80, { size: 13, color: PAL.cream, stroke: null, maxWidth: 280 });
      text(ctx, `${item.price} P`, x + 296, y + 100, { size: 18, align: 'right', color: afford ? '#ffe14a' : '#ff8a7a', strokeWidth: 4 });
      const hot = input && input.over(x, y, 310, 110);
      if (hot) input.cursor = 'pointer';
      if (hot && input.clicked) app.audio.play(buyCharm(run, scr.shop, i) ? 'buy' : 'deny');
    });
    panel(ctx, 760, 470, 240, 110, { fill: 'rgba(28,14,4,0.92)', stroke: scr.shop.removeUsed ? '#5b4a38' : '#e2453c' });
    text(ctx, 'REMOVE A CARD', 880, 508, { size: 20, align: 'center', color: '#ff9a8a', strokeWidth: 4 });
    text(ctx, scr.shop.removeUsed ? 'Service used' : `${REMOVE_PRICE} P · thin your deck`, 880, 540, { size: 15, align: 'center', color: PAL.cream, stroke: null });
    const hotRemove = !scr.shop.removeUsed && run.pollen >= REMOVE_PRICE && input && input.over(760, 470, 240, 110);
    if (hotRemove) input.cursor = 'pointer';
    if (hotRemove && input.clicked) app.openDeck(null, { mode: 'remove', shop: scr.shop });
    if (button(ctx, input, 1040, 690, 210, 58, 'LEAVE', { size: 22 }) || (input && input.pressed('Escape'))) app.go('map', {});
  };
  return scr;
}
