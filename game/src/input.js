// Pointer aim and click, keyboard aim with the arrow keys, Enter to mark, H hint, M mute, R restart.
// Returns the aim state the renderer draws.

import { BOARD, PLATE, SCENE } from './config.js';
import { platePoint } from './rules.js';

const STEPS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

export function attachInput(board, run, actions) {
  const aim = { at: null };

  function boardPoint(event) {
    const box = board.getBoundingClientRect();
    return {
      x: (event.clientX - box.left) * BOARD.width / box.width,
      y: (event.clientY - box.top) * BOARD.height / box.height,
    };
  }

  function pointerMove(event) {
    if (run.scene() !== 'play') return;
    aim.at = platePoint(boardPoint(event).x, boardPoint(event).y);
    run.aim = aim.at;
  }

  board.addEventListener('pointermove', pointerMove);
  board.addEventListener('pointerleave', () => { aim.at = null; run.aim = null; });
  board.addEventListener('pointerdown', () => actions.gesture());

  board.addEventListener('click', (event) => {
    if (event.button !== 0) return;
    board.focus({ preventScroll: true });
    actions.gesture();
    if (run.scene() !== 'play') {
      actions.restart();
      return;
    }
    const point = platePoint(boardPoint(event).x, boardPoint(event).y);
    if (!point) return;
    aim.at = point;
    run.aim = point;
    const outcome = run.mark(point.x, point.y, point.panel);
    if (outcome) actions.outcome(outcome);
  });

  board.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    const step = STEPS[key];
    const named = key.toLowerCase();
    if (!step && !['enter', ' ', 'h', 'm', 'r'].includes(named)) return;
    event.preventDefault();
    if (event.repeat && !step) return;
    actions.gesture();

    if (named === 'm') return actions.mute();
    if (named === 'r') return actions.restart();
    if (run.scene() !== 'play') return undefined;

    if (step) {
      const here = aim.at ?? { x: SCENE / 2, y: SCENE / 2, panel: 1 };
      let x = here.x + step[0] * (event.shiftKey ? 24 : 8);
      let y = here.y + step[1] * (event.shiftKey ? 24 : 8);
      let panel = here.panel;
      if (x < 0 && panel === 1) { panel = 0; x = SCENE - 1; }
      if (x > SCENE - 1 && panel === 0) { panel = 1; x = 0; }
      x = Math.max(0, Math.min(SCENE - 1, x));
      y = Math.max(0, Math.min(SCENE - 1, y));
      aim.at = { x, y, panel };
      run.aim = aim.at;
      return undefined;
    }
    if (named === 'h') {
      if (run.useHint()) actions.outcome('hint');
      return undefined;
    }
    if (aim.at) {
      const outcome = run.mark(aim.at.x, aim.at.y, aim.at.panel);
      if (outcome) actions.outcome(outcome);
    }
    return undefined;
  });

  return aim;
}
