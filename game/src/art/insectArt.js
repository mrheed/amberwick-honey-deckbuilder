// One painter for most of the foes: a side-view insect built from a recipe (head, thorax,
// abdomen sizes and colours, stripes, wings, legs, mandibles, horns, tail pincers, a crown).
// Each foe in data/enemies.js names its recipe here, so a new bug is a new row, not new code.
import { shade, stripes, wing, leg, eye, antenna, brow, groundShadow } from './artKit.js';

export const RECIPES = {
  aphid: { body: '#8fd14f', dark: '#3f7a1c', head: '#7cc33e', abdomen: [34, 28], thorax: [18, 16], headR: 14, legs: '#2f5a14', wings: 0, eyeColor: '#c0181a', antennae: true, stand: 14 },
  hornet: { body: '#f2a91c', dark: '#8a4c08', head: '#e88f14', stripe: '#2a1306', abdomen: [44, 26], thorax: [24, 22], headR: 20, legs: '#6a3a10', wings: 2, stinger: true, mandibles: true, antennae: true, hover: true },
  hornetCaptain: { body: '#ff8c1a', dark: '#7a2e06', head: '#e8701a', stripe: '#1e0c04', abdomen: [52, 32], thorax: [30, 28], headR: 24, legs: '#5a2a0c', wings: 2, stinger: true, mandibles: true, antennae: true, hover: true, scar: true, helmet: '#9aa3ad' },
  stag: { body: '#6b3a1c', dark: '#24100a', head: '#55301a', abdomen: [58, 40], thorax: [30, 30], headR: 24, legs: '#2a140a', wings: 0, horns: true, antennae: true, shell: true, stand: 20 },
  mite: { body: '#b5432c', dark: '#4a120a', head: '#9a3624', abdomen: [30, 26], thorax: [12, 12], headR: 10, legs: '#5a1a0e', wings: 0, legPairs: 4, stand: 10, eyeColor: '#ffe14a' },
  ant: { body: '#3b2a22', dark: '#0f0805', head: '#4a3328', abdomen: [30, 24], thorax: [20, 14], headR: 20, legs: '#22140c', wings: 0, mandibles: true, antennae: true, stand: 26, helmet: '#b8862e', spear: true },
  fly: { body: '#5a6b4a', dark: '#1e2618', head: '#4a5a3a', abdomen: [44, 18], thorax: [26, 22], headR: 20, legs: '#1e1e14', wings: 2, eyeColor: '#c42a1a', bigEyes: true, hover: true, beard: true },
  earwig: { body: '#7a3a1a', dark: '#2a0e06', head: '#6a2e14', abdomen: [62, 22], thorax: [22, 18], headR: 18, legs: '#3a1a0a', wings: 0, pincers: true, antennae: true, stand: 16 },
  wasp: { body: '#f5d12a', dark: '#8a6a06', head: '#f0c020', stripe: '#1a1206', abdomen: [42, 22], thorax: [22, 18], headR: 18, legs: '#3a2a08', wings: 2, stinger: true, mandibles: true, antennae: true, hover: true, paper: true },
  cuckoo: { body: '#2a6fd6', dark: '#0c2a66', head: '#2a5ab0', stripe: '#e8eef8', abdomen: [42, 28], thorax: [24, 22], headR: 19, legs: '#0c1a3a', wings: 2, stinger: true, antennae: true, hover: true, eyeColor: '#ffe14a', mask: true },
  yellowjacket: { body: '#ffd21a', dark: '#7a5a00', head: '#f5c400', stripe: '#120c04', abdomen: [46, 28], thorax: [26, 24], headR: 21, legs: '#2a1e04', wings: 2, stinger: true, mandibles: true, antennae: true, hover: true, stripesN: 3 },
  queen: { body: '#f5c823', dark: '#7a5206', head: '#e8b818', stripe: '#1a0e04', abdomen: [70, 38], thorax: [34, 30], headR: 28, legs: '#3a2606', wings: 2, stinger: true, mandibles: true, antennae: true, hover: true, crown: true, cape: true, stripesN: 4 },
};

