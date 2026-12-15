// Balloon Rally — the entry point index.html loads. It builds the three fields once (a scene's plan
// nudged by the seed, then every change measured off the plates), prints each field twice, and turns
// a click, a key or a staged ?shot= into the state the next frame draws.

import { BOARD, PANELS, PANEL, printAt } from './layout.js';
import { paintPlan } from './plan.js';
import { measureChanges, changeAt } from './compare.js';
import { seedJitter } from './rng.js';
import { UI } from './theme.js';
import { drawHud, hitHint } from './hud.js';
import { drawRing, drawPop, drawHint, drawMiss, drawCursor, drawCaption, drawProbe } from './marks.js';
import * as session from './session.js';
import * as sound from './audio.js';
import * as dawn from './scenes/dawn.js';
import * as noon from './scenes/noon.js';
import * as night from './scenes/night.js';

const SCENES = [dawn, noon, night];

const canvas = document.getElementById('board');
if (!canvas) throw new Error('main: no #board canvas');
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('main: no 2d context on #board');
const statusLine = document.getElementById('status');

const params = new URLSearchParams(location.search);

function intParam(name, fallback) {
  const raw = params.get(name);
  if (raw === null || raw.trim() === '') return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? Math.trunc(value) : fallback;
}

const seed = intParam('seed', 1) || 1;
const shotParam = params.get('shot');
const shot = shotParam === 'start' || shotParam === 'play' || shotParam === 'end' ? shotParam : null;
const frozen = shot !== null;
sound.mute(frozen || params.get('sound') === 'off');

// ---------------------------------------------------------------- the fields

// A plan's items are plain records of numbers, strings and arrays, so a copy that owns its own items
// is what every patch is handed: nothing written into print two can reach back into print one.
function copyPlan(plan) {
  const copy = new Array(plan.length);
  for (let i = 0; i < plan.length; i++) {
    const item = plan[i];
    if (!item || typeof item !== 'object') {
      copy[i] = item;
      continue;
    }
    const clone = {};
    for (const key of Object.keys(item)) {
      const value = item[key];
      if (Array.isArray(value)) {
        clone[key] = value.map((entry) => (entry && typeof entry === 'object' ? { ...entry } : entry));
      } else if (value && typeof value === 'object') {
        clone[key] = { ...value };
      } else {
        clone[key] = value;
      }
    }
    copy[i] = clone;
  }
  return copy;
}

// buildField = scene.build() -> seedJitter -> measureChanges, once per scene at load.
function buildField(scene) {
  const built = scene.build();
  const plan = seedJitter(built.plan, seed);
  const measured = measureChanges({ plan, changes: built.changes }, scene.title);
  return { title: scene.title, kicker: scene.kicker, changes: measured.changes, plan: measured.plan };
}

const fields = SCENES.map(buildField);

// Print two is print one with every change patched: the plan a player compares against.
const secondPrints = new Map();
function patchedPlan(field) {
  const cached = secondPrints.get(field);
  if (cached) return cached;
  const plan = copyPlan(field.plan);
  for (const change of field.changes) change.patch(plan);
  secondPrints.set(field, plan);
  return plan;
}

// ---------------------------------------------------------------- state

let run = session.newSession(fields);
const view = {
  seconds: 0,
  title: fields[0].title,
  kicker: fields[0].kicker,
  muted: sound.isMuted(),
  pointer: null,
  print: -1,
  pointing: { print: -1, x: 0, y: 0 },
  probe: null,
  missPoint: null,
  lastMissAt: 0,
};

const probe = { print: 0, x: PANEL.w / 2, y: PANEL.h / 2 };
const pops = [];
let hintTarget = null;
let now = 0;
let last = 0;
let lastTick = 0;
let lostSounded = false;
let announced = false;

function fieldNow() {
  return session.fieldOf(run);
}

function announce(text) {
  if (statusLine) statusLine.textContent = text;
}

