// Plate three: the picture house. Nine changes.
import { box, disc, dot, fill, line, poly, ring, text } from '../pen.js';
import { halftone } from '../paper.js';
import { aisleLight, boardedFloor, clock, crescent, curtainDrop, dadoRail, exitSign, filmStrip, paperedWall, seatArm, seatBack, sunFace, torchProp } from '../props.js';
import { PALETTES } from '../palette.js';

export const key = 'house';
export const name = 'The Picture House';
export const palette = PALETTES.house;

export const diffs = [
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

export function draw(ctx, pal, pulled) {
  paperedWall(ctx, pal, 300);
  dadoRail(ctx, pal, 176);
  fill(ctx, 0, 176, 542, 124, pal.deep);
  halftone(ctx, 0, 176, 542, 124, pal.fibre, 9, 1.2, 0.12);

  // The screen, framed in ink.
  box(ctx, 126, 34, 290, 144, { fill: pal.ink, stroke: pal.ink, width: 2.4 });
  box(ctx, 132, 40, 278, 132, { fill: pal.deep, stroke: pal.soft, width: 1.4 });
  if (pulled('screen')) sunFace(ctx, 282, 108, 22, pal);
  else crescent(ctx, 282, 108, 27, pal);
  for (let i = 0; i < 4; i++) dot(ctx, 150 + i * 12, 56 + i * 4, 1.6, pal.soft);

  // Curtains down both sides.
  curtainDrop(ctx, 0, 116, 300, pal);
  curtainDrop(ctx, 470, 72, 300, pal);
  fill(ctx, 0, 0, 542, 12, pal.ink);

  // Curtain tie-back on the right drape.
  if (pulled('tie')) {
    line(ctx, 472, 172, 524, 168, pal.accent, 6);
    disc(ctx, 500, 168, 7, pal.accent, pal.ink, 1.6);
    line(ctx, 500, 175, 496, 196, pal.accent, 4);
    disc(ctx, 496, 200, 4.6, pal.accent, pal.ink, 1.4);
  }

  // Small poster at the aisle wall, one corner torn on the pulled print.
  box(ctx, 56, 60, 58, 78, { fill: pal.paper, stroke: pal.ink, width: 2 });
  fill(ctx, 62, 66, 46, 44, pal.accentSoft);
  text(ctx, 'NOIR', 85, 96, { size: 11, weight: 700, spacing: 1.4, color: pal.ink, align: 'center' });
  line(ctx, 64, 120, 106, 120, pal.soft, 1.2);
  line(ctx, 64, 128, 96, 128, pal.soft, 1.2);
  if (pulled('tear')) {
    poly(ctx, [[112, 118], [114, 112], [104, 128], [114, 130], [114, 138], [100, 138]], { fill: pal.paper, stroke: pal.paper, width: 1 });
    poly(ctx, [[112, 116], [114, 124], [104, 124], [104, 138], [96, 132], [96, 124], [104, 118]], { fill: pal.deep });
    line(ctx, 104, 118, 104, 138, pal.ink, 1.4);
    line(ctx, 104, 130, 114, 126, pal.ink, 1.4);
  }

  // Wall clock: half past two, or five past eight.
  const hand = pulled('hand');
  clock(ctx, 487, 246, 24, hand ? 8 : 2, hand ? 5 : 30, pal);

  // EXIT sign over the far door.
  exitSign(ctx, 340, 28, 56, 34, !pulled('exit'), pal);
  box(ctx, 338, 62, 60, 60, { fill: pal.soft, stroke: pal.ink, width: 2 });
  line(ctx, 368, 62, 368, 122, pal.ink, 1.4);
  dot(ctx, 362, 92, 2.6, pal.paper);

  // Aisle lights down the left wall: the middle one dark on the pulled print.
  aisleLight(ctx, 42, 262, true, pal);
  aisleLight(ctx, 42, 296, !pulled('aisle'), pal);
  aisleLight(ctx, 42, 330, true, pal);

  // Ledge with the usher's torch.
  fill(ctx, 320, 196, 130, 8, pal.soft);
  box(ctx, 320, 196, 130, 8, { stroke: pal.ink, width: 1.6 });
  if (!pulled('torch')) torchProp(ctx, 352, 208, 44, 52, pal);

  // Three rows of stalls.
  const rowTops = [306, 350, 418];
  rowTops.forEach((top, row) => {
    const h = row === 1 ? 56 : 38;
    for (let i = 0; i < 5; i++) {
      const x = 140 + i * 78;
      if (row === 1 && i === 0) {
        if (pulled('seatswap')) {
          seatBack(ctx, 148, top + 4, 142, h - 4, pal);
          line(ctx, 219, top + 10, 219, top + h - 6, pal.ink, 1.4);
        } else {
          seatBack(ctx, 148, top + 4, 68, h - 4, pal);
          seatBack(ctx, 222, top + 4, 68, h - 4, pal);
        }
      } else if (row === 1 && i === 1) {
        continue;
      } else {
        seatBack(ctx, x, top + 4, 68, h - 4, pal);
      }
    }
    if (row === 1) {
      if (!pulled('armrest')) seatArm(ctx, 296, top, 30, 36, pal);
      seatArm(ctx, 330, top, 20, 36, pal);
      seatArm(ctx, 140, top, 20, 36, pal);
    }
  });

  fill(ctx, 0, 300, 132, 160, pal.deep);
  halftone(ctx, 0, 300, 132, 160, pal.fibre, 8, 1.1, 0.14);
  line(ctx, 132, 300, 132, 460, pal.ink, 1.6);
  boardedFloor(ctx, pal, 440, 460);
}