/** Paint the insect for `recipeId` centred on (x, groundY) at scale s; faces left. */
export function drawInsect(ctx, recipeId, x, groundY, s, t, pose = {}) {
  const r = RECIPES[recipeId];
  const flap = (Math.sin(t * 34 + x) + 1) / 2;
  const hoverY = r.hover ? -60 + Math.sin(t * 2.4 + x * 0.01) * 6 : -(r.stand ?? 18);
  const lunge = pose.lunge ?? 0;
  const hurt = pose.hurt ?? 0;
  groundShadow(ctx, x, groundY + 4, (r.abdomen[0] + r.thorax[0]) * s * 0.9);
  ctx.save();
  ctx.translate(x - lunge * 70 * s + hurt * 16 * s, groundY + hoverY * s - r.abdomen[1] * s);
  ctx.scale(s, s);
  const ax = r.thorax[0] + r.abdomen[0] * 0.8;
  const hx = -r.thorax[0] - r.headR * 0.8;
  if (r.cape) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-10, -r.thorax[1]);
    ctx.bezierCurveTo(60, -40, 120, 20, 110, 70);
    ctx.lineTo(10, 60);
    ctx.closePath();
    ctx.fillStyle = '#d9c9a3';
    ctx.fill();
    ctx.strokeStyle = '#1b0f06';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(120,90,50,0.6)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 20, -20 + i * 10);
      ctx.lineTo(i * 18, 60);
      ctx.stroke();
    }
    ctx.restore();
  }
  // wings behind
  for (let i = 0; i < r.wings; i += 1) wing(ctx, 6 + i * 8, -r.thorax[1] * 0.8, r.abdomen[0] * 1.5, r.abdomen[1] * 0.9, -1.2 - i * 0.35, flap, i === 0 ? 'rgba(215,235,255,0.55)' : 'rgba(215,235,255,0.42)');
  // legs
  const pairs = r.legPairs ?? 3;
  for (let i = 0; i < pairs; i += 1) {
    const lx = -r.thorax[0] * 0.6 + i * (r.thorax[0] * 1.2) / Math.max(1, pairs - 1);
    const swing = Math.sin(t * 6 + i) * 0.1;
    leg(ctx, lx, r.thorax[1] * 0.6, 18 + r.thorax[1] * 0.3, 2.2 - i * 0.35 + swing, 22 + r.thorax[1] * 0.2, 1.55 - i * 0.1, r.legs, 4);
  }
  // abdomen
  shade(ctx, ax, 4, r.abdomen[0], r.abdomen[1], r.body, r.dark, 0.18);
  if (r.stripe) stripes(ctx, ax, 4, r.abdomen[0], r.abdomen[1], r.stripe, r.stripesN ?? 2, 0.18, 6);
  if (r.shell) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,220,170,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ax - r.abdomen[0] * 0.9, 4);
    ctx.lineTo(ax + r.abdomen[0] * 0.95, 4);
    ctx.stroke();
    ctx.restore();
  }
  if (r.paper) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,250,235,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(ax + 6, 4, r.abdomen[1] * (0.4 + i * 0.25), -0.9, 0.9);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (r.stinger) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ax + r.abdomen[0] - 4, 2);
    ctx.lineTo(ax + r.abdomen[0] + 22, 14);
    ctx.lineTo(ax + r.abdomen[0] - 6, 14);
    ctx.closePath();
    ctx.fillStyle = '#1b0f06';
    ctx.fill();
    ctx.restore();
  }
  if (r.pincers) {
    ctx.save();
    ctx.strokeStyle = '#1b0f06';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    const px = ax + r.abdomen[0];
    ctx.beginPath();
    ctx.moveTo(px - 6, -2);
    ctx.quadraticCurveTo(px + 40, -30, px + 30, -4);
    ctx.moveTo(px - 6, 10);
    ctx.quadraticCurveTo(px + 44, 30, px + 30, 4);
    ctx.stroke();
    ctx.strokeStyle = '#a0522d';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
  }
  // thorax
  shade(ctx, 0, 0, r.thorax[0], r.thorax[1], r.body, r.dark);
  if (r.spear) {
    ctx.save();
    ctx.strokeStyle = '#1b0f06';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(10, 40);
    ctx.lineTo(-40, -70);
    ctx.stroke();
    ctx.strokeStyle = '#c9a36a';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-34, -66);
    ctx.lineTo(-50, -94);
    ctx.lineTo(-44, -62);
    ctx.fillStyle = '#d8dde3';
    ctx.fill();
    ctx.strokeStyle = '#1b0f06';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
  // head
  shade(ctx, hx, -r.thorax[1] * 0.3, r.headR, r.headR * 0.92, r.head, r.dark);
  if (r.mask) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(hx - 4, -r.thorax[1] * 0.4, r.headR * 0.85, r.headR * 0.35, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#e8eef8';
    ctx.fill();
    ctx.restore();
  }
  const eyeR = r.bigEyes ? r.headR * 0.55 : r.headR * 0.3;
  eye(ctx, hx - r.headR * 0.35, -r.thorax[1] * 0.45, eyeR, r.eyeColor ?? '#1b0f06');
  brow(ctx, hx - r.headR * 0.35, -r.thorax[1] * 0.45, eyeR * 0.9, -1);
  if (r.beard) {
    ctx.save();
    ctx.fillStyle = '#d8d0b0';
    ctx.beginPath();
    ctx.moveTo(hx - r.headR * 0.8, -r.thorax[1] * 0.1);
    ctx.lineTo(hx - r.headR * 0.5, r.headR * 0.9);
    ctx.lineTo(hx - r.headR * 0.1, -r.thorax[1] * 0.05);
    ctx.fill();
    ctx.restore();
  }
  if (r.mandibles) {
    ctx.save();
    ctx.strokeStyle = '#1b0f06';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const open = 0.3 + Math.sin(t * 5) * 0.15;
    ctx.beginPath();
    ctx.moveTo(hx - r.headR * 0.8, r.headR * 0.1);
    ctx.lineTo(hx - r.headR * 1.35, r.headR * (0.1 - open));
    ctx.moveTo(hx - r.headR * 0.8, r.headR * 0.35);
    ctx.lineTo(hx - r.headR * 1.35, r.headR * (0.45 + open));
    ctx.stroke();
    ctx.restore();
  }
  if (r.horns) {
    ctx.save();
    ctx.strokeStyle = '#1b0f06';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hx - r.headR * 0.6, -r.headR * 0.4);
    ctx.bezierCurveTo(hx - 70, -70, hx - 100, -40, hx - 96, -6);
    ctx.moveTo(hx - r.headR * 0.6, r.headR * 0.2);
    ctx.bezierCurveTo(hx - 60, 10, hx - 90, 20, hx - 98, -10);
    ctx.stroke();
    ctx.strokeStyle = '#7a4320';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hx - 70, -50);
    ctx.lineTo(hx - 66, -30);
    ctx.stroke();
    ctx.restore();
  }
  if (r.helmet) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(hx, -r.thorax[1] * 0.3 - 4, r.headR * 1.02, Math.PI * 1.05, Math.PI * 1.95);
    ctx.closePath();
    ctx.fillStyle = r.helmet;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#1b0f06';
    ctx.stroke();
    ctx.restore();
  }
  if (r.scar) {
    ctx.save();
    ctx.strokeStyle = '#ffe9c8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hx - 4, -r.headR * 0.95);
    ctx.lineTo(hx + 8, -r.headR * 0.1);
    ctx.stroke();
    ctx.restore();
  }
  if (r.antennae) {
    antenna(ctx, hx + 2, -r.thorax[1] * 0.3 - r.headR * 0.8, r.headR * 1.4, -2.0, -0.5);
    antenna(ctx, hx + 8, -r.thorax[1] * 0.3 - r.headR * 0.85, r.headR * 1.3, -1.7, -0.6);
  }
  if (r.crown) {
    ctx.save();
    ctx.translate(hx + 2, -r.thorax[1] * 0.3 - r.headR * 0.9);
    ctx.beginPath();
    ctx.moveTo(-22, 6);
    ctx.lineTo(-24, -18);
    ctx.lineTo(-12, -6);
    ctx.lineTo(0, -26);
    ctx.lineTo(12, -6);
    ctx.lineTo(24, -18);
    ctx.lineTo(22, 6);
    ctx.closePath();
    ctx.fillStyle = '#ffd84a';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#1b0f06';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -4, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#e2453c';
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
