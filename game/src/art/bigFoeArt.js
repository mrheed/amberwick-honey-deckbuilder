// The foes too unlike an insect for the recipe painter: Silkjaw the spider, Orchida the mantis
// duchess, Ursabel the honey bear, Nibbles the wax-moth larva and Gloomwing the moth witch.
import { shade, wing, leg, eye, antenna, brow, groundShadow } from './artKit.js';

export function drawSpider(ctx, x, gy, s, t, pose = {}) {
  groundShadow(ctx, x, gy + 4, 80 * s);
  ctx.save();
  ctx.translate(x - (pose.lunge ?? 0) * 60 * s + (pose.hurt ?? 0) * 14 * s, gy - 52 * s);
  ctx.scale(s, s);
  // silk thread from above
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, -40);
  ctx.lineTo(10, -400);
  ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    const sw = Math.sin(t * 4 + i) * 0.08;
    leg(ctx, -10 + i * 8, 0, 46, -2.4 + i * 0.25 + sw, 50, 1.6 - i * 0.1, '#3a2a3a', 5);
    leg(ctx, 0 + i * 8, 4, 46, -0.7 - i * 0.25 - sw, 50, 1.5 + i * 0.1, '#3a2a3a', 5);
  }
  shade(ctx, 40, -10, 50, 44, '#5a3a5e', '#1e0e20');
  // cross pattern
  ctx.fillStyle = '#f0e0b0';
  ctx.fillRect(36, -40, 8, 46);
  ctx.fillRect(22, -22, 36, 8);
  shade(ctx, -22, 6, 26, 22, '#4a2e4e', '#160a18');
  for (let i = 0; i < 4; i += 1) eye(ctx, -36 + (i % 2) * 10, -2 + Math.floor(i / 2) * 9, 4 - Math.floor(i / 2), '#e2453c');
  brow(ctx, -34, -2, 5, -1);
  ctx.fillStyle = '#1b0f06';
  ctx.beginPath();
  ctx.moveTo(-44, 18);
  ctx.lineTo(-52, 34);
  ctx.lineTo(-38, 24);
  ctx.moveTo(-30, 22);
  ctx.lineTo(-34, 38);
  ctx.lineTo(-24, 24);
  ctx.fill();
  ctx.restore();
}

