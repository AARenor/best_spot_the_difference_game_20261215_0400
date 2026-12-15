// Painting one plate: the room's backdrop, then its props, each with the variant the run dealt it
// on the shifted plate and variant 0 on the original. Both plates go through this one function,
// which is what makes them near-identical by construction rather than by care.
//
// It also measures them: after a room is dealt, both printings are painted off-screen once and
// diffed, and each shift's ring is placed on the box its change really occupies. A hand-written
// coordinate can land near the change but not on it, or miss a change another prop paints over;
// measuring cannot, and a ring that sits on its own difference is the whole game.
import { box } from './paint.js';

export const PLATE = 628;
const DIFF_THRESHOLD = 42;

/**
 * @param ctx      a context already clipped to the plate's square
 * @param room     a built room (see rooms/index.js)
 * @param K        the room's palette key
 * @param shifted  true for the right-hand plate, which carries the shifts
 */
export function paintPlate(ctx, room, K, shifted) {
  room.def.backdrop(ctx, K);
  for (let i = 0; i < room.def.props.length; i++) {
    const prop = room.def.props[i];
    if (!prop.w || !prop.h) continue;
    const shift = shifted ? room.variantOf.get(i) : undefined;
    const variant = shift ? shift.variant : 0;
    ctx.save();
    prop.p(ctx, prop, K, variant);
    ctx.restore();
  }
  // The frame is painted after the props so nothing a prop draws can break the plate's edge.
  ctx.strokeStyle = K.ink;
  ctx.lineWidth = 8;
  ctx.rect(0, 0, PLATE, PLATE);
  ctx.stroke();
}

/** A soft vignette of the room's own ink, so the plate edge reads as a printed border. */
export function plateShade(ctx) {
  const g = ctx.createLinearGradient(0, PLATE - 90, 0, PLATE);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(43,33,24,0.16)');
  ctx.fillStyle = g;
  ctx.fillRect(0, PLATE - 90, PLATE, 90);
  box(ctx, 0, 0, PLATE, 0, null, null, 0, 0);
}

function blank() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = PLATE;
  canvas.height = PLATE;
  return canvas.getContext('2d', { willReadFrequently: true });
}

/**
 * The box each shift really occupies, in plate pixels. Two plates are painted and diffed, the
 * differing pixels are grouped to the prop whose box holds them, and each shift is annotated with
 * the box it covers. A shift whose change was painted over by a later prop measures empty, and the
 * caller drops it rather than leaving a difference in that nobody can see.
 */
export function measureShifts(room, K) {
  const a = blank();
  const b = blank();
  if (!a || !b) return;
  paintPlate(a, room, K, false);
  paintPlate(b, room, K, true);
  const da = a.getImageData(0, 0, PLATE, PLATE).data;
  const db = b.getImageData(0, 0, PLATE, PLATE).data;

  const boxes = new Map();
  for (let i = 0; i < room.def.props.length; i++) {
    if (room.variantOf.has(i)) boxes.set(i, { minX: PLATE, minY: PLATE, maxX: -1, maxY: -1, n: 0 });
  }
  if (boxes.size === 0) return;

  for (let y = 0; y < PLATE; y++) {
    for (let x = 0; x < PLATE; x++) {
      const k = (y * PLATE + x) * 4;
      const d = Math.abs(da[k] - db[k]) + Math.abs(da[k + 1] - db[k + 1]) + Math.abs(da[k + 2] - db[k + 2]);
      if (d <= DIFF_THRESHOLD) continue;
      for (let i = 0; i < room.def.props.length; i++) {
        const prop = room.def.props[i];
        const target = boxes.get(i);
        if (!target) continue;
        if (x < prop.x - 30 || x > prop.x + prop.w + 30 || y < prop.y - 40 || y > prop.y + prop.h + 40) continue;
        target.n++;
        if (x < target.minX) target.minX = x;
        if (x > target.maxX) target.maxX = x;
        if (y < target.minY) target.minY = y;
        if (y > target.maxY) target.maxY = y;
      }
    }
  }

  for (const diff of room.diffs) {
    const found = boxes.get(diff.prop);
    if (!found || found.n < 140) {
      diff.visible = false;
      continue;
    }
    diff.visible = true;
    diff.box = [found.minX, found.minY, found.maxX, found.maxY];
    diff.spot = [Math.round((found.minX + found.maxX) / 2), Math.round((found.minY + found.maxY) / 2)];
    diff.size = found.n;
  }
}
