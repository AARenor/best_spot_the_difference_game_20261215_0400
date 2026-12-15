// The game: it builds the three plates once, measures every change off the two prints' own pixels,
// then runs the rules the session holds and draws the frame the hud and the marks describe. It is the
// only file that touches the DOM, the clock or the browser's input.
import { BOARD, PANELS, PANEL, printAt } from './layout.js';
import { paintPlan } from './plan.js';
import { measureChanges, changeAt } from './compare.js';
import { seedJitter } from './rng.js';
import { UI, TYPE, tracked, roundRect } from './theme.js';
import { drawHud, hitHint } from './hud.js';
import { drawRing, drawPop, drawHint, drawMiss, drawCursor, drawCaption, drawProbe } from './marks.js';
import * as session from './session.js';
import * as sound from './audio.js';
import * as morning from './scenes/morning.js';
import * as noon from './scenes/noon.js';
import * as night from './scenes/night.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, screenOf } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.querySelector('#board');
const ctx = canvas.getContext('2d');
const status = document.querySelector('#status');
const params = new URLSearchParams(location.search);
const requested = params.get('shot');
const shot = ['start', 'play', 'end'].includes(requested) ? requested : null;

const FRAME_SECONDS = 2.6;
const PLATE_CLEAR_HOLD = 1.4;
const POP_TIME = 0.55;
const MISS_TIME = 0.42;

function integerParam(name, fallback) {
  const value = params.get(name);
  const number = value?.trim() ? Number(value) : NaN;
  return Number.isSafeInteger(number) ? number : fallback;
}

const seed = integerParam('seed', 1);

// The three plates, each painted once, diffed once: `changes` carries a measured ring for every change.
// The change count the frame shows is the measured one, never a number typed beside the scene.
const plates = [morning, noon, night].map(({ title, hour, build }) => {
  const { plan, changes } = build();
  const measured = measureChanges({ plan: seedJitter(plan, seed), changes }, title);
  const count = measured.changes.length;
  return { title, hour, note: `${count} CHANGES`, ...measured };
});

const patchedPlans = new WeakMap();
const printImages = new WeakMap();
const drawErrors = new WeakSet();

let run = session.newSession(plates);
let clockAt = 0;

function patchedPlan(plate = session.plateOf(run)) {
  let plan = patchedPlans.get(plate);
  if (!plan) {
    plan = structuredClone(plate.plan);
    for (const change of plate.changes) change.patch(plan);
    patchedPlans.set(plate, plan);
  }
  return plan;
}

const view = {
  pointer: null,
  key: { print: 0, x: PANEL.w / 2, y: PANEL.h / 2, active: false },
  miss: null,
  hintHover: false,
  muted: sound.isMuted(),
};

function pose() {
  if (shot === null) return;
  const staged = stageShot(shot, plates, {
    plate: integerParam('plate', 1),
    found: integerParam('found', 0),
    hint: params.get('hint') === '1',
    seconds: FRAME_SECONDS,
  });
  run = staged.run;
  frameScreen = staged.screen;
}

let frameScreen = null;

function guard(draw, ...args) {
  ctx.save();
  try {
    draw(ctx, ...args);
  } catch (error) {
    if (!drawErrors.has(draw)) {
      drawErrors.add(draw);
      console.error(`Could not draw ${draw.name}`, error);
    }
  } finally {
    ctx.restore();
  }
}

function printImage(plan) {
  let image = printImages.get(plan);
  if (!image) {
    image = document.createElement('canvas');
    image.width = PANEL.w;
    image.height = PANEL.h;
    paintPlan(image.getContext('2d'), plan);
    printImages.set(plan, image);
  }
  return image;
}

function drawPrint(ctx, plate, print) {
  const { x, y } = PANELS[print];
  const plan = print === 0 ? plate.plan : patchedPlan(plate);
  ctx.drawImage(printImage(plan), x, y);
}

function drawMissOnPrint(ctx, point, age) {
  const { x, y } = PANELS[point.print];
  ctx.beginPath();
  ctx.rect(x, y, PANEL.w, PANEL.h);
  ctx.clip();
  drawMiss(ctx, point, age);
}

