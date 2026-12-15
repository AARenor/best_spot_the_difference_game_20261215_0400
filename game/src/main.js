// Balloon Rally — the entry point. It builds the three fields once (a scene's plan nudged by the
// seed, then every change measured off the plates), paints the frame and both prints, and turns a
// click, a key or a staged ?shot= into the state the next frame draws.
import { BOARD, PANELS, PANEL, printAt } from './layout.js';
import { paintPlan } from './plan.js';
import { measureChanges, changeAt } from './compare.js';
import { seedJitter } from './rng.js';
import { UI, TYPE, tracked, roundRect } from './theme.js';
import { drawHud, hitHint } from './hud.js';
import { drawRing, drawPop, drawHint, drawMiss, drawCursor, drawCaption, drawProbe } from './marks.js';
import * as session from './session.js';
import * as sound from './audio.js';
import * as dawn from './scenes/dawn.js';
import * as noon from './scenes/noon.js';
import * as night from './scenes/night.js';

const SCENES = [dawn, noon, night];

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shot = params.get('shot');
const frozen = shot !== null;
sound.mute(frozen || params.get('sound') === 'off');

/** Draws are isolated one from another: a change that throws cannot take the frame down with it. */
const warned = new Set();
function guard(what, fn) {
  try {
    return fn();
  } catch (error) {
    if (!warned.has(what)) {
      warned.add(what);
      console.error(`rally: ${what} failed`, error);
    }
    return null;
  }
}

/** One field of the run: its name, the plan the first print paints, and every change measured. */
function buildField(scene) {
  const built = scene.build();
  const plan = seedJitter(built.plan, seed);
  const measured = measureChanges({ plan, changes: built.changes }, scene.title);
  return { title: scene.title, kicker: scene.kicker, changes: built.changes, measured, plan: measured.plan };
}

const fields = SCENES.map(buildField);
let run = session.newSession(fields);
const view = { pointer: null, print: -1, seconds: 0, tickAt: 0, keys: null, missPoint: null };

// The address can pose three frames, so the entry's screenshots are the game's own render: a hunt in
// any field with any number of finds, the first field on its title ribbon, and the win.
function stagePlay(fieldIndex, foundCount, withHint) {
  const index = Math.max(0, Math.min(fields.length - 1, Math.floor(fieldIndex)));
  const field = fields[index];
  const changes = field.measured.changes;
  const found = Math.max(0, Math.min(changes.length, Math.floor(foundCount)));
  session.stage(run, index, changes.slice(0, found).map((change) => change.id));
  run.startedAt = -30;
  run.timeLeft = index === 2 ? 24 : 31;
  run.streak = found;
  run.bestStreak = found;
  run.lastFind = found > 0 ? changes[found - 1] : null;
  run.lastFindAt = -1;
  if (withHint && found < changes.length) {
    run.hintAt = changes[found];
    run.hintUntil = Number.POSITIVE_INFINITY;
    run.hintsLeft = Math.max(0, run.hintsLeft - 1);
    run.hintsUsed += 1;
  }
}

if (shot === 'play') {
  stagePlay(
    Number(params.get('field') ?? 1),
    Number(params.get('found') ?? 3),
    params.get('hint') === '1',
  );
} else if (shot === 'start') {
  run.startedAt = 0;
} else if (shot === 'end') {
  const last = fields.length - 1;
  session.stage(run, last, fields[last].measured.changes.map((change) => change.id));
  run.startedAt = -80;
  run.timeLeft = 19;
  run.hintsLeft = 0;
  run.hintsUsed = 2;
  run.streak = 7;
  run.bestStreak = 7;
  run.misses = 1;
  run.won = true;
}

/** A pointer or a click in board coordinates, whatever the canvas is scaled to on the page. */
function boardPointOf(event) {
  const rect = canvas.getBoundingClientRect();
  const sx = rect.width === 0 ? 1 : BOARD.w / rect.width;
  const sy = rect.height === 0 ? 1 : BOARD.h / rect.height;
  return { x: (event.clientX - rect.left) * sx, y: (event.clientY - rect.top) * sy };
}

