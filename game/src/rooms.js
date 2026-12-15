// The three rooms of the loft, each a wall, a floor, a window and a bench of props, with every prop
// on its own id so a shift can name exactly one of them. Nothing here knows a change exists: this is
// the printing every shift is measured against. Every prop is drawn inside the plate (604 by 580):
// the floor line is at 380, the bench stands on it, and nothing below 574 is placed.
import { SCENE } from './config.js';
import { box, disc, line, ring, shape } from './draw.js';

/** How far down the wall the boards start, and where the bench top stands. Shared by all three rooms. */
export const FLOOR_LINE = 380;

/** The wall with its boards, its panelling, its picture rail and the shadow where it meets the floor. */
function room(ctx, palette) {
  const w = SCENE.width;
  const h = SCENE.height;
  box(ctx, 0, 0, w, FLOOR_LINE, palette.wall, 0);
  // Two vertical panel joints and a dado rail: a workshop wall is boarded, not a flat field of colour.
  for (const fx of [0.34, 0.68]) {
    line(ctx, w * fx, 9, w * fx, FLOOR_LINE - 15, palette.wallInk, 3);
    line(ctx, w * fx + 4, 9, w * fx + 4, FLOOR_LINE - 15, palette.plate, 2);
  }
  box(ctx, 0, 108, w, 7, palette.wood, 2);
  line(ctx, 0, 112, w, 112, palette.woodInk, 1.5);
  // Paint wear along the top of the wall and the soft shade under the rail: two flat washes, no noise.
  ctx.save();
  ctx.globalAlpha = 0.1;
  box(ctx, 0, 9, w, 30, palette.wallInk, 0);
  box(ctx, 0, 115, w, 14, '#2b2430', 0);
  ctx.restore();
  box(ctx, 0, FLOOR_LINE, w, h - FLOOR_LINE, palette.floor, 0);
  for (let index = 0; index < 7; index += 1) {
    const x = (w / 7) * index;
    line(ctx, x, FLOOR_LINE, x - 26, h, palette.floorInk, 2);
    // Each board keeps a lighter strip along one edge and a nail at its head.
    line(ctx, x + 5, FLOOR_LINE + 6, x - 21, h, palette.wood, 3);
    disc(ctx, x - 6, FLOOR_LINE + 24, 2.2, palette.floorInk, 0);
  }
  // The dark band where the boards meet the wall, which lifts every prop that stands there.
  ctx.save();
  ctx.globalAlpha = 0.18;
  box(ctx, 0, FLOOR_LINE + 4, w, 26, '#2b2430', 0);
  ctx.restore();
  line(ctx, 0, FLOOR_LINE, w, FLOOR_LINE, palette.floorInk, 4);
  box(ctx, 0, FLOOR_LINE - 15, w, 15, palette.wood, 3);
  line(ctx, 0, FLOOR_LINE - 8, w, FLOOR_LINE - 8, palette.woodInk, 2);
}

/** A row of pegs with a few tools hanging from it: the small clutter a working wall always carries. */
function pegs(ctx, palette, from, y, count) {
  const span = (SCENE.width - 60) / count;
  for (let index = 0; index < count; index += 1) {
    const x = from + index * span;
    disc(ctx, x, y, 4, palette.woodInk, 0);
    const kind = index % 3;
    if (kind === 0) {
      line(ctx, x, y + 4, x, y + 34, palette.woodInk, 4);
      box(ctx, x - 7, y + 32, 14, 16, palette.tones[1], 2, 2);
    } else if (kind === 1) {
      line(ctx, x, y + 4, x + 6, y + 40, palette.woodInk, 3);
      line(ctx, x + 6, y + 40, x + 1, y + 52, palette.woodInk, 3);
    } else {
      line(ctx, x, y + 4, x - 5, y + 30, palette.woodInk, 3);
      ring(ctx, x - 5, y + 38, 9, palette.woodInk, 3);
    }
  }
}

/** A hanging rail with two chains: the corner the finished kites dry in. */
function rail(ctx, palette, from, to, y) {
  line(ctx, from, y, to, y, palette.woodInk, 5);
  line(ctx, from, y - 2, to, y - 2, palette.wood, 2);
  line(ctx, from, y - 4, from, 0, palette.woodInk, 3);
  line(ctx, to, y - 4, to, 0, palette.woodInk, 3);
}