function announceRun() {
  const field = fieldNow();
  if (!field) return;
  view.title = field.title;
  view.kicker = field.kicker;
  if (run.lost) {
    announce('The field went dark. Press space to print another rally.');
    return;
  }
  if (run.startedAt === 0) {
    announce('Balloon Rally. Three fields printed twice. Press space to start.');
    return;
  }
  if (run.won) {
    announce('All changes found. Press space for another rally.');
    return;
  }
  announce(
    field.title + ': ' + session.remaining(run) + ' changes left, ' + Math.ceil(run.timeLeft) + ' seconds in the field.',
  );
}

function startRun() {
  if (run.startedAt !== 0) return;
  run.startedAt = Math.max(0.001, now);
  announceRun();
}

function restart() {
  run = session.newSession(fields);
  secondPrints.clear();
  hintTarget = null;
  pops.length = 0;
  lostSounded = false;
  lastTick = 0;
  probe.print = 0;
  probe.x = PANEL.w / 2;
  probe.y = PANEL.h / 2;
  view.pointer = null;
  view.print = -1;
  view.pointing = { print: -1, x: 0, y: 0 };
  view.probe = null;
  view.missPoint = null;
  canvas.style.cursor = 'default';
  announceRun();
}

// ---------------------------------------------------------------- play

function spendAHint() {
  if (run.won || run.lost) return;
  if (run.startedAt === 0) startRun();
  const change = session.spendHint(run, now);
  if (change === null) return;
  hintTarget = change;
  sound.playHint();
  if (run.timeLeft <= 0) {
    run.lost = true;
    if (!lostSounded) {
      lostSounded = true;
      sound.playLost();
    }
  }
  announceRun();
}

function recordHit(change) {
  session.recordFind(run, change, now);
  pops.push({ change, at: now });
  sound.playFind(change.number);
  if (session.remaining(run) === 0) {
    const settled = session.settleField(run, now);
    if (settled === 'advanced') {
      hintTarget = null;
      pops.length = 0;
      lastTick = 0;
      view.probe = null;
      sound.playFieldEnd();
    } else if (settled === 'won') {
      sound.playWin();
    }
  }
  announceRun();
}

function recordWrong(boardX, boardY) {
  session.recordMiss(run, now);
  view.missPoint = { x: boardX, y: boardY };
  view.lastMissAt = now;
  sound.playMiss();
  if (run.timeLeft <= 0) {
    run.lost = true;
    if (!lostSounded) {
      lostSounded = true;
      sound.playLost();
    }
  }
  announceRun();
}

function searchAt(print, localX, localY) {
  if (run.won || run.lost) {
    restart();
    return;
  }
  if (run.startedAt === 0) startRun();
  const field = fieldNow();
  if (!field) return;
  const hit = changeAt(field, localX, localY);
  if (hit === null) {
    recordWrong(PANELS[print].x + localX, PANELS[print].y + localY);
    return;
  }
  if (run.found.has(run.index + ':' + hit.id)) return;
  recordHit(hit);
}

// ---------------------------------------------------------------- pointer

function boardPointOf(event) {
  const rect = canvas.getBoundingClientRect();
  const sx = rect.width === 0 ? 1 : BOARD.w / rect.width;
  const sy = rect.height === 0 ? 1 : BOARD.h / rect.height;
  return { x: (event.clientX - rect.left) * sx, y: (event.clientY - rect.top) * sy };
}

canvas.addEventListener('pointermove', (event) => {
  const point = boardPointOf(event);
  const print = printAt(point.x, point.y);
  view.print = print;
  if (print < 0) {
    view.pointer = null;
    view.pointing = { print: -1, x: 0, y: 0 };
    canvas.style.cursor = hitHint(point.x, point.y) ? 'pointer' : 'default';
    return;
  }
  view.pointer = { x: point.x - PANELS[print].x, y: point.y - PANELS[print].y };
  view.pointing = { print, x: view.pointer.x, y: view.pointer.y };
  canvas.style.cursor = 'none';
});

