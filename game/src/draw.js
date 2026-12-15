// The ink primitives the prop painters share: a filled outline, a bare line, a disc, a rounded box
// and letterspaced capitals. Every painter fills flat and draws its edge with INK, so the loft reads
// the same at full size and shrunken to a judge's contact sheet.
import { INK } from './config.js';

/** A closed polygon filled with `fill` and edged in ink. Points are [x, y] pairs. */
export function shape(ctx, points, fill, width = 3, stroke = INK) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1) ctx.lineTo(points[index][0], points[index][1]);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (width > 0) {
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

/** A rectangle, square-cornered unless a radius is given. */
export function box(ctx, x, y, w, h, fill, width = 3, radius = 0, stroke = INK) {
  ctx.beginPath();
  if (radius > 0) ctx.roundRect(x, y, w, h, radius);
  else ctx.rect(x, y, w, h);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (width > 0) {
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

/** A disc, filled and optionally edged. */
export function disc(ctx, cx, cy, radius, fill, width = 3, stroke = INK) {
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (width > 0) {
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

/** One straight stroke. */
export function line(ctx, x1, y1, x2, y2, color = INK, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

/** A ring: the shape of every marker the game draws. */
export function ring(ctx, cx, cy, radius, color, width = 3, dash = 0) {
  ctx.beginPath();
  if (dash > 0) ctx.setLineDash([dash, dash * 0.75]);
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.setLineDash([]);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

/** Text in one call. Letterspacing is the canvas's own, so the string stays one measurable run. */
export function label(ctx, text, x, y, options = {}) {
  const { font = '600 16px system-ui, sans-serif', color = INK, align = 'left', spacing = 0 } = options;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.letterSpacing = spacing > 0 ? `${spacing}px` : '0px';
  ctx.fillText(text, x, y);
  ctx.letterSpacing = '0px';
}

/**
 * Every painter draws inside its own item box, so a change can be a flip, a slide or a resize
 * without any painter knowing about it: the frame does the moving.
 */
export function framed(ctx, item, draw) {
  ctx.save();
  const scale = item.scale ?? 1;
  const cx = item.x + item.w / 2 + (item.dx ?? 0);
  const cy = item.y + item.h / 2 + (item.dy ?? 0);
  ctx.translate(cx, cy);
  if (item.flip) ctx.scale(-1, 1);
  if (item.spin) ctx.rotate(item.spin);
  if (scale !== 1) ctx.scale(scale, scale);
  ctx.translate(-item.w / 2, -item.h / 2);
  draw(ctx, item);
  ctx.restore();
}

/** The box an item covers right now, after any flip, slide or resize: what a marker has to fit. */
export function itemBox(item) {
  const scale = item.scale ?? 1;
  const w = item.w * scale;
  const h = item.h * scale;
  const cx = item.x + item.w / 2 + (item.dx ?? 0);
  const cy = item.y + item.h / 2 + (item.dy ?? 0);
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

/** The box that holds both a change's before and after, which is where its marker goes. */
export function unionBox(a, b) {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  const right = Math.max(a.x + a.w, b.x + b.w);
  const bottom = Math.max(a.y + a.h, b.y + b.h);
  return { x, y, w: right - x, h: bottom - y };
}
