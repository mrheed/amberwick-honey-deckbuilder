// The act map drawn as a honeycomb: every room a hexagon cell with its icon, trails as wax
// lines, the road already taken in gold, the cells you may enter next pulsing, and the boss
// chamber crowning the top. Returns cell positions so the screen can hit-test clicks.
import { PAL, FONT_DISPLAY } from './theme.js';
import { hexPath, text, dropPath } from './draw.js';
import { ROOM, MAP_ROWS } from '../run/mapGen.js';
import { drawEnemyArt } from '../art/enemyArt.js';
import { ENEMIES } from '../data/enemies.js';
import { ACTS } from '../data/acts.js';
import { drawHero } from '../art/heroArt.js';

export const MAP_TOP = 96;
export const MAP_BOTTOM = 770;
const HEX_R = 31;

export function cellPos(row, col) {
  if (row === MAP_ROWS) return { x: 640, y: MAP_TOP + 36 };
  const step = (MAP_BOTTOM - MAP_TOP - 110) / (MAP_ROWS - 1);
  return { x: 362 + col * 88 + (row % 2) * 44, y: MAP_BOTTOM - row * step };
}

function roomIcon(ctx, type, x, y, r) {
  ctx.save();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PAL.ink;
  if (type === 'fight' || type === 'elite') {
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(dir * 0.75);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.75);
      ctx.lineTo(r * 0.16, r * 0.5);
      ctx.lineTo(-r * 0.16, r * 0.5);
      ctx.closePath();
      ctx.fillStyle = type === 'elite' ? '#ffb36b' : '#ffe8d8';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (type === 'elite') {
      ctx.beginPath();
      ctx.moveTo(x - 12, y - r * 0.55);
      ctx.lineTo(x - 13, y - r * 0.95);
      ctx.lineTo(x - 5, y - r * 0.75);
      ctx.lineTo(x, y - r * 1.05);
      ctx.lineTo(x + 5, y - r * 0.75);
      ctx.lineTo(x + 13, y - r * 0.95);
      ctx.lineTo(x + 12, y - r * 0.55);
      ctx.closePath();
      ctx.fillStyle = '#ffd84a';
      ctx.fill();
      ctx.stroke();
    }
  } else if (type === 'rest') {
    dropPath(ctx, x, y + 2, r * 0.42);
    ctx.fillStyle = '#9dff7a';
    ctx.fill();
    ctx.stroke();
  } else if (type === 'shop') {
    ctx.beginPath();
    ctx.arc(x, y + 3, r * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe14a';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PAL.ink;
    ctx.font = `bold ${Math.round(r * 0.5)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('P', x, y + 4);
  } else if (type === 'event') {
    text(ctx, '?', x, y + 2, { size: r * 1.05, align: 'center', baseline: 'middle', color: '#e0c8ff', family: FONT_DISPLAY, strokeWidth: 4 });
  } else if (type === 'treasure') {
    hexPath(ctx, x, y, r * 0.45);
    ctx.fillStyle = '#ffb81c';
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw the map. `reach` is the list of enterable nodes; `hoverNode` the one under the pointer.
 * Returns [{ node, x, y, r }].
 */
export function drawMap(ctx, map, pos, reach, t, hoverNode = null) {
  const cells = [];
  const visited = new Set(map.visited.map((v) => `${v.row},${v.col}`));
  const reachSet = new Set(reach.map((n) => `${n.row},${n.col}`));
  // trails
  for (const node of map.nodes) {
    const a = cellPos(node.row, node.col);
    for (const n of node.next) {
      const b = cellPos(n.row, n.col);
      const taken = visited.has(`${node.row},${node.col}`) && visited.has(`${n.row},${n.col}`);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = taken ? PAL.honey : 'rgba(200,140,60,0.45)';
      ctx.lineWidth = taken ? 7 : 4;
      if (!taken) ctx.setLineDash([8, 8]);
      ctx.stroke();
      ctx.restore();
    }
  }
  // cells
  for (const node of map.nodes) {
    const { x, y } = cellPos(node.row, node.col);
    const key = `${node.row},${node.col}`;
    const isBoss = node.type === 'boss';
    const r = isBoss ? 58 : HEX_R;
    const room = ROOM[node.type];
    const canGo = reachSet.has(key);
    const here = pos && pos.row === node.row && pos.col === node.col;
    const pulse = canGo ? (Math.sin(t * 5) + 1) / 2 : 0;
    ctx.save();
    if (canGo) {
      ctx.shadowColor = PAL.honey;
      ctx.shadowBlur = 14 + pulse * 16;
    }
    hexPath(ctx, x, y, r + (node === hoverNode ? 4 : 0));
    ctx.fillStyle = visited.has(key) ? '#7a4a14' : isBoss ? '#5a1408' : '#2e1a0a';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = canGo ? 5 : 3;
    ctx.strokeStyle = canGo ? PAL.honey : room.color;
    ctx.stroke();
    ctx.restore();
    if (isBoss) {
      const bossId = ACTS[map.act].boss[0];
      ctx.save();
      hexPath(ctx, x, y, r - 4);
      ctx.clip();
      drawEnemyArt(ctx, ENEMIES[bossId].art, x + 4, y + 44, 0.32, t, {});
      ctx.restore();
      text(ctx, `BOSS: ${ENEMIES[bossId].name.toUpperCase()}`, x + r + 16, y - 6, { size: 20, color: '#ff7b5c', strokeWidth: 5 });
      text(ctx, ENEMIES[bossId].title, x + r + 16, y + 16, { size: 15, color: PAL.wax, strokeWidth: 4 });
    } else roomIcon(ctx, node.type, x, y, r);
    if (visited.has(key) && !here) {
      ctx.save();
      ctx.strokeStyle = '#9dff7a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 10, y + 14);
      ctx.lineTo(x + 16, y + 20);
      ctx.lineTo(x + 26, y + 6);
      ctx.stroke();
      ctx.restore();
    }
    if (here) drawHero(ctx, x - 2, y + 16, 0.24, t);
    cells.push({ node, x, y, r });
  }
  return cells;
}