canvas.addEventListener('pointerleave', () => {
  view.pointer = null;
  view.print = -1;
  view.pointing = { print: -1, x: 0, y: 0 };
  canvas.style.cursor = 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return;
  const point = boardPointOf(event);
  if (hitHint(point.x, point.y)) {
    spendAHint();
    return;
  }
  const print = printAt(point.x, point.y);
  if (print < 0) {
    if (run.won || run.lost) restart();
    else if (run.startedAt === 0) startRun();
    return;
  }
  searchAt(print, point.x - PANELS[print].x, point.y - PANELS[print].y);
});

// ---------------------------------------------------------------- keyboard

function probePosition() {
  return { print: probe.print, x: probe.x, y: probe.y };
}

// The probe walks 12 px a press, 3 px with shift, and steps across the gutter between the prints.
function walkProbe(key, fast) {
  const step = fast ? 3 : 12;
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
  view.probe = probePosition();
  return view.probe;
}

window.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key;

  if (key === 'h' || key === 'H') {
    event.preventDefault();
    if (!event.repeat) spendAHint();
    return;
  }
  if (key === 'r' || key === 'R') {
    event.preventDefault();
    if (!event.repeat) restart();
    return;
  }
  if (key === 'm' || key === 'M') {
    event.preventDefault();
    if (!event.repeat) view.muted = sound.toggle();
    return;
  }
  if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
    event.preventDefault();
    walkProbe(key, event.shiftKey);
    return;
  }
  if (key === ' ' || key === 'Spacebar' || key === 'Enter') {
    event.preventDefault();
    if (event.repeat) return;
    if (run.won || run.lost) {
      restart();
      return;
    }
    if (run.startedAt === 0) {
      startRun();
      return;
    }
    if (view.probe === null) return;
    searchAt(view.probe.print, view.probe.x, view.probe.y);
  }
});

// ---------------------------------------------------------------- staging

// `?shot=` poses one frame and freezes the clock on 2.5 s, so a screenshot is the same image on every
// run; a played run follows the browser's clock so the hint and the ring move.
function stageFromQuery() {
  const fieldNumber = intParam('field', 1) || 1;
  const index = Math.max(0, Math.min(fields.length - 1, fieldNumber - 1));
  const field = fields[index];
  const changes = field.changes;

  if (shot === 'play') {
    const wanted = Math.max(0, Math.min(changes.length, intParam('found', 3)));
    session.stage(run, index, changes.slice(0, wanted).map((change) => change.id));
    run.startedAt = -30;
    run.timeLeft = index === 0 ? 31 : 24;
    run.streak = wanted;
    run.bestStreak = wanted;
    run.lastFind = wanted > 0 ? changes[wanted - 1] : null;
    run.lastFindAt = -1;
    if (intParam('hint', 0) > 0 && wanted < changes.length) {
      hintTarget = changes[wanted];
      run.hintsLeft = Math.max(0, run.hintsLeft - 1);
      run.hintsUsed += 1;
      run.hintAt = 2.2;
      run.hintUntil = 2.2 + 3.6;
    }
  } else if (shot === 'start') {
    session.stage(run, 0, []);
    run.startedAt = 0;
  } else if (shot === 'end') {
    const lastIndex = fields.length - 1;
    const lastChanges = fields[lastIndex].changes;
    session.stage(run, lastIndex, lastChanges.map((change) => change.id));
    run.won = true;
    run.startedAt = -80;
    run.timeLeft = 19;
    run.streak = lastChanges.length;
    run.bestStreak = lastChanges.length;
    run.lastFind = lastChanges[lastChanges.length - 1] || null;
    run.lastFindAt = -1;
    run.hintsLeft = 0;
    run.hintsUsed = 2;
  }

  const staged = fieldNow();
  if (staged) {
    view.title = staged.title;
    view.kicker = staged.kicker;
  }
}