// The pointer is a crosshair over the prints, so the mouse itself is hidden there.
canvas.addEventListener('pointermove', (event) => {
  const point = boardPointOf(event);
  const print = printAt(point.x, point.y);
  if (print < 0) {
    view.pointer = null;
    view.print = -1;
    canvas.style.cursor = hitHint(point.x, point.y) ? 'pointer' : 'default';
    return;
  }
  view.pointer = { x: point.x - PANELS[print].x, y: point.y - PANELS[print].y };
  view.print = print;
  canvas.style.cursor = 'none';
});

canvas.addEventListener('pointerleave', () => {
  view.pointer = null;
  view.print = -1;
  canvas.style.cursor = 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const point = boardPointOf(event);
  if (hitHint(point.x, point.y)) {
    useHint();
    return;
  }
  const print = printAt(point.x, point.y);
  if (print < 0) return;
  click(print, { x: point.x - PANELS[print].x, y: point.y - PANELS[print].y }, point);
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'h' || key === 'H') {
    useHint();
    return;
  }
  if (key === 'r' || key === 'R') {
    restart();
    return;
  }
  if (key === 'm' || key === 'M') {
    sound.toggle();
    return;
  }
  if (key.startsWith('Arrow')) {
    walkProbe(key, event.shiftKey);
    return;
  }
  if (key === ' ' || key === 'Enter') {
    if (run.won || run.lost) {
      event.preventDefault();
      restart();
      return;
    }
    if (run.startedAt === 0) {
      event.preventDefault();
      run.startedAt = view.seconds;
      return;
    }
    event.preventDefault();
    const probe = walkProbe();
    click(probe.print, { x: probe.x, y: probe.y }, {
      x: PANELS[probe.print].x + probe.x,
      y: PANELS[probe.print].y + probe.y,
    });
  }
});

/** The keyboard probe: it starts at the middle of the first print and walks in 12-pixel steps. */
function walkProbe(key = null, fine = false) {
  if (!view.keys) view.keys = { print: 0, x: PANEL.w / 2, y: PANEL.h / 2 };
  const probe = view.keys;
  if (key === null) return probe;
  const step = fine ? 3 : 12;
  if (key === 'ArrowLeft') {
    if (probe.x - step < 0 && probe.print === 1) {
      probe.print = 0;
      probe.x = PANEL.w;
    } else {
      probe.x = Math.max(0, probe.x - step);
    }
  } else if (key === 'ArrowRight') {
    if (probe.x + step > PANEL.w && probe.print === 0) {
      probe.print = 1;
      probe.x = 0;
    } else {
      probe.x = Math.min(PANEL.w, probe.x + step);
    }
  } else if (key === 'ArrowUp') {
    probe.y = Math.max(0, probe.y - step);
  } else if (key === 'ArrowDown') {
    probe.y = Math.min(PANEL.h, probe.y + step);
  }
  return probe;
}

let last = 0;
let announced = false;
function frame(now) {
  // A staged frame is frozen on one clock value, so ?shot= reproduces the same image on every run;
  // a played run follows the browser's clock so the hint's pulse and the clock's ring move.
  const seconds = shot === null ? now / 1000 : 2.5;
  const dt = last === 0 ? 0 : Math.min(0.05, Math.max(0, seconds - last));
  last = seconds;
  view.seconds = seconds;
  guard('step', () => step(dt, seconds));
  guard('draw', () => draw(seconds));
  if (!announced) {
    announced = true;
    window.__frameReady = true;
  }
  requestAnimationFrame(frame);
}

function step(dt, seconds) {
  if (frozen) return;
  if (run.won || run.lost) return;
  if (run.startedAt === 0) return;
  if (isCleared()) return;
  const state = session.tick(run, dt);
  if (state === 'lost') {
    sound.playLost();
    return;
  }
  if (run.timeLeft <= 10 && seconds - view.tickAt > 1) {
    view.tickAt = seconds;
    sound.playTick(Math.ceil(run.timeLeft));
  }
  if (session.remaining(run) === 0) settle(seconds);
}

/** Whether the field is clear: the run moves to the next field or ends in a win. */
function isCleared() {
  return !run.won && !run.lost && run.startedAt !== 0 && session.remaining(run) === 0;
}

function settle(seconds) {
  const settled = session.settleField(run, seconds);
  if (settled === 'advanced') sound.playFieldEnd();
  if (settled === 'won') sound.playWin();
  return settled;
}

