// Draws each ornament and its alternate print at scene coordinates.
import { box, disc, glow, leafPath, line, oval, paint, poly, potPath } from './stroke.js';

function leaf(ctx, p, x, y, dx, dy, breadth, fill) {
  leafPath(ctx, x, y, dx, dy, breadth);
  paint(ctx, fill, p.ink);
  line(ctx, [x, y, x + dx * 0.63, y + dy * 0.63], p.leafLo);
}

export function clay(ctx, p, { x, y, w, h }, variant) {
  const body = variant ? p.shadow : p.terra;
  const lip = variant ? p.light : p.terraHi;
  potPath(ctx, x + 5, y + 9, w - 10, h - 12);
  paint(ctx, body, p.ink);
  line(ctx, [x + 15, y + h - 12, x + w - 15, y + h - 12], lip);
  box(ctx, x + 2, y + 2, w - 4, 13, lip, p.ink, 3);
}

export function planter(ctx, p, { x, y, w, h, tone = p.leafHi }) {
  const cx = x + w / 2;
  const cy = y + h * 0.7;
  const height = h * 0.68;
  leaf(ctx, p, cx, cy, -w * 0.43, -height * 0.66, w * 0.23, p.leafLo);
  leaf(ctx, p, cx, cy, w * 0.46, -height * 0.61, w * 0.21, p.leaf);
  leaf(ctx, p, cx, cy, -w * 0.1, -height, w * 0.36, tone);
  leaf(ctx, p, cx, cy, w * 0.33, -height * 0.92, w * 0.19, p.leaf);
  clay(ctx, p, { x: x + w * 0.19, y: cy, w: w * 0.62, h: h * 0.3 }, 0);
}

export function basket(ctx, p, { x, y, w, h }) {
  const cx = x + w / 2;
  line(ctx, [cx, y, x + 12, y + h - 19, x + w - 12, y + h - 19, cx, y], p.dim);
  leaf(ctx, p, cx, y + h - 18, -w * 0.48, -h * 0.18, 19, p.leafLo);
  leaf(ctx, p, cx, y + h - 18, w * 0.45, -h * 0.25, 20, p.leafHi);
  leaf(ctx, p, cx, y + h - 18, w * 0.12, -h * 0.34, 20, p.leaf);
  clay(ctx, p, { x: x + 9, y: y + h - 23, w: w - 18, h: 26 }, 0);
}

export function wateringCan(ctx, p, { x, y, w }, variant) {
  ctx.save();
  ctx.translate(x + (variant ? w : 0), y);
  if (variant) ctx.scale(-1, 1);
  oval(ctx, 110, 53, 26, 28, null, p.ink);
  oval(ctx, 110, 53, 22, 24, null, p.glass);
  poly(ctx, [56, 70, 18, 34, 11, 40, 43, 82, 62, 82], p.glass, p.ink);
  poly(ctx, [22, 36, 12, 24, 4, 32, 13, 46], p.leafHi, p.ink);
  box(ctx, 46, 34, 70, 58, p.glass, p.ink, 11);
  oval(ctx, 80, 35, 29, 7, p.cream, p.ink);
  line(ctx, [54, 51, 54, 70, 60, 77], p.leafHi);
  line(ctx, [68, 80, 101, 80], p.leafHi);
  ctx.restore();
}

export function fern(ctx, p, { x, y, w, h }, variant) {
  const baseX = x + w * 0.49;
  const baseY = y + h - 50;
  const fronds = [[-0.64, -0.62], [-0.38, -0.89], [0.02, -1], [0.42, -0.82], [0.72, -0.51]];
  for (const [i, [dx, dy]] of fronds.entries()) {
    if (variant && i === 4) continue;
    const reachX = dx * 91;
    const reachY = dy * 146;
    const edge = i % 2 ? p.leaf : p.leafHi;
    line(ctx, [baseX, baseY, baseX + reachX * 0.54, baseY + reachY * 0.61, baseX + reachX, baseY + reachY], p.leafLo);
    for (let j = 1; j <= 5; j++) {
      const t = j / 6;
      const px = baseX + reachX * t;
      const py = baseY + reachY * t;
      const spread = 25 - j * 2.6;
      leaf(ctx, p, px, py, -spread, -spread * 0.58, spread * 0.59, edge);
      leaf(ctx, p, px, py, spread, -spread * 0.7, spread * 0.52, p.leaf);
    }
  }
  clay(ctx, p, { x: baseX - 40, y: baseY - 5, w: 80, h: 55 }, 0);
}

