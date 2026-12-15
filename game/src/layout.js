// Full canvas.
export const BOARD = { w: 1152, h: 720 };

// Middle band: two prints with identical local dimensions.
export const PANEL = { w: 538, h: 520 };
export const PANELS = [{ x: 24, y: 92 }, { x: 590, y: 92 }];

// Header band: changes counter, field nameplate, and timer.
export const COUNTER = { x: 24, y: 10, w: 252, h: 58 };
export const PLATE = { x: 296, y: 8, w: 556, h: 62 };
export const CLOCK = { x: 884, y: 8, w: 244, h: 62 };

// Footer band: numbered chips, feedback line, and hint controls.
export const CHIPS = { x: 24, y: 622, w: 856, h: 30 };
export const STATUS = { x: 24, y: 664, w: 856, h: 34 };
export const HINT = { x: 900, y: 620, w: 228, h: 84 };

export function boardPoint(print, x, y) {
  const origin = PANELS[print];
  return { x: origin.x + x, y: origin.y + y };
}

export function printAt(x, y) {
  for (let print = 0; print < PANELS.length; print++) {
    const origin = PANELS[print];
    if (x >= origin.x && x < origin.x + PANEL.w &&
        y >= origin.y && y < origin.y + PANEL.h) {
      return print;
    }
  }
  return -1;
}
