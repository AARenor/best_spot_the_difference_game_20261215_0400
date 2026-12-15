// Painting one plate: the room's backdrop, then its props, each with the variant the run dealt it
// on the shifted plate and variant 0 on the original. Both plates go through this one function,
// which is what makes them near-identical by construction rather than by care.
import { box } from './paint.js';

export const PLATE = 628;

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
  ctx.strokeRect(0, 0, PLATE, PLATE);
}

/** A soft vignette of the room's own ink, so the plate edge reads as a printed border. */
export function plateShade(ctx, K) {
  const g = ctx.createLinearGradient(0, PLATE - 90, 0, PLATE);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(43,33,24,0.16)');
  ctx.fillStyle = g;
  ctx.fillRect(0, PLATE - 90, PLATE, 90);
  box(ctx, 0, 0, PLATE, 0, null, null, 0, 0);
}
