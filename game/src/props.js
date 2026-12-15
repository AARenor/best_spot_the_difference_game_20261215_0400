// The loft's props, one painter each. A painter draws inside its own item box and reads its colours
// from the item first and the room palette second, so a change can be a recolour, a mirror, a turn,
// a slide, a resize or a prop that is simply gone: the room data says which, this file only draws.
import { INK } from './config.js';
import { box, disc, framed, label, line, ring, shape } from './draw.js';

/** A kite: four panels of colour over a spine and a cross spar, with a tail of paper bows. */
function kite(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  const cx = w / 2;
  const cy = h * 0.44;
  const halfW = w / 2 - 2;
  const halfH = h * 0.44;
  const main = item.tint ?? tone(0);
  const panel = item.panel ?? tone(1);
  const points = [
    [cx, cy - halfH],
    [cx + halfW, cy],
    [cx, cy + halfH],
    [cx - halfW, cy],
  ];
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1) ctx.lineTo(points[index][0], points[index][1]);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  shape(ctx, [[cx, cy - halfH], [cx - halfW, cy], [cx, cy + halfH]], main, 0);
  shape(ctx, [[cx, cy - halfH], [cx + halfW, cy], [cx, cy + halfH]], panel, 0);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1) ctx.lineTo(points[index][0], points[index][1]);
  ctx.closePath();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  line(ctx, cx, cy - halfH, cx, cy + halfH, INK, 3);
  line(ctx, cx - halfW, cy, cx + halfW, cy, INK, 3);
  if (item.tail === false) return;
  const bows = item.bows ?? 3;
  const step = (h - (cy + halfH)) / (bows + 1);
  for (let index = 0; index < bows; index += 1) {
    const y = cy + halfH + step * (index + 0.7);
    const sway = index % 2 === 0 ? 7 : -7;
    line(ctx, cx, y - step * 0.8, cx + sway, y, INK, 2);
    shape(ctx, [[cx + sway, y - 6], [cx + sway + 9, y], [cx + sway, y + 6], [cx + sway - 9, y]],
      index % 2 === 0 ? panel : main, 2);
  }
}

/** A spool of kite string on its side, the loose end trailing. */
function spool(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  const body = item.tint ?? tone(2);
  box(ctx, 2, h * 0.3, w - 4, h * 0.4, body, 3, 3);
  box(ctx, 0, h * 0.16, 7, h * 0.68, item.flange ?? tone(3), 3, 2);
  box(ctx, w - 7, h * 0.16, 7, h * 0.68, item.flange ?? tone(3), 3, 2);
  for (let index = 1; index < 4; index += 1) {
    line(ctx, 8 + ((w - 16) / 4) * index, h * 0.32, 8 + ((w - 16) / 4) * index, h * 0.68, INK, 1.5);
  }
  line(ctx, w - 4, h * 0.5, w + 6, h * 0.5 + 4, INK, 2);
}

/** A jar of glue or dye: lid, shoulder, and a liquid line partway up. */
function jar(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  const glass = item.glass ?? '#e8eef0';
  const fill = item.tint ?? tone(1);
  shape(ctx, [[8, h * 0.24], [w - 8, h * 0.24], [w - 2, h], [2, h]], glass, 3);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(8, h * 0.24);
  ctx.lineTo(w - 8, h * 0.24);
  ctx.lineTo(w - 2, h);
  ctx.lineTo(2, h);
  ctx.closePath();
  ctx.clip();
  box(ctx, 0, h * (item.level ?? 0.52), w, h, fill, 0);
  ctx.restore();
  shape(ctx, [[8, h * 0.24], [w - 8, h * 0.24], [w - 2, h], [2, h]], null, 3);
  box(ctx, 5, h * 0.06, w - 10, h * 0.19, item.lid ?? tone(3), 3, 3);
}

/** Scissors, open, lying on the bench: two blades and two finger grips round one pin. */
function scissors(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  const metal = item.metal ?? '#8b96a3';
  const grip = item.tint ?? tone(4);
  const spread = item.open ?? 1;
  const pinX = w * 0.44;
  const pinY = h * 0.5;
  for (const sign of [-1, 1]) {
    const tipX = pinX + w * 0.54;
    const tipY = pinY + sign * h * 0.3 * spread;
    shape(ctx, [[pinX, pinY - sign * 4], [tipX, tipY - 3], [tipX, tipY + 3], [pinX, pinY + sign * 4]], metal, 2.5);
    const hx = pinX - w * 0.3;
    const hy = pinY + sign * h * 0.24 * spread;
    line(ctx, pinX, pinY, hx, hy, metal, 5);
    ring(ctx, hx, hy, h * 0.17, grip, 6);
    ring(ctx, hx, hy, h * 0.17, INK, 1.5);
  }
  disc(ctx, pinX, pinY, 4.5, INK, 0);
}

