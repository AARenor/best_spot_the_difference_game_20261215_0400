// The Picture House: the stalls. A screen, two curtains, a lit sign, seats and a clock.
import { PALETTES } from '../palette.js';
import { alpha, clipRect, disc, fill, halftone, line, poly, rect, rounded } from '../pen.js';
import { drawPaper, drawVignette, sheet } from '../paper.js';
import { aisleLamp, clockFace, curtainDrop, exitSign, loveSeat, moonGlyph, seat, sunGlyph, tieRope } from '../props.js';
import { framed } from '../scenery.js';

const W = 542;
const H = 460;
const P = PALETTES.house;
const KEY = 'house';

const DIFFS = [
  { id: 'seatswap', label: 'Two seats made one', box: [140, 344, 160, 80] },
  { id: 'armrest', label: 'An armrest gone', box: [296, 344, 30, 42] },
  { id: 'aisle', label: 'Aisle light out', box: [26, 250, 46, 66] },
  { id: 'tie', label: 'Curtain tie-back', box: [468, 116, 60, 104] },
  { id: 'screen', label: 'Moon turned sun', box: [222, 52, 120, 114] },
  { id: 'tear', label: 'Poster corner torn', box: [92, 80, 36, 62] },
  { id: 'torch', label: "Usher's torch gone", box: [340, 200, 60, 66] },
  { id: 'hand', label: 'Clock hand turned', box: [452, 210, 70, 70] },
  { id: 'exit', label: 'Exit sign dark', box: [336, 26, 64, 40] },
];

const BACKDROP = alpha(P.soft, 0.32);
const FLOOR = alpha(P.ink, 0.16);

function paintWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 300);
  g.addColorStop(0, alpha(P.deep, 0.7));
  g.addColorStop(0.5, alpha(P.deep, 0.2));
  g.addColorStop(1, alpha(P.ink, 0.16));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 300);
  // the ornate band over the screen and the panelling below the ledge
  fill(ctx, 0, 0, W, 16, alpha(P.deep, 0.6));
  line(ctx, 0, 16, W, 16, alpha(P.ink, 0.5), 1.6);
  for (let x = 10; x < W; x += 24) poly(ctx, [x, 4, x + 6, 8, x, 12, x - 6, 8], alpha(P.accent, 0.4), alpha(P.ink, 0.3), 0.8);
  for (let x = 108; x < 430; x += 34) {
    disc(ctx, x, 24, 3.4, alpha(P.accentSoft, 0.4), alpha(P.ink, 0.35), 1);
    line(ctx, x + 8, 24, x + 24, 24, alpha(P.ink, 0.18), 1);
  }
  line(ctx, 108, 0, 108, 240, alpha(P.ink, 0.12), 1);
  line(ctx, 430, 0, 430, 240, alpha(P.ink, 0.12), 1);
  // a row of fluted pilasters and a rail under the stage, so no band of wall is bare
  for (let x = 104; x < 440; x += 42) {
    fill(ctx, x, 200, 18, 34, alpha(P.deep, 0.34));
    rect(ctx, x + 1, 202, 16, 30, null, alpha(P.ink, 0.3), 1.2);
    for (let k = 0; k < 3; k += 1) line(ctx, x + 5 + k * 4, 205, x + 5 + k * 4, 229, alpha(P.ink, 0.2), 1);
  }
  fill(ctx, 0, 234, W, 4, alpha(P.deep, 0.7));
  line(ctx, 0, 234, W, 234, alpha(P.ink, 0.5), 1.2);
  line(ctx, 0, 238, W, 238, alpha(P.ink, 0.45), 1.4);
  // wainscot panels under the ledge, so the wall below the screen is not a bare field
  fill(ctx, 0, 246, W, 40, alpha(P.deep, 0.34));
  for (let x = 6; x < W; x += 58) rect(ctx, x, 252, 48, 26, null, alpha(P.ink, 0.22), 1.2);
  for (let x = 14; x < W; x += 58) line(ctx, x, 256, x + 32, 256, alpha(P.fibre, 0.18), 1);
  line(ctx, 0, 246, W, 246, alpha(P.ink, 0.4), 1.4);
  line(ctx, 0, 285, W, 285, alpha(P.ink, 0.45), 1.6);
  halftone(ctx, 0, 246, W, 39, 5, P.ink, 0.07, 1);
}

