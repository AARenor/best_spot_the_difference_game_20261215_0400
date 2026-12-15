// Job: the three rooms: their palette, painted backdrop, and the prop list with boxes.
import { LIGHT, PLACES, COLORS as C } from './theme.js';
import { makeDie } from './die.js';
import { box, line, wash, rgba } from './stroke.js';
import * as A from './ornaments.js';

const KIND = {
  crate: A.crate,
  spray: A.spray,
  stack: A.stack,
  can: A.can,
  fern: A.fern,
  jar: A.jar,
  stool: A.stool,
  trug: A.trug,
  potRow: A.potRow,
  potCluster: A.potCluster,
  seedTray: A.seedTray,
  lantern: A.lantern,
  bracket: A.bracket,
  snail: A.snail,
  potUp: A.potUp,
  hanger: A.hanger,
  trowel: A.trowel,
  lamp: A.lamp,
  dragonfly: A.dragonfly,
  sign: A.sign,
  bench: A.bench,
  plank: A.plank,
  reeds: A.reeds,
  ripple: A.ripple,
  pad: A.pad,
  frog: A.frog,
  pebble: A.pebble,
  stones: A.stones,
};

// The glass panes: the one place a translucent wash is allowed.
function panes(ctx, light, h) {
  const gap = 12;
  const w = (616 - gap * 5) / 4;
  for (let i = 0; i < 4; i += 1) {
    const x = gap + i * (w + gap);
    wash(ctx, x, 0, w, h, rgba(light.sky, 0.96), rgba(light.sky, 0.42));
    ctx.lineWidth = 3;
    ctx.strokeStyle = C.ink;
    ctx.strokeRect(x + 1.5, -2, w - 3, h + 3);
    line(ctx, x + w / 2, 0, x + w / 2, h, C.ink, 4);
    line(ctx, x, h * 0.44, x + w, h * 0.44, C.ink, 4);
  }
}

function dawnBack(ctx, light) {
  ctx.fillStyle = light.wall;
  ctx.fillRect(0, 0, 616, 616);
  panes(ctx, light, 188);
  box(ctx, 0, 188, 616, 12, C.terra, C.ink, 3);
  ctx.fillStyle = light.shadow;
  ctx.fillRect(0, 472, 616, 144);
  for (let i = 1; i < 5; i += 1) line(ctx, 0, 472 + i * 28, 616, 472 + i * 28, light.wall, 3);
  box(ctx, 0, 430, 616, 42, C.terra, C.ink, 3);
  for (let i = 0; i < 3; i += 1) line(ctx, 8, 440 + i * 10, 608, 440 + i * 10, C.terraHi, 3);
  box(ctx, 0, 430, 616, 7, C.terraHi, null);
}

function noonBack(ctx, light) {
  ctx.fillStyle = light.wall;
  ctx.fillRect(0, 0, 616, 616);
  panes(ctx, light, 126);
  for (const top of [150, 290, 430]) {
    box(ctx, 0, top - 16, 616, 16, C.terraHi, C.ink, 3);
    box(ctx, 0, top, 616, 8, light.shadow, null);
    for (const x of [30, 150, 380, 500]) {
      box(ctx, x, top, 11, 36, C.dim, C.ink, 3, 2);
      line(ctx, x + 9, top + 34, x + 42, top + 3, C.dim, 9);
    }
  }
  ctx.fillStyle = light.shadow;
  ctx.fillRect(0, 590, 616, 26);
  line(ctx, 0, 590, 616, 590, C.ink, 3);
}

function duskBack(ctx, light) {
  ctx.fillStyle = light.wall;
  ctx.fillRect(0, 0, 616, 340);
  panes(ctx, light, 168);
  box(ctx, 0, 168, 616, 10, C.terra, C.ink, 3);
  box(ctx, 0, 178, 616, 152, C.leafLo, null);
  for (let i = 0; i < 7; i += 1) {
    const x = 18 + i * 88;
    box(ctx, x, 200 + (i % 2) * 22, 34, 44, C.leaf, null, 0, 16);
    box(ctx, x + 18, 232 + (i % 2) * 18, 30, 40, C.leafHi, null, 0, 14);
  }
  line(ctx, 0, 330, 616, 330, C.ink, 3);
  ctx.fillStyle = C.water;
  ctx.fillRect(0, 330, 616, 286);
  line(ctx, 200, 344, 616, 344, C.glass, 3);
  line(ctx, 240, 372, 616, 372, C.glass, 3);
  box(ctx, 0, 340, 200, 276, C.terra, C.ink, 3);
  for (let i = 0; i < 5; i += 1) line(ctx, 10, 360 + i * 52, 190, 360 + i * 52, C.terraHi, 3);
}

function palette(light, seed, suffix) {
  return {
    light,
    die: (name) => makeDie(`${seed}:${suffix}:${name}`),
    back: null,
  };
}

