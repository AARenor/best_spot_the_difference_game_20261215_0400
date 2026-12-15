import { PANEL } from './layout.js';
import { paintPlan } from './plan.js';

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

export function measureChanges({ plan, changes }, title) {
  const original = pixels(printContext(), plan);
  const alternate = printContext();
  const measured = changes.map((change, index) => {
    const patched = structuredClone(plan);
    change.patch(patched);
    const changed = pixels(alternate, patched);
    let x0 = PANEL.w, y0 = PANEL.h, x1 = -1, y1 = -1;
    let weight = 0, sumX = 0, sumY = 0;
    for (let y = 0, i = 0; y < PANEL.h; y++) {
      for (let x = 0; x < PANEL.w; x++, i += 4) {
        const distance = Math.abs(original[i] - changed[i])
          + Math.abs(original[i + 1] - changed[i + 1])
          + Math.abs(original[i + 2] - changed[i + 2])
          + Math.abs(original[i + 3] - changed[i + 3]);
        if (distance <= 24) continue;
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
        weight++;
        sumX += x;
        sumY += y;
      }
    }
    if (!weight) throw new Error('change ' + change.id + ' paints nothing in ' + title);
    const cx = sumX / weight;
    const cy = sumY / weight;
    const farX = Math.max(cx - x0, x1 - cx);
    const farY = Math.max(cy - y0, y1 - cy);
    const radius = Math.max(20, Math.min(150, Math.hypot(farX, farY) + 7));
    return { ...change, number: index + 1, box: { x0, y0, x1, y1 }, weight, cx, cy, radius };
  });
  return { plan, changes: measured };
}

export function changeAt(measured, x, y, slack = 10) {
  let nearest = null;
  let best = Infinity;
  for (const change of measured.changes ?? measured) {
    const dx = x - change.cx;
    const dy = y - change.cy;
    const distance = dx * dx + dy * dy;
    const reach = change.radius + slack;
    if (reach >= 0 && distance <= reach * reach && distance < best) {
      nearest = change;
      best = distance;
    }
  }
  return nearest;
}
