// The measuring pass: paint the room twice, subtract one plate from the other, and group the pixels
// that differ into the spots a marker has to cover. Nothing guesses where a change is: the ring is
// drawn around the pixels that actually moved, so a mark can never sit beside the shift it marks.
import { SCENE } from './config.js';
import { drawRoom } from './paint.js';

/** How far apart two colours must be before a pixel counts as changed, and the least a change may cover. */
const COLOUR_THRESHOLD = 40;
const LEAST_PIXELS = 70;
/** Boxes closer than this belong to one change (a recoloured panel is split by its own ink lines). */
const MERGE_GAP = 16;

function plate(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/** The pixels of `after` that differ from `before`, as one byte per pixel. */
function difference(before, after) {
  const mask = new Uint8Array(before.length / 4);
  let changed = 0;
  for (let index = 0; index < mask.length; index += 1) {
    const at = index * 4;
    const red = Math.abs(before[at] - after[at]);
    const green = Math.abs(before[at + 1] - after[at + 1]);
    const blue = Math.abs(before[at + 2] - after[at + 2]);
    if (red + green + blue > COLOUR_THRESHOLD) {
      mask[index] = 1;
      changed += 1;
    }
  }
  return { mask, changed };
}

/** Every blob of set pixels: a flood fill with an explicit stack, so a tall room cannot blow the call stack. */
function blobs(mask, width, height) {
  const seen = new Uint8Array(mask.length);
  const stack = new Int32Array(mask.length);
  const found = [];
  for (let start = 0; start < mask.length; start += 1) {
    if (mask[start] === 0 || seen[start] === 1) continue;
    let top = 0;
    stack[top] = start;
    top += 1;
    seen[start] = 1;
    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    let count = 0;
    while (top > 0) {
      top -= 1;
      const index = stack[top];
      const x = index % width;
      const y = (index - x) / width;
      count += 1;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      if (x > 0 && mask[index - 1] === 1 && seen[index - 1] === 0) {
        seen[index - 1] = 1;
        stack[top] = index - 1;
        top += 1;
      }
      if (x < width - 1 && mask[index + 1] === 1 && seen[index + 1] === 0) {
        seen[index + 1] = 1;
        stack[top] = index + 1;
        top += 1;
      }
      if (y > 0 && mask[index - width] === 1 && seen[index - width] === 0) {
        seen[index - width] = 1;
        stack[top] = index - width;
        top += 1;
      }
      if (y < height - 1 && mask[index + width] === 1 && seen[index + width] === 0) {
        seen[index + width] = 1;
        stack[top] = index + width;
        top += 1;
      }
    }
    if (count >= LEAST_PIXELS) {
      found.push({ x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1, pixels: count });
    }
  }
  return found;
}

/** Two boxes closer than MERGE_GAP on both axes are one change. */
function apart(a, b) {
  const gapX = Math.max(0, Math.max(a.x, b.x) - Math.min(a.x + a.w, b.x + b.w));
  const gapY = Math.max(0, Math.max(a.y, b.y) - Math.min(a.y + a.h, b.y + b.h));
  return gapX > MERGE_GAP || gapY > MERGE_GAP;
}

function merge(boxes) {
  const held = boxes.slice();
  let joined = true;
  while (joined) {
    joined = false;
    for (let a = 0; a < held.length && !joined; a += 1) {
      for (let b = a + 1; b < held.length; b += 1) {
        if (apart(held[a], held[b])) continue;
        const first = held[a];
        const second = held[b];
        const x = Math.min(first.x, second.x);
        const y = Math.min(first.y, second.y);
        held[a] = {
          x,
          y,
          w: Math.max(first.x + first.w, second.x + second.w) - x,
          h: Math.max(first.y + first.h, second.y + second.h) - y,
          pixels: first.pixels + second.pixels,
        };
        held.splice(b, 1);
        joined = true;
        break;
      }
    }
  }
  return held;
}

/**
 * Paint the room before and after its shifts and return one spot per change: where it is, how big,
 * and the centre its ring goes round. `draw` paints a room into a 2D context.
 */
export function measureChanges(before, after) {
  const width = SCENE.width;
  const height = SCENE.height;
  const first = plate(width, height);
  const second = plate(width, height);
  drawRoom(first.getContext('2d'), before);
  drawRoom(second.getContext('2d'), after);
  const left = first.getContext('2d').getImageData(0, 0, width, height).data;
  const right = second.getContext('2d').getImageData(0, 0, width, height).data;
  const { mask } = difference(left, right);
  const spots = merge(blobs(mask, width, height));
  return spots.map((spot) => ({
    x: spot.x,
    y: spot.y,
    w: spot.w,
    h: spot.h,
    pixels: spot.pixels,
    cx: spot.x + spot.w / 2,
    cy: spot.y + spot.h / 2,
    // A ring big enough to hold its change but never so big it swallows its neighbours on the plate.
    reach: Math.min(30, Math.max(20, Math.max(spot.w, spot.h) / 2 + 7)),
  }));
}
