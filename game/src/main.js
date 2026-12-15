import { BOARD_HEIGHT, BOARD_WIDTH } from './config.js';
import { attachInput } from './input.js';
import { paintFrame } from './render.js';
import { createRun } from './rules.js';
import { stageShot } from './shots.js';
import { createSound } from './sound.js';

const BEST_KEY = 'bakers-dozen-best';
const board = document.getElementById('board');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const run = createRun(params.get('seed') ?? Date.now());
board.width = BOARD_WIDTH;
board.height = BOARD_HEIGHT;
const ctx = board.getContext('2d', { alpha: false });
window.__run = run;

function loadBest() {
  try {
    const value = Number(localStorage.getItem(BEST_KEY));
    return Number.isSafeInteger(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

const view = { best: loadBest(), muted: false, lens: null };
let reportedScene, reportedScore, reportedHints, reportedMisses, reportedMute;

function report() {
  const scene = run.scene();
  if (scene === reportedScene && run.score === reportedScore && run.hints === reportedHints &&
      run.misses === reportedMisses && view.muted === reportedMute) return false;
  reportedScene = scene;
  reportedScore = run.score;
  reportedHints = run.hints;
  reportedMisses = run.misses;
  reportedMute = view.muted;
  const audio = view.muted ? ' Sound muted.' : '';
  if (scene === 'title') {
    status.textContent = `Baker's Dozen. Press Enter to open. Best score ${view.best}.${audio}`;
  } else if (scene === 'play') {
    status.textContent = `${run.room().name}. ${run.remaining()} shifts still hidden. ${run.hints} hints left. ` +
      `Score ${run.score}. Misses ${run.misses}.${audio}`;
  } else {
    if (run.score > view.best) {
      view.best = run.score;
      try { localStorage.setItem(BEST_KEY, String(view.best)); } catch { /* The in-memory best still works. */ }
    }
    status.textContent = `${scene === 'won' ? 'All three rooms clear.' : 'Out of time.'} ` +
      `${run.totalFound()} of ${run.totalShifts()} shifts found. ${run.misses} misses. Score ${run.score}. ` +
      `Best ${view.best}. Press R to bake again.${audio}`;
  }
  return true;
}

if (stageShot(run, params.get('shot'))) {
  paintFrame(ctx, run, view);
  report();
  window.__shotReady = true;
} else {
  const sound = createSound();
  const cursor = attachInput(board, run, {
    gesture: sound.unlock,
    menu: sound.menu,
    tap(outcome) {
      if (outcome === 'miss') sound.miss();
      else if (outcome === 'win') sound.win();
      else sound.find(run.streak);
    },
    mute() {
      view.muted = !view.muted;
      sound.setMuted(view.muted);
      sound.menu();
    },
  });
  board.focus({ preventScroll: true });
  report();
  paintFrame(ctx, run, view);
  window.__lensState = () => (cursor.lens ? { ...cursor.lens } : null);
  let previous = performance.now();
  function frame(now) {
    run.tick((now - previous) / 1000);
    previous = now;
    const changed = report();
    if (run.scene() === 'play' || changed) {
      view.lens = cursor.lens;
      paintFrame(ctx, run, view);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
