// The run itself: builds the three fields, measures every change off the plates, paints the frame,
// and turns a click, a key or a staged ?shot= into the state the next frame draws.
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
const silent = params.get('sound') === 'off' || shot !== null;
sound.mute(silent);

/** Builds a field: its plan nudged by the seed, its changes measured off two paint passes. */
function buildField(scene) {
  const built = scene.build();
  const plan = seedJitter(built.plan, seed);
  const measured = measureChanges({ plan, changes: built.changes }, scene.title);
  return { title: scene.title, kicker: scene.kicker, changes: built.changes, measured };
}

const fields = SCENES.map(buildField);
let run = session.newSession(fields);
const view = { pointer: null, print: -1, seconds: 0, tickAt: 0, keys: null };

// Three frames the address can pose, so the entry's screenshots are the game's own render: a hunt in
// any field with any number of finds, the first field on its title ribbon, and the win.
function stageHunt(fieldIndex, foundCount, withHint = false) {
  const field = fields[fieldIndex];
  const ids = field.measured.changes.slice(0, foundCount).map((change) => change.id);
  session.stage(run, fieldIndex, ids);
  run.startedAt = -30;
  run.timeLeft = fieldIndex === 2 ? 24 : 31;
  run.streak = foundCount;
  run.bestStreak = foundCount;
  run.hintsLeft = fieldIndex === 2 ? 1 : 2;
  run.lastFind = field.measured.changes[foundCount - 1] ?? null;
  run.lastFindAt = -1;
  // One hint left running on the hunt, so the frame shows a hint behaving on both prints.
  run.hintAt = withHint ? field.measured.changes[foundCount] ?? null : null;
  run.hintUntil = withHint ? Number.POSITIVE_INFINITY : 0;
  if (withHint) {
    run.hintsLeft -= 1;
    run.hintsUsed += 1;
  }
}

if (shot === 'play') {
  stageHunt(
    Math.min(2, Math.max(0, Number(params.get('field') ?? 2))),
    Math.max(0, Number(params.get('found') ?? 3)),
    params.get('hint') === '1',
  );
} else if (shot === 'start') {
  run.startedAt = 0;
} else if (shot === 'end') {
  session.stage(run, 2, fields[2].measured.changes.map((change) => change.id));
  run.startedAt = -80;
  run.timeLeft = 19;
  run.hintsLeft = 0;
  run.streak = 7;
  run.bestStreak = 7;
  run.hintsUsed = 2;
  run.misses = 1;
  run.won = true;
}

// The pointer is a crosshair over the prints, so the mouse itself is hidden there.
canvas.addEventListener('pointermove', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * BOARD.w;
  const y = ((event.clientY - rect.top) / rect.height) * BOARD.h;
  const print = printAt(x, y);
  view.pointer = print >= 0 ? { x: x - PANELS[print].x, y: y - PANELS[print].y } : null;
  view.print = print;
  canvas.style.cursor = print >= 0 ? 'none' : hitHint(x, y) ? 'pointer' : 'default';
});

canvas.addEventListener('pointerleave', () => {
  view.pointer = null;
  view.print = -1;
});

canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * BOARD.w;
  const y = ((event.clientY - rect.top) / rect.height) * BOARD.h;
  if (hitHint(x, y)) {
    useHint();
    return;
  }
  const print = printAt(x, y);
  if (print < 0) return;
  click(print, x - PANELS[print].x, y - PANELS[print].y);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'h' || event.key === 'H') useHint();
  if (event.key === 'r' || event.key === 'R') restart();
  if (event.key === 'm' || event.key === 'M') sound.toggle();
  if (event.key.startsWith('Arrow')) probeMove(event);
  if (event.key === ' ' || event.key === 'Enter') {
    if (atTitle(run) || run.won || run.lost) {
      event.preventDefault();
      if (run.won || run.lost) restart();
      else run.startedAt = view.seconds;
      return;
    }
    probeSearch(event);
  }
});

/** The keyboard probe: it starts at the middle of the first print and walks in 12-pixel steps. */
function probe() {
  if (!view.keys) view.keys = { print: 0, x: PANEL.w / 2, y: PANEL.h / 2 };
  return view.keys;
}

function probeMove(event) {
  const step = event.shiftKey ? 3 : 12;
  const k = probe();
  if (event.key === 'ArrowLeft') k.x = Math.max(0, k.x - step);
  if (event.key === 'ArrowRight') k.x = Math.min(PANEL.w, k.x + step);
  if (event.key === 'ArrowUp') k.y = Math.max(0, k.y - step);
  if (event.key === 'ArrowDown') k.y = Math.min(PANEL.h, k.y + step);
  if (event.key === 'ArrowLeft' && k.x === 0) k.print = 0;
  if (event.key === 'ArrowRight' && k.x === PANEL.w) k.print = 1;
  canvas.style.cursor = 'none';
  event.preventDefault();
}

function probeSearch(event) {
  const k = probe();
  event.preventDefault();
  click(k.print, k.x, k.y);
}

let last = 0;
function frame(now) {
  // A staged frame is frozen on one clock value, so ?shot= reproduces the same image on every run;
  // a played run follows the browser's clock so the hint's pulse and the win's confetti move.
  const seconds = shot === null ? now / 1000 : 2.5;
  const dt = last === 0 ? 0 : Math.min(0.05, seconds - last);
  last = seconds;
  view.seconds = seconds;
  step(dt, seconds);
  draw(seconds);
  requestAnimationFrame(frame);
}

