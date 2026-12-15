// Mouse and keyboard, both first class. A click on either printing marks what is under it; the
// arrow keys walk a lens over the plates and Enter marks what the lens is on, so a player without a
// mouse can still clear a room.
import { BOARD, PANEL, MARK } from './config.js';

export function attachInput(board, run, actions) {
  const lens = { x: PANEL.left + PANEL.size / 2, y: PANEL.top + PANEL.size / 2, on: false };

  const toPlate = (event) => {
    const rect = board.getBoundingClientRect();
    const scale = BOARD.width / rect.width;
    const x = (event.clientX - rect.left) * scale;
    const y = (event.clientY - rect.top) * scale;
    for (const side of [0, 1]) {
      const originX = side === 0 ? PANEL.left : PANEL.right;
      const px = x - originX;
      const py = y - PANEL.top;
      if (px >= 0 && py >= 0 && px <= PANEL.size && py <= PANEL.size) return { x: px, y: py, panel: side };
    }
    return null;
  };

  const lensHit = () => {
    const side = lens.x >= PANEL.right - MARK.hit ? 1 : 0;
    const originX = side === 0 ? PANEL.left : PANEL.right;
    return { x: lens.x - originX, y: lens.y - PANEL.top, panel: side };
  };

  board.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    actions.wake();
    if (run.ended || actions.titleOpen()) {
      actions.advance();
      return;
    }
    const hit = toPlate(event);
    if (!hit) return;
    lens.on = true;
    lens.x = (hit.panel === 0 ? PANEL.left : PANEL.right) + hit.x;
    lens.y = PANEL.top + hit.y;
    actions.mark(hit);
  });

  board.addEventListener('pointermove', (event) => {
    const hit = toPlate(event);
    if (!hit) return;
    lens.on = true;
    lens.x = (hit.panel === 0 ? PANEL.left : PANEL.right) + hit.x;
    lens.y = PANEL.top + hit.y;
  });

  const step = { x: 0, y: 0 };
  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter'].includes(key)) event.preventDefault();
    actions.wake();
    if (key === 'r' || key === 'R') { actions.restart(); return; }
    if (key === 'm' || key === 'M') { actions.mute(); return; }
    if (key === 'h' || key === 'H') { actions.hint(); return; }
    if (key === 'Escape') { actions.title(); return; }
    if (actions.titleOpen()) {
      if (key === 'Enter' || key === ' ') actions.advance();
      return;
    }
    if (run.ended) {
      if (key === 'Enter' || key === ' ') actions.restart();
      return;
    }
    if (key === 'Enter' || key === ' ') {
      if (!lens.on) { lens.on = true; return; }
      actions.mark(lensHit());
      return;
    }
    const nudge = event.shiftKey ? 2 : 7;
    if (key === 'ArrowLeft') { lens.x = Math.max(PANEL.left, lens.x - nudge); step.x = -1; }
    else if (key === 'ArrowRight') { lens.x = Math.min(PANEL.right + PANEL.size, lens.x + nudge); step.x = 1; }
    else if (key === 'ArrowUp') { lens.y = Math.max(PANEL.top, lens.y - nudge); step.y = -1; }
    else if (key === 'ArrowDown') { lens.y = Math.min(PANEL.top + PANEL.size, lens.y + nudge); step.y = 1; }
    else return;
    lens.on = true;
  });

  return lens;
}
