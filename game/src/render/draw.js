// Shared drawing helpers: outlined text, word wrap, rounded panels, hexagons and icons. Every
// screen draws through these so labels keep one bold, high-contrast style.
import { PAL, font, FONT_UI } from './theme.js';

/** Bold text with a dark outline, readable over any background. */
export function text(ctx, str, x, y, opts = {}) {
  const { size = 18, color = PAL.cream, align = 'left', baseline = 'alphabetic', weight = 'bold', family = FONT_UI, stroke = PAL.ink, strokeWidth = Math.max(2, size / 6), alpha = 1, maxWidth } = opts;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = font(size, weight, family);
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (stroke) {
    ctx.lineJoin = 'round';
    ctx.strokeStyle = stroke;
    ctx.lineWidth = strokeWidth;
    ctx.strokeText(str, x, y, maxWidth);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y, maxWidth);
  ctx.restore();
}

/** Split text into lines that fit `width` at the current font. "\n" forces a break. */
export function wrapLines(ctx, str, width) {
  const out = [];
  for (const para of String(str).split('\n')) {
    const words = para.split(' ');
    let line = '';
    for (const word of words) {
      const trial = line ? `${line} ${word}` : word;
      if (ctx.measureText(trial).width > width && line) {
        out.push(line);
        line = word;
      } else line = trial;
    }
    out.push(line);
  }
  return out;
}

/** Wrapped, centred or left-aligned paragraph; returns the height used. */
export function paragraph(ctx, str, x, y, width, opts = {}) {
  const { size = 15, lineHeight = size * 1.2, color = PAL.ink, align = 'center', weight = 'bold', family = FONT_UI, stroke = null } = opts;
  ctx.save();
  ctx.font = font(size, weight, family);
  const lines = wrapLines(ctx, str, width);
  ctx.restore();
  lines.forEach((line, i) => {
    const lx = align === 'center' ? x + width / 2 : x;
    text(ctx, line, lx, y + i * lineHeight, { size, color, align, weight, family, stroke, baseline: 'top' });
  });
  return lines.length * lineHeight;
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** A filled, outlined rounded panel in the wax-and-wood style. */
export function panel(ctx, x, y, w, h, opts = {}) {
  const { fill = 'rgba(30,16,6,0.92)', stroke = PAL.amberDeep, lineWidth = 3, radius = 12, glow = null } = opts;
  ctx.save();
  if (glow) {
    ctx.shadowColor = glow;
    ctx.shadowBlur = 18;
  }
  roundRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.shadowBlur = 0;
  if (stroke) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
  ctx.restore();
}

/** Path of a pointy-top hexagon centred at (x, y) with radius r. */
export function hexPath(ctx, x, y, r, flat = false) {
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = (Math.PI / 3) * i + (flat ? 0 : Math.PI / 6);
    const px = x + r * Math.cos(a);
    const py = y + r * Math.sin(a);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/** A honey drop shape (the Honey icon) centred at (x, y). */
export function dropPath(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.45);
  ctx.bezierCurveTo(x + r * 0.35, y - r * 0.85, x + r, y - r * 0.3, x + r, y + r * 0.2);
  ctx.arc(x, y + r * 0.2, r, 0, Math.PI);
  ctx.bezierCurveTo(x - r, y - r * 0.3, x - r * 0.35, y - r * 0.85, x, y - r * 1.45);
  ctx.closePath();
}

export function honeyDrop(ctx, x, y, r, label = null, labelSize = null) {
  ctx.save();
  dropPath(ctx, x, y, r);
  const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, PAL.honey);
  g.addColorStop(1, PAL.amberDeep);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = Math.max(2, r / 5);
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x - r * 0.35, y - r * 0.1, r * 0.18, r * 0.35, -0.4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fill();
  ctx.restore();
  if (label !== null) text(ctx, String(label), x, y + r * 0.3, { size: labelSize ?? Math.round(r * 1.15), align: 'center', baseline: 'middle', color: PAL.ink, stroke: PAL.wax, strokeWidth: 3 });
}

/** The wax shield icon (Block) with a number. */
export function waxShield(ctx, x, y, r, value) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.9, y - r * 0.65);
  ctx.quadraticCurveTo(x + r * 0.85, y + r * 0.55, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.85, y + r * 0.55, x - r * 0.9, y - r * 0.65);
  ctx.closePath();
  ctx.fillStyle = PAL.block;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  ctx.restore();
  if (value !== undefined) text(ctx, String(value), x, y + 2, { size: Math.round(r * 1.05), align: 'center', baseline: 'middle', color: PAL.ink, stroke: PAL.cream, strokeWidth: 3 });
}

/** A horizontal bar (HP and the like) with a label inside. */
export function bar(ctx, x, y, w, h, frac, color, label, opts = {}) {
  const { back = 'rgba(0,0,0,0.65)', ghost = null, block = 0 } = opts;
  ctx.save();
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = back;
  ctx.fill();
  if (ghost !== null && ghost > frac) {
    roundRect(ctx, x + 2, y + 2, Math.max(0, (w - 4) * ghost), h - 4, (h - 4) / 2);
    ctx.fillStyle = 'rgba(255,240,200,0.7)';
    ctx.fill();
  }
  if (frac > 0) {
    roundRect(ctx, x + 2, y + 2, Math.max(h - 4, (w - 4) * frac), h - 4, (h - 4) / 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = block > 0 ? PAL.block : PAL.ink;
  ctx.stroke();
  ctx.restore();
  if (label) text(ctx, label, x + w / 2, y + h / 2 + 1, { size: Math.round(h * 0.8), align: 'center', baseline: 'middle' });
}

/** A rounded button; returns true when it was clicked this frame. */
export function button(ctx, input, x, y, w, h, label, opts = {}) {
  const { color = PAL.amber, textColor = PAL.ink, size = 22, enabled = true, pulse = 0, hotkey = null } = opts;
  const hot = enabled && input && input.over(x, y, w, h);
  if (hot) input.cursor = 'pointer';
  ctx.save();
  if (pulse > 0) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 10 + 14 * pulse;
  }
  roundRect(ctx, x, y + (hot && input.down ? 2 : 0), w, h, 12);
  ctx.fillStyle = enabled ? (hot ? lighten(color) : color) : '#5b4a38';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  ctx.restore();
  text(ctx, label, x + w / 2, y + h / 2 + 2, { size, align: 'center', baseline: 'middle', color: enabled ? textColor : '#a8957c', stroke: enabled ? (textColor === PAL.ink ? PAL.wax : PAL.ink) : null });
  if (hotkey) text(ctx, hotkey, x + w - 8, y + h - 6, { size: 12, align: 'right', color: 'rgba(27,15,6,0.75)', stroke: null });
  return hot && input.clicked;
}

export function lighten(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) + 28);
  const g = Math.min(255, ((n >> 8) & 255) + 28);
  const b = Math.min(255, (n & 255) + 28);
  return `rgb(${r},${g},${b})`;
}

export function withAlpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
