// Boot: one loft from the seed in the address, a clock ticking in fixed steps, and a frame that paints
// what the rules say is there. ?shot=start|play|end stages one of the three frames instead, painting it
// twice and raising window.__shotReady, so a screenshot is always the real game and never a mock-up.
import { BOARD, PRINTING } from './config.js';
import { ACTION, createInput } from './input.js';
import { createRandom } from './random.js';
import { prepareRoom, drawFrame } from './render.js';
import { SCREEN, begin, createRun, hint, mark, nextRoom, tick } from './rules.js';
import { stageShot } from './shots.js';
import { createSound } from './sound.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const wanted = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(wanted) ? wanted >>> 0 : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('board');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

let run = null;
let plates = null;
let sound = null;

/** The plate space point under a board space one, or null when the point is off both plates. */
function plateAt(point) {
  for (const side of [0, 1]) {
    const x0 = PRINTING.x[side] + PRINTING.pad;
    const y0 = PRINTING.y + PRINTING.caption;
    const x = point.x - x0;
    const y = point.y - y0;
    if (x >= 0 && y >= 0 && x <= PRINTING.w && y <= PRINTING.h) return { side, x, y };
  }
  return null;
}

function startRun() {
  run = createRun(createRandom(seed));
  plates = null;
  begin(run);
  openRoom();
  window.__run = run;
  announce(`Room 1, ${run.rooms[0].room.name}. ${run.rooms[0].spots.length} changes hidden.`);
}

function openRoom() {
  plates = prepareRoom(run.rooms[run.room]);
}

function announce(message) {
  status.textContent = message;
}

function handleMark(point) {
  if (run.screen === SCREEN.TITLE) {
    startRun();
    return;
  }
  if (run.screen === SCREEN.ROOM_CLEAR) {
    nextRoom(run);
    openRoom();
    announce(`Room ${run.room + 1}, ${run.rooms[run.room].room.name}. ${run.rooms[run.room].spots.length} changes hidden.`);
    return;
  }
  if (run.screen !== SCREEN.PLAY) return;
  const spot = plateAt(point);
  if (!spot) return;
  const result = mark(run, spot.x, spot.y);
  if (result.hit) {
    sound?.found(run.found[run.room].length);
    if (result.cleared) {
      if (run.screen === SCREEN.WON) {
        announce(`The loft is clear. ${run.marks} changes rung.`);
        sound?.fanfare();
      } else {
        announce('Room clear. Press space for the next room.');
        sound?.fanfare();
      }
    } else {
      announce(`${run.found[run.room].length} of ${run.rooms[run.room].spots.length} found.`);
    }
  } else {
    sound?.miss();
    announce(result.reason === 'miss' ? 'Nothing there.' : '');
  }
}

function runGame() {
  const input = createInput(canvas);
  sound = createSound();
  run = createRun(createRandom(seed));
  let last = performance.now();
  let accumulated = 0;
  const STEP = 1 / 60;

  // Two handles for a check that plays the game from outside: the run it is reading and the lens the
  // arrow keys have reached. Neither is used by the game's own drawing.
  window.__run = run;
  window.__lens = () => input.lens();

  input.onHit((point, kind) => {
    // A key marks with the lens; a click marks where it landed. Enter also opens the loft.
    if (kind === 'key') {
      if (run.screen === SCREEN.TITLE || run.screen === SCREEN.ROOM_CLEAR) {
        handleMark({ x: 0, y: 0 });
        return;
      }
      const side = 0;
      handleMark({
        x: PRINTING.x[side] + PRINTING.pad + input.state.lens.x,
        y: PRINTING.y + PRINTING.caption + input.state.lens.y,
      });
      return;
    }
    handleMark(point);
  });

  function frame(now) {
    requestAnimationFrame(frame);
    accumulated += Math.min((now - last) / 1000, 0.25);
    last = now;
    const actions = input.take();
    if (actions & ACTION.RESTART) {
      startRun();
      return;
    }
    if (actions & ACTION.HINT && run.screen === SCREEN.PLAY) {
      const shown = hint(run);
      if (shown.shown) {
        sound?.hint();
        announce(`A hint: one change is ringed in dashes.`);
      }
    }
    while (accumulated >= STEP) {
      const events = tick(run, STEP);
      accumulated -= STEP;
      if (events.failed) {
        sound?.failed();
        announce(`The morning ran out. ${run.marks} changes rung.`);
      }
    }
    if (!plates) openRoom();
    drawFrame(ctx, run, plates);
    drawLens(ctx, input);
  }

  requestAnimationFrame(frame);
  announce('Kite Loft. Press space to open the loft.');
}

/** The keyboard lens: two short arms at the point the arrows have reached, drawn over the left plate. */
function drawLens(target, input) {
  if (run.screen !== SCREEN.PLAY || !input.state.keys) return;
  const x = PRINTING.x[0] + PRINTING.pad + input.state.lens.x;
  const y = PRINTING.y + PRINTING.caption + input.state.lens.y;
  target.save();
  target.strokeStyle = '#2b2430';
  target.lineWidth = 2;
  target.beginPath();
  target.arc(x, y, 13, 0, Math.PI * 2);
  target.stroke();
  target.strokeStyle = '#fff8ee';
  target.lineWidth = 1;
  target.beginPath();
  target.arc(x, y, 15, 0, Math.PI * 2);
  target.stroke();
  target.restore();
}

if (shot) {
  const staged = stageShot(shot, seed);
  run = staged.run;
  plates = staged.plates;
  let painted = 0;
  function paint() {
    drawFrame(ctx, run, plates);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
} else {
  runGame();
}
