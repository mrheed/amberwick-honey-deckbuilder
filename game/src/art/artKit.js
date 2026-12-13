// Brush helpers shared by every creature painter: shaded ellipses, wings, jointed legs, eyes.
// Creatures are painted in code at any size, facing left (foes) or right (the knight).

export function shade(ctx, x, y, rx, ry, base, dark, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const g = ctx.createRadialGradient(-rx * 0.35, -ry * 0.4, Math.min(rx, ry) * 0.1, 0, 0, Math.max(rx, ry));
  g.addColorStop(0, base);
  g.addColorStop(1, dark);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = Math.max(2, rx * 0.07);
  ctx.strokeStyle = '#1b0f06';
  ctx.stroke();
  ctx.restore();
}

/** Bands across an ellipse (the stripes of bees and wasps), clipped to the body. */
export function stripes(ctx, x, y, rx, ry, color, count, rot = 0, offset = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = color;
  const step = (rx * 2) / (count * 2 + 1);
  for (let i = 0; i < count; i += 1) {
    const sx = -rx + step * (i * 2 + 1) + offset;
    ctx.beginPath();
    ctx.ellipse(sx + step / 2, 0, step / 2, ry * 1.1, 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A translucent veined wing anchored at (x, y), flapping by `flap` (0..1). */
export function wing(ctx, x, y, len, width, angle, flap, tint = 'rgba(220,240,255,0.55)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle - flap * 0.5);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.3, -width, len * 0.9, -width * 0.9, len, -width * 0.2);
  ctx.bezierCurveTo(len * 0.95, width * 0.3, len * 0.4, width * 0.35, 0, 0);
  ctx.fillStyle = tint;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(27,15,6,0.85)';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(len * 0.1, -width * 0.05);
  ctx.quadraticCurveTo(len * 0.5, -width * 0.6, len * 0.9, -width * 0.3);
  ctx.moveTo(len * 0.2, -width * 0.02);
  ctx.quadraticCurveTo(len * 0.55, -width * 0.15, len * 0.85, -width * 0.05);
  ctx.strokeStyle = 'rgba(27,15,6,0.35)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

/** A two-segment leg from hip (x, y): thigh then shin, angles in radians. */
export function leg(ctx, x, y, l1, a1, l2, a2, color, w = 4) {
  const kx = x + Math.cos(a1) * l1;
  const ky = y + Math.sin(a1) * l1;
  const fx = kx + Math.cos(a2) * l2;
  const fy = ky + Math.sin(a2) * l2;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#1b0f06';
  ctx.lineWidth = w + 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(kx, ky);
  ctx.lineTo(fx, fy);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.stroke();
  ctx.restore();
  return { fx, fy };
}

export function eye(ctx, x, y, r, iris = '#1b0f06', shine = true) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = iris;
  ctx.fill();
  if (shine) {
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.32, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fill();
  }
  ctx.restore();
}

/** A curling antenna from (x, y). */
export function antenna(ctx, x, y, len, angle, curl, color = '#1b0f06', w = 3) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  const mx = x + Math.cos(angle) * len * 0.6;
  const my = y + Math.sin(angle) * len * 0.6;
  const ex = x + Math.cos(angle + curl) * len;
  const ey = y + Math.sin(angle + curl) * len;
  ctx.quadraticCurveTo(mx, my, ex, ey);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ex, ey, w * 1.1, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

/** An angry brow over an eye: makes a foe read as hostile at thumbnail size. */
export function brow(ctx, x, y, r, dir = 1) {
  ctx.save();
  ctx.strokeStyle = '#1b0f06';
  ctx.lineWidth = Math.max(2.5, r * 0.45);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - r * 1.2 * dir, y - r * 1.5);
  ctx.lineTo(x + r * 1.1 * dir, y - r * 0.8);
  ctx.stroke();
  ctx.restore();
}

/** A soft ground shadow under a creature. */
export function groundShadow(ctx, x, y, rx) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, rx, rx * 0.22, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.fill();
  ctx.restore();
}