function drawPlateClear(ctx, plate) {
  const width = 470;
  const x = 24 + 840 - width;
  roundRect(ctx, x, 636, width, 34, 6);
  ctx.fillStyle = UI.gold;
  ctx.fill();
  ctx.textBaseline = 'middle';
  tracked(ctx, `PLATE CLEARED · ${plate.title.toUpperCase()} · ${session.totalFound(run)} FOUND`, x + width / 2, 653, {
    align: 'center', size: 13, spacing: 0.8, font: TYPE.mono,
  });
}

function render(seconds) {
  const plate = session.plateOf(run);
  guard(drawHud, run, view, seconds);
  if (screenOf(run) === SCREEN_PLAY && run.plateDoneAt !== null) guard(drawPlateClear, plate);
  const age = run.lastFind ? seconds - run.lastFindAt : 9;
  const hinting = run.hintAt && seconds < run.hintUntil && !run.lost;
  for (let print = 0; print < PANELS.length; print++) {
    guard(drawPrint, plate, print);
    for (const change of plate.changes) {
      if (!run.found.has(`${run.index}:${change.id}`)) continue;
      const latest = change === run.lastFind;
      guard(drawRing, change, print, { age: latest ? age : 9 });
      if (latest && age < POP_TIME) guard(drawPop, change, print, age);
    }
    if (hinting) guard(drawHint, run.hintAt, print, seconds);
    guard(drawCaption, PANELS[print].x + PANEL.w / 2, 88, print === 0 ? 'PRINT ONE' : 'PRINT TWO', { bg: UI.panel });
  }
  if (view.miss && seconds - view.miss.at < MISS_TIME) {
    guard(drawMissOnPrint, view.miss, seconds - view.miss.at);
  }
  if (playing() && view.key.active) guard(drawProbe, view.key);
  else if (view.pointer && playing()) {
    for (let print = 0; print < PANELS.length; print++) guard(drawCursor, view.pointer, print);
  }
}

function playing() {
  return screenOf(run) === SCREEN_PLAY;
}

function updateClock(seconds) {
  if (!playing()) return;
  if (run.plateDoneAt !== null) {
    if (seconds - run.plateDoneAt < PLATE_CLEAR_HOLD) return;
    const outcome = session.settlePlate(run, seconds);
    clockAt = seconds;
    view.miss = null;
    if (outcome === 'advanced') sound.playPlateEnd();
    else if (outcome === 'won') sound.playWin();
    return;
  }
  const before = Math.ceil(run.timeLeft);
  const dt = Math.max(0, seconds - clockAt);
  clockAt = Math.max(seconds, clockAt);
  if (session.tick(run, dt) === 'lost') sound.playLost();
  else {
    const second = Math.ceil(run.timeLeft);
    if (second < 14 && second < before) sound.playTick(second);
  }
}

function announce() {
  if (!status) return;
  const plate = session.plateOf(run);
  let message;
  if (run.won) message = `All ${session.totalFound(run)} changes found. Press Space to play again.`;
  else if (run.lost) message = 'The light went out. Press Space to try again.';
  else if (!run.startedAt) message = 'The Clockmaker’s Attic. Press Space to start.';
  else if (run.plateDoneAt !== null) message = `${plate.title} cleared. ${session.totalFound(run)} found in all.`;
  else {
    message = `${plate.title}. ${session.remaining(run)} still hidden. ${run.hintsLeft} hints left. `;
    if (run.lastMiss && run.streak === 0) message += `${run.misses} ${run.misses === 1 ? 'miss' : 'misses'}.`;
    else if (run.lastFind) message += `${run.lastFind.label} Streak ${run.streak}.`;
  }
  if (status.textContent !== message) status.textContent = message;
}

function frame(now) {
  const seconds = shot === null ? now / 1000 : FRAME_SECONDS;
  if (shot === null) updateClock(seconds);
  render(seconds);
  announce();
  window.__frameReady = true;
  if (shot === null) requestAnimationFrame(frame);
}

function restart(seconds) {
  run = session.newSession(plates);
  run.startedAt = seconds || Number.EPSILON;
  clockAt = seconds;
  view.miss = null;
  Object.assign(view.key, { print: 0, x: PANEL.w / 2, y: PANEL.h / 2, active: false });
}