/** A bench: a thick top on two trestle legs, with a rail between them. */
function bench(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  box(ctx, 0, 0, w, h * 0.16, item.tint ?? tone(2), 3, 2);
  box(ctx, w * 0.06, h * 0.16, w * 0.1, h * 0.84, item.leg ?? tone(3), 3, 1);
  box(ctx, w * 0.84, h * 0.16, w * 0.1, h * 0.84, item.leg ?? tone(3), 3, 1);
  line(ctx, w * 0.16, h * 0.62, w * 0.84, h * 0.62, INK, 2.5);
}

/** A stool with a round seat. */
function stool(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  const seat = item.tint ?? tone(3);
  const cx = w / 2;
  line(ctx, cx - w * 0.3, h * 0.3, cx - w * 0.36, h, INK, 3);
  line(ctx, cx + w * 0.3, h * 0.3, cx + w * 0.36, h, INK, 3);
  line(ctx, cx, h * 0.3, cx, h, INK, 3);
  box(ctx, 2, h * 0.12, w - 4, h * 0.2, seat, 3, 4);
}

/** A wall shelf: a plank with a lip and two brackets. */
function shelf(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  box(ctx, 0, 0, w, h * 0.34, item.tint ?? tone(2), 3, 2);
  line(ctx, 0, h * 0.34, w, h * 0.34, INK, 2);
  for (const fx of [0.16, 0.78]) {
    shape(ctx, [[w * fx, h * 0.34], [w * fx + w * 0.1, h * 0.34], [w * fx, h]], tone(3), 2.5);
  }
}

/** A ladder leaning against the wall. */
function ladder(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  const rail = item.tint ?? tone(2);
  line(ctx, w * 0.2, 0, w * 0.1, h, INK, 7);
  line(ctx, w * 0.8, 0, w * 0.9, h, INK, 7);
  line(ctx, w * 0.2, 2, w * 0.1, h, rail, 3);
  line(ctx, w * 0.8, 2, w * 0.9, h, rail, 3);
  for (let index = 1; index <= 4; index += 1) {
    const t = index / 5;
    const x1 = w * (0.2 - 0.1 * t) + 2;
    const x2 = w * (0.8 + 0.1 * t) - 2;
    line(ctx, x1, h * t, x2, h * t, INK, 5);
    line(ctx, x1, h * t - 1.5, x2, h * t - 1.5, rail, 2);
  }
}