// ---------------------------------------------------------------- the frame

function step(dt, seconds) {
  if (frozen) return;
  if (run.won || run.lost) return;
  if (run.startedAt === 0) return;
  const state = session.tick(run, dt);
  if (state === 'lost') {
    if (!lostSounded) {
      lostSounded = true;
      sound.playLost();
    }
    announceRun();
    return;
  }
  if (run.timeLeft <= 10 && seconds - lastTick > 1) {
    lastTick = seconds;
    sound.playTick(Math.ceil(run.timeLeft));
  }
  if (session.remaining(run) === 0) {
    const settled = session.settleField(run, seconds);
    if (settled === 'advanced') {
      hintTarget = null;
      pops.length = 0;
      lastTick = 0;
      view.probe = null;
      sound.playFieldEnd();
      announceRun();
    } else if (settled === 'won') {
      sound.playWin();
      announceRun();
    }
  }
}

function drawPrint(index, source, changes, seconds) {
  const panel = PANELS[index];
  ctx.save();
  ctx.beginPath();
  ctx.rect(panel.x, panel.y, PANEL.w, PANEL.h);
  ctx.clip();
  ctx.save();
  ctx.translate(panel.x, panel.y);
  paintPlan(ctx, source);
  ctx.restore();

  for (const change of changes) {
    if (!run.found.has(run.index + ':' + change.id)) continue;
    const fresh = run.lastFind !== null && run.lastFind.id === change.id;
    const age = fresh ? Math.max(0.05, seconds - run.lastFindAt) : 9;
    drawRing(ctx, change, index, { age });
  }
  if (hintTarget && seconds < run.hintUntil) drawHint(ctx, hintTarget, index, seconds - run.hintAt);
  ctx.restore();

  drawCaption(ctx, panel.x + PANEL.w / 2, panel.y - 13, index === 0 ? 'PRINT ONE' : 'PRINT TWO', {
    bg: UI.panel,
    size: 9,
    spacing: 1.8,
    height: 15,
  });
}

function drawPops(seconds) {
  const alive = [];
  for (const pop of pops) {
    const t = seconds - pop.at;
    if (t > 0.55) continue;
    for (let print = 0; print < PANELS.length; print++) drawPop(ctx, pop.change, print, Math.max(0, t));
    alive.push(pop);
  }
  pops.length = 0;
  for (const pop of alive) pops.push(pop);
}

function draw(seconds) {
  const field = fieldNow();
  drawHud(ctx, run, view, seconds);
  drawPrint(0, field.plan, field.changes, seconds);
  drawPrint(1, patchedPlan(field), field.changes, seconds);
  drawPops(seconds);
  if (view.missPoint !== null) {
    const age = seconds - view.lastMissAt;
    if (age <= 0.42) drawMiss(ctx, view.missPoint, Math.max(0, age));
    else view.missPoint = null;
  }
  if (view.probe !== null && !run.won && !run.lost) drawProbe(ctx, view.probe);
  if (!frozen && view.pointer !== null && view.print >= 0) drawCursor(ctx, view.pointer, view.print);
}

function frame(stamp) {
  const seconds = shot === null ? stamp / 1000 : 2.5;
  const dt = last === 0 ? 0 : Math.min(0.05, Math.max(0, seconds - last));
  last = seconds;
  now = seconds;
  view.seconds = seconds;
  step(dt, seconds);
  draw(seconds);
  if (!announced) {
    announced = true;
    announceRun();
    window.__frameReady = true;
  }
  requestAnimationFrame(frame);
}

stageFromQuery();
view.muted = sound.isMuted();

window.__rally = {
  get run() {
    return run;
  },
  fields,
  get session() {
    return run;
  },
  get patchedPlan() {
    return fieldNow() ? patchedPlan(fieldNow()) : null;
  },
  view,
};

requestAnimationFrame(frame);
