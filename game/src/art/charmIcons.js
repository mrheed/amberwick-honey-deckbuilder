// Small round badges for the charms on the knight's belt.
import { PAL } from '../render/theme.js';
import { hexPath, dropPath, text } from '../render/draw.js';

const GLYPH = {
  thimble: (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-8, 9);
    ctx.lineTo(-6, -7);
    ctx.quadraticCurveTo(0, -12, 6, -7);
    ctx.lineTo(8, 9);
    ctx.closePath();
    ctx.fillStyle = '#e8e2d0';
    ctx.fill();
    ctx.stroke();
  },
  comb: (ctx) => {
    hexPath(ctx, 0, 0, 10);
    ctx.fillStyle = PAL.honey;
    ctx.fill();
    ctx.stroke();
  },
  candle: (ctx) => {
    ctx.fillStyle = PAL.wax;
    ctx.fillRect(-5, -4, 10, 14);
    ctx.strokeRect(-5, -4, 10, 14);
    ctx.beginPath();
    ctx.ellipse(0, -9, 3.5, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ff9e2c';
    ctx.fill();
  },
  satchel: (ctx) => {
    ctx.beginPath();
    ctx.arc(0, 2, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#c98b2a';
    ctx.fill();
    ctx.stroke();
  },
  whistle: (ctx) => {
    ctx.fillStyle = '#d8dde3';
    ctx.fillRect(-10, -4, 16, 8);
    ctx.strokeRect(-10, -4, 16, 8);
    ctx.beginPath();
    ctx.arc(8, 2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  },
  whetstone: (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-10, 6);
    ctx.lineTo(10, -6);
    ctx.lineTo(4, -10);
    ctx.lineTo(-12, 2);
    ctx.closePath();
    ctx.fillStyle = '#8a8f98';
    ctx.fill();
    ctx.stroke();
  },
  clover: (ctx) => {
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(Math.cos(i * 1.57) * 5, Math.sin(i * 1.57) * 5, 5, 0, Math.PI * 2);
      ctx.fillStyle = PAL.leaf;
      ctx.fill();
      ctx.stroke();
    }
  },
  locket: (ctx) => {
    ctx.beginPath();
    ctx.arc(0, 2, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#ffaa28';
    ctx.fill();
    ctx.stroke();
  },
  seal: (ctx) => {
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#c9302c';
    ctx.fill();
    ctx.stroke();
  },
  dipper: (ctx) => {
    ctx.fillStyle = '#c98b2a';
    ctx.fillRect(-11, -2, 12, 4);
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.ellipse(4 + i * 3, 0, 2, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  },
  smoker: (ctx) => {
    ctx.fillStyle = '#9aa3ad';
    ctx.fillRect(-6, -4, 12, 14);
    ctx.strokeRect(-6, -4, 12, 14);
    ctx.beginPath();
    ctx.arc(0, -9, 5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(230,230,230,0.9)';
    ctx.fill();
  },
  compass: (ctx) => {
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fillStyle = PAL.wax;
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(3, 0);
    ctx.lineTo(0, 7);
    ctx.lineTo(-3, 0);
    ctx.fillStyle = '#e2453c';
    ctx.fill();
  },
  plate: (ctx) => {
    hexPath(ctx, 0, 0, 10, true);
    ctx.fillStyle = '#b8862e';
    ctx.fill();
    ctx.stroke();
  },
  die: (ctx) => {
    hexPath(ctx, 0, 0, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PAL.ink;
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
  },
  crown: (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-10, 6);
    ctx.lineTo(-10, -6);
    ctx.lineTo(-4, 0);
    ctx.lineTo(0, -9);
    ctx.lineTo(4, 0);
    ctx.lineTo(10, -6);
    ctx.lineTo(10, 6);
    ctx.closePath();
    ctx.fillStyle = '#ffd84a';
    ctx.fill();
    ctx.stroke();
  },
  jar: (ctx) => {
    ctx.fillStyle = '#ffb81c';
    ctx.fillRect(-7, -6, 14, 15);
    ctx.strokeRect(-7, -6, 14, 15);
    ctx.fillStyle = '#c98b2a';
    ctx.fillRect(-8, -10, 16, 5);
  },
};

export function drawCharmBadge(ctx, charm, x, y, r = 18) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r);
  g.addColorStop(0, '#6a4218');
  g.addColorStop(1, '#2a1608');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = charm.rarity === 'boss' ? '#ff5a3a' : charm.rarity === 'uncommon' ? '#9be0ff' : PAL.amber;
  ctx.stroke();
  ctx.translate(x, y);
  ctx.scale(r / 16, r / 16);
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = PAL.ink;
  (GLYPH[charm.icon] ?? GLYPH.comb)(ctx);
  ctx.restore();
}

export { dropPath, text };