export const ROOMS = [
  {
    name: 'The Cutting Table',
    hour: '05:40',
    palette: 0,
    difficulty: 'QUIET',
    shifts: 4,
    background(ctx, palette) {
      room(ctx, palette);
      rail(ctx, palette, 30, 566, 42);
      // A shaft of early light falling across the boards.
      ctx.save();
      ctx.globalAlpha = 0.45;
      shape(ctx, [[352, 96], [500, 96], [566, 380], [420, 380]], palette.plate, 0);
      ctx.restore();
      box(ctx, 0, 0, SCENE.width, 9, palette.woodInk, 0);
    },
    items: [
      { id: 'window', kind: 'window', x: 356, y: 122, w: 204, h: 184, sunX: 0.66, sunY: 0.3 },
      { id: 'kite-a', kind: 'kite', x: 34, y: 58, w: 108, h: 186, tone: 0 },
      { id: 'kite-b', kind: 'kite', x: 158, y: 50, w: 112, h: 196, tone: 2 },
      { id: 'kite-c', kind: 'kite', x: 34, y: 258, w: 104, h: 106, tone: 3, tail: false },
      { id: 'tangle', kind: 'tangle', x: 290, y: 60, w: 62, h: 92, tone: 3 },
      { id: 'pattern', kind: 'pattern', x: 386, y: 316, w: 76, h: 92 },
      { id: 'pattern-b', kind: 'pattern', x: 480, y: 316, w: 70, h: 88 },
      { id: 'cloth', kind: 'cloth', x: 470, y: 122, w: 92, h: 96, tint: '#84945c' },
      { id: 'bench', kind: 'bench', x: 18, y: 370, w: 340, h: 76 },
      { id: 'spool-a', kind: 'spool', x: 44, y: 334, w: 92, h: 38, tone: 1 },
      { id: 'jar-a', kind: 'jar', x: 160, y: 306, w: 40, h: 66, tone: 1 },
      { id: 'jar-b', kind: 'jar', x: 208, y: 318, w: 34, h: 54, tone: 4 },
      { id: 'scissors', kind: 'scissors', x: 252, y: 332, w: 78, h: 40 },
      { id: 'brushes', kind: 'brushes', x: 292, y: 296, w: 60, h: 76, tint: '#b8503c' },
      { id: 'offcuts', kind: 'offcuts', x: 152, y: 292, w: 56, h: 82, tint: '#3f6f78' },
      { id: 'litter', kind: 'litter', x: 386, y: 424, w: 74, h: 46, count: 3 },
      { id: 'plant', kind: 'plant', x: 392, y: 452, w: 96, h: 116, tint: '#b8503c' },
      { id: 'stool', kind: 'stool', x: 508, y: 466, w: 82, h: 96 },
      { id: 'crate', kind: 'crate', x: 210, y: 468, w: 116, h: 100, tint: '#c99a5f' },
    ],
  },
  {
    name: 'The String Room',
    hour: '06:15',
    palette: 1,
    difficulty: 'BUSY',
    shifts: 6,
    background(ctx, palette) {
      room(ctx, palette);
      rail(ctx, palette, 24, 300, 52);
      // The board of pinned orders, drawn as one dark frame.
      box(ctx, 328, 62, 258, 232, palette.woodInk, 3, 3);
      box(ctx, 335, 69, 244, 218, palette.plate, 0);
    },
    items: [
      { id: 'kite-a', kind: 'kite', x: 32, y: 62, w: 104, h: 180, tone: 1 },
      { id: 'kite-b', kind: 'kite', x: 150, y: 70, w: 100, h: 168, tone: 2 },
      { id: 'shelf', kind: 'shelf', x: 24, y: 250, w: 252, h: 52 },
      { id: 'jar-a', kind: 'jar', x: 44, y: 196, w: 34, h: 56, tone: 4 },
      { id: 'jar-b', kind: 'jar', x: 92, y: 204, w: 30, h: 48, tone: 0 },
      { id: 'coil', kind: 'coil', x: 140, y: 206, w: 70, h: 46 },
      { id: 'mug', kind: 'mug', x: 220, y: 210, w: 40, h: 44, tint: '#b8503c' },
      { id: 'offcuts', kind: 'offcuts', x: 268, y: 178, w: 52, h: 74, tint: '#8d4a63' },
      { id: 'sketch', kind: 'sketch', x: 344, y: 82, w: 66, h: 86 },
      { id: 'sketch-b', kind: 'sketch', x: 434, y: 82, w: 66, h: 86 },
      { id: 'sketch-c', kind: 'sketch', x: 502, y: 188, w: 62, h: 84 },
      { id: 'sketch-d', kind: 'sketch', x: 344, y: 188, w: 66, h: 84 },
      { id: 'tangle', kind: 'tangle', x: 512, y: 74, w: 66, h: 96, tone: 0 },
      { id: 'bunting', kind: 'bunting', x: 330, y: 306, w: 244, h: 50, count: 6 },
      { id: 'bench', kind: 'bench', x: 20, y: 386, w: 380, h: 76 },
      { id: 'spool-a', kind: 'spool', x: 50, y: 350, w: 96, h: 36, tone: 2 },
      { id: 'spool-b', kind: 'spool', x: 168, y: 354, w: 84, h: 32, tone: 4 },
      { id: 'scissors', kind: 'scissors', x: 268, y: 346, w: 84, h: 40 },
      { id: 'litter', kind: 'litter', x: 352, y: 424, w: 66, h: 42, count: 3 },
      { id: 'ladder', kind: 'ladder', x: 470, y: 356, w: 90, h: 208 },
      { id: 'cloth', kind: 'cloth', x: 330, y: 470, w: 86, h: 92, tint: '#5f7a45' },
      { id: 'plant', kind: 'plant', x: 20, y: 476, w: 100, h: 98, tint: '#2f6b74' },
      { id: 'stool', kind: 'stool', x: 150, y: 486, w: 80, h: 88 },
      { id: 'crate', kind: 'crate', x: 240, y: 484, w: 80, h: 90, tint: '#c99a5f' },
    ],
  },
  {
    name: 'The Drying Wall',
    hour: '07:00',
    palette: 2,
    difficulty: 'TRICKY',
    shifts: 7,
    background(ctx, palette) {
      room(ctx, palette);
      rail(ctx, palette, 20, 584, 40);
      rail(ctx, palette, 24, 288, 278);
      box(ctx, 0, 0, SCENE.width, 9, palette.woodInk, 0);
    },
    items: [
      { id: 'kite-a', kind: 'kite', x: 30, y: 52, w: 96, h: 170, tone: 0 },
      { id: 'kite-b', kind: 'kite', x: 140, y: 58, w: 92, h: 164, tone: 3 },
      { id: 'kite-c', kind: 'kite', x: 248, y: 48, w: 100, h: 176, tone: 1 },
      { id: 'kite-d', kind: 'kite', x: 360, y: 56, w: 92, h: 168, tone: 2 },
      { id: 'kite-e', kind: 'kite', x: 470, y: 50, w: 90, h: 172, tone: 4 },
      { id: 'lantern-a', kind: 'lantern', x: 34, y: 282, w: 56, h: 92 },
      { id: 'lantern-b', kind: 'lantern', x: 118, y: 288, w: 54, h: 88 },
      { id: 'sign', kind: 'signboard', x: 194, y: 286, w: 170, h: 62, tint: '#dfbf8d', word: 'KITES' },
      { id: 'pattern', kind: 'pattern', x: 286, y: 250, w: 66, h: 88 },
      { id: 'window', kind: 'window', x: 392, y: 240, w: 152, h: 138, sunX: 0.4, sunY: 0.28 },
      { id: 'tangle', kind: 'tangle', x: 536, y: 240, w: 52, h: 106, tone: 1 },
      { id: 'bench', kind: 'bench', x: 22, y: 392, w: 318, h: 72 },
      { id: 'spool-a', kind: 'spool', x: 44, y: 356, w: 92, h: 36, tone: 2 },
      { id: 'jar-a', kind: 'jar', x: 150, y: 326, w: 38, h: 66, tone: 0 },
      { id: 'jar-b', kind: 'jar', x: 194, y: 336, w: 32, h: 56, tone: 1 },
      { id: 'brushes', kind: 'brushes', x: 236, y: 316, w: 58, h: 76, tint: '#37707c' },
      { id: 'mug', kind: 'mug', x: 300, y: 352, w: 34, h: 40, tint: '#37707c' },
      { id: 'offcuts', kind: 'offcuts', x: 292, y: 288, w: 48, h: 70, tint: '#9b4560' },
      { id: 'litter', kind: 'litter', x: 250, y: 430, w: 62, h: 38, count: 3 },
      { id: 'cloth', kind: 'cloth', x: 214, y: 478, w: 82, h: 88, tint: '#6f8a5a' },
      { id: 'plant', kind: 'plant', x: 366, y: 462, w: 100, h: 112, tint: '#37707c' },
      { id: 'stool', kind: 'stool', x: 480, y: 478, w: 82, h: 94 },
      { id: 'crate', kind: 'crate', x: 34, y: 470, w: 116, h: 104, tint: '#dfbf8d' },
    ],
  },
];
