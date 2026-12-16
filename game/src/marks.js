// The marks the player and the game leave on a print: a numbered ring on every find, the pop that
// flares when a find lands, the dashed gold hint ring, the red cross of a miss, the crosshair cursor
// and the keyboard probe. Each is drawn inside the print it belongs to, and each is sized off a
// measured change's own radius, so a mark frames its change instead of covering it.
import { PANEL, PANELS } from './layout.js';
import { UI, INK } from './palette.js';
import { TYPE, roundRect, tracked, trackedWidth } from './lettering.js';

const CORAL = '#ff5233';
const CREAM = '#fff7e8';
const TAU = Math.PI * 2;

const circle = (ctx, x, y, radius) => {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
};

/** Run `draw` translated and clipped to one print's own space. */
function onPrint(ctx, print, draw) {
  const { x, y } = PANELS[print];
  ctx.save();
  try {
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.rect(0, 0, PANEL.w, PANEL.h);
    ctx.clip();
    draw();
  } finally {
    ctx.restore();
  }
}

/** A found change: a double coral ring with its number in a tab on the ring's shoulder. */
export function drawRing(ctx, change, print, { age = 9 } = {}) {
  onPrint(ctx, print, () => {
    const { cx, cy, rx, ry, number } = change;
    ctx.globalAlpha *= 0.74 + 0.26 * Math.min(1, Math.max(0, age) / 0.16);
    ctx.strokeStyle = CORAL;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(255, 252, 240, 0.85)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx - 3.2, ry - 3.2, 0, 0, TAU);
    ctx.stroke();
    const tabX = cx + rx * 0.72;
    const tabY = cy - ry * 0.72;
    circle(ctx, tabX, tabY, 13);
    ctx.fillStyle = CORAL;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = CREAM;
    ctx.font = `900 15px ${TYPE.mono}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(number), tabX, tabY + 0.5);
    ctx.textAlign = 'left';
  });
}

/** The flare of a fresh find: two rings running outward, fading as they go. */
export function drawPop(ctx, change, print, t) {
  if (t < 0 || t >= 0.55) return;
  const life = t / 0.55;
  const out = 1 - (1 - life) ** 2;
  onPrint(ctx, print, () => {
    ctx.globalAlpha *= 1 - life;
    ctx.strokeStyle = UI.gold;
    ctx.lineWidth = 4.5 - 2.5 * life;
    ctx.beginPath();
    ctx.ellipse(change.cx, change.cy, change.rx + 4 + 26 * out, change.ry + 4 + 26 * out, 0, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(change.cx, change.cy, change.rx + 12 + 32 * out, change.ry + 12 + 32 * out, 0, 0, TAU);
    ctx.stroke();
  });
}

/** The hint: one gold dashed ring, breathing, on the next change still unfound. */
export function drawHint(ctx, change, print, t) {
  onPrint(ctx, print, () => {
    const pulse = (1 + Math.sin(t * 7)) / 2;
    ctx.beginPath();
    ctx.ellipse(change.cx, change.cy, change.rx + 8 + 4 * pulse, change.ry + 8 + 4 * pulse, 0, 0, TAU);
    ctx.globalAlpha *= 0.72 + 0.28 * pulse;
    ctx.setLineDash([10, 7]);
    ctx.lineDashOffset = -t * 20;
    ctx.lineWidth = 6;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = UI.gold;
    ctx.stroke();
    ctx.setLineDash([]);
  });
}

/** A wrong click: a cross where the click landed, gone in two fifths of a second. */
export function drawMiss(ctx, point, t) {
  if (t < 0 || t >= 0.42) return;
  const { x, y } = point;
  const r = 7 + 3 * (1 - t / 0.42);
  ctx.save();
  try {
    ctx.globalAlpha *= 1 - t / 0.42;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r, y - r);
    ctx.lineTo(x + r, y + r);
    ctx.moveTo(x + r, y - r);
    ctx.lineTo(x - r, y + r);
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = CORAL;
    ctx.lineWidth = 2.6;
    ctx.stroke();
  } finally {
    ctx.restore();
  }
}

/** The crosshair the mouse carries over a print. */
export function drawCrosshair(ctx, { x, y }, print) {
  onPrint(ctx, print, () => {
    circle(ctx, x, y, 15);
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
      ctx.moveTo(x + dx * 9, y + dy * 9);
      ctx.lineTo(x + dx * 21, y + dy * 21);
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  });
}

/** The magnifier: the print under it, enlarged, inside a brass rim with a glass highlight. */
export function drawLens(ctx, image, print, { x, y, zoom = 2.3, radius = 74 }) {
  const { x: ox, y: oy } = PANELS[print];
  ctx.save();
  try {
    ctx.translate(ox + x, oy + y);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#1d2a36';
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
    ctx.imageSmoothingEnabled = true;
    const size = (radius * 2) / zoom;
    ctx.drawImage(image, x - size / 2, y - size / 2, size, size, -radius, -radius, radius * 2, radius * 2);
    const glass = ctx.createLinearGradient(-radius, -radius, radius * 0.4, radius);
    glass.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
    glass.addColorStop(0.42, 'rgba(255, 255, 255, 0.04)');
    glass.addColorStop(1, 'rgba(20, 30, 40, 0.16)');
    ctx.fillStyle = glass;
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#e0b04c';
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius - 5, Math.PI * 1.06, Math.PI * 1.42);
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = 'rgba(255, 250, 226, 0.8)';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(radius * 0.7, radius * 0.7);
    ctx.lineTo(radius * 1.28, radius * 1.28);
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#c08a2e';
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255, 240, 200, 0.55)';
    ctx.stroke();
    ctx.restore();
  } finally {
    ctx.restore();
  }
}

/** The keyboard probe: four corner brackets and a label, on the print it is over. */
export function drawProbe(ctx, key) {
  onPrint(ctx, key.print, () => {
    const { x, y } = key;
    ctx.beginPath();
    for (const dx of [-1, 1]) {
      for (const dy of [-1, 1]) {
        ctx.moveTo(x + dx * 9, y + dy * 18);
        ctx.lineTo(x + dx * 18, y + dy * 18);
        ctx.lineTo(x + dx * 18, y + dy * 9);
      }
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = UI.gold;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    const labelX = Math.max(92, Math.min(PANEL.w - 92, x));
    drawCaption(ctx, labelX, y > 36 ? y - 30 : y + 30, 'SPACE TO SEARCH', { bg: UI.gold });
  });
}

/** A small label pill, used for the print names and the keyboard probe. */
export function drawCaption(ctx, x, y, text, { bg = CREAM, colour = INK, size = 11, spacing = 1.8 } = {}) {
  ctx.save();
  try {
    ctx.font = `800 ${size}px ${TYPE.mono}`;
    const w = trackedWidth(ctx, text, spacing) + 24;
    roundRect(ctx, x - w / 2, y - 11, w, 22, 11);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(20, 18, 14, 0.35)';
    ctx.stroke();
    tracked(ctx, text, x, y + 0.5, { align: 'center', size, spacing, font: TYPE.mono, colour, weight: 800 });
  } finally {
    ctx.restore();
  }
}

/**
 * The tag on a print's awning naming it: a dark pill with a cream edge, wide enough to read at the
 * judge sheet's scale, sitting over the striped awning where nothing else is drawn.
 */
export function drawTag(ctx, x, y, text) {
  drawCaption(ctx, x, y, text, { bg: 'rgba(16, 22, 30, 0.86)', colour: CREAM, size: 12, spacing: 2.1 });
}