export function jar(ctx, p, { x, y }, variant) {
  box(ctx, x + 8, y + 35, 47, 49, p.water, p.ink, 9);
  box(ctx, x + 16, y + 27, 31, 13, p.light, p.ink, 3);
  line(ctx, [x + 16, y + 47, x + 16, y + 70], p.light);
  box(ctx, x + 26, y + 54, 29, 18, p.cream, p.ink);
  line(ctx, [x + 32, y + 63, x + 47, y + 63], p.glass);
  if (variant) box(ctx, x + 18, y + 13, 27, 14, p.terraHi, p.ink, 3);
}

export function stool(ctx, p, { x, y, backdrop }, variant) {
  ctx.putImageData(backdrop, x, y);
  const u = x + 7 + variant * 12;
  oval(ctx, u + 50, y + 91, 48, 10, p.shadow);
  poly(ctx, [u + 22, y + 21, u + 35, y + 21, u + 22, y + 93, u + 10, y + 93], p.terraHi, p.ink);
  poly(ctx, [u + 65, y + 23, u + 76, y + 23, u + 91, y + 92, u + 79, y + 92], p.terra, p.ink);
  box(ctx, u + 24, y + 61, 53, 7, p.terraHi, p.ink);
  oval(ctx, u + 50, y + 22, 46, 13, p.terra, p.ink);
  oval(ctx, u + 50, y + 15, 46, 11, p.terraHi, p.ink);
}

export function seedTray(ctx, p, { x, y, w }, variant) {
  for (let i = 0; i < 4; i++) {
    const u = x + 11 + i * 30;
    box(ctx, u, y + (i % 2) * 6 + 7, 23, 45, p.cream, p.ink, 2);
    leaf(ctx, p, u + 8, y + 36 + (i % 2) * 6, 8, -11, 5, p.leafHi);
    if (!variant) box(ctx, u + 3, y + 12 + (i % 2) * 6, 17, 5, p.terra);
  }
  box(ctx, x + 3, y + 55, w - 6, 22, p.glass, p.ink, 3);
  line(ctx, [x + 14, y + 62, x + w - 14, y + 62], p.leafHi);
}

export function lantern(ctx, p, { x, y }) {
  oval(ctx, x + 34, y + 17, 14, 13, null, p.ink);
  poly(ctx, [x + 12, y + 38, x + 23, y + 23, x + 45, y + 23, x + 55, y + 38], p.glass, p.ink);
  box(ctx, x + 11, y + 39, 46, 65, p.light, p.ink, 4);
  line(ctx, [x + 18, y + 46, x + 18, y + 93], p.water);
  box(ctx, x + 5, y + 102, 57, 14, p.glass, p.ink, 3);
}

export function lanternFlame(ctx, p, { x, y }, variant) {
  box(ctx, x + 10, y + 31, 14, 15, p.cream, p.ink, 2);
  if (variant) return;
  ctx.beginPath();
  ctx.moveTo(x + 17, y + 6);
  ctx.bezierCurveTo(x + 16, y + 16, x + 2, y + 17, x + 7, y + 27);
  ctx.bezierCurveTo(x + 11, y + 36, x + 25, y + 34, x + 26, y + 24);
  ctx.quadraticCurveTo(x + 26, y + 16, x + 17, y + 6);
  paint(ctx, p.flame, p.ink);
  oval(ctx, x + 17, y + 25, 4, 6, p.sun);
}

export function bracket(ctx, p, { x, y, w }, variant) {
  ctx.save();
  ctx.translate(x + (variant ? w : 0), y);
  if (variant) ctx.scale(-1, 1);
  poly(ctx, [12, 4, w - 12, 4, 29, 44, 12, 44], p.glass, p.ink);
  poly(ctx, [25, 13, w - 35, 13, 25, 29], p.wall, p.ink);
  disc(ctx, 20, 36, 2.5, p.sun);
  ctx.restore();
}