/** A fern in a pot. */
function plant(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  const pot = item.tint ?? tone(0);
  const leaf = item.leaf ?? tone(3);
  for (let index = 0; index < 5; index += 1) {
    const angle = -Math.PI / 2 + (index - 2) * 0.52;
    const length = h * (0.4 + (index % 2) * 0.1);
    const tipX = w / 2 + Math.cos(angle) * length * 0.9;
    const tipY = h * 0.58 + Math.sin(angle) * length;
    ctx.beginPath();
    ctx.moveTo(w / 2, h * 0.6);
    ctx.quadraticCurveTo(w / 2 + Math.cos(angle) * length * 0.5 + 9, h * 0.58 + Math.sin(angle) * length * 0.6, tipX, tipY);
    ctx.quadraticCurveTo(w / 2 + Math.cos(angle) * length * 0.4 - 9, h * 0.58 + Math.sin(angle) * length * 0.4, w / 2, h * 0.6);
    ctx.fillStyle = leaf;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  shape(ctx, [[w * 0.28, h * 0.6], [w * 0.72, h * 0.6], [w * 0.65, h], [w * 0.35, h]], pot, 3);
}

/** A paper lantern hanging from its cord, the pane warm. */
function lantern(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  const cx = w / 2;
  const glow = item.tint ?? '#f0b24a';
  const radius = Math.min(w, h) * 0.36;
  line(ctx, cx, 0, cx, h * 0.22, INK, 2.5);
  disc(ctx, cx, h * 0.58, radius, glow, 3);
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.58, radius, radius * 0.84, 0, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  box(ctx, cx - w * 0.16, h * 0.16, w * 0.32, h * 0.09, tone(3), 2, 2);
}

/** A window: frame, sky, a sill, and a bar across the middle, the sun at whichever height it stands. */
function window_(ctx, item, tone, palette) {
  const w = item.w;
  const h = item.h;
  box(ctx, 0, 0, w, h, item.sky ?? palette.sky, 0);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  disc(ctx, w * (item.sunX ?? 0.72), h * (item.sunY ?? 0.34), Math.min(w, h) * 0.12,
    item.sun ?? '#f2cf72', 0);
  ctx.restore();
  box(ctx, 0, 0, w, h, null, 6);
  line(ctx, w / 2, 0, w / 2, h, INK, 5);
  line(ctx, 0, h * 0.46, w, h * 0.46, INK, 5);
  box(ctx, -8, h - 10, w + 16, 12, tone(2), 3, 2);
}

/** A string of bunting across the room. */
function bunting(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  const count = item.count ?? 6;
  const sag = h * 0.34;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.quadraticCurveTo(w / 2, 6 + sag * 2, w, 6);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  for (let index = 0; index < count; index += 1) {
    const t = (index + 0.5) / count;
    const x = w * t;
    const y = 6 + sag * 4 * t * (1 - t);
    shape(ctx, [[x - 11, y], [x + 11, y], [x, y + h * 0.52]], tone(index % 5), 2.5);
  }
}

/** A pot of brushes. */
function brushes(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  const count = item.count ?? 4;
  for (let index = 0; index < count; index += 1) {
    const x = w * (0.3 + ((index % 4) * 0.14));
    const lean = index % 2 === 0 ? -3 : 3;
    line(ctx, x, h * 0.62, x + lean, h * 0.08, INK, 5);
    line(ctx, x, h * 0.62, x + lean, h * 0.1, tone(3), 3);
  }
  box(ctx, w * 0.14, h * 0.55, w * 0.7, h * 0.45, item.tint ?? tone(0), 3, 4);
  line(ctx, w * 0.14, h * 0.66, w * 0.84, h * 0.66, INK, 2);
}

/** A crate of offcuts. */
function crate(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  box(ctx, 0, h * 0.18, w, h * 0.82, item.tint ?? tone(2), 3, 2);
  line(ctx, 0, h * 0.5, w, h * 0.5, INK, 2.5);
  line(ctx, w * 0.3, h * 0.18, w * 0.3, h, INK, 2.5);
  for (let index = 0; index < 3; index += 1) {
    line(ctx, w * (0.36 + index * 0.2), h * 0.18, w * (0.4 + index * 0.2), h * 0.02, INK, 4);
  }
}

/** A coil of string, wound in loops. */
function coil(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  const cx = w / 2;
  const cy = h * 0.55;
  for (let index = 3; index >= 1; index -= 1) {
    ring(ctx, cx, cy, Math.min(w, h) * (0.14 + index * 0.09), index === 1 ? INK : tone(3), index === 1 ? 4 : 6);
  }
  line(ctx, cx + 6, cy + 4, w * 0.94, h * 0.98, INK, 2);
}

/** A pinned sheet with a kite drawn on it. */
function sketch(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  box(ctx, 0, 0, w, h, item.tint ?? '#fbf3df', 2.5, 0);
  shape(ctx, [[w / 2, h * 0.2], [w * 0.78, h * 0.45], [w / 2, h * 0.72], [w * 0.22, h * 0.45]], null, 2);
  line(ctx, w / 2, h * 0.2, w / 2, h * 0.72, tone(1), 2);
  line(ctx, w * 0.22, h * 0.45, w * 0.78, h * 0.45, tone(1), 2);
  disc(ctx, w / 2, h * 0.08, 3.5, tone(0), 1.5);
}

/** A mug left on the bench. */
function mug(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  const body = item.tint ?? tone(4);
  ring(ctx, w * 0.8, h * 0.58, h * 0.19, INK, 4);
  box(ctx, 0, h * 0.24, w * 0.74, h * 0.76, body, 3, 4);
  disc(ctx, w * 0.37, h * 0.24, w * 0.29, '#6d4630', 0);
  box(ctx, 0, h * 0.24, w * 0.74, h * 0.1, body, 3, 4);
}

/** A painted board with a word on it, hung on the wall. */
function signboard(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  box(ctx, 0, 0, w, h, item.tint ?? tone(2), 3, 4);
  label(ctx, item.word ?? 'KITES', w / 2, h * 0.68, {
    font: `700 ${Math.round(h * 0.42)}px Georgia, serif`, color: INK, align: 'center', spacing: 2,
  });
}

/** A bundle of paper offcuts standing in a jar, their cut edges fanned. */
function offcuts(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  const sheets = item.count ?? 5;
  for (let index = 0; index < sheets; index += 1) {
    const lean = -10 + index * 5;
    shape(ctx, [[w * 0.3 + lean, h * 0.56], [w * 0.5 + lean, h * 0.26 + index * 3],
      [w * 0.62 + lean, h * 0.3 + index * 3], [w * 0.44 + lean, h * 0.6]], tone(index % 5), 2);
  }
  box(ctx, w * 0.16, h * 0.56, w * 0.66, h * 0.44, item.tint ?? tone(4), 3, 4);
  line(ctx, w * 0.16, h * 0.68, w * 0.82, h * 0.68, INK, 2);
}

/** A tangle of string hung on a nail, its loops loose. */
function tangle(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  const thread = item.tint ?? tone(3);
  const cx = w / 2;
  ctx.lineWidth = 3;
  ctx.strokeStyle = thread;
  for (let index = 0; index < 3; index += 1) {
    ctx.beginPath();
    ctx.moveTo(cx, h * 0.08);
    ctx.bezierCurveTo(w * (0.1 + index * 0.06), h * 0.3, w * (0.9 - index * 0.08), h * 0.55, w * (0.2 + index * 0.3), h * 0.92);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, h * 0.08);
    ctx.bezierCurveTo(w * (0.86 - index * 0.05), h * 0.34, w * (0.16 + index * 0.07), h * 0.6, w * (0.74 - index * 0.2), h * 0.9);
    ctx.stroke();
  }
  disc(ctx, cx, h * 0.07, 4, INK, 0);
}

