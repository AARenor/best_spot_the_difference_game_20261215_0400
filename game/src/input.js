// The keys and the pointer, turned into the four things the game listens for: a mark on a plate, a
// hint, a start or a restart. The lens the arrow keys move is kept here too, in plate space, so a
// player with no mouse can reach every change on either printing.
import { SCENE } from './config.js';

export const ACTION = { MARK: 1, HINT: 2, START: 4, RESTART: 8 };
/** How far one arrow key moves the lens: small enough to land inside the smallest change's ring. */
const LENS_STEP = 18;

export function createInput(canvas) {
  const state = { actions: 0, lens: { x: SCENE.width / 2, y: SCENE.height / 2 }, pointer: null, keys: false };

  /** A point in the canvas's own 1280x820 space, whatever size the page gives it. */
  function toBoard(event) {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - bounds.left) / bounds.width) * canvas.width,
      y: ((event.clientY - bounds.top) / bounds.height) * canvas.height,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    canvas.focus();
    const point = toBoard(event);
    state.pointer = point;
    state.actions |= ACTION.MARK;
    if (state.hitTest) state.hitTest(point, 'pointer');
  });

  canvas.addEventListener('pointermove', (event) => {
    state.pointer = toBoard(event);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
      event.preventDefault();
      state.keys = true;
      if (key === 'ArrowLeft') state.lens.x = Math.max(0, state.lens.x - LENS_STEP);
      if (key === 'ArrowRight') state.lens.x = Math.min(SCENE.width, state.lens.x + LENS_STEP);
      if (key === 'ArrowUp') state.lens.y = Math.max(0, state.lens.y - LENS_STEP);
      if (key === 'ArrowDown') state.lens.y = Math.min(SCENE.height, state.lens.y + LENS_STEP);
      return;
    }
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      state.actions |= ACTION.MARK;
      state.actions |= ACTION.START;
      if (state.hitTest) state.hitTest({ ...state.lens, lens: true }, 'key');
      return;
    }
    if (key === 'h' || key === 'H') {
      event.preventDefault();
      state.actions |= ACTION.HINT;
      return;
    }
    if (key === 'r' || key === 'R') {
      event.preventDefault();
      state.actions |= ACTION.RESTART;
    }
  });

  return {
    state,
    lens: () => ({ ...state.lens }),
    /** Take the actions gathered since the last call, clearing them. */
    take() {
      const held = state.actions;
      state.actions = 0;
      return held;
    },
    /** What to call with a point in board space when the player presses. */
    onHit(handler) {
      state.hitTest = handler;
    },
  };
}
