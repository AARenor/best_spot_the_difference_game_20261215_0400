// Everything the player can do: a click (or tap) that marks a spot, and the keys. The keyboard
// drives a lens around the right-hand picture, so a difference can be hunted without a mouse:
// arrows move the lens, Enter marks where it is, H spends a hint, R restarts, Escape leaves the
// board. Input is read once a frame by main.js; nothing here changes the rules.
import { PANEL, BOARD } from './config.js';
import { boardPoint, picturePoint } from './render.js';

export const ACTION_MARK = 1;
export const ACTION_HINT = 2;
export const ACTION_RESTART = 4;
export const ACTION_BACK = 8;

const LENS_STEP = 6;
const LENS_FAST = 18;

export function createInput(canvas) {
  let actions = 0;
  let lens = null;
  let pointer = null;
  // a keypress that marks the lens counts as using the keyboard, so the lens stays drawn
  let pointerFromLens = false;
  const keysDown = new Set();

  function ensureLens() {
    if (lens === null) lens = { x: PANEL.width / 2, y: PANEL.height / 2 };
    return lens;
  }

  canvas.addEventListener('pointerdown', (event) => {
    const point = boardPoint(canvas, event.clientX, event.clientY);
    const picture = picturePoint(point);
    if (picture === null) return;
    pointer = picture;
    actions |= ACTION_MARK;
    // a real pointer has an id to capture; a synthesised pointer event may not, and that is fine
    try {
      canvas.setPointerCapture?.(event.pointerId);
    } catch {
      // no active pointer to capture: the click still marks its spot
    }
  });

  canvas.addEventListener('pointermove', (event) => {
    const point = boardPoint(canvas, event.clientX, event.clientY);
    const picture = picturePoint(point);
    if (picture === null) return;
    // the mouse does not move the keyboard lens, but it does show where it would land
    pointer = picture;
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter'].includes(key)) event.preventDefault();
    keysDown.add(key);
    if (key === 'Enter' || key === ' ') {
      if (!event.repeat) {
        actions |= ACTION_MARK;
        pointer = { panel: 1, x: ensureLens().x, y: ensureLens().y };
        pointerFromLens = true;
      }
    } else if (key === 'h' || key === 'H') {
      if (!event.repeat) actions |= ACTION_HINT;
    } else if (key === 'r' || key === 'R') {
      if (!event.repeat) actions |= ACTION_RESTART;
    } else if (key === 'Escape') {
      if (!event.repeat) actions |= ACTION_BACK;
    }
  });
  window.addEventListener('keyup', (event) => keysDown.delete(event.key));
  window.addEventListener('blur', () => keysDown.clear());

  return {
    /** The action bits raised since the last read. */
    take() {
      const bits = actions;
      actions = 0;
      return bits;
    },
    /** Move the keyboard lens for the frame's elapsed time, in seconds. */
    stepLens(dt) {
      const moving =
        keysDown.has('ArrowLeft') || keysDown.has('ArrowRight') || keysDown.has('ArrowUp') || keysDown.has('ArrowDown');
      if (!moving) return;
      const active = ensureLens();
      const fast = keysDown.has('Shift');
      const speed = (fast ? LENS_FAST : LENS_STEP) * 60 * dt;
      if (keysDown.has('ArrowLeft')) active.x -= speed;
      if (keysDown.has('ArrowRight')) active.x += speed;
      if (keysDown.has('ArrowUp')) active.y -= speed;
      if (keysDown.has('ArrowDown')) active.y += speed;
      active.x = Math.max(0, Math.min(PANEL.width, active.x));
      active.y = Math.max(0, Math.min(PANEL.height, active.y));
    },
    /** The lens to draw, or null before it has been used. */
    lens() {
      return lens;
    },
    /** Where the next mark should land: the last click, or the lens when it was used. */
    target() {
      if (pointer !== null) return pointer;
      const active = lens;
      return active === null ? null : { panel: 1, x: active.x, y: active.y };
    },
    /** Forget the last click so the lens drives again. */
    clearPointer() {
      pointer = null;
      pointerFromLens = false;
    },
    get usedKeyboard() {
      return pointerFromLens;
    },
    /** Reset for a new run. */
    reset() {
      actions = 0;
      lens = null;
      pointer = null;
    },
    board: { width: BOARD.width, height: BOARD.height },
  };
}
