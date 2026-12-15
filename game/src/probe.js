// Prints each room twice and measures the pixels changed by each ornament.
import { place } from './places.js';
import { LAYOUT, RUN } from './theme.js';

export const contains = ({ x, y, w, h }, px, py, pad = 0) =>
  px >= x - pad && px < x + w + pad && py >= y - pad && py < y + h + pad;

export function probe(index, seed) {
  const room = place(index, seed);
  const size = LAYOUT.scene;
  const contexts = [0, 1].map(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
    ctx.lineJoin = ctx.lineCap = 'round';
    room.background(ctx);
    return ctx;
  });
  const props = room.props.map((prop) => prop.moves ? {
    ...prop, backdrop: contexts[0].getImageData(prop.x, prop.y, prop.w, prop.h),
  } : prop);
  const pixels = contexts.map((ctx, variant) => {
    for (const prop of props) prop.draw(ctx, room.palette, prop, variant);
    return ctx.getImageData(0, 0, size, size).data;
  });

  const bounds = props.map(() => ({ minX: size, minY: size, maxX: -1, maxY: -1, pixels: 0 }));
  const [a, b] = pixels;
  for (let i = 0; i < a.length; i += 4) {
    if (Math.abs(a[i] - b[i]) <= RUN.threshold && Math.abs(a[i + 1] - b[i + 1]) <= RUN.threshold &&
      Math.abs(a[i + 2] - b[i + 2]) <= RUN.threshold) continue;
    const x = (i / 4) % size;
    const y = Math.floor(i / 4 / size);
    let owner = -1;
    for (const [j, prop] of props.entries()) {
      if (!contains(prop, x, y)) continue;
      if (owner !== -1) throw new Error(`Room ${index + 1}: two changes own ${x},${y}`);
      owner = j;
    }
    if (owner === -1) throw new Error(`Room ${index + 1}: no change owns ${x},${y}`);
    const found = bounds[owner];
    found.minX = Math.min(found.minX, x);
    found.minY = Math.min(found.minY, y);
    found.maxX = Math.max(found.maxX, x);
    found.maxY = Math.max(found.maxY, y);
    found.pixels++;
  }
  if (bounds.length !== room.count) throw new Error(`Room ${index + 1}: wrong change count`);
  const shifts = bounds.map(({ minX, minY, maxX, maxY, pixels: count }, i) => {
    const { id } = props[i];
    if (count < RUN.minPixels) throw new Error(`Room ${index + 1}: ${id} changes only ${count} pixels`);
    return { id, x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1, pixels: count };
  });
  return { name: room.name, set: room.set, shifts, plates: contexts.map((ctx) => ctx.canvas) };
}