function paintStalls(ctx) {
  fill(ctx, 0, 286, W, H - 286, BACKDROP);
  fill(ctx, 0, 286, W, 10, alpha(P.deep, 0.85));
  line(ctx, 0, 286, W, 286, alpha(P.ink, 0.7), 1.8);
  halftone(ctx, 0, 296, W, H - 296, 6, P.ink, 0.09, 1);
  for (let y = 360; y < H; y += 30) line(ctx, 0, y, W, y, FLOOR, 1.4);

  // back row
  for (let x = 104; x < 540; x += 62) seat(ctx, P, x, 302, 54, 44);
  // middle row, with an armrest in every gap
  const mid = [140, 226, 326, 412, 480];
  for (const x of mid) seat(ctx, P, x, 344, 68, 60);
  for (const x of [210, 302, 396, 482]) armrest(ctx, x, 344);
  // front row, cropped by the plate's edge
  for (let x = 54; x < 560; x += 96) seat(ctx, P, x + 6, 402, 88, 76);
}

function armrest(ctx, x, y) {
  fill(ctx, x, y + 4, 9, 40, alpha(P.soft, 0.95));
  line(ctx, x + 4.5, y + 4, x + 4.5, y + 44, P.ink, 2.4);
  line(ctx, x + 1, y + 6, x + 1, y + 42, alpha(P.deep, 0.95), 1.6);
  line(ctx, x + 8, y + 6, x + 8, y + 42, alpha(P.ink, 0.7), 1.6);
  rounded(ctx, x - 1.5, y, 12, 10, 3, alpha(P.accentSoft, 1), P.ink, 1.8);
  line(ctx, x + 1, y + 5, x + 8.5, y + 5, alpha(P.paper, 0.6), 1.4);
}

function paintGround(ctx, seed) {
  drawPaper(ctx, P, seed);
  paintWall(ctx);

  // the screen wall, its frame and the drape behind it
  fill(ctx, 120, 30, 302, 152, alpha(P.ink, 0.14));
  rect(ctx, 128, 36, 286, 140, alpha(P.deep, 0.95), P.ink, 2.6);
  rect(ctx, 132, 40, 278, 132, alpha(P.soft, 0.55), P.ink, 2);
  halftone(ctx, 134, 42, 274, 128, 7, P.paper, 0.12, 1);
  fill(ctx, 120, 176, 302, 10, alpha(P.accentSoft, 0.7));
  line(ctx, 120, 176, 422, 176, P.ink, 2);
  line(ctx, 120, 186, 422, 186, alpha(P.ink, 0.7), 1.4);
  for (let x = 132; x < 420; x += 26) line(ctx, x, 176, x, 186, alpha(P.ink, 0.35), 1);

  // the ledge in front of the stage
  fill(ctx, 96, 232, 350, 12, alpha(P.deep, 0.95));
  line(ctx, 96, 232, 446, 232, P.ink, 2.2);
  line(ctx, 96, 244, 446, 244, alpha(P.ink, 0.8), 1.6);
  for (let x = 100; x < 444; x += 22) line(ctx, x, 234, x, 242, alpha(P.ink, 0.3), 1);
  halftone(ctx, 98, 234, 346, 9, 5, P.ink, 0.12, 1);
  fill(ctx, 0, 200, W, 46, alpha(P.ink, 0.1));

  // the curtains
  curtainDrop(ctx, P, 0, 96, 0, 208);
  curtainDrop(ctx, P, 446, 96, 0, 200);
  line(ctx, 0, 208, 96, 208, alpha(P.ink, 0.7), 1.6);
  line(ctx, 446, 200, 542, 200, alpha(P.ink, 0.7), 1.6);

  // the poster by the left curtain
  const inner = framed(ctx, P, 56, 60, 58, 78);
  fill(ctx, inner.x, inner.y, inner.w, inner.h, alpha(P.soft, 0.6));
  disc(ctx, 85, 90, 12, alpha(P.paper, 0.85));
  disc(ctx, 91, 86, 11, alpha(P.soft, 0.9));
  for (let i = 0; i < 4; i += 1) fill(ctx, inner.x + 3, inner.y + inner.h - 16 + i * 4, inner.w - 6, 1.6, alpha(P.paper, 0.6));

  // the aisle wall lights
  aisleLamp(ctx, P, 42, 262, true);
  aisleLamp(ctx, P, 42, 296, true);
  aisleLamp(ctx, P, 42, 330, true);

  // a shelf bracket under the far wall's clock, and the door the exit sign hangs over
  fill(ctx, 462, 296, 52, 6, alpha(P.deep, 0.95));
  line(ctx, 462, 296, 514, 296, P.ink, 1.8);
  line(ctx, 462, 302, 514, 302, alpha(P.ink, 0.7), 1.4);
  for (let x = 468; x < 512; x += 11) line(ctx, x, 302, x + 5, 312, alpha(P.ink, 0.3), 1);
  rect(ctx, 330, 30, 76, 96, alpha(P.deep, 0.9), P.ink, 2.2);
  rect(ctx, 336, 36, 64, 84, alpha(P.soft, 0.4), alpha(P.ink, 0.5), 1.2);
  disc(ctx, 394, 80, 2.6, alpha(P.accentSoft, 0.9), P.ink, 1.2);
  for (let k = 0; k < 3; k += 1) line(ctx, 340, 44 + k * 24, 396, 44 + k * 24, alpha(P.ink, 0.18), 1);

  paintStalls(ctx);
}

