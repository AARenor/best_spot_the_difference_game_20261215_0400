// The Projection Booth: reels on a bracket, a hanging film strip, the lamp arm, a bench.
import { PALETTES } from '../palette.js';
import { alpha, clipRect, disc, fill, line, poly, rect } from '../pen.js';
import { drawPaper, drawVignette, sheet } from '../paper.js';
import { calendarCard, coffeeCup, filmCan, filmStrip, knob, reel, shelfBar, switchPlate } from '../props.js';
import { benchFront, floorBoards, wallFrieze, wallSeams, wallWash } from '../scenery.js';

const W = 542;
const H = 460;
const P = PALETTES.booth;
const KEY = 'booth';

const DIFFS = [
  { id: 'reel', label: 'A reel rehoused', box: [102, 76, 64, 66] },
  { id: 'sprocket', label: 'A frame cut out', box: [24, 210, 236, 44] },
  { id: 'lamp', label: 'Lamp arm knocked', box: [266, 104, 168, 136] },
  { id: 'knob', label: 'Knob turned', box: [196, 322, 56, 60] },
  { id: 'cup', label: 'Cup gone', box: [456, 282, 58, 48] },
  { id: 'switch', label: 'Switch thrown', box: [84, 292, 56, 74] },
  { id: 'date', label: 'Calendar date', box: [446, 220, 70, 66] },
];

function paintGround(ctx, seed) {
  drawPaper(ctx, P, seed);
  wallWash(ctx, P, 340);
  wallSeams(ctx, P, 30, 330);
  wallFrieze(ctx, P, 0, 'tick');

  // a pegboard panel over the bench, and the bracket the reels ride on
  rect(ctx, 10, 150, 246, 152, alpha(P.deep, 0.4), alpha(P.ink, 0.4), 1.4);
  for (let y = 162; y < 298; y += 12) for (let x = 22; x < 252; x += 12) disc(ctx, x, y, 0.9, alpha(P.ink, 0.25));
  fill(ctx, 46, 132, 190, 6, alpha(P.soft, 0.75));
  line(ctx, 46, 132, 236, 132, P.ink, 1.8);
  line(ctx, 46, 138, 236, 138, alpha(P.ink, 0.8), 1.4);

  // the tools hung on the board, so the pegboard is worked over, not a bare field of holes
  for (const [tx, tool] of [[26, 'spanner'], [54, 'driver'], [168, 'pliers'], [200, 'shears'], [226, 'tape']]) {
    line(ctx, tx + 8, 150, tx + 8, 162, alpha(P.ink, 0.6), 2);
    disc(ctx, tx + 8, 164, 2.6, alpha(P.accentSoft, 0.8), P.ink, 1);
    if (tool === 'spanner') {
      fill(ctx, tx + 4, 166, 8, 46, alpha(P.soft, 0.7));
      line(ctx, tx + 4, 166, tx + 12, 166, P.ink, 1.4);
      line(ctx, tx + 4, 212, tx + 12, 212, P.ink, 1.4);
      disc(ctx, tx + 8, 218, 7, null, P.ink, 2.4);
    } else if (tool === 'driver') {
      fill(ctx, tx + 5, 166, 6, 22, alpha(P.accentSoft, 0.9));
      fill(ctx, tx + 6.5, 188, 3, 30, alpha(P.soft, 0.9));
      line(ctx, tx + 6, 218, tx + 10, 218, P.ink, 1.6);
    } else if (tool === 'pliers') {
      line(ctx, tx + 8, 172, tx + 2, 208, alpha(P.soft, 0.95), 3.4);
      line(ctx, tx + 8, 172, tx + 14, 208, alpha(P.soft, 0.95), 3.4);
      disc(ctx, tx + 6, 176, 2, P.ink);
    } else if (tool === 'shears') {
      line(ctx, tx + 3, 168, tx + 13, 196, alpha(P.soft, 0.95), 2.6);
      line(ctx, tx + 13, 168, tx + 3, 196, alpha(P.soft, 0.95), 2.6);
      disc(ctx, tx + 2, 200, 4, null, P.ink, 1.6);
      disc(ctx, tx + 14, 200, 4, null, P.ink, 1.6);
    } else {
      disc(ctx, tx + 8, 182, 11, alpha(P.accent, 0.5), P.ink, 1.6);
      disc(ctx, tx + 8, 182, 4, alpha(P.paper, 0.6), P.ink, 1);
    }
  }

  // notices pinned above the bench
  rect(ctx, 262, 34, 66, 52, alpha(P.paper, 0.75), P.ink, 1.6);
  for (let i = 0; i < 4; i += 1) fill(ctx, 268, 44 + i * 9, 54 - (i % 2) * 12, 2, alpha(P.ink, 0.4));
  rect(ctx, 336, 40, 54, 44, alpha(P.accentSoft, 0.55), P.ink, 1.6);
  disc(ctx, 363, 62, 9, alpha(P.accent, 0.7), P.ink, 1.2);

  // the shelf of spare cans at the right, above the calendar
  shelfBar(ctx, P, 414, 204, 124);
  filmCan(ctx, P, 422, 162, 28, 40);
  filmCan(ctx, P, 458, 162, 28, 40);
  filmCan(ctx, P, 494, 162, 28, 40);

  // a fire extinguisher on the pier, and a coat on its hook
  rect(ctx, 486, 74, 26, 58, alpha(P.accent, 0.9), P.ink, 2);
  fill(ctx, 498, 62, 8, 12, alpha(P.soft, 0.9));
  line(ctx, 498, 62, 506, 58, alpha(P.ink, 0.8), 2);
  line(ctx, 494, 88, 504, 88, alpha(P.paper, 0.7), 2);
  fill(ctx, 488, 96, 22, 5, alpha(P.paper, 0.55));
  line(ctx, 486, 132, 486, 142, alpha(P.ink, 0.6), 2);
  line(ctx, 512, 132, 512, 142, alpha(P.ink, 0.6), 2);
  line(ctx, 386, 46, 386, 56, alpha(P.ink, 0.55), 2);
  disc(ctx, 386, 58, 3.2, alpha(P.accentSoft, 0.9), P.ink, 1.2);
  poly(ctx, [372, 60, 400, 60, 396, 96, 388, 110, 380, 96], alpha(P.soft, 0.45), alpha(P.ink, 0.5), 1.4);
  for (let i = 0; i < 3; i += 1) line(ctx, 378 + i * 7, 64, 377 + i * 7, 96, alpha(P.ink, 0.25), 1);

  // the bench: a work top at the right, a lower cabinet at the left
  ctx.save();
  clipRect(ctx, 140, 330, 402, 106);
  fill(ctx, 140, 330, 402, 12, alpha(P.accentSoft, 0.7));
  line(ctx, 0, 330, W, 330, P.ink, 2.2);
  line(ctx, 0, 342, W, 342, alpha(P.ink, 0.85), 1.8);
  benchFront(ctx, P, 342, 436);
  ctx.restore();
  ctx.save();
  clipRect(ctx, 0, 366, 142, 70);
  fill(ctx, 0, 366, 142, 10, alpha(P.accentSoft, 0.7));
  line(ctx, 0, 366, 142, 366, P.ink, 2.2);
  benchFront(ctx, P, 376, 436);
  ctx.restore();
  floorBoards(ctx, P, 436, H);

  // the projector itself, standing on the bench
  rect(ctx, 268, 240, 168, 90, alpha(P.soft, 0.6), P.ink, 2.4);
  rect(ctx, 274, 246, 156, 20, alpha(P.paper, 0.3), alpha(P.ink, 0.4), 1.2);
  for (let i = 0; i < 5; i += 1) line(ctx, 276, 274 + i * 9, 428, 274 + i * 9, alpha(P.ink, 0.25), 1);
  disc(ctx, 300, 300, 13, alpha(P.deep, 0.9), P.ink, 1.8);
  disc(ctx, 300, 300, 4, alpha(P.accent, 0.9));
  rect(ctx, 336, 288, 66, 26, alpha(P.deep, 0.85), alpha(P.ink, 0.6), 1.4);
  disc(ctx, 418, 296, 7, alpha(P.accent, 0.8), P.ink, 1.4);
  fill(ctx, 262, 328, 180, 4, alpha(P.ink, 0.35));

  // reel arms on the machine
  line(ctx, 380, 240, 380, 210, alpha(P.ink, 0.6), 2);
  disc(ctx, 380, 208, 3, alpha(P.accent, 0.8));
}