function click(print, local, board) {
  if (run.won || run.lost) return;
  if (isCleared()) return;
  if (run.startedAt === 0) run.startedAt = view.seconds;
  const field = session.fieldOf(run);
  const hit = changeAt(field.measured, local.x, local.y);
  if (hit === null || run.found.has(`${run.index}:${hit.id}`)) {
    view.missPoint = board;
    session.recordMiss(run, view.seconds);
    sound.playMiss();
    if (run.timeLeft <= 0) {
      run.lost = true;
      sound.playLost();
    }
    return;
  }
  const result = session.recordFind(run, hit, view.seconds);
  sound.playFind(hit.number);
  if (result.remaining === 0) settle(view.seconds);
}

function useHint() {
  if (run.won || run.lost) return;
  if (isCleared()) return;
  if (run.startedAt === 0) run.startedAt = view.seconds;
  const change = session.spendHint(run, view.seconds);
  if (change === null) return;
  sound.playHint();
}

/** Whether the run has not begun, so the title ribbon is up and Space starts it. */
export function atTitle(state) {
  return state.startedAt === 0;
}

/** A fresh run over the same measured fields: the plates are not rebuilt, so a retry is instant. */
function restart() {
  run = session.newSession(fields);
  run.startedAt = view.seconds;
  view.missPoint = null;
  view.tickAt = 0;
}

/** The second print: the same plan with the field's changes applied, built once per field. */
const patched = new Map();
function patchedPlan(field) {
  const cached = patched.get(field);
  if (cached) return cached;
  const plan = field.measured.plan.map((item) => ({ ...item }));
  for (const change of field.changes) guard(`change ${change.id}`, () => change.patch(plan));
  patched.set(field, plan);
  return plan;
}

function draw(seconds) {
  const field = session.fieldOf(run);
  guard('hud', () => drawHud(ctx, run, view, seconds));

  for (let print = 0; print < PANELS.length; print++) {
    guard(`print ${print}`, () => {
      const p = PANELS[print];
      ctx.save();
      try {
        ctx.beginPath();
        ctx.rect(p.x, p.y, PANEL.w, PANEL.h);
        ctx.clip();
        // The plan paints in print-local coordinates, so the panel's own origin is the translate.
        ctx.translate(p.x, p.y);
        paintPlan(ctx, print === 0 ? field.measured.plan : patchedPlan(field));
      } finally {
        ctx.restore();
      }
    });
  }

  // Every found change wears its ring on both prints; a hint rings the next one on both prints too.
  for (let print = 0; print < PANELS.length; print++) {
    for (const change of field.measured.changes) {
      if (!run.found.has(`${run.index}:${change.id}`)) continue;
      const fresh = run.lastFind !== null && run.lastFind.id === change.id;
      const age = fresh ? Math.max(0.05, seconds - run.lastFindAt) : 9;
      guard(`ring ${change.id}`, () => drawRing(ctx, change, print, { age }));
      if (fresh) guard(`pop ${change.id}`, () => drawPop(ctx, change, print, Math.max(0, seconds - run.lastFindAt)));
    }
    const hint = run.hintAt;
    if (hint && seconds < run.hintUntil) guard(`hint ${hint.id}`, () => drawHint(ctx, hint, print, seconds));
  }

  for (let print = 0; print < PANELS.length; print++) {
    const p = PANELS[print];
    guard(`caption ${print}`, () =>
      drawCaption(ctx, p.x + PANEL.w / 2, p.y - 12, print === 0 ? 'PRINT ONE' : 'PRINT TWO', { bg: UI.panel }),
    );
  }

  // The arrow keys walk a probe over the print the mouse last visited, so the hunt plays from the
  // keyboard alone; Space or Enter searches where the probe stands.
  if (view.keys && !run.won && !run.lost) guard('probe', () => drawProbe(ctx, view.keys));
  if (view.missPoint && run.lastMiss && seconds - run.lastMissAt < 0.42) {
    guard('miss', () => drawMiss(ctx, view.missPoint, Math.max(0, seconds - run.lastMissAt)));
  }
  if (view.pointer && view.print >= 0 && !run.won && !run.lost) {
    guard('cursor', () => drawCursor(ctx, view.pointer, view.print));
  }
}

requestAnimationFrame(frame);

// The page's own view of the run, for measurements: `run` is a getter because a restart replaces it.
window.__rally = {
  get run() {
    return run;
  },
  fields,
  session,
  patchedPlan,
  view,
};
