// Boot: the canvas, the clock, the input, the staged frames the screenshot queries ask for, and the
// line screen readers announce. The rest of the game lives in session.js and render.js.

import { PLATES } from './plates/index.js';
import { Run, RUN_SECONDS } from './session.js';
import { VIEW, PANEL, boxOnScreen, panelAt, panelOrigin } from './layout.js';
import { drawFrame, startAudit, stopAudit } from './render.js';
import { sound } from './audio.js';
import { seedFrom } from './paper.js';

const canvas = document.querySelector('#board');
const ctx = canvas.getContext('2d', { alpha: false });
const status = document.querySelector('#status');
const params = new URLSearchParams(location.search);

const seedText = (params.get('seed') ?? '1').slice(0, 64);
const seed = seedFrom(seedText);

const run = new Run(PLATES);
const state = { lens: null, seed, cursor: null, pop: [], still: false };
const sfx = sound(params.get('sound') !== 'off');

let frozen = false;
let announced = '';
let raf = 0;
let last = performance.now();

// --- staged frames -------------------------------------------------------------------------
// The three frames the screenshots are taken from. Each is posed by finding changes by id, never
// by waiting, so a query gives the same picture on every run.
function pose(query) {
  if (!query) return;
  if (query === 'plate') {
    // an inspection frame: any plate on its own, with nothing found, for checking a change's box
    run.index = Math.max(0, Math.min(PLATES.length - 1, Number(params.get('n') ?? 1)));
    run.seconds = RUN_SECONDS;
    return;
  }
  if (query === 'start') {
    run.index = 0;
    run.seconds = RUN_SECONDS;
    return;
  }
  if (query === 'play') {
    // the cover: the picture house, the hardest plate, four found with a fifth held up by a hint
    run.index = 2;
    ['hand', 'can', 'frond', 'moon', 'bell'].forEach((id) => run.found[0].add(id));
    ['reel', 'sprocket', 'lamp', 'knob', 'cup', 'switch', 'date'].forEach((id) => run.found[1].add(id));
    ['seatswap', 'screen', 'tear', 'exit'].forEach(find);
    run.score = 1585;
    run.misses = 1;
    run.hints = 1;
    run.seconds = 46;
    run.hintAt = { id: 'tie' };
    run.hintLeft = 4;
    return;
  }
  if (query === 'end') {
    // the projection booth six parts cleared of seven and the clock nearly gone
    run.index = 1;
    ['hand', 'can', 'frond', 'moon', 'bell'].forEach((id) => run.found[0].add(id));
    ['reel', 'sprocket', 'lamp', 'knob', 'cup', 'switch'].forEach(find);
    run.score = 1210;
    run.misses = 3;
    run.hints = 0;
    run.seconds = 7;
  }
}

function find(id) {
  const plate = run.plate;
  const diff = plate.diffs.find((d) => d.id === id);
  if (!diff) return;
  run.found[run.index].add(diff.id);
}

// --- the loop ------------------------------------------------------------------------------
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (!frozen) run.tick(dt);
  drawFrame(ctx, run, state);
  const line = describe();
  if (line !== announced) {
    status.textContent = line;
    announced = line;
  }
  if (!frozen) raf = requestAnimationFrame(frame);
}

function describe() {
  if (run.scene === 'won') return `The house is clear. ${run.total} changes found, score ${run.score}. Press R for another run.`;
  if (run.scene === 'lost') return `Out of time. ${run.foundAll} of ${run.total} changes found. Press R for another run.`;
  if (run.scene === 'interlude') return `Print cleared. ${run.plate.name} next, with ${run.plate.diffs.length} changes. Press space.`;
  return `${run.plate.name}. ${run.remainingHere} changes still hidden of ${run.plate.diffs.length}. Clock ${run.clock}. Score ${run.score}.`;
}

// --- input ---------------------------------------------------------------------------------
function pointOf(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.w,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.h,
  };
}

function handleTap(px, py) {
  if (run.scene === 'interlude') {
    run.nextPlate();
    return;
  }
  if (run.scene !== 'playing') return;
  const spot = panelAt(px, py);
  if (!spot) return;
  const result = run.tap(spot.plateX, spot.plateY);
  if (result.hit) sfx.find();
  else if (!result.repeat) sfx.miss();
}

