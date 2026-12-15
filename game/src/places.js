// Composes three conservatory rooms and locates their fixed differences.
import { die } from './die.js';
import * as art from './ornaments.js';
import { archPath, box, disc, line, oval, paint, poly, wash } from './stroke.js';
import { COLOR, LAYOUT, LIGHT, PLACES } from './theme.js';

function windows(ctx, p, rng, widths, top, sill, rise, sun) {
  const size = LAYOUT.scene;
  box(ctx, 0, 0, size, size, p.wall);
  let x = 14;
  for (const w of widths) {
    const h = sill - top;
    archPath(ctx, x, top, w, h, rise);
    ctx.save();
    ctx.clip();
    box(ctx, x, top, w, h, p.sky);
    wash(ctx, x, top, w, h, p.sky, p.light);
    if (sun.x > x && sun.x < x + w) disc(ctx, sun.x, sun.y, sun.r, p.sun);
    const ridge = [x, sill - 42];
    for (let u = x + 17; u < x + w; u += 27) ridge.push(u, sill - rng.range(32, 75));
    ridge.push(x + w, sill - 54, x + w, sill, x, sill);
    poly(ctx, ridge, p.shadow);
    line(ctx, [x + w / 2, top, x + w / 2, sill], p.glass, 5);
    line(ctx, [x, top + rise + 14, x + w, top + rise + 14], p.glass, 5);
    line(ctx, [x, sill - 86, x + w, sill - 86], p.glass, 5);
    ctx.restore();
    archPath(ctx, x, top, w, h, rise);
    paint(ctx, null, p.glass, 7);
    archPath(ctx, x - 5, top - 5, w + 10, h + 5, rise + 3);
    paint(ctx, null, p.ink);
    x += w + 16;
  }
  box(ctx, 0, sill, size, 12, p.glass, p.ink);
  box(ctx, 0, sill + 12, size, 7, p.light, p.ink);
}

function tiles(ctx, p, y) {
  const size = LAYOUT.scene;
  box(ctx, 0, y, size, size - y, p.shadow);
  poly(ctx, [0, y + 11, 253, y + 11, 114, size, 0, size], p.wall);
  poly(ctx, [363, y, size, y, size, size, 502, size], p.wall);
  for (const [top, bottom] of [[60, -26], [185, 125], [308, 308], [431, 491], [556, 642]]) {
    line(ctx, [top, y, bottom, size], p.dim);
  }
  for (const v of [y, y + 30, y + 79, y + 148]) line(ctx, [0, v, size, v], p.dim);
}

function shelf(ctx, p, x, y, w) {
  box(ctx, x, y, w, 17, p.terra, p.ink);
  box(ctx, x - 5, y - 5, w + 10, 9, p.terraHi, p.ink, 2);
  line(ctx, [x + 5, y + 10, x + w - 5, y + 10], p.terraHi);
}

function dawn(ctx, p, rng) {
  windows(ctx, p, rng, [183, 192, 181], 26, 329, 73, { x: 101, y: 112, r: 33 });
  tiles(ctx, p, 462);
  box(ctx, 0, 421, 616, 14, p.light, p.ink);
  for (const x of [102, 514]) {
    box(ctx, x, 395, 20, 158, p.terra, p.ink);
    line(ctx, [x + 6, 419, x + 6, 540], p.terraHi);
  }
  shelf(ctx, p, 80, 485, 470);
  shelf(ctx, p, 65, 386, 501);
  box(ctx, 136, 408, 344, 44, p.terraHi, p.ink, 3);
  box(ctx, 263, 416, 85, 23, p.cream, p.ink, 3);
  line(ctx, [280, 427, 331, 427], p.terra);
  art.basket(ctx, p, { x: 27 + rng.range(-9, 9), y: 0, w: 105, h: 135 });
  art.basket(ctx, p, { x: 281 + rng.range(-14, 14), y: -7, w: 98, h: 151 });
  art.planter(ctx, p, { x: 3 + rng.range(0, 13), y: 429, w: 87, h: 136 });
  art.crate(ctx, p, { x: 336 + rng.range(-12, 12), y: 494, w: 126, h: 68 });
  art.crate(ctx, p, { x: 350 + rng.range(-8, 8), y: 451, w: 95, h: 45 });
  for (let i = 0; i < 3; i++) art.clay(ctx, p, { x: 268 + rng.range(-4, 4), y: 447 - i * 7, w: 45, h: 37 }, 0);
  art.planter(ctx, p, { x: 531 + rng.range(-8, 6), y: 468, w: 83, h: 119, tone: rng.pick([p.leafHi, p.leaf]) });
  art.reeds(ctx, p, { x: 156, y: 236, w: 50 + rng.range(-7, 7), h: 87 });
}

