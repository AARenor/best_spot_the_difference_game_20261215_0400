// main.js — the board: builds the three passes, measures every change off the
// two prints, keeps their painted canvases, reads the URL, runs the frame loop,
// takes the input, and hands the live state to the screenshot tool on
// window.__spice. One bad painter must never blank the frame, so every kind of
// draw call runs inside its own guard.

import * as market from './market.js';
import * as session from './session.js';
import { makeRandom, jitter } from './rng.js';
import { measureChanges, changeAt } from './compare.js';
import { paintPlan } from './figures.js';
import { BOARD, CHIPS, PANEL, PANELS, printAt } from './layout.js';
import { drawHud, drawPassClear, hitHint } from './hud.js';
import { drawCrosshair, drawHint, drawLens, drawMiss, drawPop, drawProbe, drawRing, drawTag } from './marks.js';
import { poseShot } from './shots.js';
import * as audio from './audio.js';

const params = new URLSearchParams(window.location.search);

/** A number from the query string, or the fallback when it is missing or not a number. */
function readNumber(name, fallback) {
  const raw = params.get(name);
  if (raw == null || raw === '') return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
}

/** Read ?found: a bare count means the first N changes of the pass, a comma list means exactly those numbers. */
function readFound(raw) {
  if (raw == null || raw === '') return undefined;
  const trimmed = raw.trim();
  if (/^\d+$/.test(trimmed)) return Number(trimmed);
  return trimmed;
}

const shotName = params.get('shot') || '';
const shotMode = shotName !== '';
const seed = readNumber('seed', 0);
const soundOn = params.get('sound') !== 'off';
const lensAllowed = params.get('lens') !== 'off';
const zoom = Math.min(4, Math.max(1.4, readNumber('zoom', 2.3)));
const lensX = readNumber('lensx', NaN);
const lensY = readNumber('lensy', NaN);
const lensPrint = readNumber('lensprint', 0) >= 1 ? 1 : 0;
const hasLensPoint = Number.isFinite(lensX) && Number.isFinite(lensY);

const canvas = document.getElementById('board');
if (!canvas) throw new Error('the board canvas is missing from the page');
canvas.width = BOARD.w;
canvas.height = BOARD.h;
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

/** Paint one plan into a fresh 604x596 canvas, ready to blit and to magnify. */
function paintPrint(plan) {
  const sheet = document.createElement('canvas');
  sheet.width = PANEL.w;
  sheet.height = PANEL.h;
  paintPlan(sheet.getContext('2d'), plan);
  return sheet;
}

/** A deep copy of a plan with every change of the pass applied, so it paints as the altered print. */
function alteredPlan(plan, changes) {
  const copy = JSON.parse(JSON.stringify(plan));
  for (const change of changes) {
    if (typeof change.patch === 'function') change.patch(copy);
  }
  return copy;
}

// Build the three passes: jitter the plan by the seed, measure its changes, keep both prints.
const passes = [];
const prints = [];
const patchedPlan = new WeakMap();
for (let index = 0; index < 3; index += 1) {
  const built = market.build(index);
  const random = makeRandom(seed + index * 7919);
  const plan = jitter(built.plan, random, 2.2);
  const measured = measureChanges({ plan, changes: built.changes, title: built.title, kicker: built.kicker });
  patchedPlan.set(measured, alteredPlan(plan, built.changes));
  passes.push(measured);
  prints.push({ left: paintPrint(plan), right: paintPrint(patchedPlan.get(measured)) });
}

let run = session.newRun(passes);
let started = shotMode;

const view = {
  now: 0,
  pointer: null,
  mode: 'keys',
  probe: { print: 0, x: PANEL.w / 2, y: PANEL.h / 2 },
  hoverHint: false,
  phase: shotMode ? 'play' : 'ready',
  pop: null,
  miss: null,
  hintChange: null,
  hintLeft: 0,
  hintAt: 0,
  passWait: 0,
  passSound: false,
  foundAt: new Map(),
  lastSecond: 0,
  heardInput: false,
  lens: { on: false, print: 0, x: PANEL.w / 2, y: PANEL.h / 2, zoom },
  errors: new Set(),
};

const spice = { run, passes, session, patchedPlan, view };
window.__spice = spice;

/** Run one painter; a failure is logged once per label and never breaks the frame. */
function guard(label, paint) {
  try {
    paint();
  } catch (error) {
    if (view.errors.has(label)) return;
    view.errors.add(label);
    console.error(`[spice] ${label} failed to draw:`, error);
  }
}

