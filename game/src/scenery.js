// The fixed scenery of a plate: walls, friezes, rails, floors, counter fronts and frames. A change
// never lives in here; this is what a change's own box is repainted from.
import { alpha, disc, fill, halftone, line, poly, rect } from './pen.js';

/** A wash of the plate's deep tone down the wall, so the top of the print is never bare paper. */
export function wallWash(ctx, p, y1) {
  const g = ctx.createLinearGradient(0, 0, 0, y1);
  g.addColorStop(0, alpha(p.deep, 0.55));
  g.addColorStop(0.4, alpha(p.deep, 0.14));
  g.addColorStop(1, alpha(p.ink, 0.12));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 542, y1);
}

export function wallSeams(ctx, p, y0, y1, step = 108) {
  // striped wallpaper, then the panel seams, then the faint chair-rail lines
  for (let x = 0; x < 542; x += 24) {
    fill(ctx, x, y0, 10, y1 - y0, alpha(p.fibre, 0.05));
    line(ctx, x + 13, y0, x + 13, y1, alpha(p.ink, 0.09), 1);
    line(ctx, x + 16, y0, x + 16, y1, alpha(p.ink, 0.05), 1);
  }
  for (let y = y0 + 42; y < y1; y += 54) {
    for (let x = 6; x < 542; x += 24) disc(ctx, x, y, 1.6, alpha(p.accent, 0.16));
  }
  for (let x = step; x < 542; x += step) line(ctx, x, y0, x, y1, alpha(p.ink, 0.13), 1);
  for (let y = y0 + 64; y < y1; y += 72) line(ctx, 0, y, 542, y, alpha(p.ink, 0.055), 1);
}

/** A stencil frieze along the top of a wall, so the plate never opens on an empty band. */
export function wallFrieze(ctx, p, y, motif = 'moon') {
  fill(ctx, 0, y, 542, 26, alpha(p.deep, 0.55));
  // a cornice along the frieze's own top edge: three rules and a bead between them
  fill(ctx, 0, y, 542, 6, alpha(p.ink, 0.32));
  line(ctx, 0, y + 0.6, 542, y + 0.6, alpha(p.ink, 0.8), 1.4);
  for (let x = 3; x < 542; x += 6) {
    disc(ctx, x, y + 3, 1.9, alpha(p.paper, 0.6));
    line(ctx, x + 3, y + 0.6, x + 3, y + 5.4, alpha(p.ink, 0.55), 0.8);
  }
  line(ctx, 0, y + 6, 542, y + 6, alpha(p.paper, 0.3), 1);
  line(ctx, 0, y + 8, 542, y + 8, alpha(p.ink, 0.45), 1.2);
  line(ctx, 0, y + 26, 542, y + 26, alpha(p.ink, 0.7), 1.8);
  line(ctx, 0, y + 30, 542, y + 30, alpha(p.ink, 0.4), 1);
  for (let x = 13; x < 542; x += 34) {
    if (motif === 'diamond') {
      poly(ctx, [x, y + 10, x + 7, y + 17, x, y + 24, x - 7, y + 17], alpha(p.accent, 0.5), alpha(p.ink, 0.45), 1);
    } else if (motif === 'tick') {
      line(ctx, x - 4, y + 24, x, y + 13, alpha(p.ink, 0.4), 1.4);
      line(ctx, x, y + 13, x + 4, y + 24, alpha(p.ink, 0.4), 1.4);
      disc(ctx, x, y + 17, 1.4, alpha(p.accent, 0.6));
    } else {
      disc(ctx, x, y + 17, 5, alpha(p.accentSoft, 0.45), alpha(p.ink, 0.4), 1);
      disc(ctx, x + 2.5, y + 16, 4.6, alpha(p.deep, 0.9));
    }
  }
  // short rule-and-dot bands between the motifs, so no row of the frieze is one flat tone
  for (let x = 30; x < 542; x += 34) line(ctx, x - 6, y + 17, x + 6, y + 17, alpha(p.ink, 0.18), 1);
  halftone(ctx, 0, y + 9, 542, 17, 5, p.ink, 0.09, 1);
}

