// Job: paint each room twice offscreen, diff the pixels, and attribute every changed pixel to a prop.
import { LAYOUT } from './theme.js';
import { buildRooms } from './places.js';

const THRESHOLD = 14;

function paintRoom(room, variant) {
  const canvas = document.createElement('canvas');
  canvas.width = LAYOUT.scene;
  canvas.height = LAYOUT.scene;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.save();
  room.pal.back(ctx, room.pal.light);
  ctx.restore();
  for (const p of room.props) p.draw(ctx, room.pal, p.box, p.change ? variant : 0);
  return { canvas, ctx };
}

function diffOf(a, b) {
  const da = a.ctx.getImageData(0, 0, a.canvas.width, a.canvas.height).data;
  const db = b.ctx.getImageData(0, 0, b.canvas.width, b.canvas.height).data;
  const mask = new Uint8Array(a.canvas.width * a.canvas.height);
  let total = 0;
  for (let i = 0, p = 0; i < da.length; i += 4, p += 1) {
    const d = Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]);
    if (d > THRESHOLD) {
      mask[p] = 1;
      total += 1;
    }
  }
  return { mask, total };
}

export function buildProbe(seed) {
  const rooms = buildRooms(seed);
  const out = rooms.map((room) => {
    const left = paintRoom(room, 0);
    const right = paintRoom(room, 1);
    const { mask, total } = diffOf(left, right);
    const w = LAYOUT.scene;
    const shifts = room.props.filter((p) => p.change).map((p) => ({
      id: p.id,
      kind: p.kind,
      box: { ...p.box },
      pixels: 0,
      bounds: { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity },
    }));
    let unowned = 0;
    for (let p = 0; p < mask.length; p += 1) {
      if (!mask[p]) continue;
      const x = p % w;
      const y = (p - x) / w;
      const owner = shifts.find((s) => (
        x >= s.box.x && x < s.box.x + s.box.w && y >= s.box.y && y < s.box.y + s.box.h
      ));
      if (!owner) {
        unowned += 1;
        continue;
      }
      owner.pixels += 1;
      if (x < owner.bounds.x0) owner.bounds.x0 = x;
      if (y < owner.bounds.y0) owner.bounds.y0 = y;
      if (x > owner.bounds.x1) owner.bounds.x1 = x;
      if (y > owner.bounds.y1) owner.bounds.y1 = y;
    }
    if (unowned > 0) throw new Error(`${room.name}: ${unowned} changed pixels have no owner prop`);
    const want = room.meta.count;
    if (shifts.length !== want) throw new Error(`${room.name}: ${shifts.length} shifts, want ${want}`);
    for (const s of shifts) {
      if (s.pixels < 140) throw new Error(`${room.name}/${s.kind}: only ${s.pixels} changed pixels`);
      s.bounds.w = s.bounds.x1 - s.bounds.x0 + 1;
      s.bounds.h = s.bounds.y1 - s.bounds.y0 + 1;
    }
    return { meta: room.meta, name: room.name, pal: room.pal, shifts, pixels: total, left, right };
  });
  return { rooms: out, seed };
}
