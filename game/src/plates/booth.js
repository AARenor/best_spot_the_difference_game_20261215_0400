// Plate two: the projection booth. Seven changes.
import { box, disc, dot, fill, line, poly, ring, text } from '../pen.js';
import { halftone } from '../paper.js';
import { boardedFloor, calendarCard, clock, coffeeCup, filmReel, filmStrip, paperedWall, switchPlate } from '../props.js';
import { PALETTES } from '../palette.js';

export const key = 'booth';
export const name = 'The Projection Booth';
export const palette = PALETTES.booth;

export const diffs = [
  { id: 'reel', label: 'A reel rehoused', box: [102, 76, 64, 66] },
  { id: 'sprocket', label: 'A frame cut out', box: [24, 210, 236, 44] },
  { id: 'lamp', label: 'Lamp arm knocked', box: [266, 104, 168, 136] },
  { id: 'knob', label: 'Knob turned', box: [196, 322, 56, 60] },
  { id: 'cup', label: 'Cup gone', box: [456, 282, 58, 48] },
  { id: 'switch', label: 'Switch thrown', box: [84, 292, 56, 74] },
  { id: 'date', label: 'Calendar date', box: [446, 220, 70, 66] },
];

const BENCH = 330;
const TOP = 296;

export function draw(ctx, pal, pulled) {
  paperedWall(ctx, pal, BENCH);
  halftone(ctx, 0, 0, 542, 60, pal.ink, 10, 1.2, 0.1);

  // Bracket rail the reels hang from.
  fill(ctx, 40, 138, 202, 7, pal.deep);
  box(ctx, 40, 138, 202, 7, { stroke: pal.ink, width: 1.6 });
  for (const rx of [66, 134, 202]) line(ctx, rx, 108, rx, 142, pal.ink, 2);

  filmReel(ctx, 66, 108, 24, pal);
  filmReel(ctx, 134, 108, pulled('reel') ? 30 : 22, pal);
  filmReel(ctx, 202, 108, 24, pal);

  // Film strip hung beneath, one frame blank on the pulled print.
  filmStrip(ctx, 24, 210, 224, 40, pulled('sprocket') ? 2 : -1, pal);

  // Calendar card by the strip's end.
  calendarCard(ctx, 452, 226, 58, 54, pulled('date') ? 24 : 14, pal);

  // Bench and floor.
  fill(ctx, 0, BENCH, 542, 14, pal.soft);
  fill(ctx, 0, BENCH, 542, 3, pal.ink);
  fill(ctx, 0, BENCH + 14, 542, 430 - BENCH - 14, pal.deep);
  for (let i = 0; i < 3; i++) {
    box(ctx, 32 + i * 172, BENCH + 34, 140, 54, { fill: pal.paper, stroke: pal.ink, width: 1.8, radius: 3 });
  }
  halftone(ctx, 0, BENCH + 14, 542, 30, pal.fibre, 8, 1.1, 0.14);
  boardedFloor(ctx, pal, 430, 460);

  // Projector standing on the bench, its lamp hood knocked sideways.
  box(ctx, 286, 150, 132, BENCH - 150, { fill: pal.soft, stroke: pal.ink, width: 2.2, radius: 3 });
  box(ctx, 296, 166, 92, 54, { fill: pal.deep, stroke: pal.ink, width: 1.4 });
  disc(ctx, 342, 250, 16, pal.deep, pal.ink, 1.6);
  ring(ctx, 342, 250, 9, { color: pal.soft, width: 1.4 });
  for (let i = 0; i < 4; i++) dot(ctx, 302 + i * 24, 300, 3.4, pal.ink);
  line(ctx, 286, 162, 418, 162, pal.ink, 1.4);
  halftone(ctx, 286, 150, 132, 40, pal.fibre, 7, 1, 0.12);

  const tilt = pulled('lamp') ? 12 : 0;
  line(ctx, 336, 150, 336, 120, pal.ink, 5);
  line(ctx, 352, 150, 352, 122, pal.ink, 5);
  poly(ctx, [
    [318 + tilt, 122],
    [382 + tilt, 108],
    [396 + tilt, 132],
    [326 + tilt, 146],
  ], { fill: pal.accentSoft, stroke: pal.ink, width: 2 });
  fill(ctx, 382 + tilt, 112, 12, 16, pal.accent);
  box(ctx, 382 + tilt, 112, 12, 16, { stroke: pal.ink, width: 1.4 });

  // Knob on the bench front: the pointer is the change, so it reads at a glance.
  disc(ctx, 224, 352, 17, pal.paper, pal.ink, 2.2);
  ring(ctx, 224, 352, 11, { color: pal.soft, width: 1.2 });
  const ka = pulled('knob') ? Math.PI * 0.15 : -Math.PI * 0.62;
  line(ctx, 224, 352, 224 + Math.cos(ka) * 15, 352 + Math.sin(ka) * 15, pal.accent, 6);
  disc(ctx, 224, 352, 5, pal.ink, null);

  // Coffee cup on the bench corner, gone on the pulled print.
  if (!pulled('cup')) coffeeCup(ctx, 458, 282, 54, 48, pal);

  // Wall switch at the bench edge, lever up or down.
  switchPlate(ctx, 111, TOP, pulled('switch'), pal);
  box(ctx, 96, 332, 30, 9, { fill: pal.deep, stroke: pal.ink, width: 1.4 });
}
