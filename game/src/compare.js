// Measures where each change lives by printing the field twice offscreen and diffing the pixels.
//
// One plate is painted from the field's own plan, the other from a copy of that plan with a single
// change patched in. The pixels that moved give the change its box, its weight, its centroid and the
// radius every ring, pop and hint is drawn with, so the marks land on the change in both prints.

import { PANEL } from './layout.js';
import { paintPlan } from './plan.js';

const PLATE_W = PANEL.w;
const PLATE_H = PANEL.h;
// The summed |dR|+|dG|+|dB|+|dA| that counts as a changed pixel. Below this, antialiasing along an
// unmoved edge is noise, not a difference a player could see.
const PIXEL_SLACK = 24;

// OffscreenCanvas where the browser has it, a detached <canvas> otherwise. Both are asked to stay
// readable, because every plate is read back with getImageData.
function plateContext() {
  let canvas = null;
  try {
    if (typeof OffscreenCanvas === 'function') canvas = new OffscreenCanvas(PLATE_W, PLATE_H);
  } catch (error) {
    canvas = null;
  }
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.width = PLATE_W;
    canvas.height = PLATE_H;
  }
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('no 2d context for a ' + PLATE_W + 'x' + PLATE_H + ' plate');
  return ctx;
}

// A plan's items are plain records of numbers, strings, arrays and small objects, so a copy that owns
// its own items (and their arrays) is enough to keep a patch from reaching back into the field's plan.
function copyPlan(plan) {
  const copy = new Array(plan.length);
  for (let i = 0; i < plan.length; i++) {
    const item = plan[i];
    if (!item || typeof item !== 'object') {
      copy[i] = item;
      continue;
    }
    const clone = {};
    const keys = Object.keys(item);
    for (let k = 0; k < keys.length; k++) {
      const key = keys[k];
      const value = item[key];
      if (Array.isArray(value)) {
        const list = new Array(value.length);
        for (let e = 0; e < value.length; e++) {
          const entry = value[e];
          list[e] = entry && typeof entry === 'object' && !Array.isArray(entry) ? { ...entry } : entry;
        }
        clone[key] = list;
      } else if (value && typeof value === 'object') {
        clone[key] = { ...value };
      } else {
        clone[key] = value;
      }
    }
    copy[i] = clone;
  }
  return copy;
}

// The plate is reused for every change, and the painters in plan.js leave the context's mutable state
// (line caps, widths, alpha) as the last figure set it. A save/restore around the whole paint puts the
// context back exactly as it was found, so the second plate is painted from the same state as the
// first and nothing but the patched change can show up in the diff.
function printPlate(ctx, plan) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, PLATE_W, PLATE_H);
  paintPlan(ctx, plan);
  const data = ctx.getImageData(0, 0, PLATE_W, PLATE_H).data;
  ctx.restore();
  return data;
}

// Bounds, weight and centroid of the pixels where two reads disagree; null when nothing moved.
function diff(before, after) {
  let x0 = PLATE_W;
  let y0 = PLATE_H;
  let x1 = -1;
  let y1 = -1;
  let weight = 0;
  let sumX = 0;
  let sumY = 0;

  for (let y = 0, at = 0; y < PLATE_H; y++) {
    for (let x = 0; x < PLATE_W; x++, at += 4) {
      const delta = Math.abs(before[at] - after[at])
        + Math.abs(before[at + 1] - after[at + 1])
        + Math.abs(before[at + 2] - after[at + 2])
        + Math.abs(before[at + 3] - after[at + 3]);
      if (delta <= PIXEL_SLACK) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      weight += 1;
      sumX += x;
      sumY += y;
    }
  }

  if (weight === 0) return null;
  return { box: { x0, y0, x1, y1 }, weight, cx: sumX / weight, cy: sumY / weight };
}

export function measureChanges(scene, title) {
  if (!scene || !Array.isArray(scene.plan)) throw new Error('nothing to measure in ' + title);
  const plan = scene.plan;
  const changes = Array.isArray(scene.changes) ? scene.changes : [];
  const name = (typeof title === 'string' && title) || 'this field';

  const firstPlate = plateContext();
  const secondPlate = plateContext();
  const before = printPlate(firstPlate, plan);

  const measured = new Array(changes.length);
  for (let i = 0; i < changes.length; i++) {
    const change = changes[i];
    if (!change || typeof change.patch !== 'function') {
      throw new Error('change ' + (change && change.id) + ' has no patch in ' + name);
    }
    const variant = copyPlan(plan);
    const patched = change.patch(variant);
    const after = printPlate(secondPlate, Array.isArray(patched) ? patched : variant);
    const spot = diff(before, after);
    if (!spot) throw new Error('change ' + change.id + ' paints nothing in ' + name);

    // The farthest corner combines the farthest edge along each axis.
    const dx = Math.max(spot.cx - spot.box.x0, spot.box.x1 - spot.cx);
    const dy = Math.max(spot.cy - spot.box.y0, spot.box.y1 - spot.cy);
    measured[i] = {
      ...change,
      number: i + 1,
      box: spot.box,
      weight: spot.weight,
      cx: spot.cx,
      cy: spot.cy,
      radius: Math.max(20, Math.min(150, Math.hypot(dx, dy) + 7)),
    };
  }

  return { plan, changes: measured };
}

// The change nearest the point, as long as the point is inside its reach: the first press that lands
// between two rings belongs to the one it is closest to.
export function changeAt(measured, x, y, slack = 10) {
  const list = Array.isArray(measured)
    ? measured
    : measured && Array.isArray(measured.changes)
      ? measured.changes
      : [];
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  let best = null;
  let bestDistance = Infinity;
  for (let i = 0; i < list.length; i++) {
    const change = list[i];
    if (!change) continue;
    const dx = x - change.cx;
    const dy = y - change.cy;
    const distance = Math.hypot(dx, dy);
    if (distance > change.radius + slack) continue;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = change;
    }
  }
  return best;
}
