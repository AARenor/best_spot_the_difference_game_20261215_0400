// Measuring each change off the prints: paint the plan, paint it again with one change applied, and
// turn the pixels that differ into an ellipse the player can hit. The rings the board draws are the
// boxes this module measures, so what the player sees is what the game accepts.

import { PANEL, PRINT_INSET } from './layout.js';
import { paintPlan } from './figures.js';

const DIFFERENT = 24; // summed channel difference above which a pixel counts as changed
const MARGIN = 11; // room left round the differing pixels, so a ring closes outside the change
const MIN_EXTENT = 30; // a ring never shrinks below this, or it stops reading on a shrunk sheet
const MAX_EXTENT = 148; // and never grows past this, so it cannot swallow the whole print

/** A deep copy of a plan, so patching one copy cannot leak into the next. */
function clonePlan(plan) {
  return JSON.parse(JSON.stringify(plan));
}

/** Paint a plan to an offscreen print and hand back its pixels. */
function renderPlan(plan) {
  const canvas = document.createElement('canvas');
  canvas.width = PANEL.w;
  canvas.height = PANEL.h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  paintPlan(ctx, plan);
  return ctx.getImageData(0, 0, PANEL.w, PANEL.h).data;
}

/** Compare two pixel buffers and describe where they differ. */
function diffPixels(before, after) {
  const width = PANEL.w;
  const height = PANEL.h;
  let ink = 0;
  let sumX = 0;
  let sumY = 0;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const at = (y * width + x) * 4;
      const change = Math.abs(after[at] - before[at])
        + Math.abs(after[at + 1] - before[at + 1])
        + Math.abs(after[at + 2] - before[at + 2])
        + Math.abs(after[at + 3] - before[at + 3]);
      if (change <= DIFFERENT) continue;
      ink += 1;
      sumX += x;
      sumY += y;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  return { ink, sumX, sumY, minX, minY, maxX, maxY };
}

/** Turn a pixel difference into the ring geometry the board and the hit test share. */
function ringFor(pixels, change, title) {
  if (!pixels.ink) throw new Error(`change ${change.id} paints nothing in ${title}`);
  const cx = pixels.sumX / pixels.ink;
  const cy = pixels.sumY / pixels.ink;
  let rx = Math.max(MIN_EXTENT, (pixels.maxX - pixels.minX + 1) / 2 + MARGIN);
  let ry = Math.max(MIN_EXTENT, (pixels.maxY - pixels.minY + 1) / 2 + MARGIN);
  // The ring must stay on the print: it may only reach as far as the print's inset edge.
  const roomX = Math.max(1, Math.min(cx - PRINT_INSET, PANEL.w - PRINT_INSET - cx));
  const roomY = Math.max(1, Math.min(cy - PRINT_INSET, PANEL.h - PRINT_INSET - cy));
  rx = Math.min(rx, roomX);
  ry = Math.min(ry, roomY);
  const shrink = Math.min(1, MAX_EXTENT / Math.max(rx, ry));
  rx *= shrink;
  ry *= shrink;
  return {
    box: { x0: pixels.minX, y0: pixels.minY, x1: pixels.maxX, y1: pixels.maxY },
    ink: pixels.ink,
    cx,
    cy,
    rx,
    ry,
    radius: Math.max(rx, ry),
  };
}

/**
 * Measure every change of a pass: number them in order and attach the ellipse each one paints, so
 * the board can ring it and the click can be tested against the same shape.
 */
export function measureChanges({ plan, changes, title, kicker }) {
  const before = renderPlan(plan);
  const measured = changes.map((change, index) => {
    const working = clonePlan(plan);
    change.patch(working);
    const after = renderPlan(working);
    return { ...change, number: index + 1, ...ringFor(diffPixels(before, after), change, title) };
  });
  return { plan, changes: measured, title, kicker };
}

/**
 * The nearest change whose ellipse (grown by `slack`) holds the point, or null. It is elliptical so
 * a click that lands just inside the ring the player sees always counts.
 */
export function changeAt(measured, x, y, slack = 12) {
  const list = Array.isArray(measured) ? measured : measured.changes;
  let best = null;
  let bestDistance = Infinity;
  for (const change of list) {
    const nx = (x - change.cx) / (change.rx + slack);
    const ny = (y - change.cy) / (change.ry + slack);
    if (nx * nx + ny * ny > 1) continue;
    const distance = (x - change.cx) ** 2 + (y - change.cy) ** 2;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = change;
    }
  }
  return best;
}