canvas.addEventListener('pointermove', (event) => {
  state.cursor = pointOf(event);
});

canvas.addEventListener('pointerdown', (event) => {
  const p = pointOf(event);
  state.cursor = p;
  if (event.button === 2) {
    // the right button is the lens: a magnified well on the print under the cursor while held
    state.lens = { x: p.x, y: p.y, held: true };
    return;
  }
  handleTap(p.x, p.y);
});

canvas.addEventListener('pointerup', (event) => {
  if (event.button === 2) state.lens = null;
});

canvas.addEventListener('contextmenu', (event) => event.preventDefault());
canvas.addEventListener('pointerleave', () => {
  state.cursor = null;
  state.lens = null;
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'r') {
    run.reset();
    return;
  }
  if (key === 'h') {
    if (run.hint()) sfx.hint();
    return;
  }
  if (key === ' ' || key === 'enter') {
    event.preventDefault();
    if (run.scene === 'interlude') run.nextPlate();
    else if (run.scene === 'won' || run.scene === 'lost') run.reset();
    else if (state.cursor) handleTap(state.cursor.x, state.cursor.y);
    return;
  }
  if (key === 'l') {
    state.lens = { x: state.cursor?.x ?? VIEW.w / 2, y: state.cursor?.y ?? VIEW.h / 2, held: true };
    return;
  }
  if (key.startsWith('arrow')) {
    event.preventDefault();
    const step = event.shiftKey ? 2 : 7;
    const c = state.cursor ?? { x: panelOrigin('a').x + 40, y: panelOrigin('a').y + 40 };
    const dx = key === 'arrowleft' ? -step : key === 'arrowright' ? step : 0;
    const dy = key === 'arrowup' ? -step : key === 'arrowdown' ? step : 0;
    state.cursor = {
      x: Math.max(4, Math.min(VIEW.w - 4, c.x + dx)),
      y: Math.max(4, Math.min(VIEW.h - 4, c.y + dy)),
    };
    if (state.lens?.held) state.lens = { ...state.lens, x: state.cursor.x, y: state.cursor.y };
  }
});

window.addEventListener('keyup', (event) => {
  if (event.key.toLowerCase() === 'l') state.lens = null;
});

// --- boot ----------------------------------------------------------------------------------
const shot = params.get('shot');
if (shot) {
  // A staged frame: nothing ticks, and every animated stroke is drawn at a fixed phase, so the same
  // query gives the same picture on every run.
  frozen = true;
  state.still = true;
  pose(shot);
  last = performance.now();
  drawFrame(ctx, run, state);
  status.textContent = describe();
} else {
  pose(params.get('frame'));
  raf = requestAnimationFrame(frame);
}

// A tiny inspection hook, so a keyboard check can ask the page what it thinks it is showing.
window.paperMoon = () => ({
  scene: run.scene,
  plate: run.plate.key,
  accent: run.plate.room.accent,
  remaining: run.remainingHere,
  found: run.foundAll,
  total: run.total,
  clock: run.clock,
  score: run.score,
  misses: run.misses,
  hints: run.hints,
  diffs: run.plate.diffs.map((d) => ({ id: d.id, label: d.label, box: d.box, found: run.found[run.index].has(d.id) })),
  plates: run.plates.map((p) => ({ key: p.key, name: p.name, diffs: p.diffs.map((d) => ({ id: d.id, box: d.box })) })),
  panel: { w: PANEL.w, h: PANEL.h, y: PANEL.y },
  firstBox: boxOnScreen('b', run.plate.diffs[0].box),
});

// The layout audit: draw the current frame once with the labels recorded, and hand them back.
window.paperMoonAudit = () => {
  startAudit();
  drawFrame(ctx, run, state);
  return stopAudit();
};

// A test hook: park the run on one plate with nothing found, for checking a change's own click box.
window.paperMoonReset = (n) => {
  run.reset();
  run.index = Math.max(0, Math.min(PLATES.length - 1, Number(n) || 0));
  return run.plate.key;
};
