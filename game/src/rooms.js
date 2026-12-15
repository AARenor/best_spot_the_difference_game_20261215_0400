// The three rooms: palette, background, and the prop list with its boxes. A prop flagged `shift`
// is drawn with variant 1 on the reprint; every other prop is identical on both plates.

import { paletteFor, ROOMS as META, SCENE } from './config.js';
import { inkLine, inkRect, tint } from './ink.js';
import { makeRng, range } from './random.js';

// Decorative props are nudged by the seed so two seeds give two visibly different plates while the
// list of changes, and therefore the shift count, never moves.
function nudge(rng, prop) {
  const dx = Math.round(range(rng, -14, 14));
  const dy = Math.round(range(rng, -8, 8));
  const box = prop.box;
  return {
    ...prop,
    box: {
      ...box,
      x: Math.max(4, Math.min(SCENE - box.w - 4, box.x + dx)),
      y: Math.max(4, Math.min(SCENE - box.h - 4, box.y + dy)),
    },
  };
}

function board(ctx, p, y, x = 40, w = 536) {
  inkRect(ctx, x, y, w, 14, p.terra, { r: 3 });
  inkLine(ctx, x + 8, y + 9, x + w - 8, y + 9, { lw: 2, colour: p.terraHi });
}

function dawnPalette() {
  const p = paletteFor('dawn');
  return { ...p, floor: tint(p.wall, p.shadow, 0.5) };
}

function noonPalette() {
  const p = paletteFor('noon');
  return { ...p, floor: tint(p.wall, p.shadow, 0.5) };
}

function duskPalette() {
  const p = paletteFor('dusk');
  return { ...p, floor: tint(p.wall, p.shadow, 0.5), deck: tint(p.terra, p.shadow, 0.22) };
}

// --- room 1: dawn, the potting bench ---------------------------------------

function dawnBackground(ctx, p) {
  ctx.fillStyle = p.wall;
  ctx.fillRect(0, 0, SCENE, SCENE);
  ctx.fillStyle = p.floor;
  ctx.fillRect(0, 500, SCENE, SCENE - 500);
  inkLine(ctx, 0, 500, SCENE, 500, { lw: 3 });
  inkRect(ctx, 18, 434, SCENE - 36, 22, p.terraHi, { r: 4 });
  inkLine(ctx, 26, 448, SCENE - 26, 448, { lw: 2, colour: p.terra });
  inkRect(ctx, 34, 456, 18, 44, p.glass, { lw: 3, r: 3 });
  inkRect(ctx, 564, 456, 18, 44, p.glass, { lw: 3, r: 3 });
}

function dawnRoom(seed) {
  const rng = makeRng(`${seed}:dawn`);
  const decor = [
    nudge(rng, { kind: 'leafSpray', box: { x: 34, y: 148, w: 96, h: 152 } }),
    nudge(rng, { kind: 'crate', box: { x: 486, y: 168, w: 100, h: 78 } }),
    nudge(rng, { kind: 'potStack', box: { x: 500, y: 252, w: 76, h: 60 } }),
    nudge(rng, { kind: 'stones', box: { x: 60, y: 546, w: 150, h: 44 } }),
    nudge(rng, { kind: 'potStack', box: { x: 300, y: 168, w: 78, h: 62 } }),
    nudge(rng, { kind: 'jar', box: { x: 396, y: 150, w: 70, h: 104 } }),
    nudge(rng, { kind: 'crate', box: { x: 240, y: 504, w: 96, h: 78 } }),
    nudge(rng, { kind: 'leafSpray', box: { x: 152, y: 500, w: 62, h: 92 } }),
  ];
  const shifts = [
    { kind: 'pot', shift: true, box: { x: 60, y: 344, w: 96, h: 92 } },
    { kind: 'fern', shift: true, box: { x: 176, y: 276, w: 116, h: 160 } },
    { kind: 'wateringCan', shift: true, box: { x: 320, y: 338, w: 130, h: 100 } },
    { kind: 'jar', shift: true, box: { x: 450, y: 320, w: 92, h: 126 } },
    { kind: 'stool', shift: true, box: { x: 440, y: 502, w: 176, h: 114 } },
  ];
  return {
    props: [...decor, { kind: 'pane', box: { x: 16, y: 12, w: 584, h: 126 } }, ...shifts],
    background: dawnBackground,
    palette: dawnPalette(),
    meta: META[0],
  };
}

// --- room 2: noon, the staging shelf ---------------------------------------

function noonBackground(ctx, p) {
  ctx.fillStyle = p.wall;
  ctx.fillRect(0, 0, SCENE, SCENE);
  inkRect(ctx, 34, 60, 14, 520, p.glass, { lw: 3, r: 3 });
  inkRect(ctx, 566, 60, 14, 520, p.glass, { lw: 3, r: 3 });
  board(ctx, p, 170);
  board(ctx, p, 320);
  board(ctx, p, 470);
}