export function snail(ctx, p, { x, y }, variant) {
  if (!variant) return;
  oval(ctx, x + 38, y + 34, 29, 8, p.leafHi, p.ink);
  disc(ctx, x + 28, y + 23, 17, p.terraHi, p.ink);
  ctx.beginPath();
  ctx.arc(x + 28, y + 23, 9, -1, 4.7);
  paint(ctx, null, p.ink);
  line(ctx, [x + 53, y + 28, x + 61, y + 14, x + 65, y + 12]);
  disc(ctx, x + 66, y + 11, 2.5, p.ink);
}

export function raisedPot(ctx, p, { x, y, backdrop }, variant) {
  ctx.putImageData(backdrop, x, y);
  const u = variant ? y + 26 : y + 134;
  planter(ctx, p, { x: x + 4, y: u, w: 70, h: 76 });
}

export function string(ctx, p, { x, y }, variant) {
  const tip = y + (variant ? 105 : 150);
  line(ctx, [x + 18, y + 4, x + 18, tip - 13, x + 24, tip - 8], p.ink);
  line(ctx, [x + 23, y + 8, x + 23, tip - 16], p.terra, 5);
  oval(ctx, x + 24, tip - 8, 6, 5, p.terraHi, p.ink);
}

export function handTool(ctx, p, { x, y }, variant) {
  ctx.save();
  ctx.translate(x + 10, y + 39);
  ctx.rotate(-0.2);
  box(ctx, 2, -8, 36, 16, p.terraHi, p.ink, 6);
  box(ctx, 37, -4, 19, 8, p.dim, p.ink, 2);
  if (variant) {
    line(ctx, [56, 0, 62, 0, 62, -12, 86, -12], p.ink, 5);
    line(ctx, [62, 0, 87, 0], p.ink, 5);
    line(ctx, [62, 0, 62, 12, 86, 12], p.ink, 5);
  } else {
    ctx.beginPath();
    ctx.moveTo(55, -10);
    ctx.quadraticCurveTo(75, -16, 89, 0);
    ctx.quadraticCurveTo(75, 16, 55, 10);
    ctx.closePath();
    paint(ctx, p.water, p.ink);
    line(ctx, [56, 0, 77, 0], p.glass);
  }
  ctx.restore();
}

export function lily(ctx, p, { x, y, w, h }, variant) {
  if (!variant) return;
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.44, h * 0.32, -0.13, 0.74, 6.03);
  ctx.lineTo(cx, cy);
  ctx.closePath();
  paint(ctx, p.leafHi, p.ink);
  line(ctx, [cx, cy, cx - w * 0.28, cy - h * 0.14], p.leafLo);
  line(ctx, [cx - w * 0.14, cy - h * 0.07, cx - w * 0.2, cy + h * 0.13], p.leafLo);
}

export function frog(ctx, p, { x, y }) {
  oval(ctx, x + 59, y + 54, 43, 20, p.leafLo, p.ink);
  oval(ctx, x + 62, y + 48, 33, 24, p.leaf, p.ink);
  disc(ctx, x + 53, y + 29, 16, p.leafHi, p.ink);
  disc(ctx, x + 82, y + 28, 17, p.leafHi, p.ink);
  disc(ctx, x + 55, y + 30, 7, p.ink);
  disc(ctx, x + 81, y + 29, 12, p.ink);
  disc(ctx, x + 53, y + 28, 3, p.cream);
  line(ctx, [x + 62, y + 47, x + 74, y + 50, x + 84, y + 47], p.ink);
  line(ctx, [x + 33, y + 56, x + 46, y + 59, x + 48, y + 65], p.ink);
}

export function eyeLight(ctx, p, { x, y }, variant) {
  if (!variant) oval(ctx, x + 12, y + 11, 8.5, 6.5, p.cream, null, -0.3);
}

export function ripple(ctx, p, { x, y, w, h }, variant) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  oval(ctx, cx, cy, w * 0.19, h * 0.13, null, p.light);
  if (!variant) oval(ctx, cx, cy, w * 0.43, h * 0.3, null, p.glass);
}

