// Measuring the plates: paint the field once, then paint it again per change
// and diff the pixels, so the game knows where each change sits, how big it is
// and which change a click is nearest to.

import { PANEL } from './layout.js';
import { paintPlan } from './plan.js';

const THRESHOLD = 24; // summed |RGBA| difference that counts as "changed"
const PAD = 7; // breathing room around the diffed box
const MIN_RADIUS = 20;
const MAX_RADIUS = 150;

function clamp(value, low, high) {
  if (value < low) return low;
  if (value > high) return high;
  return value;
}

// A 538x520 offscreen surface that can be read back cheaply.
function surface() {
  const w = PANEL.w;
  const h = PANEL.h;
  if (typeof OffscreenCanvas === 'function') {
    try {
      const canvas = new OffscreenCanvas(w, h);
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) return ctx;
    } catch (error) {
      // fall through to a DOM canvas
    }
  }
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (ctx) return ctx;
  }
  throw new Error('no 2d context for a ' + w + 'x' + h + ' plate');
}

function cloneValue(value) {
  if (Array.isArray(value)) {
    const out = new Array(value.length);
    for (let i = 0; i < value.length; i++) out[i] = cloneValue(value[i]);
    return out;
  }
  if (value && typeof value === 'object') {
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) return value;
    const out = {};
    const keys = Object.keys(value);
    for (let i = 0; i < keys.length; i++) out[keys[i]] = cloneValue(value[keys[i]]);
    return out;
  }
  return value;
}

// Every item, and everything hanging off it, is copied: a patch that reaches
// into a skin array or a stop list cannot leak back into the pristine plan.
function clonePlan(plan) {
  const out = new Array(plan.length);
  for (let i = 0; i < plan.length; i++) out[i] = cloneValue(plan[i]);
  return out;
}

function paint(ctx, plan) {
  // A painter may leave alpha, a dash or a shadow behind; both plates start clean.
  ctx.save();
  if (typeof ctx.setTransform === 'function') ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, PANEL.w, PANEL.h);
  paintPlan(ctx, plan);
  ctx.restore();
}

// The bounds, weight and centroid of the pixels where two reads disagree.
function diff(before, after) {
  const w = PANEL.w;
  const h = PANEL.h;
  let weight = 0;
  let sx = 0;
  let sy = 0;
  let x0 = w;
  let y0 = h;
  let x1 = -1;
  let y1 = -1;

  for (let y = 0; y < h; y++) {
    let at = y * w * 4;
    for (let x = 0; x < w; x++, at += 4) {
      const delta =
        Math.abs(before[at] - after[at]) +
        Math.abs(before[at + 1] - after[at + 1]) +
        Math.abs(before[at + 2] - after[at + 2]) +
        Math.abs(before[at + 3] - after[at + 3]);
      if (delta <= THRESHOLD) continue;
      weight += 1;
      sx += x;
      sy += y;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }

  if (weight === 0) return null;

  const cx = sx / weight;
  const cy = sy / weight;
  const corners = [
    [x0, y0],
    [x1, y0],
    [x0, y1],
    [x1, y1],
  ];
  let reach = 0;
  for (let i = 0; i < corners.length; i++) {
    const dx = corners[i][0] - cx;
    const dy = corners[i][1] - cy;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance > reach) reach = distance;
  }

  return {
    box: { x0, y0, x1, y1 },
    weight,
    cx,
    cy,
    radius: clamp(reach + PAD, MIN_RADIUS, MAX_RADIUS),
  };
}

export function measureChanges(scene, title) {
  if (!scene || !Array.isArray(scene.plan)) throw new Error('nothing to measure in ' + title);
  const changes = Array.isArray(scene.changes) ? scene.changes : [];
  const plateA = surface();
  const plateB = surface();

  paint(plateA, scene.plan);
  const before = plateA.getImageData(0, 0, PANEL.w, PANEL.h).data;

  const measured = [];
  for (let i = 0; i < changes.length; i++) {
    const change = changes[i];
    if (!change || typeof change.patch !== 'function') {
      throw new Error('change ' + (change && change.id) + ' has no patch in ' + title);
    }
    const patched = clonePlan(scene.plan);
    change.patch(patched);
    paint(plateB, patched);
    const after = plateB.getImageData(0, 0, PANEL.w, PANEL.h).data;
    const spot = diff(before, after);
    if (!spot) throw new Error('change ' + change.id + ' paints nothing in ' + title);
    measured.push({
      ...change,
      id: change.id,
      label: change.label,
      number: i + 1,
      box: spot.box,
      weight: spot.weight,
      cx: spot.cx,
      cy: spot.cy,
      radius: spot.radius,
    });
  }

  return { plan: scene.plan, changes: measured };
}

// The change nearest the point, as long as the point is inside its reach.
export function changeAt(measured, x, y, slack = 10) {
  const list = Array.isArray(measured)
    ? measured
    : measured && Array.isArray(measured.changes)
      ? measured.changes
      : [];
  let best = null;
  let bestDistance = Infinity;
  for (let i = 0; i < list.length; i++) {
    const change = list[i];
    if (!change) continue;
    const dx = x - change.cx;
    const dy = y - change.cy;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance > change.radius + slack) continue;
    if (distance < bestDistance) {
      best = change;
      bestDistance = distance;
    }
  }
  return best;
}