function noonRoom(seed) {
  const rng = makeRng(`${seed}:noon`);
  const decor = [
    nudge(rng, { kind: 'pane', box: { x: 230, y: 6, w: 282, h: 148 } }),
    nudge(rng, { kind: 'potStack', box: { x: 440, y: 112, w: 70, h: 56 } }),
    nudge(rng, { kind: 'potStack', box: { x: 200, y: 264, w: 62, h: 54 } }),
    nudge(rng, { kind: 'leafSpray', box: { x: 512, y: 210, w: 62, h: 96 } }),
    nudge(rng, { kind: 'crate', box: { x: 78, y: 386, w: 92, h: 82 } }),
    nudge(rng, { kind: 'potStack', box: { x: 470, y: 414, w: 70, h: 54 } }),
    nudge(rng, { kind: 'climber', box: { x: 440, y: 470, w: 70, h: 120 } }),
    nudge(rng, { kind: 'jar', box: { x: 540, y: 120, w: 60, h: 100 } }),
    nudge(rng, { kind: 'potStack', box: { x: 140, y: 396, w: 66, h: 54 } }),
    nudge(rng, { kind: 'leafSpray', box: { x: 470, y: 336, w: 62, h: 88 } }),
  ];
  const shifts = [
    { kind: 'seedTray', shift: true, box: { x: 74, y: 96, w: 160, h: 84 } },
    { kind: 'lantern', shift: true, box: { x: 286, y: 44, w: 78, h: 120 } },
    { kind: 'bracket', shift: true, box: { x: 486, y: 184, w: 76, h: 56 } },
    { kind: 'snail', shift: true, box: { x: 230, y: 136, w: 64, h: 50 } },
    { kind: 'climber', shift: true, back: 'wall', box: { x: 56, y: 184, w: 100, h: 132 } },
    { kind: 'hang', shift: true, back: 'wall', box: { x: 386, y: 190, w: 74, h: 122 } },
    { kind: 'trowel', shift: true, box: { x: 320, y: 344, w: 110, h: 136 } },
  ];
  return { props: [...decor, ...shifts], background: noonBackground, palette: noonPalette(), meta: META[1] };
}

// --- room 3: dusk, the pond corner -----------------------------------------

function duskBackground(ctx, p) {
  ctx.fillStyle = p.wall;
  ctx.fillRect(0, 0, SCENE, SCENE);
  ctx.fillStyle = p.deck;
  ctx.fillRect(0, 380, SCENE, 90);
  inkLine(ctx, 0, 380, SCENE, 380, { lw: 3 });
  inkLine(ctx, 0, 470, SCENE, 470, { lw: 3 });
  ctx.fillStyle = p.water;
  ctx.fillRect(0, 470, SCENE, SCENE - 470);
  inkLine(ctx, 0, 470, SCENE, 470, { lw: 3 });
}

function duskRoom(seed) {
  const rng = makeRng(`${seed}:dusk`);
  const decor = [
    nudge(rng, { kind: 'pane', box: { x: 40, y: 12, w: 300, h: 120 } }),
    nudge(rng, { kind: 'reed', box: { x: 24, y: 476, w: 56, h: 132 } }),
    nudge(rng, { kind: 'stones', box: { x: 96, y: 560, w: 96, h: 40 } }),
    nudge(rng, { kind: 'potStack', box: { x: 520, y: 394, w: 70, h: 56 } }),
    nudge(rng, { kind: 'crate', box: { x: 340, y: 320, w: 88, h: 62 } }),
    nudge(rng, { kind: 'leafSpray', box: { x: 268, y: 96, w: 62, h: 84 } }),
    nudge(rng, { kind: 'reed', box: { x: 556, y: 470, w: 52, h: 130 } }),
    nudge(rng, { kind: 'stones', box: { x: 430, y: 576, w: 96, h: 36 } }),
    nudge(rng, { kind: 'potStack', box: { x: 60, y: 322, w: 66, h: 56 } }),
  ];
  const shifts = [
    { kind: 'sign', shift: true, box: { x: 40, y: 186, w: 130, h: 162 } },
    { kind: 'dragonfly', shift: true, box: { x: 190, y: 208, w: 100, h: 84 } },
    { kind: 'lamp', shift: true, box: { x: 404, y: 190, w: 196, h: 200 } },
    { kind: 'bench', shift: true, box: { x: 196, y: 300, w: 190, h: 142 } },
    { kind: 'plank', shift: true, box: { x: 22, y: 388, w: 132, h: 44 } },
    { kind: 'pebble', shift: true, back: 'deck', box: { x: 496, y: 424, w: 84, h: 32 } },
    { kind: 'pad', shift: true, box: { x: 84, y: 486, w: 110, h: 66 } },
    { kind: 'frog', shift: true, box: { x: 206, y: 490, w: 92, h: 76 } },
    { kind: 'ripple', shift: true, box: { x: 322, y: 492, w: 200, h: 118 } },
  ];
  return { props: [...decor, ...shifts], background: duskBackground, palette: duskPalette(), meta: META[2] };
}

const BUILDERS = [dawnRoom, noonRoom, duskRoom];

export function buildRoom(index, seed) {
  return BUILDERS[index](seed);
}

export function buildRooms(seed) {
  return BUILDERS.map((_, index) => buildRoom(index, seed));
}

export const ROOMS = META;
