// Painted backdrops for the three acts: the sunset Clover Meadow, the honey-lit Hollow Oak and
// the grey-gold Paper Nest of the wasps. Drawn from shapes, cached per act into an offscreen
// canvas so a frame costs one image copy.
import { STAGE_W, STAGE_H } from '../core/view.js';
import { makeRng } from '../core/rng.js';
import { hexPath } from './draw.js';

const cache = new Map();

function meadow(ctx, rng) {
  const sky = ctx.createLinearGradient(0, 0, 0, 520);
  sky.addColorStop(0, '#3a1a3e');
  sky.addColorStop(0.5, '#c4532a');
  sky.addColorStop(1, '#ffb347');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.beginPath();
  ctx.arc(980, 330, 110, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,226,140,0.9)';
  ctx.fill();
  hills(ctx, 360, '#7a3a2a', rng, 60);
  hills(ctx, 400, '#4f4a22', rng, 40);
  ctx.fillStyle = '#2f4a16';
  ctx.fillRect(0, 430, STAGE_W, STAGE_H);
  // giant clover and grass blades
  for (let i = 0; i < 70; i += 1) {
    const x = rng.next() * STAGE_W;
    const h = 30 + rng.next() * 70;
    ctx.strokeStyle = rng.chance(0.5) ? '#4f7a22' : '#3a6018';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.quadraticCurveTo(x + 8, 470 - h / 2, x + (rng.next() - 0.5) * 30, 470 - h);
    ctx.stroke();
  }
  for (let i = 0; i < 9; i += 1) clover(ctx, rng.next() * STAGE_W, 380 + rng.next() * 40, 16 + rng.next() * 14);
  ground(ctx, '#3b5a1e', '#22380f');
}

function oak(ctx, rng) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  g.addColorStop(0, '#1d1006');
  g.addColorStop(0.6, '#4b2b12');
  g.addColorStop(1, '#2a1708');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // tree rings on the far wall
  for (let i = 12; i > 0; i -= 1) {
    ctx.beginPath();
    ctx.ellipse(640, 260, i * 70, i * 34, 0, 0, Math.PI * 2);
    ctx.strokeStyle = i % 2 ? 'rgba(120,70,30,0.5)' : 'rgba(80,45,18,0.5)';
    ctx.lineWidth = 10;
    ctx.stroke();
  }
  // glowing honey comb set into the wood
  for (let i = 0; i < 26; i += 1) {
    const x = 80 + (i % 13) * 92 + (Math.floor(i / 13) % 2) * 46;
    const y = 90 + Math.floor(i / 13) * 70 + rng.next() * 10;
    hexPath(ctx, x, y, 30);
    ctx.fillStyle = rng.chance(0.6) ? 'rgba(255,180,40,0.28)' : 'rgba(255,200,80,0.12)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,90,0.35)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  const glow = ctx.createRadialGradient(640, 300, 20, 640, 300, 520);
  glow.addColorStop(0, 'rgba(255,170,50,0.28)');
  glow.addColorStop(1, 'rgba(255,170,50,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ground(ctx, '#5a3818', '#2a1708');
  for (let i = 0; i < 8; i += 1) {
    ctx.beginPath();
    ctx.ellipse(rng.next() * STAGE_W, 470 + rng.next() * 20, 40 + rng.next() * 50, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(30,15,5,0.5)';
    ctx.fill();
  }
}

function paperNest(ctx, rng) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  g.addColorStop(0, '#2a2018');
  g.addColorStop(0.55, '#7a6a52');
  g.addColorStop(1, '#3a2e22');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // layered paper swirls
  for (let i = 0; i < 16; i += 1) {
    ctx.beginPath();
    const y = 40 + i * 28;
    ctx.moveTo(0, y);
    for (let x = 0; x <= STAGE_W; x += 80) ctx.quadraticCurveTo(x + 40, y + (rng.next() - 0.5) * 40, x + 80, y);
    ctx.strokeStyle = i % 2 ? 'rgba(230,215,185,0.22)' : 'rgba(60,45,30,0.3)';
    ctx.lineWidth = 9;
    ctx.stroke();
  }
  // empty grey brood cells high on the wall
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 18; c += 1) {
      const x = 20 + c * 74 + (r % 2) * 37;
      const y = 40 + r * 64;
      hexPath(ctx, x, y, 34);
      ctx.fillStyle = 'rgba(40,30,20,0.45)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(233,220,192,0.45)';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }
  const light = ctx.createRadialGradient(640, 330, 30, 640, 330, 560);
  light.addColorStop(0, 'rgba(255,220,150,0.22)');
  light.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ground(ctx, '#6b5a43', '#3a2e22');
}

function hills(ctx, y, color, rng, amp) {
  ctx.beginPath();
  ctx.moveTo(0, STAGE_H);
  ctx.lineTo(0, y);
  for (let x = 0; x <= STAGE_W; x += 160) ctx.quadraticCurveTo(x + 80, y - amp * rng.next() - 10, x + 160, y + (rng.next() - 0.5) * 20);
  ctx.lineTo(STAGE_W, STAGE_H);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function clover(ctx, x, y, r) {
  ctx.strokeStyle = '#2a4a10';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 4, y + 80);
  ctx.stroke();
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(x + Math.cos(i * 2.09 - 1.57) * r * 0.8, y + Math.sin(i * 2.09 - 1.57) * r * 0.8, r * 0.7, 0, Math.PI * 2);
    ctx.fillStyle = '#5a8a2a';
    ctx.fill();
    ctx.strokeStyle = '#1e3a0a';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function ground(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 440, 0, STAGE_H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 450);
  ctx.quadraticCurveTo(640, 425, STAGE_W, 450);
  ctx.lineTo(STAGE_W, STAGE_H);
  ctx.lineTo(0, STAGE_H);
  ctx.closePath();
  ctx.fill();
  // darken the hand zone so cards pop
  const shade = ctx.createLinearGradient(0, 520, 0, STAGE_H);
  shade.addColorStop(0, 'rgba(10,5,2,0)');
  shade.addColorStop(1, 'rgba(10,5,2,0.75)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 520, STAGE_W, STAGE_H - 520);
}

const PAINTERS = [meadow, oak, paperNest];

export function drawBackground(ctx, act) {
  if (!cache.has(act)) {
    const canvas = document.createElement('canvas');
    canvas.width = STAGE_W;
    canvas.height = STAGE_H;
    PAINTERS[act](canvas.getContext('2d'), makeRng(77 + act));
    cache.set(act, canvas);
  }
  ctx.drawImage(cache.get(act), 0, 0);
}

/** A dark honeycomb pattern backdrop for menus, the map and overlays. */
export function drawCombBackdrop(ctx, t = 0, tint = '#2a1709') {
  ctx.fillStyle = '#140b05';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  const r = 34;
  const w = r * Math.sqrt(3);
  for (let row = -1; row < STAGE_H / (r * 1.5) + 1; row += 1) {
    for (let col = -1; col < STAGE_W / w + 1; col += 1) {
      const x = col * w + (row % 2 ? w / 2 : 0);
      const y = row * r * 1.5;
      hexPath(ctx, x, y, r - 2);
      ctx.fillStyle = tint;
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,70,20,0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  const glow = ctx.createRadialGradient(640, 400, 40, 640, 400, 700);
  glow.addColorStop(0, 'rgba(255,170,40,0.12)');
  glow.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}