export function duskLamp(ctx, p, { x, y, w, h }, variant) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  glow(ctx, cx, cy, variant ? 50 : 27);
  line(ctx, [cx, cy - 44, cx, cy - 22]);
  poly(ctx, [cx - 23, cy - 13, cx - 11, cy - 23, cx + 11, cy - 23, cx + 23, cy - 13], p.glass, p.ink);
  box(ctx, cx - 18, cy - 12, 36, 28, p.sun, p.ink, 3);
  oval(ctx, cx, cy + 6, 7, 9, p.flame);
  line(ctx, [cx - 9, cy - 10, cx - 9, cy + 14], p.ink);
  line(ctx, [cx + 9, cy - 10, cx + 9, cy + 14], p.ink);
  box(ctx, cx - 22, cy + 16, 44, 9, p.glass, p.ink, 3);
}

export function plank(ctx, p, { x, y, w }, variant) {
  box(ctx, x + 3, y + 4, w - 6, 39, p.terraHi, p.ink, 3);
  line(ctx, [x + 14, y + 33, x + w - 15, y + 33], p.terra);
  const u = variant ? x + w - 48 : x + 48;
  oval(ctx, u, y + 19, 21, 8, p.terra, p.ink);
  oval(ctx, u, y + 19, 9, 3, p.terraHi);
  disc(ctx, x + 12, y + 23, 2.5, p.ink);
  disc(ctx, x + w - 12, y + 23, 2.5, p.ink);
}

export function pebble(ctx, p, { x, y, backdrop }, variant) {
  ctx.putImageData(backdrop, x, y);
  const u = x + 25 + variant * 36;
  oval(ctx, u + 4, y + 31, 21, 9, p.shadow);
  oval(ctx, u, y + 24, 19, 12, p.wall, p.ink, -0.15);
  oval(ctx, u - 5, y + 20, 8, 3.5, p.light, null, -0.15);
}

export function dragonfly(ctx, p, { x, y }, variant) {
  const cx = x + 53;
  const cy = y + 30;
  for (const sign of [-1, 1]) {
    oval(ctx, cx - 12, cy + sign * 11, 26, 8, p.light, p.ink, sign * 0.38);
    oval(ctx, cx + 11, cy + sign * 14, 18, 7, p.light, p.ink, sign * -0.62);
  }
  const body = variant ? p.terraHi : p.glass;
  oval(ctx, cx + 10, cy, 29, 5, body, p.ink, -0.06);
  disc(ctx, cx - 15, cy + 1, 7, body, p.ink);
}

export function legShadow(ctx, p, { x, y }, variant) {
  if (!variant) line(ctx, [x + 5, y + 9, x + 39, y + 25, x + 58, y + 25], p.dim, 4);
}

export function signArrow(ctx, p, { x, y, w }, variant) {
  ctx.save();
  ctx.translate(x + (variant ? w : 0), y);
  if (variant) ctx.scale(-1, 1);
  poly(ctx, [7, 15, 42, 15, 42, 6, 66, 22, 42, 38, 42, 29, 7, 29], p.glass, p.ink);
  ctx.restore();
}

export function crate(ctx, p, { x, y, w, h }) {
  box(ctx, x, y, w, h, p.terraHi, p.ink, 2);
  for (let v = y + 15; v < y + h - 4; v += 16) line(ctx, [x + 3, v, x + w - 3, v], p.terra);
  poly(ctx, [x + 4, y + h - 7, x + 13, y + h - 3, x + w - 4, y + 7, x + w - 13, y + 3], p.terra, p.ink);
  box(ctx, x + w * 0.38, y + 8, w * 0.24, 6, p.ink, null, 2);
}

export function reeds(ctx, p, { x, y, w, h }) {
  for (let i = 0; i < 5; i++) {
    const dx = (i - 2) * w * 0.25;
    const dy = -h * (1 - 0.14 * Math.abs(i - 2));
    leaf(ctx, p, x + w / 2, y + h, dx, dy, 8 + i % 2 * 4, i % 2 ? p.leafLo : p.leaf);
  }
}
