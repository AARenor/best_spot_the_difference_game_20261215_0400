import { BOARD, PANELS, PANEL, printAt, CHIPS, STATUS } from './layout.js';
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

const canvas = document.querySelector('#board');
const ctx = canvas.getContext('2d');
const status = document.querySelector('#status');
const params = new URLSearchParams(location.search);
const requestedShot = params.get('shot');
const shot = ['start', 'play', 'end'].includes(requestedShot) ? requestedShot : null;
const SHOT_TIME = 2.5;
const FIELD_CLEAR_TIME = 1.6;
const POP_TIME = 0.55;
const MISS_TIME = 0.42;

function integerParam(name, fallback) {
  const value = params.get(name);
  const number = value?.trim() ? Number(value) : NaN;
  return Number.isSafeInteger(number) ? number : fallback;
}

const seed = integerParam('seed', 1);
const fields = [dawn, noon, night].map(({ title, kicker, build }) => {
  const { plan, changes } = build();
  return { title, kicker, ...measureChanges({ plan: seedJitter(plan, seed), changes }, title) };
});

const patched = new WeakMap();
const prints = new WeakMap();
const drawErrors = new WeakSet();
let run = session.newSession(fields);
let clockAt = 0;

function patchedPlan(field = session.fieldOf(run)) {
  let plan = patched.get(field);
  if (!plan) {
    plan = structuredClone(field.plan);
    for (const change of field.changes) change.patch(plan);
    patched.set(field, plan);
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
  if (shot === 'play') {
    const index = Math.max(0, Math.min(fields.length - 1, integerParam('field', 1) - 1));
    const field = fields[index];
    const count = Math.max(0, Math.min(field.changes.length, integerParam('found', 0)));
    session.stage(run, index, field.changes.slice(0, count).map(({ id }) => id));
    run.startedAt = 1;
    if (params.get('hint') === '1') session.spendHint(run, SHOT_TIME);
    run.timeLeft = index === 1 ? 24 : 31;
    if (count === field.changes.length) run.fieldDoneAt = SHOT_TIME;
  } else if (shot === 'end') {
    const index = fields.length - 1;
    session.stage(run, index, fields[index].changes.map(({ id }) => id));
    run.startedAt = 1;
    run.timeLeft = 19;
    session.settleField(run, SHOT_TIME);
  }
}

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
  let image = prints.get(plan);
  if (!image) {
    image = document.createElement('canvas');
    image.width = PANEL.w;
    image.height = PANEL.h;
    paintPlan(image.getContext('2d'), plan);
    prints.set(plan, image);
  }
  return image;
}

function drawPrint(ctx, field, print) {
  const { x, y } = PANELS[print];
  const plan = print === 0 ? field.plan : patchedPlan(field);
  ctx.drawImage(printImage(plan), x, y);
}

function drawMissOnPrint(ctx, point, age) {
  const { x, y } = PANELS[point.print];
  ctx.beginPath();
  ctx.rect(x, y, PANEL.w, PANEL.h);
  ctx.clip();
  drawMiss(ctx, point, age);
}

function clearMessage(field) {
  return `FIELD CLEARED · ${field.title.toUpperCase()} · ${session.totalFound(run)} FOUND TOTAL`;
}

function drawFieldCleared(ctx, field) {
  // Use the empty end of the chip row so the last-find line stays visible.
  const width = 400;
  const x = CHIPS.x + CHIPS.w - width;
  roundRect(ctx, x, CHIPS.y, width, CHIPS.h, 6);
  ctx.fillStyle = UI.gold;
  ctx.fill();
  ctx.textBaseline = 'middle';
  tracked(ctx, clearMessage(field), x + width / 2, CHIPS.y + CHIPS.h / 2, {
    align: 'center', size: 12, spacing: 0.7, font: TYPE.mono,
  });
}