function search(point, seconds) {
  if (!playing() || run.plateDoneAt !== null) return;
  const change = changeAt(session.plateOf(run), point.x, point.y);
  if (change) {
    if (run.found.has(`${run.index}:${change.id}`)) return;
    session.recordFind(run, change, seconds);
    sound.playFind(change.number);
  } else {
    const { x, y } = PANELS[point.print];
    view.miss = { x: x + point.x, y: y + point.y, print: point.print, at: seconds };
    session.recordMiss(run, seconds);
    sound.playMiss();
    updateClock(seconds);
  }
}

function hint(seconds) {
  if (!playing() || run.plateDoneAt !== null || !session.spendHint(run, seconds)) return;
  sound.playHint();
  updateClock(seconds);
}

function eventPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - bounds.left) * BOARD.w / bounds.width,
    y: (event.clientY - bounds.top) * BOARD.h / bounds.height,
  };
}

function localPoint({ x, y }) {
  const print = printAt(x, y);
  if (print === -1) return null;
  return { print, x: x - PANELS[print].x, y: y - PANELS[print].y };
}

function onRibbon({ x, y }) {
  return x >= 24 && x < 864 && y >= 636 && y < 712;
}

function pointerMove(event) {
  const point = eventPoint(event);
  view.pointer = localPoint(point);
  view.hintHover = hitHint(point.x, point.y);
  view.key.active = false;
  canvas.style.cursor = view.pointer ? 'none' : view.hintHover || (!playing() && onRibbon(point)) ? 'pointer' : '';
}

function pointerLeave() {
  view.pointer = null;
  view.hintHover = false;
  canvas.style.cursor = '';
}

function pointerDown(event) {
  if (event.button !== 0) return;
  const point = eventPoint(event);
  const seconds = performance.now() / 1000;
  const wasPlaying = playing();
  updateClock(seconds);
  if (!playing()) {
    if (!wasPlaying && onRibbon(point)) restart(seconds);
    return;
  }
  if (hitHint(point.x, point.y)) hint(seconds);
  else {
    const local = localPoint(point);
    if (local) search(local, seconds);
  }
}

function walk(key, step) {
  const probe = view.key;
  if (!probe.active && view.pointer) Object.assign(probe, view.pointer);
  probe.active = true;
  if (key === 'arrowup') probe.y -= step;
  if (key === 'arrowdown') probe.y += step;
  if (key === 'arrowleft') probe.x -= step;
  if (key === 'arrowright') probe.x += step;
  if (probe.x < 0 && probe.print > 0) {
    probe.x += PANEL.w;
    probe.print--;
  } else if (probe.x >= PANEL.w && probe.print < PANELS.length - 1) {
    probe.x -= PANEL.w;
    probe.print++;
  }
  probe.x = Math.max(0, Math.min(PANEL.w - 1, probe.x));
  probe.y = Math.max(0, Math.min(PANEL.h - 1, probe.y));
}

function keyDown(event) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const key = event.key.toLowerCase();
  const arrow = key === 'arrowleft' || key === 'arrowright' || key === 'arrowup' || key === 'arrowdown';
  const submit = key === ' ' || key === 'enter';
  if (!arrow && !submit && key !== 'escape' && key !== 'h' && key !== 'r' && key !== 'm') return;
  event.preventDefault();
  if (event.repeat && !arrow) return;
  if (key === 'escape') {
    view.key.active = false;
    return;
  }
  const seconds = performance.now() / 1000;
  updateClock(seconds);
  if (key === 'm') view.muted = sound.toggle();
  else if (key === 'r') restart(seconds);
  else if (key === 'h') hint(seconds);
  else if (arrow) walk(key, event.shiftKey ? 3 : 12);
  else if (!playing()) restart(seconds);
  else {
    view.key.active = true;
    search(view.key, seconds);
  }
}

pose();
window.__attic = {
  get run() { return run; },
  plates,
  session,
  patchedPlan,
  view,
  screen: () => (frameScreen ?? screenOf(run)),
};
if (shot === null) {
  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerleave', pointerLeave);
  canvas.addEventListener('pointerdown', pointerDown);
  window.addEventListener('keydown', keyDown);
}
requestAnimationFrame(frame);
