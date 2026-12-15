// Maps mouse and keyboard gestures onto scene coordinates and game actions.
import { LAYOUT } from './theme.js';

const movement = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const clamp = (n) => Math.max(0, Math.min(LAYOUT.scene - 2, n));

export function bindPointer(board, run, actions) {
  board.addEventListener('click', (event) => {
    const canvas = board.getBoundingClientRect();
    const x = (event.clientX - canvas.left) * LAYOUT.width / canvas.width;
    const y = (event.clientY - canvas.top) * LAYOUT.height / canvas.height - LAYOUT.plateY - LAYOUT.rim;
    const plate = LAYOUT.plates.findIndex((left) => x >= left + LAYOUT.rim && x < left + LAYOUT.plate - LAYOUT.rim);
    if (plate === -1 || y < 0 || y >= LAYOUT.scene) return;
    const localX = x - LAYOUT.plates[plate] - LAYOUT.rim;
    actions.input(event, () => {
      Object.assign(run.aim, { x: clamp(Math.round(localX / 2) * 2), y: clamp(Math.round(y / 2) * 2), plate, shown: false });
      return run.mark(localX, y);
    });
  });

  window.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    const direction = movement[event.key];
    if (!direction && !['enter', ' ', 'h', 'm', 'r'].includes(key)) return;
    event.preventDefault();
    if (event.repeat && !direction) return;
    if (key === 'r') { actions.restart(event); return; }
    actions.input(event, () => {
      if (key === 'm') { run.muted = !run.muted; return; }
      if (run.scene !== 'playing') return;
      if (key === 'h') { run.hint(); return; }
      if (direction) {
        run.aim.x = clamp(run.aim.x + direction[0] * LAYOUT.aimStep);
        run.aim.y = clamp(run.aim.y + direction[1] * LAYOUT.aimStep);
        run.aim.shown = true;
      } else {
        run.aim.shown = true;
        return run.mark(run.aim.x, run.aim.y);
      }
    });
  });
}