function render(seconds) {
  const field = session.fieldOf(run);
  guard(drawHud, run, view, seconds);
  if (clearing()) guard(drawFieldCleared, field);
  const age = run.lastFind ? seconds - run.lastFindAt : 9;
  const hint = run.hintAt && seconds < run.hintUntil && !run.lost;
  for (let print = 0; print < PANELS.length; print++) {
    guard(drawPrint, field, print);
    for (const change of field.changes) {
      if (!run.found.has(`${run.index}:${change.id}`)) continue;
      const latest = change === run.lastFind;
      guard(drawRing, change, print, { age: latest ? age : 9 });
      if (latest && age < POP_TIME) guard(drawPop, change, print, age);
    }
    if (hint) guard(drawHint, run.hintAt, print, seconds);
    guard(drawCaption, PANELS[print].x + PANEL.w / 2, 78, print === 0 ? 'PRINT ONE' : 'PRINT TWO', { bg: UI.panel });
  }
  if (view.miss && seconds - view.miss.at < MISS_TIME) {
    guard(drawMissOnPrint, view.miss, seconds - view.miss.at);
  }
  if (playing() && view.key.active) guard(drawProbe, view.key);
  else if (view.pointer) {
    for (let print = 0; print < PANELS.length; print++) guard(drawCursor, view.pointer, print);
  }
}

function playing() {
  return run.startedAt !== 0 && !run.won && !run.lost;
}

function clearing() {
  return playing() && run.fieldDoneAt !== null;
}

function updateClock(seconds) {
  if (!playing()) return;
  if (run.fieldDoneAt !== null) {
    if (seconds - run.fieldDoneAt < FIELD_CLEAR_TIME) return;
    const outcome = session.settleField(run, seconds);
    clockAt = seconds;
    view.miss = null;
    if (outcome === 'advanced') sound.playFieldEnd();
    else if (outcome === 'won') sound.playWin();
    return;
  }
  const before = Math.ceil(run.timeLeft);
  const dt = Math.max(0, seconds - clockAt);
  clockAt = Math.max(seconds, clockAt);
  if (session.tick(run, dt) === 'lost') sound.playLost();
  else {
    const second = Math.ceil(run.timeLeft);
    if (second < 12 && second < before) sound.playTick(second);
  }
}

function announce() {
  if (!status) return;
  let message;
  if (run.won) message = `All ${session.totalFound(run)} changes found. Press Space to play again.`;
  else if (run.lost) message = 'The field went dark. Press Space to try again.';
  else if (!run.startedAt) message = 'Balloon Rally. Press Space to start.';
  else {
    const field = session.fieldOf(run);
    message = clearing() ? `${clearMessage(field)}. ` : `${field.title}. ${session.remaining(run)} changes left. ${run.hintsLeft} hints left. `;
    if (run.lastMiss && run.streak === 0) message += `${run.misses} ${run.misses === 1 ? 'miss' : 'misses'}.`;
    else if (run.lastFind) {
      message += `${run.lastFind.label.toUpperCase()} · +${session.CLOCK.findBonus}s · STREAK ${run.streak}`;
    }
    message = message.trimEnd();
  }
  if (status.textContent !== message) status.textContent = message;
}

function frame(now) {
  const seconds = shot === null ? now / 1000 : SHOT_TIME;
  if (shot === null) updateClock(seconds);
  render(seconds);
  announce();
  window.__frameReady = true;
  if (shot === null) requestAnimationFrame(frame);
}

function restart(seconds) {
  run = session.newSession(fields);
  run.startedAt = seconds || Number.EPSILON;
  clockAt = seconds;
  view.miss = null;
  Object.assign(view.key, { print: 0, x: PANEL.w / 2, y: PANEL.h / 2, active: false });
}

function search(point, seconds) {
  if (!playing() || run.fieldDoneAt !== null) return;
  const change = changeAt(session.fieldOf(run), point.x, point.y);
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
  if (!playing() || run.fieldDoneAt !== null || !session.spendHint(run, seconds)) return;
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
  return x >= CHIPS.x && x < CHIPS.x + CHIPS.w && y >= CHIPS.y && y < STATUS.y + STATUS.h;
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
window.__rally = { get run() { return run; }, fields, session, patchedPlan, view };
if (shot === null) {
  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerleave', pointerLeave);
  canvas.addEventListener('pointerdown', pointerDown);
  window.addEventListener('keydown', keyDown);
}
requestAnimationFrame(frame);
