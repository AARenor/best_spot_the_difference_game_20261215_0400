import { BOARD_HEIGHT, BOARD_WIDTH, COVER_ACTION, PLATE_RIM, PLATE_SIZE } from './config.js';
import { platePoint } from './rules.js';

const ARROWS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
};

export function attachInput(board, run, actions) {
  const cursor = { lens: null };
  const inset = PLATE_RIM + 14;
  const far = PLATE_SIZE - inset;
  const middle = PLATE_SIZE / 2;

  function boardPoint(event) {
    const bounds = board.getBoundingClientRect();
    return {
      x: (event.clientX - bounds.left) * BOARD_WIDTH / bounds.width,
      y: (event.clientY - bounds.top) * BOARD_HEIGHT / bounds.height,
    };
  }

  function lens() {
    return cursor.lens ??= { x: middle, y: middle, panel: 1 };
  }

  function start() {
    run.restart();
    cursor.lens = null;
    actions.menu();
  }

  function mark(point) {
    const outcome = run.tap(point.x, point.y, point.panel);
    if (outcome) actions.tap(outcome);
  }

  board.addEventListener('pointermove', event => {
    if (run.scene() !== 'play') return;
    const { x, y } = boardPoint(event);
    cursor.lens = platePoint(x, y);
  });
  board.addEventListener('pointerleave', () => { cursor.lens = null; });
  board.addEventListener('pointerdown', actions.gesture);
  board.addEventListener('click', event => {
    if (event.button !== 0) return;
    board.focus({ preventScroll: true });
    actions.gesture();
    const { x, y } = boardPoint(event);
    const scene = run.scene();
    if (scene !== 'play') {
      const top = scene === 'title' ? COVER_ACTION.titleY : COVER_ACTION.resultY;
      if (x >= COVER_ACTION.x && x <= COVER_ACTION.x + COVER_ACTION.width &&
          y >= top && y <= top + COVER_ACTION.height) start();
      return;
    }
    const point = platePoint(x, y);
    if (!point) return;
    cursor.lens = point;
    mark(point);
  });

  board.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toLowerCase();
    const direction = ARROWS[event.key];
    if (!direction && !['enter', ' ', 'h', 'r', 'm', 'escape'].includes(key)) return;
    event.preventDefault();
    if (event.repeat && !direction) return;
    actions.gesture();

    if (key === 'm') {
      actions.mute();
    } else if (key === 'r') {
      start();
    } else if (key === 'escape') {
      run.openTitle();
      cursor.lens = null;
      actions.menu();
    } else if (run.scene() === 'title' && (key === 'enter' || key === ' ')) {
      start();
    } else if (run.scene() === 'play') {
      if (direction) {
        const step = event.shiftKey ? 5 : 18;
        const point = lens();
        point.x += direction[0] * step;
        point.y = Math.max(inset, Math.min(far, point.y + direction[1] * step));
        if (point.x > far && point.panel === 0) {
          point.panel = 1;
          point.x = inset;
        } else if (point.x < inset && point.panel === 1) {
          point.panel = 0;
          point.x = far;
        } else {
          point.x = Math.max(inset, Math.min(far, point.x));
        }
      } else if (key === 'h') {
        if (run.useHint()) actions.menu();
      } else {
        mark(lens());
      }
    }
  });
  return cursor;
}
