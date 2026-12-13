// The map screen: the act's honeycomb with a legend of what each cell holds (and how many are
// on this map), and a route panel that reads the road ahead. Click a glowing cell (or press
// 1-4 for the choices from left to right) to step in.
import { PAL, FONT_DISPLAY } from '../render/theme.js';
import { text, panel, button } from '../render/draw.js';
import { drawCombBackdrop } from '../render/background.js';
import { drawHud } from '../render/hud.js';
import { drawMap } from '../render/mapView.js';
import { drawTooltip } from '../render/tooltip.js';
import { ROOM, reachableNodes, MAP_ROWS } from '../run/mapGen.js';
import { currentMap, enterNode, floorNumber } from '../run/run.js';
import { ACTS, TOTAL_FLOORS } from '../data/acts.js';
import { ENEMIES } from '../data/enemies.js';
import { HIVE_RULE } from '../data/keywords.js';

const ORDER = ['fight', 'elite', 'event', 'shop', 'rest', 'treasure', 'boss'];

export function makeMapScreen(app) {
  const scr = { name: 'map', t: 0, peek: false };
  scr.enter = ({ peek = false } = {}) => {
    scr.peek = peek;
    app.audio.music('map');
  };
  scr.update = (dt) => {
    scr.t += dt;
  };
  scr.go = (node) => {
    const type = enterNode(app.run, node);
    app.audio.play('step');
    if (type === 'fight' || type === 'elite' || type === 'boss') app.go('combat', { type });
    else app.go(type, {});
  };
  scr.draw = (ctx, input) => {
    const run = app.run;
    const map = currentMap(run);
    drawCombBackdrop(ctx, scr.t);
    const reach = scr.peek ? [] : reachableNodes(map, run.pos);
    let hoverNode = null;
    const cellsProbe = [];
    void cellsProbe;
    const cells = drawMap(ctx, map, run.pos, reach, scr.t, scr.hoverNode ?? null);
    for (const cell of cells) {
      if (input && Math.hypot(input.x - cell.x, input.y - cell.y) < cell.r) hoverNode = cell.node;
    }
    scr.hoverNode = hoverNode;
    // legend
    const act = ACTS[run.act];
    panel(ctx, 16, 68, 286, 470, { fill: 'rgba(28,14,4,0.92)', stroke: PAL.amber });
    text(ctx, `ACT ${act.roman}`, 32, 104, { size: 28, color: PAL.honey, family: FONT_DISPLAY, strokeWidth: 5 });
    text(ctx, act.name, 32, 130, { size: 19, color: PAL.wax, strokeWidth: 4 });
    text(ctx, 'ROOMS ON THIS MAP', 32, 164, { size: 14, color: PAL.muted, stroke: null });
    let y = 192;
    for (const type of ORDER) {
      const count = map.nodes.filter((n) => n.type === type).length;
      const room = ROOM[type];
      text(ctx, room.short, 32, y, { size: 17, color: room.color, strokeWidth: 4 });
      text(ctx, `${room.label} ×${count}`, 104, y, { size: 16, color: PAL.cream, stroke: null });
      text(ctx, room.text, 32, y + 18, { size: 12, color: PAL.muted, stroke: null, maxWidth: 262 });
      y += 46;
    }
    // route panel
    panel(ctx, 978, 68, 286, 470, { fill: 'rgba(28,14,4,0.92)', stroke: PAL.amber });
    text(ctx, 'THE ROAD AHEAD', 994, 100, { size: 20, color: PAL.honey, strokeWidth: 4 });
    const floor = floorNumber(run);
    text(ctx, `Floor ${floor}/${TOTAL_FLOORS} · ${MAP_ROWS - (run.pos ? run.pos.row + 1 : 0)} cells to the boss`, 994, 126, { size: 14, color: PAL.cream, stroke: null, maxWidth: 260 });
    const bossId = act.boss[0];
    text(ctx, `Boss: ${ENEMIES[bossId].name}, ${ENEMIES[bossId].title}`, 994, 150, { size: 14, color: '#ff9a7a', stroke: null, maxWidth: 260 });
    text(ctx, 'NEXT CELLS', 994, 184, { size: 14, color: PAL.muted, stroke: null });
    const choices = [...reach].sort((a, b) => a.col - b.col);
    choices.forEach((n, i) => {
      const room = ROOM[n.type];
      text(ctx, `${i + 1}. ${room.label}`, 994, 210 + i * 24, { size: 17, color: room.color, strokeWidth: 4 });
    });
    const hpFrac = run.hp / run.maxHp;
    const advice = hpFrac < 0.45 ? 'HP is low: a Nectar Spring heals 30%.' : hpFrac > 0.75 ? 'HP is high: an Elite gives a Charm.' : 'Fights give cards; the Market sells them.';
    text(ctx, advice, 994, 330, { size: 14, color: PAL.wax, stroke: null, maxWidth: 260 });
    text(ctx, `Deck ${run.deck.length} cards · ${run.charms.length} charms`, 994, 356, { size: 14, color: PAL.cream, stroke: null });
    text(ctx, `Honey made so far: ${run.stats.honeyMade}`, 994, 380, { size: 14, color: PAL.honey, stroke: null });
    text(ctx, `Cards held → honey: ${run.stats.cardsHeld}`, 994, 404, { size: 14, color: PAL.honey, stroke: null });
    text(ctx, HIVE_RULE, 994, 520, { size: 12, color: PAL.muted, stroke: null, maxWidth: 260 });
    const hud = drawHud(ctx, input, run, { t: scr.t });
    if (hud.deck) app.openDeck(null);
    if (scr.peek) {
      if (button(ctx, input, 1060, 730, 200, 54, 'BACK', { size: 22 }) || (input && (input.pressed('Escape') || input.pressed('m')))) app.closeOverlay();
      return;
    }
    if (hoverNode) {
      const room = ROOM[hoverNode.type];
      if (input) input.cursor = reach.includes(hoverNode) ? 'pointer' : 'default';
      drawTooltip(ctx, input.x, input.y + 30, room.label, room.text, { width: 240, color: room.color });
      if (input.clicked && reach.includes(hoverNode)) scr.go(hoverNode);
    }
    if (input) choices.forEach((n, i) => {
      if (input.pressed(String(i + 1))) scr.go(n);
    });
    if (hud.charmHover) drawTooltip(ctx, hud.charmHover.x, hud.charmHover.y, hud.charmHover.charm.name, hud.charmHover.charm.text);
  };
  return scr;
}