/** The chair rail that divides a wall from its below-rail field. */
export function dado(ctx, p, y) {
  fill(ctx, 0, y, 542, 12, alpha(p.deep, 0.9));
  line(ctx, 0, y + 0.8, 542, y + 0.8, p.ink, 2);
  line(ctx, 0, y + 11, 542, y + 11, alpha(p.ink, 0.85), 1.6);
  halftone(ctx, 0, y + 1, 542, 10, 5, p.ink, 0.1, 1);
}

export function floorBoards(ctx, p, y0, y1) {
  fill(ctx, 0, y0, 542, y1 - y0, alpha(p.deep, 0.55));
  // each board is a flat plank with its own tone, so the floor never reads as one wash
  let x = -10;
  let gap = 34;
  let i = 0;
  while (x < 550 && gap > 6) {
    const tone = i % 3 === 0 ? 0.16 : i % 3 === 1 ? 0.05 : 0.1;
    fill(ctx, x, y0, gap - 2, y1 - y0, alpha(i % 2 ? p.paper : p.fibre, tone));
    line(ctx, x, y0, x + (i % 2 ? 5 : -4), y1, alpha(p.fibre, 0.7), 1.6);
    line(ctx, x + gap - 2, y0, x + gap - 2 + (i % 2 ? 5 : -4), y1, alpha(p.ink, 0.28), 1);
    x += gap;
    gap -= 2.2;
    i += 1;
  }
  for (let y = y0 + 18; y < y1; y += 26) line(ctx, 0, y, 542, y, alpha(p.ink, 0.12), 1);
  for (let k = 0; k < 26; k += 1) {
    const kx = (k * 97) % 540;
    const ky = y0 + 6 + ((k * 53) % (y1 - y0 - 10));
    disc(ctx, kx, ky, 2.2, alpha(p.ink, 0.32), alpha(p.ink, 0.5), 0.8);
  }
  halftone(ctx, 0, y0, 542, y1 - y0, 7, p.ink, 0.09, 1);
  line(ctx, 0, y0 + 0.5, 542, y0 + 0.5, alpha(p.ink, 0.75), 1.8);
}

/** Irregular grain strokes inside a band: wood that is never one flat tone. */
export function grainBand(ctx, p, y0, y1, strokes = 40, tone = 0.2) {
  for (let k = 0; k < strokes; k += 1) {
    const x = (k * 137) % 530;
    const y = y0 + 1 + ((k * 61) % Math.max(2, y1 - y0 - 2));
    const len = 8 + ((k * 29) % 34);
    line(ctx, x, y, x + len, y + (k % 3) - 1, alpha(p.fibre, tone), 1);
  }
}

export function counterFront(ctx, p, y, bottom) {
  fill(ctx, 0, y, 542, bottom - y, alpha(p.deep, 0.75));
  // panelled mouldings, a bead of shadow under each rail
  for (let x = 18; x < 542; x += 92) {
    const w = 66;
    const hh = bottom - y - 24;
    rect(ctx, x + 2, y + 14, w, hh, alpha(p.paper, 0.5), alpha(p.ink, 0.6), 2);
    rect(ctx, x + 7, y + 19, w - 10, hh - 10, alpha(p.deep, 0.85), alpha(p.ink, 0.35), 1.2);
    // a lit top edge and a shadowed bottom edge on each panel
    line(ctx, x + 3, y + 15, x + w + 1, y + 15, alpha(p.paper, 0.7), 1.6);
    line(ctx, x + 3, y + 14 + hh, x + w + 1, y + 14 + hh, alpha(p.ink, 0.55), 2.2);
    line(ctx, x + 2, y + 14, x + 2, y + 14 + hh, alpha(p.paper, 0.45), 1.4);
    line(ctx, x + w + 2, y + 14, x + w + 2, y + 14 + hh, alpha(p.ink, 0.45), 1.4);
    // a brass pull, so each bay reads as a drawer
    disc(ctx, x + w / 2, y + 16 + hh * 0.32, 4.6, alpha(p.accentSoft, 0.9), p.ink, 1.4);
    line(ctx, x + w / 2 - 11, y + 16 + hh * 0.32, x + w / 2 + 11, y + 16 + hh * 0.32, alpha(p.accent, 0.7), 2);
  }
  fill(ctx, 0, y, 542, 9, alpha(p.accentSoft, 0.62));
  // the rail is a moulded length of timber, not a flat stripe
  grainBand(ctx, p, y + 1, y + 8, 34, 0.3);
  line(ctx, 0, y + 0.6, 542, y + 0.6, p.ink, 2);
  line(ctx, 0, y + 9, 542, y + 9, alpha(p.ink, 0.85), 1.6);
  for (let x = 12; x < 542; x += 24) line(ctx, x, y + 2, x, y + 7, alpha(p.ink, 0.22), 1);
  grainBand(ctx, p, y + 14, bottom - 4, 46, 0.16);
  // the toe of the counter: a shadowed kick board, so the base is never one flat band
  fill(ctx, 0, bottom - 13, 542, 13, alpha(p.ink, 0.18));
  line(ctx, 0, bottom - 13, 542, bottom - 13, alpha(p.ink, 0.5), 1.6);
  for (let x = 4; x < 542; x += 18) line(ctx, x, bottom - 12, x + 3, bottom - 1, alpha(p.ink, 0.16), 1);
  halftone(ctx, 0, y + 10, 542, bottom - y - 10, 6, p.ink, 0.1, 1);
}