const VARIANTS = {
  reel: (ctx, on) => reel(ctx, P, 134, 108, on ? 30 : 26),
  sprocket: (ctx, on) => filmStrip(ctx, P, 24, 210, 224, 40, on ? 1 : -1),
  lamp: (ctx, on) => {
    const drop = on ? 12 : 0;
    line(ctx, 340, 240, 340, 168 + drop, alpha(P.ink, 0.85), 6);
    disc(ctx, 340, 240, 5, alpha(P.soft, 0.9), P.ink, 1.6);
    ctx.save();
    ctx.translate(340, 158 + drop);
    ctx.rotate(on ? 0.34 : 0);
    poly(ctx, [0, -8, 62, -16, 74, 0, 62, 16, 0, 8], alpha(P.accentSoft, 0.95), P.ink, 2.2);
    poly(ctx, [62, -16, 74, 0, 62, 16], alpha(P.deep, 0.95), P.ink, 1.8);
    for (let i = 0; i < 4; i += 1) line(ctx, 8 + i * 12, -7 + i * 1.6, 8 + i * 12, 7 - i * 1.6, alpha(P.ink, 0.4), 1.2);
    ctx.restore();
    line(ctx, 340, 168 + drop, 356, 168 + drop, alpha(P.ink, 0.7), 2);
  },
  knob: (ctx, on) => knob(ctx, P, 224, 352, 24, on ? 205 : 45),
  cup: (ctx, on) => {
    if (!on) coffeeCup(ctx, P, 464, 328);
  },
  switch: (ctx, on) => switchPlate(ctx, P, 88, 300, 46, 64, on),
  date: (ctx, on) => calendarCard(ctx, P, 450, 224, 62, 58, on ? 24 : 14, null),
};

export const booth = {
  key: KEY,
  name: 'The Projection Booth',
  palette: P,
  diffs: DIFFS,

  draw(ctx, pulled, seed) {
    const g = sheet(KEY, seed, paintGround);
    ctx.drawImage(g, 0, 0);
    for (const d of DIFFS) {
      const [x, y, w, h] = d.box;
      ctx.save();
      clipRect(ctx, x, y, w, h);
      ctx.drawImage(g, x, y, w, h, x, y, w, h);
      VARIANTS[d.id](ctx, pulled(d.id));
      ctx.restore();
    }
    drawVignette(ctx, P);
  },
};