function noon(ctx, p, rng) {
  windows(ctx, p, rng, [128, 293, 135], 17, 369, 64, { x: 222, y: 113, r: 39 });
  tiles(ctx, p, 520);
  for (const x of [114, 542]) {
    box(ctx, x, 115, 18, 445, p.glass, p.ink);
    line(ctx, [x + 6, 126, x + 6, 550], p.leafHi);
  }
  for (const y of [255, 407, 515]) shelf(ctx, p, 107, y, 461);
  art.lantern(ctx, p, { x: 292, y: 132 });
  art.planter(ctx, p, { x: 375 + rng.range(-9, 8), y: 124, w: 117, h: 126 });
  art.planter(ctx, p, { x: 222 + rng.range(-8, 7), y: 171, w: 62, h: 79 });
  art.planter(ctx, p, { x: 271 + rng.range(-9, 7), y: 293, w: 105, h: 106, tone: rng.pick([p.leafHi, p.leaf]) });
  art.planter(ctx, p, { x: 477 + rng.range(-7, 7), y: 336, w: 65, h: 66 });
  art.crate(ctx, p, { x: 145 + rng.range(-8, 12), y: 449, w: 121, h: 59 });
  art.crate(ctx, p, { x: 454 + rng.range(-8, 10), y: 538, w: 106, h: 62 });
  for (let i = 0; i < 4; i++) art.clay(ctx, p, { x: 290 + rng.range(-3, 3), y: 477 - 7 * i, w: 58, h: 35 }, 0);
  art.reeds(ctx, p, { x: 13, y: 323, w: 77 + rng.range(-6, 6), h: 179 });
  art.clay(ctx, p, { x: 20, y: 486, w: 63, h: 62 }, 0);
  disc(ctx, 198, 572, 20, p.glass, p.ink);
  disc(ctx, 198, 572, 9, p.shadow, p.ink);
  line(ctx, [209, 588, 230, 596, 252, 592], p.glass);
}

function dusk(ctx, p, rng) {
  windows(ctx, p, rng, [178, 194, 184], 28, 268, 68, { x: 355, y: 112, r: 40 });
  tiles(ctx, p, 326);
  box(ctx, 0, 303, 616, 18, p.light, p.ink);
  oval(ctx, 304, 444, 268, 131, p.dim, p.ink, -0.07);
  oval(ctx, 302, 437, 264, 128, p.shadow, p.ink, -0.07);
  oval(ctx, 302, 437, 244, 110, p.water, p.ink, -0.07);
  line(ctx, [94, 417, 129, 405, 151, 405], p.light);
  line(ctx, [340, 359, 368, 355, 397, 356], p.light);
  line(ctx, [378, 504, 409, 500, 443, 487], p.light);
  art.lily(ctx, p, { x: 182 + rng.range(-10, 8), y: 420 + rng.range(-7, 8), w: 75, h: 58 }, 1);
  art.lily(ctx, p, { x: 276 + rng.range(-9, 8), y: 365, w: 91, h: 56 }, 1);
  art.reeds(ctx, p, { x: 2 + rng.range(0, 10), y: 320, w: 91, h: 176 });
  art.reeds(ctx, p, { x: 522 + rng.range(-10, 9), y: 351, w: 92, h: 161 });
  art.planter(ctx, p, { x: 378 + rng.range(-7, 11), y: 180, w: 83, h: 122 });
  for (const [x, y, rx] of [[66, 522, 16], [219, 550, 20], [237, 565, 11], [558, 528, 13], [582, 548, 15]]) {
    oval(ctx, x + rng.range(-7, 7), y, rx, 8, rng.pick([p.light, p.wall]), p.ink, -0.17);
  }
  art.frog(ctx, p, { x: 112, y: 315 });
  for (const x of [476, 536]) box(ctx, x, 266, 10, 50, p.terra, p.ink);
  shelf(ctx, p, 455, 266, 123);
  box(ctx, 526, 180, 11, 75, p.terra, p.ink);
  box(ctx, 477, 138, 108, 61, p.cream, p.ink, 4);
  disc(ctx, 487, 167, 3, p.ink);
  disc(ctx, 575, 167, 3, p.ink);
  poly(ctx, [275, 555, 607, 543, 630, 616, 248, 616], p.terra, p.ink);
  line(ctx, [264, 584, 616, 581], p.ink);
  art.plank(ctx, p, { x: 268, y: 565, w: 84 }, 0);
  art.plank(ctx, p, { x: 549, y: 561, w: 83 }, 0);
}

const prop = (id, draw, x, y, w, h, moves = false) => ({ id, draw, x, y, w, h, moves });
const changes = [
  [
    prop('cool clay', art.clay, 67, 303, 92, 82),
    prop('mirrored watering can', art.wateringCan, 184, 289, 162, 97),
    prop('missing fern frond', art.fern, 413, 145, 157, 240),
    prop('jar cork', art.jar, 347, 298, 62, 89),
    prop('shifted stool', art.stool, 120, 471, 125, 108, true),
  ],
  [
    prop('unstriped labels', art.seedTray, 117, 325, 138, 81),
    prop('extinguished lantern', art.lanternFlame, 310, 185, 33, 50),
    prop('flipped bracket', art.bracket, 493, 274, 76, 49),
    prop('snail', art.snail, 143, 203, 76, 46),
    prop('raised pot', art.raisedPot, 386, 301, 78, 212, true),
    prop('shortened string', art.string, 42, 18, 41, 154),
    prop('hand fork', art.handTool, 313, 534, 109, 57),
  ],
  [
    prop('extra lily pad', art.lily, 398, 388, 108, 78),
    prop('frog eye highlight', art.eyeLight, 179, 331, 24, 23),
    prop('missing ripple', art.ripple, 249, 451, 119, 62),
    prop('wider lamp glow', art.duskLamp, 10, 87, 108, 118),
    prop('reversed deck plank', art.plank, 361, 552, 179, 49),
    prop('shifted pebble', art.pebble, 103, 526, 90, 47, true),
    prop('dragonfly colour', art.dragonfly, 226, 188, 106, 64),
    prop('bench leg shadow', art.legShadow, 513, 304, 65, 32),
    prop('reversed sign arrow', art.signArrow, 491, 146, 78, 43),
  ],
];

export function place(index, seed) {
  const palette = { ...COLOR, ...LIGHT[index] };
  return {
    ...PLACES[index], palette, props: changes[index],
    background: (ctx) => [dawn, noon, dusk][index](ctx, palette, die(`${seed}:${index}`)),
  };
}