/** Make a sound only after the player's first input, and only when sound is on. */
function sound(effect) {
  if (!soundOn || !view.heardInput) return;
  try {
    effect();
  } catch (error) {
    view.errors.add('audio');
  }
}

/** Whether the current pass has every change found, which the run marks with a stamped passDoneAt. */
function passCleared() {
  return run.passDoneAt !== null && run.passDoneAt !== undefined;
}

/** The hinted change, or null when no hint is showing. */
function hintTarget() {
  if (run.won || run.lost) return null;
  if (shotMode) {
    const until = run.hintUntil || 0;
    return run.timeLeft <= until ? run.hintAt || null : null;
  }
  if (view.hintLeft <= 0) return null;
  return view.hintChange || null;
}

/** The board point a pointer event lands on, in board pixels. */
function boardFrom(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = rect.width > 0 ? BOARD.w / rect.width : 1;
  const scaleY = rect.height > 0 ? BOARD.h / rect.height : 1;
  return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
}

/** Whether a board point is inside a rectangle. */
function inRect(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** Put one plain sentence about the frame into the hidden status paragraph. */
function announce() {
  if (!statusEl) return;
  const pass = session.passOf(run);
  const found = pass ? pass.changes.filter((change) => run.found.has(session.keyOf(run, change))).length : 0;
  const total = pass ? pass.changes.length : 0;
  let line;
  if (run.won) {
    line = `All three prints cleared, ${session.totalFound(run)} of ${session.totalChanges(run)} differences found. Press R to play again.`;
  } else if (run.lost) {
    line = `The clock ran out on pass ${run.index + 1} with ${session.totalFound(run)} differences found. Press R to try again.`;
  } else if (!started) {
    line = 'Spice Row, a spot-the-difference in three lights. Click a difference on either print, or press Space to search at the probe.';
  } else {
    line = `Pass ${run.index + 1} of 3, ${found} of ${total} differences found, ${Math.max(0, Math.ceil(run.timeLeft))} seconds left.`;
  }
  statusEl.textContent = line;
}

/** Begin the clock on the player's first real search or hint. */
function beginRun() {
  if (started) return;
  started = true;
  view.phase = 'play';
  view.lastSecond = Math.ceil(run.timeLeft);
  announce();
}

/** Search one print at a point: a hit rings the change, a miss costs time. */
function search(printIndex, x, y, boardX, boardY) {
  if (run.won || run.lost) return;
  beginRun();
  const pass = session.passOf(run);
  if (!pass) return;
  const change = changeAt(pass, x, y);
  if (change && !run.found.has(session.keyOf(run, change))) {
    const result = session.recordFind(run, change, run.timeLeft);
    const key = session.keyOf(run, change);
    view.foundAt.set(key, view.now);
    view.pop = { change, at: view.now };
    if (view.hintChange === change) {
      view.hintChange = null;
      view.hintLeft = 0;
    }
    if (result.done) view.passWait = 0;
    sound(() => audio.playFind(run.streak));
    announce();
    return;
  }
  if (!change) {
    session.recordMiss(run, run.timeLeft);
    view.miss = { point: { x: boardX, y: boardY }, at: view.now };
    sound(() => audio.playMiss());
    announce();
  }
}

/** Spend a hint: it costs clock, rings the next unfound change for a few seconds. */
function spendHintNow() {
  if (run.won || run.lost || run.hintsLeft <= 0) return;
  beginRun();
  const target = session.spendHint(run, run.timeLeft);
  if (!target) return;
  view.hintChange = target;
  view.hintLeft = 3.6;
  view.hintAt = view.now;
  sound(() => audio.playHint());
  announce();
}

/** Start the whole three-pass run again from the first print. */
function restart() {
  run = session.newRun(passes);
  spice.run = run;
  started = shotMode;
  view.pop = null;
  view.miss = null;
  view.hintChange = null;
  view.hintLeft = 0;
  view.hintAt = 0;
  view.passWait = 0;
  view.passSound = false;
  view.foundAt.clear();
  view.lastSecond = 0;
  view.phase = started ? 'play' : 'ready';
  announce();
}

/** Walk the keyboard probe by a step, kept inside the left print. */
function moveProbe(dx, dy) {
  view.mode = 'keys';
  const margin = 12;
  view.probe.x = Math.max(margin, Math.min(PANEL.w - margin, view.probe.x + dx));
  view.probe.y = Math.max(margin, Math.min(PANEL.h - margin, view.probe.y + dy));
}

/** Where each print's name tag sits, in board pixels from the print's top left. */
const TAG_Y = 27;

/** Draw one frame: the chrome, the two prints, the lens under the marks, then every mark. */
function draw() {
  guard('chrome', () => drawHud(ctx, run, view, run.timeLeft));
  guard('prints', () => {
    const pair = prints[run.index] || prints[0];
    PANELS.forEach((panel, index) => {
      ctx.drawImage(index === 0 ? pair.left : pair.right, panel.x, panel.y);
    });
  });
  guard('lens', () => {
    if (!view.lens.on) return;
    const pair = prints[run.index] || prints[0];
    drawLens(ctx, view.lens.print === 0 ? pair.left : pair.right, view.lens.print, {
      x: view.lens.x,
      y: view.lens.y,
      zoom: view.lens.zoom,
      radius: 74,
    });
  });
  guard('rings', () => {
    const pass = session.passOf(run);
    if (!pass) return;
    for (const change of pass.changes) {
      const key = session.keyOf(run, change);
      if (!run.found.has(key)) continue;
      const at = view.foundAt.has(key) ? view.foundAt.get(key) : -9;
      const age = Math.max(0, view.now - at);
      for (const print of [0, 1]) drawRing(ctx, change, print, { age });
    }
  });
  guard('pop', () => {
    if (!view.pop) return;
    const age = view.now - view.pop.at;
    if (age > 0.6) return;
    for (const print of [0, 1]) drawPop(ctx, view.pop.change, print, age);
  });
  guard('hint', () => {
    const change = hintTarget();
    if (!change) return;
    const age = shotMode ? 2.5 : Math.max(0, view.now - view.hintAt);
    for (const print of [0, 1]) drawHint(ctx, change, print, age);
  });
  guard('tags', () => {
    drawTag(ctx, PANELS[0].x + 12, PANELS[0].y + TAG_Y, 'THE STALL');
    drawTag(ctx, PANELS[1].x + 12, PANELS[1].y + TAG_Y, 'THE SAME STALL, ALTERED');
  });
  guard('miss', () => {
    if (!view.miss) return;
    drawMiss(ctx, view.miss.point, view.now - view.miss.at);
  });
  guard('pointer', () => {
    if (view.lens.on) return;
    if (view.mode === 'pointer' && view.pointer) {
      drawCrosshair(ctx, { x: view.pointer.x, y: view.pointer.y }, view.pointer.print);
    } else {
      drawProbe(ctx, view.probe);
    }
  });
  guard('seal', () => {
    if (run.won || run.lost || !passCleared()) return;
    drawPassClear(ctx, run);
  });
}

/** Aim the magnifier at the pointer on a print, or turn it off when the pointer is off the prints. */
function aimLens() {
  if (shotMode || !lensAllowed) return;
  if (view.pointer) {
    view.lens.on = true;
    view.lens.print = view.pointer.print;
    view.lens.x = view.pointer.x;
    view.lens.y = view.pointer.y;
    view.lens.zoom = zoom;
  } else {
    view.lens.on = false;
  }
}

/** Advance every timer that is not the run's own clock. */
function step(dt) {
  view.now += dt;
  if (view.pop && view.now - view.pop.at > 0.62) view.pop = null;
  if (view.miss && view.now - view.miss.at > 0.48) view.miss = null;
  if (view.hintLeft > 0) {
    view.hintLeft = Math.max(0, view.hintLeft - dt);
    if (view.hintLeft === 0) view.hintChange = null;
  }
  if (!started || run.won || run.lost) {
    view.phase = run.won ? 'won' : run.lost ? 'lost' : 'ready';
    return;
  }
  const state = session.tick(run, dt);
  if (state === 'lost') {
    view.phase = 'lost';
    view.hintChange = null;
    view.hintLeft = 0;
    sound(() => audio.playLost());
    announce();
    return;
  }
  const whole = Math.max(0, Math.ceil(run.timeLeft));
  if (whole !== view.lastSecond) {
    view.lastSecond = whole;
    if (whole > 0) sound(() => audio.playTick(whole));
  }
  if (passCleared()) {
    if (!view.passSound) {
      view.passSound = true;
      sound(() => audio.playFieldEnd());
    }
    view.passWait += dt;
    if (view.passWait >= 1.7) {
      view.passWait = 0;
      const result = session.settlePass(run, run.timeLeft);
      view.pop = null;
      view.hintChange = null;
      view.hintLeft = 0;
      view.passSound = false;
      if (result === 'won') {
        view.phase = 'won';
        sound(() => audio.playWin());
      } else {
        view.phase = 'play';
      }
      announce();
    }
  }
}

/** One animation frame: aim the lens, step the rules, draw, and tell the tool the frame is up. */
function frame(stamp) {
  const dt = Math.min(0.05, Math.max(0, (stamp - (frame.last || stamp)) / 1000));
  frame.last = stamp;
  aimLens();
  step(dt);
  draw();
  window.__frameReady = true;
  window.requestAnimationFrame(frame);
}

// ---- input -----------------------------------------------------------------

canvas.addEventListener('pointermove', (event) => {
  if (shotMode) return;
  const at = boardFrom(event);
  const print = printAt(at.x, at.y);
  if (print >= 0) {
    view.pointer = { print, x: at.x - PANELS[print].x, y: at.y - PANELS[print].y };
    view.mode = 'pointer';
  } else {
    view.pointer = null;
  }
  view.hoverHint = hitHint(at.x, at.y);
  canvas.style.cursor = view.hoverHint ? 'pointer' : print >= 0 ? 'crosshair' : 'default';
});

canvas.addEventListener('pointerleave', () => {
  view.pointer = null;
  view.hoverHint = false;
});

canvas.addEventListener('pointerdown', (event) => {
  if (shotMode || event.button !== 0) return;
  view.heardInput = true;
  const at = boardFrom(event);
  if (hitHint(at.x, at.y)) {
    spendHintNow();
    return;
  }
  if (inRect(CHIPS, at.x, at.y) && (!started || run.won || run.lost)) {
    restart();
    return;
  }
  const print = printAt(at.x, at.y);
  if (print >= 0) {
    search(print, at.x - PANELS[print].x, at.y - PANELS[print].y, at.x, at.y);
  }
});

canvas.addEventListener('contextmenu', (event) => event.preventDefault());

window.addEventListener('keydown', (event) => {
  if (shotMode) return;
  const key = event.key;
  const walk = event.shiftKey ? 42 : 14;
  if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
    event.preventDefault();
    view.heardInput = true;
    moveProbe((key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0) * walk, (key === 'ArrowUp' ? -1 : key === 'ArrowDown' ? 1 : 0) * walk);
    return;
  }
  if (key === ' ' || key === 'Enter') {
    event.preventDefault();
    view.heardInput = true;
    if (run.won || run.lost) {
      restart();
      return;
    }
    if (!started) beginRun();
    view.mode = 'keys';
    const probe = view.probe;
    search(probe.print, probe.x, probe.y, PANELS[probe.print].x + probe.x, PANELS[probe.print].y + probe.y);
    return;
  }
  if (key === 'h' || key === 'H') {
    view.heardInput = true;
    spendHintNow();
    return;
  }
  if (key === 'r' || key === 'R') {
    view.heardInput = true;
    restart();
    return;
  }
  if (key === 'm' || key === 'M') {
    view.heardInput = true;
    sound(() => audio.toggle());
  }
});

// ---- boot ------------------------------------------------------------------

if (lensAllowed && hasLensPoint) {
  view.lens = { on: true, print: shotMode ? lensPrint : 0, x: lensX, y: lensY, zoom };
}

if (shotMode) {
  poseShot(run, shotName, {
    pass: readNumber('pass', 1),
    found: readFound(params.get('found')),
    hint: params.get('hint') === '1',
    seconds: params.has('seconds') ? readNumber('seconds', NaN) : undefined,
  });
  spice.run = run;
  view.now = 2.5;
  view.phase = run.won ? 'won' : run.lost ? 'lost' : shotName === 'start' ? 'ready' : 'play';
  if (view.lens.on) {
    // A staged frame with the magnifier on shows the pointer at the point it is magnifying,
    // rather than the keyboard probe somewhere else on the print.
    view.mode = 'pointer';
    view.pointer = { print: view.lens.print, x: view.lens.x, y: view.lens.y };
  }
  announce();
  draw();
  window.__frameReady = true;
} else {
  announce();
  window.requestAnimationFrame(frame);
}