function step(dt, seconds) {
  if (shot !== null) return;
  if (run.won || run.lost) return;
  if (run.startedAt === 0) return;
  const state = session.tick(run, dt);
  if (state === 'lost') {
    sound.playLost();
    return;
  }
  if (run.timeLeft <= 10 && seconds - view.tickAt > 1) {
    view.tickAt = seconds;
    sound.playTick(Math.ceil(run.timeLeft));
  }
  if (session.remaining(run) === 0) {
    const settled = session.settleField(run, seconds);
    if (settled === 'advanced') sound.playFieldEnd();
    if (settled === 'won') sound.playWin();
  }
}

function click(print, x, y) {
  if (run.won || run.lost) return;
  if (run.startedAt === 0) run.startedAt = view.seconds;
  const field = session.fieldOf(run);
  const hit = changeAt(field.measured, x, y);
  if (hit === null || run.found.has(`${run.index}:${hit.id}`)) {
    session.recordMiss(run, view.seconds);
    sound.playMiss();
    if (run.timeLeft <= 0) sound.playLost();
    return;
  }
  const result = session.recordFind(run, hit, view.seconds);
  sound.playFind(hit.number);
  if (result.remaining === 0) {
    const settled = session.settleField(run, view.seconds);
    if (settled === 'advanced') sound.playFieldEnd();
    if (settled === 'won') sound.playWin();
  }
}

function useHint() {
  if (run.won || run.lost) return;
  if (run.startedAt === 0) run.startedAt = view.seconds;
  const change = session.spendHint(run, view.seconds);
  if (change === null) return;
  sound.playHint();
}

/** Whether the title ribbon is up, so Space can start the run from the keyboard. */
export function atTitle(session) {
  return session.startedAt === 0;
}

/** A fresh run over the same measured fields: the plates are not rebuilt, so a retry is instant. */
function restart() {
  run = session.newSession(fields);
  run.startedAt = view.seconds;
  patched.clear();
}

function draw(seconds) {
  const field = session.fieldOf(run);
  drawHud(ctx, run, view, seconds);

  for (let print = 0; print < PANELS.length; print++) {
    const p = PANELS[print];
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.x, p.y, PANEL.w, PANEL.h);
    ctx.clip();
    // The plan is painted in print-local coordinates, so the panel's own origin is the translate.
    ctx.translate(p.x, p.y);
    paintPlan(ctx, print === 0 ? field.measured.plan : patchedPlan(field));
    ctx.restore();
  }

  // Every found change wears its ring on both prints; a hint rings the next one on both prints too.
  for (let print = 0; print < PANELS.length; print++) {
    for (const change of field.measured.changes) {
      if (!run.found.has(`${run.index}:${change.id}`)) continue;
      const fresh = change.id === run.lastFind?.id;
      drawRing(ctx, change, print, { age: fresh ? seconds - run.lastFindAt : 9 });
      if (fresh) drawPop(ctx, change, print, seconds - run.lastFindAt);
    }
    if (run.hintAt && seconds < run.hintUntil) drawHint(ctx, run.hintAt, print, seconds);
  }

  for (let print = 0; print < PANELS.length; print++) {
    const p = PANELS[print];
    drawCaption(ctx, p.x + PANEL.w / 2, p.y - 12, print === 0 ? 'PRINT ONE' : 'PRINT TWO', { bg: UI.panel });
  }

  // The arrow keys walk a probe over the print the mouse last visited, so the hunt plays from the
  // keyboard alone; Space or Enter searches where the probe stands.
  if (view.keys && !run.won && !run.lost) drawProbe(ctx, view.keys);
  if (run.won) drawConfetti(ctx, seconds);
  if (run.lastMiss && seconds - run.lastMissAt < 0.42 && view.pointer !== null) {
    drawMiss(ctx, view.pointer, seconds - run.lastMissAt);
  }
  if (view.pointer && view.print >= 0 && !run.won && !run.lost) drawCursor(ctx, view.pointer, view.print);
}

/** The second print: the same plan with the field's changes applied, built once per field. */
const patched = new Map();
function patchedPlan(field) {
  const cached = patched.get(field);
  if (cached) return cached;
  const plan = field.measured.plan.map((item) => ({ ...item }));
  for (const change of field.changes) change.patch(plan);
  patched.set(field, plan);
  return plan;
}

/** Confetti for the win: short flat streamers around the frame's edge, clear of both prints. */
function drawConfetti(ctx, seconds) {
  ctx.save();
  const colours = [UI.coral, UI.gold, UI.green, '#2f8ad6', UI.panel];
  for (let i = 0; i < 26; i++) {
    const band = i % 2 === 0 ? 74 + ((i * 37) % 10) : 606 - ((i * 23) % 12);
    const x = 18 + ((i * 197 + Math.floor(seconds * 26)) % 1116);
    ctx.save();
    ctx.translate(x, band);
    ctx.rotate((i * 0.7 + seconds * 1.6) % (Math.PI * 2));
    ctx.fillStyle = colours[i % colours.length];
    ctx.fillRect(-7, -3, 14, 6);
    ctx.restore();
  }
  ctx.restore();
}

requestAnimationFrame(frame);
requestAnimationFrame(() => {
  window.__frameReady = true;
});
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
