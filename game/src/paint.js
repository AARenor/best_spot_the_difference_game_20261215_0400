// The painter of one plate: the room's own background, then every prop it still holds, in the order
// the room lists them, so a prop painted last covers what stands behind it.
import { PALETTES, SCENE } from './config.js';
import { drawItem } from './props.js';

/** Draw a whole printing: background, then each prop that has not been taken away. */
export function drawRoom(ctx, room) {
  const palette = PALETTES[room.palette];
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, SCENE.width, SCENE.height);
  ctx.clip();
  room.background(ctx, palette);
  for (const item of room.items) {
    if (item.hidden) continue;
    drawItem(ctx, item, palette);
  }
  ctx.restore();
}
