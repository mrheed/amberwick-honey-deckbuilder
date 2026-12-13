// Bombelle, Wax-Knight of Amberwick: a round bumblebee in a wax-white helm with a red plume,
// a hexagon comb shield and a golden stinger-lance. Faces right, toward the foes.
import { shade, stripes, wing, leg, eye, antenna, groundShadow } from './artKit.js';

export function drawHero(ctx, x, y, s, t, pose = {}) {
  const bob = Math.sin(t * 3) * 3;
  const flap = (Math.sin(t * 38) + 1) / 2;
  const lunge = pose.lunge ?? 0;
  const hurt = pose.hurt ?? 0;
  groundShadow(ctx, x, y + 6, 70 * s);
  ctx.save();
  ctx.translate(x + lunge * 60 * s - hurt * 18 * s, y - 92 * s + bob);
  ctx.scale(s, s);
  // wings behind
  wing(ctx, -6, -48, 74, 30, -2.2, flap, 'rgba(230,245,255,0.6)');
  wing(ctx, 4, -46, 60, 24, -1.7, flap * 0.8, 'rgba(230,245,255,0.5)');
  // legs
  leg(ctx, -18, 34, 20, 1.9, 22, 1.4, '#2a1a0c', 6);
  leg(ctx, 12, 38, 20, 1.3, 22, 1.7, '#2a1a0c', 6);
  // abdomen (back) and thorax
  shade(ctx, -34, 10, 50, 44, '#ffd23f', '#c88a10', -0.2);
  stripes(ctx, -34, 10, 50, 44, '#24140a', 2, -0.2, -4);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-84, 18);
  ctx.lineTo(-100, 26);
  ctx.lineTo(-82, 30);
  ctx.fillStyle = '#24140a';
  ctx.fill();
  ctx.restore();
  shade(ctx, 18, -6, 40, 40, '#ffcf3a', '#b77a0c');
  // fuzz highlights
  ctx.save();
  ctx.fillStyle = 'rgba(255,245,200,0.5)';
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.arc(18 + Math.cos(i * 0.7) * 30, -20 + Math.sin(i * 1.3) * 14, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // shield arm (hexagon comb shield, front)
  const shieldUp = pose.guard ?? 0;
  ctx.save();
  ctx.translate(46 - shieldUp * 8, 18 - shieldUp * 26);
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = (Math.PI / 3) * i;
    const px = Math.cos(a) * 30;
    const py = Math.sin(a) * 30;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const sg = ctx.createLinearGradient(-30, -30, 30, 30);
  sg.addColorStop(0, '#fff6d6');
  sg.addColorStop(1, '#e0b44a');
  ctx.fillStyle = sg;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#1b0f06';
  ctx.stroke();
  ctx.strokeStyle = 'rgba(160,100,20,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos((Math.PI / 3) * i * 2 + 0.5) * 26, Math.sin((Math.PI / 3) * i * 2 + 0.5) * 26);
    ctx.stroke();
  }
  ctx.restore();
  // lance (golden stinger spear) held high, angled toward the foes
  ctx.save();
  ctx.translate(30, -20);
  ctx.rotate(-0.35 + lunge * 0.3);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1b0f06';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(110, 0);
  ctx.stroke();
  ctx.strokeStyle = '#c98b2a';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(104, -11);
  ctx.lineTo(150, 0);
  ctx.lineTo(104, 11);
  ctx.closePath();
  ctx.fillStyle = '#ffe58a';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1b0f06';
  ctx.stroke();
  ctx.restore();
  // head with helm
  shade(ctx, 48, -48, 28, 26, '#3a2512', '#140a04');
  eye(ctx, 62, -48, 7);
  ctx.save();
  ctx.beginPath();
  ctx.arc(46, -54, 30, Math.PI * 1.02, Math.PI * 2.02);
  ctx.lineTo(76, -46);
  ctx.lineTo(30, -46);
  ctx.closePath();
  const hg = ctx.createLinearGradient(20, -84, 70, -40);
  hg.addColorStop(0, '#ffffff');
  hg.addColorStop(1, '#c9c2b0');
  ctx.fillStyle = hg;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#1b0f06';
  ctx.stroke();
  // visor slit
  ctx.fillStyle = '#1b0f06';
  ctx.fillRect(52, -60, 22, 5);
  ctx.restore();
  // plume
  ctx.save();
  ctx.fillStyle = '#e2453c';
  ctx.strokeStyle = '#1b0f06';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(40, -82);
  ctx.bezierCurveTo(20, -118 + bob * 0.5, -14, -110, -24, -86);
  ctx.bezierCurveTo(-6, -96, 18, -92, 40, -82);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  antenna(ctx, 60, -78, 26, -1.2, 0.5, '#1b0f06', 3);
  ctx.restore();
}

/** A small round worker drone that orbits the knight. */
export function drawDrone(ctx, x, y, s, t) {
  const flap = (Math.sin(t * 50) + 1) / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  wing(ctx, -2, -8, 16, 8, -2.0, flap, 'rgba(240,250,255,0.75)');
  shade(ctx, 0, 0, 12, 10, '#ffd23f', '#c88a10');
  stripes(ctx, 0, 0, 12, 10, '#24140a', 1, 0, -2);
  eye(ctx, 8, -2, 2.4, '#1b0f06', false);
  ctx.restore();
}
