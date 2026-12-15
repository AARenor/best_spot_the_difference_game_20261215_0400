import { DIFF_THRESHOLD, INK, MIN_CHANGED_PIXELS, MIN_SHIFT_SPACING, PLATE_RIM, PLATE_SIZE } from './config.js';

export function printProps(ctx, palette, props, editions) {
  for (const { id, art, box } of props) art(ctx, palette, box, editions?.[id] ?? 0);
}

export function printPlate(ctx, palette, room, edition = 0) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PLATE_SIZE, PLATE_SIZE);
  ctx.clip();
  room.draw(ctx, edition === 1 ? room.editions : edition, palette);
  ctx.lineWidth = PLATE_RIM;
  ctx.lineJoin = 'miter';
  ctx.strokeStyle = INK;
  ctx.strokeRect(PLATE_RIM / 2, PLATE_RIM / 2, PLATE_SIZE - PLATE_RIM, PLATE_SIZE - PLATE_RIM);
  ctx.restore();
}

function pixelsFor(room, palette, edition) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = PLATE_SIZE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  printPlate(ctx, palette, room, edition);
  return ctx.getImageData(0, 0, PLATE_SIZE, PLATE_SIZE).data;
}

function contains(box, x, y, margin = 0) {
  return x >= box.x - margin && x < box.x + box.w + margin &&
    y >= box.y - margin && y < box.y + box.h + margin;
}

function chooseSpaced(shifts, count, from, chosen) {
  const needed = count - chosen.length;
  if (!needed) return true;
  for (let i = from; i <= shifts.length - needed; i++) {
    const shift = shifts[i];
    if (chosen.some(other => (shift.x - other.x) ** 2 + (shift.y - other.y) ** 2 < MIN_SHIFT_SPACING ** 2)) continue;
    chosen.push(shift);
    if (chooseSpaced(shifts, count, i + 1, chosen)) return true;
    chosen.pop();
  }
  return false;
}

export function measureShifts(room, palette) {
  // Edition insertion order is the shuffled deal order, not the room's paint order.
  const samples = Object.keys(room.editions).map(id => {
    const prop = room.props.find(item => item.id === id);
    return { prop, pixels: 0, outsidePixels: 0, x0: PLATE_SIZE, y0: PLATE_SIZE, x1: -1, y1: -1 };
  });
  if (!samples.length) return [];
  const left = pixelsFor(room, palette, 0);
  const right = pixelsFor(room, palette, 1);
  const margin = 2;
  let unattributed = 0;
  for (let y = 0, i = 0; y < PLATE_SIZE; y++) {
    for (let x = 0; x < PLATE_SIZE; x++, i += 4) {
      const diff = Math.abs(left[i] - right[i]) + Math.abs(left[i + 1] - right[i + 1]) + Math.abs(left[i + 2] - right[i + 2]);
      if (diff <= DIFF_THRESHOLD) continue;
      let sample = samples.find(item => contains(item.prop.box, x, y));
      if (!sample) {
        sample = samples.find(item => contains(item.prop.box, x, y, margin));
        if (!sample) {
          unattributed++;
          continue;
        }
        sample.outsidePixels++;
      }
      sample.pixels++;
      sample.x0 = Math.min(sample.x0, x);
      sample.x1 = Math.max(sample.x1, x);
      sample.y0 = Math.min(sample.y0, y);
      sample.y1 = Math.max(sample.y1, y);
    }
  }
  if (unattributed) throw new Error(`${room.name}: ${unattributed} changed pixels outside the prop pool`);

  const candidates = [];
  for (const { prop, pixels, outsidePixels, x0, y0, x1, y1 } of samples) {
    if (pixels < MIN_CHANGED_PIXELS || outsidePixels) continue;
    const bounds = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    candidates.push({ id: prop.id, type: prop.type, propBox: prop.box, variant: room.editions[prop.id],
      pixels, outsidePixels, bounds, x: x0 + bounds.w / 2, y: y0 + bounds.h / 2 });
  }
  const chosen = [];
  for (let count = Math.min(room.count, candidates.length); count > 0; count--) {
    if (chooseSpaced(candidates, count, 0, chosen)) break;
  }
  return chosen;
}
