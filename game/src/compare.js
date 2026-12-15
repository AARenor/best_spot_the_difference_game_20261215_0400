// Every ring the game draws comes from here. Each plate is painted twice offscreen, once as authored
// and once with one change patched in, and the two plates are subtracted pixel by pixel: the pixels
// that moved give the change its centre, its box and the radius of its ring. So a ring can never miss
// the change it marks, and a change that paints nothing at all is refused at load instead of shipping
// as an unfindable difference.
import { PANEL } from './layout.js';
import { paintPlan } from './plan.js';

const THRESHOLD = 24;

function printContext() {
  const canvas = document.createElement('canvas');
  canvas.width = PANEL.w;
  canvas.height = PANEL.h;
  return canvas.getContext('2d', { willReadFrequently: true });
}

function pixels(ctx, plan) {
  ctx.clearRect(0, 0, PANEL.w, PANEL.h);
  ctx.save();
  try {
    paintPlan(ctx, plan);
  } finally {
    ctx.restore();
  }
  return ctx.getImageData(0, 0, PANEL.w, PANEL.h).data;
}

/** The centre, box and ring radius of one change, measured off the two prints' own pixels. */
function measureOne(original, changed) {
  let x0 = PANEL.w, y0 = PANEL.h, x1 = -1, y1 = -1;
  let weight = 0;
  for (let y = 0, i = 0; y < PANEL.h; y++) {
    for (let x = 0; x < PANEL.w; x++, i += 4) {
      const distance = Math.abs(original[i] - changed[i])
        + Math.abs(original[i + 1] - changed[i + 1])
        + Math.abs(original[i + 2] - changed[i + 2])
        + Math.abs(original[i + 3] - changed[i + 3]);
      if (distance <= THRESHOLD) continue;
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
      weight++;
    }
  }
  if (!weight) return null;
  const halfW = Math.max(0, x1 - x0) / 2;
  const halfH = Math.max(0, y1 - y0) / 2;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  // A ring sits on the change's own core, never on the whole span of a recoloured wall: a wide change
  // gets a ring over its middle, so the ring never swallows a third of the plate.
  const radius = Math.max(24, Math.min(56, Math.hypot(halfW, halfH) * 0.82 + 8));
  return { box: { x0, y0, x1, y1 }, weight, cx, cy, radius };
}

/** A plate with every change measured: `changes` carries a number, a centre and a ring radius each. */
export function measureChanges({ plan, changes }, title) {
  const original = pixels(printContext(), plan);
  const alternate = printContext();
  const measured = changes.map((change, index) => {
    const patched = structuredClone(plan);
    change.patch(patched);
    const spot = measureOne(original, pixels(alternate, patched));
    if (!spot) throw new Error(`change ${change.id} paints nothing in ${title}`);
    return { ...change, ...spot, number: index + 1 };
  });
  return { plan, changes: measured };
}

/** The change whose ring contains a point on the plate, or null. Re-clicking one costs nothing. */
export function changeAt(plate, x, y, slack = 10) {
  let nearest = null;
  let best = Infinity;
  for (const change of plate.changes) {
    const dx = x - change.cx;
    const dy = y - change.cy;
    const distance = dx * dx + dy * dy;
    const reach = change.radius + slack;
    if (distance <= reach * reach && distance < best) {
      nearest = change;
      best = distance;
    }
  }
  return nearest;
}