function build(meta, name, seed) {
  const light = LIGHT[meta.light];
  const pal = palette(light, seed, name);
  pal.back = {
    dawn: dawnBack,
    noon: noonBack,
    dusk: duskBack,
  }[meta.light];

  const d = pal.die('decor');
  const jx = (b, amt = 16) => ({ ...b, x: b.x + Math.round(d.range(-amt, amt)) });
  const prop = (kind, b, change = false) => ({ kind, box: b, change });

  const decor = (list) => list;
  let props = [];

  if (name === 'dawn') {
    props = decor([
      prop('spray', jx({ x: 140, y: 18, w: 120, h: 122 })),
      prop('spray', jx({ x: 430, y: 14, w: 130, h: 128 })),
      prop('spray', jx({ x: 528, y: 196, w: 84, h: 92 })),
      prop('trug', jx({ x: 12, y: 206, w: 104, h: 82 })),
      prop('crate', jx({ x: 18, y: 468, w: 102, h: 102 })),
      prop('trug', jx({ x: 132, y: 484, w: 118, h: 92 })),
      prop('potRow', jx({ x: 262, y: 462, w: 122, h: 108 })),
      prop('potCluster', jx({ x: 548, y: 468, w: 64, h: 96 })),
      prop('potCluster', jx({ x: 296, y: 200, w: 66, h: 60 })),
      prop('hanger', { x: 500, y: 300, w: 56, h: 104 }),
      prop('spray', jx({ x: 244, y: 200, w: 96, h: 106 })),
      prop('stack', jx({ x: 100, y: 196, w: 70, h: 96 })),
    ]);
    props.push(
      prop('can', { x: 400, y: 282, w: 150, h: 148 }, true),
      prop('fern', { x: 190, y: 250, w: 120, h: 180 }, true),
      prop('stack', { x: 38, y: 280, w: 92, h: 150 }, true),
      prop('jar', { x: 330, y: 320, w: 60, h: 110 }, true),
      prop('stool', { x: 396, y: 470, w: 132, h: 100 }, true),
    );
  } else if (name === 'noon') {
    props = decor([
      prop('spray', jx({ x: 8, y: 12, w: 110, h: 116 })),
      prop('spray', jx({ x: 470, y: 130, w: 92, h: 96 })),
      prop('potRow', jx({ x: 40, y: 96, w: 150, h: 54 })),
      prop('potRow', jx({ x: 240, y: 96, w: 150, h: 54 })),
      prop('potRow', jx({ x: 440, y: 96, w: 160, h: 54 })),
      prop('potCluster', jx({ x: 40, y: 232, w: 70, h: 58 })),
      prop('potCluster', jx({ x: 150, y: 236, w: 70, h: 54 })),
      prop('potCluster', jx({ x: 260, y: 232, w: 70, h: 58 })),
      prop('potCluster', jx({ x: 340, y: 236, w: 62, h: 54 })),
      prop('potCluster', jx({ x: 236, y: 382, w: 60, h: 48 })),
      prop('potCluster', jx({ x: 510, y: 382, w: 60, h: 48 })),
      prop('potCluster', jx({ x: 560, y: 386, w: 56, h: 44 })),
      prop('crate', jx({ x: 26, y: 500, w: 112, h: 90 })),
      prop('crate', jx({ x: 556, y: 498, w: 104, h: 92 })),
      prop('potRow', jx({ x: 170, y: 504, w: 160, h: 96 })),
    ]);
    props.push(
      prop('seedTray', { x: 36, y: 326, w: 170, h: 104 }, true),
      prop('potUp', { x: 400, y: 190, w: 90, h: 240 }, true),
      prop('lantern', { x: 520, y: 6, w: 80, h: 122 }, true),
      prop('trowel', { x: 318, y: 330, w: 60, h: 100 }, true),
      prop('bracket', { x: 236, y: 274, w: 64, h: 40 }, true),
      prop('snail', { x: 236, y: 486, w: 70, h: 34 }, true),
      prop('hanger', { x: 116, y: 150, w: 56, h: 112 }, true),
    );
  } else {
    props = decor([
      prop('reeds', jx({ x: 206, y: 178, w: 92, h: 152 })),
      prop('reeds', jx({ x: 418, y: 182, w: 84, h: 148 })),
      prop('spray', jx({ x: 288, y: 26, w: 120, h: 118 })),
      prop('stones', jx({ x: 566, y: 402, w: 52, h: 56 })),
      prop('stones', jx({ x: 236, y: 470, w: 52, h: 50 })),
    ]);
    props.push(
      prop('lamp', { x: 8, y: 80, w: 260, h: 280 }, true),
      prop('bench', { x: 10, y: 370, w: 170, h: 110 }, true),
      prop('plank', { x: 16, y: 490, w: 172, h: 120 }, true),
      prop('ripple', { x: 340, y: 340, w: 230, h: 90 }, true),
      prop('pad', { x: 390, y: 470, w: 110, h: 80 }, true),
      prop('frog', { x: 230, y: 410, w: 100, h: 70 }, true),
      prop('pebble', { x: 250, y: 540, w: 110, h: 60 }, true),
      prop('dragonfly', { x: 330, y: 196, w: 120, h: 110 }, true),
      prop('sign', { x: 500, y: 150, w: 110, h: 150 }, true),
    );
  }

  // Bigger changes first, so a small one always draws on top of a large neighbour.
  const area = (p) => p.box.w * p.box.h;
  const changes = props.filter((p) => p.change).sort((a, b) => area(b) - area(a));
  const rest = props.filter((p) => !p.change);
  const all = [...rest, ...changes];
  all.forEach((p, i) => {
    p.id = `${name}-${i}`;
    p.draw = KIND[p.kind];
  });
  return { meta, name, pal, props: all };
}

export function buildRooms(seed) {
  return PLACES.map((meta, i) => build(meta, ['dawn', 'noon', 'dusk'][i], seed));
}
