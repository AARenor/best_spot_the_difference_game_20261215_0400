// Sets the canvas vocabulary for shapes, glazing and typesetting.
import { COLOR, LAYOUT, TEXT } from './theme.js';

export function paint(ctx, fill, ink = null, weight = LAYOUT.edge) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = weight; ctx.stroke(); }
}

export function box(ctx, x, y, w, h, fill, ink = null, radius = 0, weight = LAYOUT.edge) {
  if (!ink && !radius) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); return; }
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  paint(ctx, fill, ink, weight);
}

export function oval(ctx, x, y, rx, ry, fill, ink = null, angle = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  paint(ctx, fill, ink);
}

export const disc = (ctx, x, y, r, fill, ink) => oval(ctx, x, y, r, r, fill, ink);

export function trace(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
}

export function line(ctx, points, ink = COLOR.ink, weight = LAYOUT.edge) {
  trace(ctx, points);
  paint(ctx, null, ink, weight);
}

export function poly(ctx, points, fill, ink = null) {
  trace(ctx, points);
  ctx.closePath();
  paint(ctx, fill, ink);
}

export function tick(ctx, x, y, color, weight) {
  line(ctx, [x - 5, y, x - 1, y + 4, x + 5, y - 4], color, weight);
}

export function wash(ctx, x, y, w, h, sky, light) {
  const fill = ctx.createLinearGradient(0, y, 0, y + h);
  fill.addColorStop(0, `${light}b8`);
  fill.addColorStop(1, `${sky}00`);
  box(ctx, x, y, w, h, fill);
}

export function glow(ctx, x, y, r) {
  const fill = ctx.createRadialGradient(x, y, 3, x, y, r);
  fill.addColorStop(0, `${COLOR.sun}cf`);
  fill.addColorStop(1, `${COLOR.sun}00`);
  disc(ctx, x, y, r, fill);
}

export function leafPath(ctx, x, y, dx, dy, breadth) {
  const length = Math.hypot(dx, dy);
  const nx = -dy * breadth / length;
  const ny = dx * breadth / length;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + dx * 0.35 + nx, y + dy * 0.35 + ny, x + dx, y + dy);
  ctx.quadraticCurveTo(x + dx * 0.75 - nx, y + dy * 0.75 - ny, x, y);
  ctx.closePath();
}

export function potPath(ctx, x, y, w, h) {
  trace(ctx, [x, y, x + w, y, x + w * 0.85, y + h, x + w * 0.15, y + h]);
  ctx.closePath();
}

export function archPath(ctx, x, y, w, h, rise) {
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + rise);
  ctx.bezierCurveTo(x, y - rise / 3, x + w, y - rise / 3, x + w, y + rise);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

export function dotted(ctx, bounds, color, weight, radius, dash) {
  ctx.save();
  ctx.setLineDash(dash);
  box(ctx, bounds.x, bounds.y, bounds.w, bounds.h, null, color, radius, weight);
  ctx.restore();
}

function font(ctx, [size, weight, spacing = 0], family) {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.letterSpacing = `${spacing}px`;
}

export function trackedWidth(ctx, value, style, family = TEXT.face) {
  font(ctx, style, family);
  return ctx.measureText(value).width;
}

export function tracked(ctx, value, x, y, style, color = COLOR.ink, align = 'left', family = TEXT.face) {
  font(ctx, style, family);
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}
