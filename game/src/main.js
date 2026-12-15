// Wires the board: canvas sizing, run creation, shot staging, the frame loop, and the ready flag.

import { BOARD } from './config.js';
import { attachInput } from './input.js';
import { paintFrame } from './render.js';
import { createRun } from './rules.js';
import { stageShot } from './shots.js';
import { createSound } from './sound.js';

const params = new URLSearchParams(location.search);
const seed = params.get('seed') ?? '1';
const board = document.getElementById('board');
const status = document.getElementById('status');
board.width = BOARD.width;
board.height = BOARD.height;
const ctx = board.getContext('2d', { alpha: false });

const run = createRun(seed);
run.coach = null;
run.aim = null;
window.__run = run;
window.__hud = () => ({
  scene: run.status,
  room: run.index + 1,
  hidden: run.hidden(),
  found: run.found().length,
  clock: run.clock,
  score: run.score,
  marks: run.room().found.length,
});

if (stageShot(run, params.get('shot'))) {
  paintFrame(ctx, run);
  window.__frameReady = true;
} else {
  const sound = createSound();
  let muted = false;
  const say = () => {
    const scene = run.scene();
    const message = scene === 'won'
      ? `All three rooms cleared. Score ${run.score}. Press R to play again.`
      : scene === 'lost'
        ? `Out of time. ${run.foundAll()} of 35 changes found. Score ${run.score}. Press R to try again.`
        : `Room ${run.index + 1}, ${run.room().meta.title}. ${run.hidden()} changes still hidden in this room. ` +
          `Score ${run.score}. Misses ${run.misses}.`;
    status.textContent = muted ? `${message} Sound muted.` : message;
  };

  const aim = attachInput(board, run, {
    gesture: () => sound.unlock(),
    mute: () => {
      muted = !muted;
      sound.setMuted(muted);
      sound.blip();
      say();
      dirty = true;
    },
    restart: () => {
      run.restart();
      run.coach = `FIND ${run.hidden()} CHANGES`;
      run.aim = null;
      sound.blip();
      say();
      dirty = true;
    },
    outcome: (what) => {
      if (what === 'find') run.coach = null;
      if (what === 'miss') sound.miss();
      else if (what === 'win') sound.win();
      else if (what === 'clear') {
        sound.clear();
        run.coach = `${run.hidden()} MORE IN THIS ROOM`;
      } else if (what === 'find') sound.find();
      else if (what === 'hint') sound.blip();
      say();
      dirty = true;
    },
  });

  run.coach = `FIND ${run.hidden()} CHANGES`;
  board.focus({ preventScroll: true });
  let dirty = true;
  let last = performance.now();
  let stamp = '';

  function snapshot() {
    const mark = run.room().found.length;
    return `${run.status}|${run.index}|${run.clock < 0.5 ? 0 : Math.ceil(run.clock)}|${mark}|` +
      `${run.misses}|${run.hintRing ? 1 : 0}|${muted ? 1 : 0}|${run.aim ? `${run.aim.panel}:${run.aim.x | 0}:${run.aim.y | 0}` : ''}`;
  }

  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    run.tick(dt);
    const next = snapshot();
    if (dirty || next !== stamp) {
      stamp = next;
      paintFrame(ctx, run);
      dirty = false;
    }
    requestAnimationFrame(frame);
  }
  paintFrame(ctx, run);
  window.__frameReady = true;
  requestAnimationFrame(frame);
  window.__aim = aim;
  window.__sound = sound;
}
