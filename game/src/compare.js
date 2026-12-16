// Measuring a change off the two prints. Painting both prints offscreen and diffing them pixel by
// pixel is what tells the board where each change actually landed: its ink box, its centre of mass
// and an ellipse that holds it, so a ring sits on the change in both pictures instead of on a number
// typed in by hand. A change that paints nothing throws, which is how a patch that forgot to edit
// the plan is caught before the game ships.
import { PANEL, PRINT_INSET } from './layout.js';
import { paintPlan } from './figures.js';

/** A blank print-sized canvas, read back often, so it is created with the faster readback hint. */
function printSurface() {
  const canvas = document.createElement('canvas');
  canvas.width = PANEL.w;
  canvas.height = PANEL.h;
  return canvas.getContext('2d', { willReadFrequently: true });
}

function readPixels(ctx, plan) {
  ctx.clearRect(0, 0, PANEL.w, PANEL.h);
  ctx.save();
  try {
    paintPlan(ctx, plan);
  } finally {
    ctx.restore();
  }
  return ctx.getImageData(0, 0, PANEL.w, PANEL.h).data;
}

/** How far apart two pixels are, summed over the four channels; 0 is identical. */
function pixelDistance(a, b) {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) + Math.abs(a[3] - b[3]);
}

/** The box, ink weight and centre of every pixel that differs between the two prints. */
function diffBox(original, changed) {
  let x0 = PANEL.w;
  let y0 = PANEL.h;
  let x1 = -1;
  let y1 = -1;
  let weight = 0;
  let sumX = 0;
  let sumY = 0;
  for (let y = 0, i = 0; y < PANEL.h; y += 1) {
    for (let x = 0; x < PANEL.w; x += 1, i += 4) {
      if (pixelDistance(original.subarray(i, i + 4), changed.subarray(i, i + 4)) <= 24) continue;
      if (x < x0) x0 = x;
      if (y < y0) y0 = y;
      if (x > x1) x1 = x;
      if (y > y1) y1 = y;
      weight += 1;
      sumX += x;
      sumY += y;
    }
  }
  return { x0, y0, x1, y1, weight, cx: sumX / Math.max(1, weight), cy: sumY / Math.max(1, weight) };
}

/**
 * The ellipse that holds a diff box: half the box, plus a margin, never thinner than the readable
 * floor and never wider than the room the print leaves around the change's centre.
 */
function ringFor(box) {
  const margin = 11;
  const floor = 30;
  let rx = Math.max(floor, (box.x1 - box.x0) / 2 + margin);
  let ry = Math.max(floor, (box.y1 - box.y0) / 2 + margin);
  const roomX = Math.max(floor, Math.min(box.cx - PRINT_INSET, PANEL.w - PRINT_INSET - box.cx));
  const roomY = Math.max(floor, Math.min(box.cy - PRINT_INSET, PANEL.h - PRINT_INSET - box.cy));
  if (rx > roomX) rx = roomX;
  if (ry > roomY) ry = roomY;
  const cap = 148;
  const shrink = Math.min(1, cap / Math.max(rx, ry));
  return { rx: Math.max(floor, rx * shrink), ry: Math.max(floor, ry * shrink) };
}

/**
 * Measure every change of a pass: paint the plan, then paint the plan with that one change's patch
 * applied, and keep where the two differ.
 */
export function measureChanges({ plan, changes, title, kicker }) {
  const surface = printSurface();
  const alternate = printSurface();
  const original = readPixels(surface, plan);
  const measured = changes.map((change, index) => {
    const patched = structuredClone(plan);
    change.patch(patched);
    const box = diffBox(original, readPixels(alternate, patched));
    if (!box.weight) throw new Error(`change ${change.id} paints nothing in ${title}`);
    const { rx, ry } = ringFor(box);
    return {
      ...change,
      number: index + 1,
      box: { x0: box.x0, y0: box.y0, x1: box.x1, y1: box.y1 },
      ink: box.weight,
      cx: box.cx,
      cy: box.cy,
      rx,
      ry,
      radius: Math.max(rx, ry),
    };
  });
  return { plan, changes: measured, title, kicker };
}

/**
 * The change under a point in a print, if any: the nearest one whose ring the point falls inside.
 * The test is elliptical, so it follows the mark the player can see.
 */
export function changeAt(measured, x, y, slack = 12) {
  let nearest = null;
  let best = Infinity;
  for (const change of measured.changes ?? measured) {
    const dx = (x - change.cx) / (change.rx + slack);
    const dy = (y - change.cy) / (change.ry + slack);
    const reach = dx * dx + dy * dy;
    if (reach <= 1 && reach < best) {
      nearest = change;
      best = reach;
    }
  }
  return nearest;
}