function paintSign(ctx) {
  line(ctx, 368, 0, 368, 30, alpha(P.ink, 0.75), 2);
  line(ctx, 348, 24, 388, 24, alpha(P.ink, 0.75), 2);
}

const VARIANTS = {
  seatswap: (ctx, on) => {
    if (!on) return;
    fill(ctx, 138, 342, 156, 62, BACKDROP);
    halftone(ctx, 138, 342, 156, 62, 6, P.ink, 0.09, 1);
    loveSeat(ctx, P, 142, 344, 151, 60);
  },
  armrest: (ctx, on) => {
    if (!on) return;
    fill(ctx, 296, 342, 30, 62, BACKDROP);
    halftone(ctx, 296, 342, 30, 62, 6, P.ink, 0.09, 1);
    for (let y = 360; y < 402; y += 30) line(ctx, 296, y, 326, y, FLOOR, 1.4);
    line(ctx, 297, 346, 325, 346, alpha(P.ink, 0.3), 1.4);
  },
  aisle: (ctx, on) => {
    aisleLamp(ctx, P, 42, 296, !on);
  },
  tie: (ctx, on) => {
    if (!on) return;
    tieRope(ctx, P, 474, 150, 46);
  },
  screen: (ctx, on) => {
    if (on) sunGlyph(ctx, P, 282, 108, 28, P.soft);
    else moonGlyph(ctx, P, 282, 108, 28, P.soft);
  },
  tear: (ctx, on) => {
    if (!on) return;
    const g = ctx.createLinearGradient(0, 0, 0, 300);
    g.addColorStop(0, alpha(P.deep, 0.7));
    g.addColorStop(0.5, alpha(P.deep, 0.2));
    g.addColorStop(1, alpha(P.ink, 0.16));
    ctx.beginPath();
    ctx.moveTo(114, 96);
    ctx.lineTo(96, 100);
    ctx.lineTo(104, 112);
    ctx.lineTo(94, 120);
    ctx.lineTo(114, 138);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    line(ctx, 108, 96, 108, 138, alpha(P.ink, 0.35), 1.2);
  },
  torch: (ctx, on) => {
    if (!on) return;
    rect(ctx, 356, 214, 34, 13, alpha(P.soft, 0.75), P.ink, 1.8);
    rect(ctx, 352, 211, 9, 19, alpha(P.deep, 0.95), P.ink, 1.8);
    fill(ctx, 353, 213, 6, 15, alpha(P.accent, 0.85));
    poly(ctx, [390, 213, 400, 209, 400, 232, 390, 228], alpha(P.accentSoft, 0.9), P.ink, 1.6);
  },
  hand: (ctx, on) => clockFace(ctx, P, 487, 246, 24, on ? 242.5 : 75, on ? 30 : 180),
  exit: (ctx, on) => exitSign(ctx, P, 340, 28, 56, 34, !on, null),
};

export const house = {
  key: KEY,
  name: 'The Picture House',
  palette: P,
  diffs: DIFFS,

  draw(ctx, pulled, seed) {
    const g = sheet(KEY, seed, paintGround);
    ctx.drawImage(g, 0, 0);
    paintSign(ctx);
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