export function drawMantis(ctx, x, gy, s, t, pose = {}) {
  groundShadow(ctx, x, gy + 4, 80 * s);
  const sway = Math.sin(t * 1.6) * 4;
  ctx.save();
  ctx.translate(x - (pose.lunge ?? 0) * 70 * s + (pose.hurt ?? 0) * 14 * s, gy);
  ctx.scale(s, s);
  // petal skirt (orchid mantis)
  for (let i = 0; i < 5; i += 1) {
    ctx.save();
    ctx.translate(30, -40);
    ctx.rotate(-0.9 + i * 0.45);
    ctx.beginPath();
    ctx.ellipse(0, 30, 22, 38, 0, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? '#f6b6d8' : '#fbd3e9';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#1b0f06';
    ctx.stroke();
    ctx.restore();
  }
  leg(ctx, 10, -40, 40, 2.0, 40, 1.6, '#e89ac4', 5);
  leg(ctx, 40, -40, 40, 1.2, 40, 1.6, '#e89ac4', 5);
  // long abdomen and upright thorax
  shade(ctx, 50, -70, 46, 26, '#fbd3e9', '#c76aa0', -0.5);
  ctx.save();
  ctx.translate(0, sway);
  shade(ctx, 0, -120, 16, 54, '#f9c4e2', '#b55a8e', 0.15);
  // scythe arms
  const strike = pose.lunge ?? 0;
  for (const side of [0, 1]) {
    ctx.save();
    ctx.translate(-8 + side * 6, -150);
    ctx.rotate(-0.4 - strike * 0.8 + side * 0.15);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1b0f06';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-46, -30);
    ctx.lineTo(-30, 30);
    ctx.stroke();
    ctx.strokeStyle = '#f39ccb';
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    for (let k = 0; k < 4; k += 1) {
      ctx.beginPath();
      ctx.moveTo(-44 + k * 4, -24 + k * 13);
      ctx.lineTo(-52 + k * 4, -20 + k * 13);
      ctx.lineTo(-42 + k * 4, -16 + k * 13);
      ctx.fill();
    }
    ctx.restore();
  }
  // triangular head
  ctx.beginPath();
  ctx.moveTo(-42, -196);
  ctx.lineTo(18, -200);
  ctx.lineTo(-8, -164);
  ctx.closePath();
  ctx.fillStyle = '#fbd3e9';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#1b0f06';
  ctx.stroke();
  eye(ctx, -32, -194, 8, '#2fb36a');
  eye(ctx, 10, -197, 7, '#2fb36a');
  antenna(ctx, -12, -200, 50, -2.0, -0.6, '#1b0f06', 2.5);
  antenna(ctx, -4, -201, 48, -1.5, -0.5, '#1b0f06', 2.5);
  // tiara
  ctx.fillStyle = '#ffd84a';
  ctx.beginPath();
  ctx.moveTo(-24, -202);
  ctx.lineTo(-18, -222);
  ctx.lineTo(-10, -206);
  ctx.lineTo(-2, -224);
  ctx.lineTo(4, -204);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1b0f06';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

export function drawBear(ctx, x, gy, s, t, pose = {}) {
  groundShadow(ctx, x, gy + 4, 120 * s);
  const breathe = Math.sin(t * 1.8) * 3;
  ctx.save();
  ctx.translate(x - (pose.lunge ?? 0) * 70 * s + (pose.hurt ?? 0) * 12 * s, gy);
  ctx.scale(s, s);
  // legs
  shade(ctx, -30, -28, 30, 30, '#7a4a26', '#3a1e0c');
  shade(ctx, 50, -28, 30, 30, '#7a4a26', '#3a1e0c');
  // body
  shade(ctx, 10, -110 - breathe * 0.5, 82, 86 + breathe, '#8a5630', '#3a1e0c');
  shade(ctx, 0, -96, 46, 54, '#c99a64', '#8a5630');
  // honey smear on the belly
  ctx.save();
  ctx.fillStyle = 'rgba(255,190,40,0.9)';
  ctx.beginPath();
  ctx.ellipse(-6, -110, 22, 12, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-12, -104);
  ctx.quadraticCurveTo(-14, -80, -8, -76);
  ctx.quadraticCurveTo(-2, -84, -2, -104);
  ctx.fill();
  ctx.restore();
  // arms reaching
  const reach = pose.lunge ?? 0;
  shade(ctx, -66 - reach * 30, -130, 22, 44, '#8a5630', '#3a1e0c', 0.6);
  shade(ctx, -84 - reach * 40, -164, 22, 18, '#6a3a1c', '#2a1408');
  for (let k = 0; k < 3; k += 1) {
    ctx.beginPath();
    ctx.moveTo(-98 - reach * 40, -176 + k * 10);
    ctx.lineTo(-112 - reach * 40, -178 + k * 11);
    ctx.strokeStyle = '#f3ead8';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  // head
  shade(ctx, 0, -214, 56, 50, '#8a5630', '#3a1e0c');
  shade(ctx, -40, -258, 18, 18, '#8a5630', '#3a1e0c');
  shade(ctx, 40, -258, 18, 18, '#8a5630', '#3a1e0c');
  shade(ctx, -30, -200, 30, 22, '#c99a64', '#8a5630');
  ctx.beginPath();
  ctx.ellipse(-52, -206, 10, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#1b0f06';
  ctx.fill();
  eye(ctx, -24, -232, 7);
  eye(ctx, 12, -232, 7);
  brow(ctx, -24, -232, 7, -1);
  brow(ctx, 12, -232, 7, 1);
  // tongue licking honey
  ctx.beginPath();
  ctx.ellipse(-40, -184, 9, 6, 0.4, 0, Math.PI * 2);
  ctx.fillStyle = '#e2607a';
  ctx.fill();
  ctx.restore();
}

export function drawLarva(ctx, x, gy, s, t, pose = {}) {
  groundShadow(ctx, x, gy + 4, 80 * s);
  ctx.save();
  ctx.translate(x - (pose.lunge ?? 0) * 50 * s + (pose.hurt ?? 0) * 12 * s, gy);
  ctx.scale(s, s);
  for (let i = 5; i >= 0; i -= 1) {
    const wob = Math.sin(t * 4 - i * 0.8) * 5;
    shade(ctx, -40 + i * 24, -26 - wob - (i === 0 ? 12 : 0), 22 - i * 1.2, 24 - i * 1.5, '#f1e4c4', '#b8a078');
  }
  shade(ctx, -58, -48, 20, 18, '#8a4a20', '#3a1a08');
  eye(ctx, -66, -52, 5);
  brow(ctx, -66, -52, 5, -1);
  // comb crumbs in its mouth
  ctx.fillStyle = '#ffc94a';
  ctx.beginPath();
  ctx.arc(-76, -40, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1b0f06';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function drawMoth(ctx, x, gy, s, t, pose = {}) {
  groundShadow(ctx, x, gy + 4, 90 * s);
  const flap = (Math.sin(t * 5) + 1) / 2;
  ctx.save();
  ctx.translate(x - (pose.lunge ?? 0) * 50 * s + (pose.hurt ?? 0) * 12 * s, gy - 130 * s + Math.sin(t * 2) * 6);
  ctx.scale(s, s);
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(1, 1);
    ctx.rotate(dir * (0.2 + flap * 0.25));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(dir * 40, -110, dir * 120, -90, dir * 110, -10);
    ctx.bezierCurveTo(dir * 120, 50, dir * 50, 70, 0, 10);
    ctx.fillStyle = '#5a4a6e';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#1b0f06';
    ctx.stroke();
    // eye spots
    ctx.beginPath();
    ctx.arc(dir * 66, -40, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#e8d9a0';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(dir * 66, -40, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#2a1a3a';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(dir * 62, -44, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
  }
  shade(ctx, 0, 10, 18, 46, '#8a7aa0', '#3a2a4e');
  shade(ctx, 0, -40, 20, 18, '#a898c0', '#4a3a5e');
  eye(ctx, -8, -42, 5, '#ffe14a');
  eye(ctx, 8, -42, 5, '#ffe14a');
  antenna(ctx, -6, -56, 40, -2.0, -0.4, '#1b0f06', 3);
  antenna(ctx, 6, -56, 40, -1.1, 0.4, '#1b0f06', 3);
  // witch hat
  ctx.beginPath();
  ctx.moveTo(-26, -54);
  ctx.lineTo(26, -54);
  ctx.lineTo(4, -110);
  ctx.closePath();
  ctx.fillStyle = '#2a1a3a';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1b0f06';
  ctx.stroke();
  ctx.fillStyle = '#ffd84a';
  ctx.fillRect(-18, -64, 36, 6);
  ctx.restore();
}
