// Measures where a change sits, instead of typing its coordinates: the plan is painted twice on
// scratch canvases, once as the first print and once with that one change applied, and the pixels
// that differ give the box, the weight and the centre every ring, chip and hint is drawn from.
import { paintPlan } from './plan.js';

const SCRATCH = { w: 538, h: 520 };

function scratch() {
  const canvas = document.createElement('canvas');
  canvas.width = SCRATCH.w;
  canvas.height = SCRATCH.h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

function pixelsOf(ctx) {
  return ctx.getImageData(0, 0, SCRATCH.w, SCRATCH.h).data;
}

/** The pixels that differ between two paint calls of the same plan. */
function diffBox(a, b) {
  let x0 = SCRATCH.w;
  let y0 = SCRATCH.h;
  let x1 = -1;
  let y1 = -1;
  let weight = 0;
  let sx = 0;
  let sy = 0;
  for (let y = 0; y < SCRATCH.h; y++) {
    for (let x = 0; x < SCRATCH.w; x++) {
      const i = (y * SCRATCH.w + x) * 4;
      const d =
        Math.abs(a[i] - b[i]) +
        Math.abs(a[i + 1] - b[i + 1]) +
        Math.abs(a[i + 2] - b[i + 2]) +
        Math.abs(a[i + 3] - b[i + 3]);
      if (d < 24) continue;
      weight += 1;
      sx += x;
      sy += y;
      if (x < x0) x0 = x;
      if (y < y0) y0 = y;
      if (x > x1) x1 = x;
      if (y > y1) y1 = y;
    }
  }
  if (x1 < 0) return null;
  return { x0, y0, x1, y1, weight, cx: sx / weight, cy: sy / weight };
}

/**
 * The plan painted as the first print, and for every change the box it moves, its centre and the
 * radius that covers it from that centre. Changes that paint nothing are reported as a fault, since
 * a change the player cannot see is not a fair one.
 */
export function measureChanges(scene, title = 'this field') {
  const base = scratch();
  const alt = scratch();
  paintPlan(base.ctx, scene.plan);
  const basePixels = pixelsOf(base.ctx);
  const measured = scene.changes.map((change, index) => {
    const patched = scene.plan.map((item) => ({ ...item }));
    change.patch(patched);
    alt.ctx.clearRect(0, 0, SCRATCH.w, SCRATCH.h);
    paintPlan(alt.ctx, patched);
    const box = diffBox(basePixels, pixelsOf(alt.ctx));
    if (box === null) throw new Error(`change ${change.id} paints nothing in ${title}`);
    const reach = Math.max(
      Math.hypot(box.x0 - box.cx, box.y0 - box.cy),
      Math.hypot(box.x1 - box.cx, box.y0 - box.cy),
      Math.hypot(box.x0 - box.cx, box.y1 - box.cy),
      Math.hypot(box.x1 - box.cx, box.y1 - box.cy),
    );
    return {
      id: change.id,
      number: index + 1,
      label: change.label,
      cx: box.cx,
      cy: box.cy,
      box,
      radius: Math.max(20, Math.min(150, reach + 7)),
      weight: box.weight,
    };
  });
  return { plan: scene.plan, changes: measured };
}

/** Whether a click at panel coordinates lands on a measured change, nearest first. */
export function changeAt(measured, x, y, slack = 10) {
  let best = null;
  for (const change of measured.changes) {
    const d = Math.hypot(change.cx - x, change.cy - y);
    if (d <= change.radius + slack && (best === null || d < best.d)) best = { change, d };
  }
  return best === null ? null : best.change;
}
