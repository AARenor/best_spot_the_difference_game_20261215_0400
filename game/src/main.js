// Boot and the one loop. The board is painted at the window's rate; the clock advances by the real
// elapsed time, capped so a hidden tab does not burn the shift. Three screens: the title card over
// a live staged frame, the hunt, and the end card.
//
// ?seed=N makes the pictures reproducible. ?shot=start|play|end stages one of the three frames the
// screenshots are taken from, paints it twice and sets window.__shotReady.
import { BEST_KEY } from './config.js';
import { ACTION_BACK, ACTION_HINT, ACTION_MARK, ACTION_RESTART, createInput } from './input.js';
import { drawBoard } from './render.js';
import { EVENT_FIND, EVENT_HINT, EVENT_MISS, EVENT_OVER, EVENT_SCENE, EVENT_WIN, STATUS_PLAY, STATUS_WON, createRun } from './rules.js';
import { scenes } from './scenes/index.js';
import { stageShot } from './shots.js';
import { createSound } from './sound.js';

const MAX_FRAME = 0.1;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('board');
const statusLine = document.getElementById('status');
const ctx = canvas.getContext('2d');
const sound = createSound();
const run = createRun(scenes);
const input = createInput(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

/** Make the canvas's backing store match its on-screen box, so the 1280 x 820 board is sharp. */
function fit() {
  const rect = canvas.getBoundingClientRect();
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const width = Math.max(320, Math.round(rect.width * ratio));
  const height = Math.max(240, Math.round(rect.height * ratio));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
}

/** Draw the board letterboxed into the canvas, whatever the window's shape. */
function present(view) {
  fit();
  const { width, height } = canvas;
  const scale = Math.min(width / 1280, height / 820);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#080c10';
  ctx.fillRect(0, 0, width, height);
  ctx.setTransform(scale, 0, 0, scale, (width - 1280 * scale) / 2, (height - 820 * scale) / 2);
  drawBoard(ctx, run, view);
}

function runShot(name) {
  const view = stageShot(name, run, 0);
  let painted = 0;
  function paint() {
    present(view);
    painted += 1;
    // two paints, the second after the browser has settled its own layout
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = 'title';
  let best = readBest();
  let lens = null;
  let last = performance.now();
  let accumulated = 0;
  /** When the run ended, so a click in the first moment cannot skip the end card. */
  let endedAt = 0;

  run.startScene(0);
  run.state.banner = 0;

  function announce(message) {
    statusLine.textContent = message;
  }

  function beginHunt() {
    run.restart();
    run.state.banner = 0;
    screen = 'hunt';
    accumulated = 0;
    endedAt = 0;
    announce(`Scene 1, ${run.scene().name}. ${run.total()} shifts to find.`);
  }

  /** True once the end card has been up long enough to read. */
  function canLeaveEnd() {
    return endedAt !== 0 && performance.now() - endedAt > 900;
  }

  function playEvents(events) {
    if (events & EVENT_FIND) {
      sound.play(run.state.combo > 1 ? 'combo' : 'find');
      if (!(events & EVENT_SCENE)) {
        const left = run.remaining();
        announce(left === 1 ? 'Found — one shift left in this scene.' : `Found — ${left} shifts left in this scene.`);
      }
    }
    if (events & EVENT_MISS) sound.play('miss');
    if (events & EVENT_HINT) sound.play('hint');
    if (events & EVENT_SCENE) {
      sound.play('scene');
      announce(`${run.scene().name} cleared — the next scene is being dealt.`);
    }
    if (events & EVENT_WIN) {
      sound.play('win');
      announce(`All scenes cleared. Score ${run.state.score}.`);
    }
    if (events & EVENT_OVER) {
      sound.play('lose');
      announce(`The clock ran out. Score ${run.state.score}.`);
    }
    if (events & (EVENT_WIN | EVENT_OVER)) endedAt = performance.now();
  }

  function handleInput() {
    const bits = input.take();
    if (bits & ACTION_RESTART) {
      beginHunt();
      return;
    }
    if (screen === 'title' || run.state.status !== STATUS_PLAY) {
      if (bits & ACTION_MARK && (screen === 'title' || canLeaveEnd())) {
        sound.unlock();
        beginHunt();
      }
      return;
    }
    if (bits & ACTION_BACK) {
      screen = 'title';
      return;
    }
    if (bits & ACTION_HINT) {
      sound.unlock();
      playEvents(run.hint());
    }
    if (bits & ACTION_MARK) {
      sound.unlock();
      const target = input.target();
      if (target !== null) playEvents(run.tap(target.x, target.y, target.panel));
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(MAX_FRAME, Math.max(0, (now - last) / 1000));
    last = now;
    handleInput();
    input.stepLens(dt);
    if (input.lens() !== null) lens = input.lens();
    const before = run.state.index;
    if (screen === 'hunt' && run.state.status === STATUS_PLAY) {
      accumulated += dt;
      // the clock is advanced in short slices so a slow frame does not skip a banner
      let guard = 0;
      while (accumulated > 0 && guard < 8) {
        const slice = Math.min(accumulated, 1 / 30);
        playEvents(run.tick(slice));
        accumulated -= slice;
        guard += 1;
      }
      accumulated = Math.min(accumulated, 0.2);
      if (run.state.index !== before) {
        announce(`Scene ${run.state.index + 1}, ${run.scene().name}. ${run.total()} shifts to find.`);
      }
      if (run.state.status !== STATUS_PLAY) {
        accumulated = 0;
        if (endedAt === 0) endedAt = performance.now();
        if (run.state.score > best) {
          best = run.state.score;
          saveBest(best);
        }
      }
    } else {
      accumulated = 0;
    }
    present({ screen, lens, best });
  }

  // A click on either picture is the game's main verb: input.js turns it into ACTION_MARK, which
  // opens the counter from the title card and seals a spot once the hunt is on.
  canvas.addEventListener('pointerdown', () => sound.unlock());
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
  });

  announce('Night Post. Press Space or click to open the counter.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
