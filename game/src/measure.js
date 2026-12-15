// Paints a room twice on offscreen canvases, pixel-diffs the plates, attributes every changed pixel
// to the shift prop whose box holds it (throwing if any pixel has no owner), and returns the shifts
// with their measured bounds plus the two plate canvases the renderer blits.

import { MEASURE, SCENE } from './config.js';
import { drawProp } from './props.js';

function paint(room, changed) {
  const canvas = document.createElement('canvas');
  canvas.width = SCENE;
  canvas.height = SCENE;
  const ctx = canvas.getContext('2d', { alpha: false });
  room.background(ctx, room.palette);
  for (const prop of room.props) {
    // A shift prop's box is its contract: nothing it draws may land outside it.
    if (prop.shift) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(prop.box.x, prop.box.y, prop.box.w, prop.box.h);
      ctx.clip();
    }
    drawProp(ctx, room.palette, prop, prop.shift && changed ? 1 : 0);
    if (prop.shift) ctx.restore();
  }
  return { canvas, ctx };
}

function owns(box, x, y) {
  return x >= box.x && y >= box.y && x < box.x + box.w && y < box.y + box.h;
}

export function measureRoom(room) {
  const a = paint(room, false);
  const b = paint(room, true);
  const left = a.ctx.getImageData(0, 0, SCENE, SCENE).data;
  const right = b.ctx.getImageData(0, 0, SCENE, SCENE).data;

  const shifts = room.props.filter((prop) => prop.shift);
  const boxes = shifts.map((prop) => ({ prop, x1: SCENE, y1: SCENE, x2: 0, y2: 0, n: 0 }));

  let stray = 0;
  let strayAt = null;
  for (let y = 0; y < SCENE; y++) {
    for (let x = 0; x < SCENE; x++) {
      const i = (y * SCENE + x) << 2;
      const d = Math.abs(left[i] - right[i]) + Math.abs(left[i + 1] - right[i + 1]) +
        Math.abs(left[i + 2] - right[i + 2]);
      if (d < MEASURE.threshold) continue;
      let hit = null;
      for (const entry of boxes) if (owns(entry.prop.box, x, y)) { hit = entry; break; }
      if (!hit) {
        stray++;
        strayAt ??= { x, y };
        continue;
      }
      hit.n++;
      if (x < hit.x1) hit.x1 = x;
      if (y < hit.y1) hit.y1 = y;
      if (x > hit.x2) hit.x2 = x;
      if (y > hit.y2) hit.y2 = y;
    }
  }
  if (stray) {
    throw new Error(`room ${room.meta.number}: ${stray} changed pixels have no owner prop (first at ${strayAt.x},${strayAt.y})`);
  }

  const found = boxes.map((entry) => {
    if (entry.n < MEASURE.minPixels) {
      throw new Error(`room ${room.meta.number}: ${entry.prop.kind} changes only ${entry.n} pixels, under ${MEASURE.minPixels}`);
    }
    const w = entry.x2 - entry.x1 + 1;
    const h = entry.y2 - entry.y1 + 1;
    return {
      kind: entry.prop.kind,
      x: entry.x1 + w / 2,
      y: entry.y1 + h / 2,
      box: { x: entry.x1, y: entry.y1, w, h },
      pixels: entry.n,
    };
  });
  if (found.length !== room.meta.count) {
    throw new Error(`room ${room.meta.number}: measured ${found.length} shifts, listed ${room.meta.count}`);
  }
  found.sort((p, q) => p.box.x - q.box.x || p.box.y - q.box.y);
  return { shifts: found, original: a.canvas, reprint: b.canvas };
}
