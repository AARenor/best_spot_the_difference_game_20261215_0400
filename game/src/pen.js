// Drawing primitives: flat ink fills, outlines, rounded shapes, halftone dots and letterspaced labels.

export const SERIF = 'Georgia, "Times New Roman", serif';
export const SANS = 'Arial, Helvetica, sans-serif';

const widthCache = new Map();

export function alpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

/** Mixes a colour toward a reference, for ink that must read on a dark ground. */
export function toward(hex, ref, t) {
  const a = parseInt(hex.slice(1), 16);
  const b = parseInt(ref.slice(1), 16);
  const mix = (shift) => {
    const x = (a >> shift) & 255;
    const y = (b >> shift) & 255;
    return Math.round(x + (y - x) * t);
  };
  return `rgb(${mix(16)}, ${mix(8)}, ${mix(0)})`;
}

export function fill(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

/** A rectangle with an inside-lying stroke, so its outline never spills past the box. */
export function rect(ctx, x, y, w, h, color, stroke, lw = 2) {
  if (color) fill(ctx, x, y, w, h, color);
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.strokeRect(x + lw / 2, y + lw / 2, w - lw, h - lw);
  }
}

export function rounded(ctx, x, y, w, h, r, color, stroke, lw = 2) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
  if (color) {
    ctx.fillStyle = color;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function line(ctx, x1, y1, x2, y2, color, lw = 2, cap = 'round') {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = cap;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function curve(ctx, pts, color, lw = 2) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i + 5 < pts.length; i += 6) ctx.bezierCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], pts[i + 4], pts[i + 5]);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function disc(ctx, x, y, r, color, stroke, lw = 2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (color) {
    ctx.fillStyle = color;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function ring(ctx, x, y, r, color, lw = 2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.stroke();
}

export function poly(ctx, pts, color, stroke, lw = 2) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
  if (color) {
    ctx.fillStyle = color;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

/** A dot screen over a rectangle: the plate's halftone shading. */
export function halftone(ctx, x, y, w, h, step, color, a = 0.35, size = 1.2) {
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = color;
  let row = 0;
  for (let yy = y; yy < y + h; yy += step) {
    const off = row % 2 ? step / 2 : 0;
    for (let xx = x + off; xx < x + w; xx += step) ctx.fillRect(xx, yy, size, size);
    row += 1;
  }
  ctx.restore();
}

export function clipRect(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
}

function charWidths(ctx, str, font) {
  const key = font + '\u0000' + str;
  const hit = widthCache.get(key);
  if (hit) return hit;
  const prev = ctx.font;
  ctx.font = font;
  const widths = Array.from(str, (c) => ctx.measureText(c).width);
  ctx.font = prev;
  widthCache.set(key, widths);
  return widths;
}

/**
 * Draws a string one glyph at a time so it can be letterspaced, and records where it landed
 * when the caller is collecting the frame's text.
 */
export function label(ctx, rec, str, x, y, o = {}) {
  const size = o.size ?? 12;
  const weight = o.weight ? o.weight + ' ' : '';
  const font = `${weight}${size}px ${o.font ?? SANS}`;
  const ls = o.ls ?? 0;
  const widths = charWidths(ctx, str, font);
  let total = ls * Math.max(0, widths.length - 1);
  for (const w of widths) total += w;
  const x0 = o.align === 'right' ? x - total : o.align === 'center' ? x - total / 2 : x;
  ctx.font = font;
  ctx.fillStyle = o.color ?? '#fff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  let cx = x0;
  for (let i = 0; i < widths.length; i += 1) {
    ctx.fillText(str[i], cx, y);
    cx += widths[i] + ls;
  }
  if (rec) rec.push({ text: str, x: x0, y, w: total, right: x0 + total, size });
  return total;
}