/** A bolt of cloth on its side, the loose fold spilling over the shelf edge. */
function cloth(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  const body = item.tint ?? tone(1);
  box(ctx, 0, h * 0.22, w, h * 0.62, body, 3, 3);
  for (let index = 1; index < 4; index += 1) {
    line(ctx, (w / 4) * index, h * 0.24, (w / 4) * index - 3, h * 0.82, INK, 1.5);
  }
  shape(ctx, [[w * 0.5, h * 0.82], [w * 0.92, h * 0.82], [w * 0.84, h], [w * 0.42, h]], body, 2.5);
}

/** A pattern sheet pinned up: the outline of a kite with its spars drawn over it. */
function pattern(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  box(ctx, 0, 0, w, h, '#fdf6e4', 2.5, 0);
  shape(ctx, [[w / 2, h * 0.14], [w * 0.82, h * 0.44], [w / 2, h * 0.76], [w * 0.18, h * 0.44]], null, 2);
  line(ctx, w / 2, h * 0.14, w / 2, h * 0.76, tone(0), 1.6);
  line(ctx, w * 0.18, h * 0.44, w * 0.82, h * 0.44, tone(0), 1.6);
  for (let index = 0; index < 3; index += 1) {
    line(ctx, w * 0.24, h * (0.84 + index * 0.045), w * 0.62, h * (0.84 + index * 0.045), '#8b8177', 1.2);
  }
  disc(ctx, w * 0.5, h * 0.06, 3, tone(4), 1.2);
}

/** A pair of shears' offcuts on the boards: a scatter of paper triangles and string ends. */
function litter(ctx, item, tone) {
  const w = item.w;
  const h = item.h;
  const pieces = item.count ?? 3;
  for (let index = 0; index < pieces; index += 1) {
    const x = w * (0.16 + index * 0.28);
    const y = h * (0.3 + (index % 2) * 0.28);
    shape(ctx, [[x, y], [x + w * 0.16, y + h * 0.1], [x + w * 0.02, y + h * 0.24]], tone(index % 5), 2);
  }
  ctx.beginPath();
  ctx.moveTo(w * 0.1, h * 0.8);
  ctx.quadraticCurveTo(w * 0.4, h * 0.62, w * 0.62, h * 0.86);
  ctx.lineWidth = 2;
  ctx.strokeStyle = tone(3);
  ctx.stroke();
}

/** Every painter a room's item can name, and the fallback for a name no one drew. */
export const PAINTERS = {
  kite, spool, jar, scissors, bench, stool, shelf, ladder, plant, lantern,
  window: window_, bunting, brushes, crate, coil, sketch, mug, signboard,
  offcuts, tangle, cloth, pattern, litter,
};

/** Draw one item where it stands, with the room's palette behind its own colours. A prop's `tone`
 *  number turns the palette on, so two kites on one wall never come out the same colour. Props that
 *  stand on the boards first lay a soft dark shadow, which is what makes a flat drawing sit in a room. */
export function drawItem(ctx, item, palette) {
  const painter = PAINTERS[item.kind];
  if (!painter) return;
  const shift = item.tone ?? 0;
  const tone = (index) => item.tones?.[index] ?? palette.tones[(index + shift) % palette.tones.length];
  if (GROUNDED.has(item.kind) && !item.hidden) {
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#2b2430';
    ctx.beginPath();
    ctx.ellipse(item.x + item.w / 2 + (item.dx ?? 0), item.y + item.h * 0.97, item.w * 0.52, item.h * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  framed(ctx, item, (target) => painter(target, item, tone, palette));
}

/** The props that stand on the boards, and so cast a shadow there. */
const GROUNDED = new Set(['bench', 'stool', 'crate', 'plant', 'ladder', 'spool', 'jar', 'coil']);
