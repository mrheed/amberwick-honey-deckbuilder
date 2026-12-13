// The little paintings in each card's art window, one per art key in data/cards.js, drawn in
// a 100x60 box centred on (0, 0). Bold shapes so a card's job reads even when tiny.
import { hexPath, dropPath } from '../render/draw.js';
import { drawDrone } from './heroArt.js';

const INK = '#1b0f06';

function outline(ctx, w = 3) {
  ctx.lineWidth = w;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function stinger(ctx, x, y, len, angle, color = '#ffe58a') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(-len / 2, -7);
  ctx.lineTo(len / 2, 0);
  ctx.lineTo(-len / 2, 7);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  outline(ctx);
  ctx.restore();
}

function hexagon(ctx, x, y, r, fill) {
  hexPath(ctx, x, y, r);
  ctx.fillStyle = fill;
  ctx.fill();
  outline(ctx, 2.5);
}

function drop(ctx, x, y, r) {
  dropPath(ctx, x, y, r);
  ctx.fillStyle = '#ffc94a';
  ctx.fill();
  outline(ctx, 2.5);
}

export const ICONS = {
  stinger: (ctx) => stinger(ctx, 0, 0, 70, -0.25),
  lance: (ctx) => {
    ctx.save();
    ctx.rotate(-0.3);
    ctx.fillStyle = '#c98b2a';
    ctx.fillRect(-46, -4, 60, 8);
    ctx.restore();
    stinger(ctx, 22, -6, 40, -0.3);
    drop(ctx, -26, 14, 10);
  },
  twin: (ctx) => {
    stinger(ctx, -6, -10, 56, -0.2);
    stinger(ctx, 6, 12, 56, -0.2);
  },
  burst: (ctx) => {
    for (let i = 0; i < 8; i += 1) stinger(ctx, Math.cos(i * 0.785) * 22, Math.sin(i * 0.785) * 16, 26, i * 0.785, '#ffd84a');
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#e2453c';
    ctx.fill();
    outline(ctx);
  },
  barb: (ctx) => {
    stinger(ctx, -4, 0, 64, -0.25, '#b6f06a');
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(-30 + i * 14, 18 + (i % 2) * 4, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#93d64a';
      ctx.fill();
      outline(ctx, 2);
    }
  },
  wing: (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-36, 10);
    ctx.bezierCurveTo(-20, -30, 30, -30, 40, -4);
    ctx.bezierCurveTo(20, 12, -10, 20, -36, 10);
    ctx.fillStyle = 'rgba(220,240,255,0.9)';
    ctx.fill();
    outline(ctx);
    ctx.beginPath();
    ctx.moveTo(4, -24);
    ctx.lineTo(-6, -2);
    ctx.lineTo(8, 4);
    ctx.lineTo(0, 22);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#e2453c';
    ctx.stroke();
  },
  drip: (ctx) => {
    ctx.beginPath();
    ctx.ellipse(0, -14, 40, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffc94a';
    ctx.fill();
    outline(ctx);
    drop(ctx, -18, 8, 8);
    drop(ctx, 8, 14, 10);
    drop(ctx, 26, 4, 6);
  },
  comb: (ctx) => {
    for (const [x, y] of [[-20, -10], [0, -10], [20, -10], [-10, 8], [10, 8]]) hexagon(ctx, x, y, 11, '#ffc94a');
  },
  dive: (ctx) => {
    drawDrone(ctx, 10, -6, 1.6, 1);
    ctx.strokeStyle = '#fff0c2';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-40 + i * 6, -24 + i * 12);
      ctx.lineTo(-10 + i * 6, -14 + i * 8);
      ctx.stroke();
    }
  },
  flower: (ctx) => {
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.ellipse(Math.cos(i * 1.047) * 16, Math.sin(i * 1.047) * 16, 11, 8, i * 1.047, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? '#fff0c2' : '#ffd6e8';
      ctx.fill();
      outline(ctx, 2);
    }
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#f5a623';
    ctx.fill();
    outline(ctx);
  },
  shield: (ctx) => hexagon(ctx, 0, 0, 26, '#fff0c2'),
  patch: (ctx) => {
    hexagon(ctx, 0, 0, 24, '#c98b2a');
    ctx.fillStyle = '#7a4a10';
    ctx.fillRect(-12, -3, 24, 6);
    ctx.fillRect(-3, -12, 6, 24);
  },
  cell: (ctx) => {
    hexagon(ctx, 0, 0, 26, '#fff0c2');
    hexagon(ctx, 0, 0, 14, '#ffc94a');
  },
  wall: (ctx) => {
    for (let r = 0; r < 2; r += 1) for (let i = 0; i < 4; i += 1) hexagon(ctx, -30 + i * 20 + r * 10, -8 + r * 17, 10, '#fff0c2');
  },
  smoke: (ctx) => {
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(-28 + i * 14, Math.sin(i * 1.7) * 8, 14 - (i % 2) * 3, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? 'rgba(220,220,210,0.95)' : 'rgba(190,190,180,0.95)';
      ctx.fill();
      outline(ctx, 2);
    }
  },
  seal: (ctx) => {
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#c9302c';
    ctx.fill();
    outline(ctx);
    hexagon(ctx, 0, 0, 10, '#ffc94a');
  },
  waggle: (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-36, 0);
    for (let i = 0; i <= 12; i += 1) ctx.lineTo(-36 + i * 6, (i % 2 ? -1 : 1) * 8);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fff0c2';
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 38, 20, 0, 0.3, Math.PI * 2 - 0.3);
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    drawDrone(ctx, 30, -10, 1.2, 0);
  },
  drone: (ctx) => {
    drawDrone(ctx, -22, 4, 1.4, 0.2);
    drawDrone(ctx, 2, -10, 1.6, 0.5);
    drawDrone(ctx, 26, 8, 1.3, 0.9);
  },
  cup: (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-18, -14);
    ctx.lineTo(18, -14);
    ctx.lineTo(12, 18);
    ctx.lineTo(-12, 18);
    ctx.closePath();
    ctx.fillStyle = '#fff0c2';
    ctx.fill();
    outline(ctx);
    ctx.beginPath();
    ctx.ellipse(0, -14, 18, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffc94a';
    ctx.fill();
    outline(ctx, 2);
  },
  pouch: (ctx) => {
    ctx.beginPath();
    ctx.arc(0, 6, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#c98b2a';
    ctx.fill();
    outline(ctx);
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(-10 + i * 5, -14 - (i % 2) * 4, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffe14a';
      ctx.fill();
    }
  },
  jelly: (ctx) => {
    ctx.beginPath();
    ctx.arc(0, 4, 20, Math.PI, 0);
    ctx.lineTo(20, 18);
    ctx.lineTo(-20, 18);
    ctx.closePath();
    ctx.fillStyle = '#fff6e0';
    ctx.fill();
    outline(ctx);
    ctx.beginPath();
    ctx.moveTo(-14, -14);
    ctx.lineTo(-16, -30);
    ctx.lineTo(-6, -20);
    ctx.lineTo(0, -34);
    ctx.lineTo(6, -20);
    ctx.lineTo(16, -30);
    ctx.lineTo(14, -14);
    ctx.closePath();
    ctx.fillStyle = '#ffd84a';
    ctx.fill();
    outline(ctx, 2);
  },
  flood: (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-46, 4);
    for (let i = 0; i <= 8; i += 1) ctx.quadraticCurveTo(-46 + i * 12 - 6, (i % 2 ? -8 : 10), -46 + i * 12, 2);
    ctx.lineTo(50, 30);
    ctx.lineTo(-46, 30);
    ctx.closePath();
    ctx.fillStyle = '#ffb81c';
    ctx.fill();
    outline(ctx);
    drop(ctx, 0, -16, 9);
  },
  amber: (ctx) => {
    hexagon(ctx, 0, 0, 26, 'rgba(255,170,40,0.95)');
    ctx.save();
    ctx.scale(0.7, 0.7);
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 6, 0.4, 0, Math.PI * 2);
    ctx.fillStyle = '#3a1e0c';
    ctx.fill();
    ctx.restore();
  },
  map: (ctx) => {
    for (const [x, y] of [[-24, 8], [0, -6], [24, 8]]) hexagon(ctx, x, y, 12, '#fff0c2');
    ctx.beginPath();
    ctx.moveTo(-24, 8);
    ctx.lineTo(0, -6);
    ctx.lineTo(24, 8);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#e2453c';
    ctx.stroke();
  },
  jar: (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-18, -18);
    ctx.lineTo(18, -18);
    ctx.quadraticCurveTo(26, 0, 18, 22);
    ctx.lineTo(-18, 22);
    ctx.quadraticCurveTo(-26, 0, -18, -18);
    ctx.fillStyle = '#ffb81c';
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = '#c98b2a';
    ctx.fillRect(-20, -26, 40, 9);
    ctx.strokeRect(-20, -26, 40, 9);
  },
  crown: (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-28, 16);
    ctx.lineTo(-30, -14);
    ctx.lineTo(-14, 0);
    ctx.lineTo(0, -22);
    ctx.lineTo(14, 0);
    ctx.lineTo(30, -14);
    ctx.lineTo(28, 16);
    ctx.closePath();
    ctx.fillStyle = '#ffd84a';
    ctx.fill();
    outline(ctx);
    ctx.beginPath();
    ctx.arc(0, 4, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#9b62e0';
    ctx.fill();
  },
  sun: (ctx) => {
    for (let i = 0; i < 12; i += 1) {
      ctx.save();
      ctx.rotate(i * 0.5236);
      ctx.fillStyle = '#ffd84a';
      ctx.fillRect(18, -3, 12, 6);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#ffb81c';
    ctx.fill();
    outline(ctx);
  },
  snow: (ctx) => {
    ctx.strokeStyle = '#dff4ff';
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i += 1) {
      ctx.save();
      ctx.rotate(i * 1.047);
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(26, 0);
      ctx.moveTo(16, -7);
      ctx.lineTo(22, 0);
      ctx.lineTo(16, 7);
      ctx.stroke();
      ctx.restore();
    }
    hexagon(ctx, 0, 0, 8, '#ffc94a');
  },
  mold: (ctx) => {
    for (let i = 0; i < 7; i += 1) {
      ctx.beginPath();
      ctx.arc(Math.cos(i * 2.3) * 20, Math.sin(i * 1.7) * 12, 9 + (i % 3) * 2, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? '#7d8a5a' : '#9aab6a';
      ctx.fill();
      outline(ctx, 2);
    }
  },
  web: (ctx) => {
    ctx.strokeStyle = '#f3f3f3';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i += 1) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(i * 0.785) * 30, Math.sin(i * 0.785) * 24);
      ctx.stroke();
    }
    for (let r = 8; r <= 24; r += 8) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.2, r, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  },
};

export function drawCardIcon(ctx, key, x, y, s = 1) {
  const fn = ICONS[key] ?? ICONS.stinger;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  fn(ctx);
  ctx.restore();
}