/** The working front of a bench or counter: cabinets with their own pulls and grain. */
export function benchFront(ctx, p, y, bottom) {
  fill(ctx, 0, y, 542, bottom - y, alpha(p.soft, 0.5));
  fill(ctx, 0, y, 542, 10, alpha(p.deep, 0.95));
  line(ctx, 0, y + 0.6, 542, y + 0.6, p.ink, 2.2);
  line(ctx, 0, y + 10, 542, y + 10, alpha(p.ink, 0.85), 1.6);
  for (let x = 24; x < 542; x += 84) {
    rect(ctx, x, y + 18, 62, bottom - y - 32, alpha(p.deep, 0.7), alpha(p.ink, 0.5), 1.6);
    rect(ctx, x + 5, y + 23, 52, bottom - y - 44, alpha(p.paper, 0.16), alpha(p.ink, 0.3), 1);
    line(ctx, x + 1, y + 19, x + 61, y + 19, alpha(p.paper, 0.5), 1.6);
    line(ctx, x + 1, y + 17 + (bottom - y - 32), x + 61, y + 17 + (bottom - y - 32), alpha(p.ink, 0.45), 2);
    disc(ctx, x + 8, y + 26, 1.8, alpha(p.ink, 0.5));
    disc(ctx, x + 54, y + 26, 1.8, alpha(p.ink, 0.5));
    line(ctx, x + 6, y + 44, x + 56, y + 46, alpha(p.fibre, 0.3), 1.2);
    disc(ctx, x + 31, y + 30 + (bottom - y - 32) * 0.36, 3.4, alpha(p.accentSoft, 0.85), p.ink, 1.2);
  }
  for (let k = 0; k < 14; k += 1) {
    const kx = (k * 131) % 530;
    const ky = y + 22 + ((k * 37) % Math.max(6, bottom - y - 40));
    line(ctx, kx, ky, kx + 12, ky + 1, alpha(p.fibre, 0.22), 1);
  }
  grainBand(ctx, p, y + 1, y + 9, 30, 0.3);
  grainBand(ctx, p, y + 14, bottom - 2, 44, 0.18);
  fill(ctx, 0, bottom - 12, 542, 12, alpha(p.ink, 0.16));
  line(ctx, 0, bottom - 12, 542, bottom - 12, alpha(p.ink, 0.45), 1.6);
  for (let x = 4; x < 542; x += 18) line(ctx, x, bottom - 11, x + 3, bottom - 1, alpha(p.ink, 0.15), 1);
  halftone(ctx, 0, y + 10, 542, bottom - y - 10, 6, p.ink, 0.1, 1);
}

/** A framed picture on the wall; returns the painted area. */
export function framed(ctx, p, x, y, w, h) {
  rect(ctx, x, y, w, h, alpha(p.deep, 0.95), p.ink, 2.4);
  rect(ctx, x + 5, y + 5, w - 10, h - 10, null, alpha(p.ink, 0.55), 1.4);
  halftone(ctx, x + 2, y + 2, w - 4, 6, 4, p.ink, 0.12, 1);
  return { x: x + 8, y: y + 8, w: w - 16, h: h - 16 };
}
