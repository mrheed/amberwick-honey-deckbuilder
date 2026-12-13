// Where things stand on the battlefield: the knight on the left, foes spread on the right by how
// many there are, and the hand fanned along the bottom edge.
import { CARD_W, CARD_H } from './cardView.js';

export const GROUND_Y = 446;
export const HERO_X = 330;

const SLOTS = {
  1: [930],
  2: [800, 1070],
  3: [700, 900, 1110],
  4: [640, 805, 970, 1140],
};

export function enemyX(index, count) {
  const row = SLOTS[Math.min(4, Math.max(1, count))];
  return row[Math.min(index, row.length - 1)];
}

/** Target pose of each card in a hand of n (centre x, centre y, angle, scale). */
export function handPose(i, n, hovered) {
  const spacing = Math.min(132, 760 / Math.max(1, n));
  const total = spacing * (n - 1);
  const off = i - (n - 1) / 2;
  const x = 640 - total / 2 + i * spacing;
  if (hovered) return { x, y: 800 - CARD_H * 0.66, angle: 0, scale: 1.3 };
  return { x, y: 670 + off * off * 3.2, angle: off * 0.05, scale: 1 };
}

export function cardRect(pose) {
  const w = CARD_W * pose.scale;
  const h = CARD_H * pose.scale;
  return { x: pose.x - w / 2, y: pose.y - h / 2, w, h };
}
