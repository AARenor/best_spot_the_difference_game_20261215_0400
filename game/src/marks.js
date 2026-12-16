// The marks that sit on a print: a numbered ring on every find, the pop of a fresh find, the dashed
// gold hint, the coral cross of a miss, the mouse crosshair, the keyboard probe, and the magnifier.
// Each one is drawn inside its own print and sized from the change's measured ellipse, so a mark
// frames what changed instead of hiding it.
import { PANEL, PANELS } from './layout.js';
import { UI, INK } from './palette.js';
import { TYPE, roundRect, tracked, trackedWidth } from './lettering.js';

const CORAL = '#ff5233';
const CREAM = '#fff7e8';
const TAU = Math.PI * 2;

/** Draw inside one print: translated to its corner and clipped to its rectangle. */
function clipToPrint(ctx, print, draw) {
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

/** A ring on a change's own ellipse, in `colour` and `width`, optionally dashed. */
function ring(ctx, change, colour, width, grow = 0, dash = null) {
  ctx.beginPath();
  ctx.ellipse(change.cx, change.cy, change.rx + grow, change.ry + grow, 0, 0, TAU);
  if (dash) ctx.setLineDash(dash);
  ctx.lineWidth = width;
  ctx.strokeStyle = colour;
  ctx.stroke();
  if (dash) ctx.setLineDash([]);
}

/** A found change: a double coral ring with its number in a tab on the ring's shoulder. */
export function drawRing(ctx, change, print, { age = 9 } = {}) {
  clipToPrint(ctx, print, () => {
    const { cx, cy, rx, ry, number } = change;
    ctx.globalAlpha *= 0.74 + 0.26 * Math.min(1, Math.max(0, age) / 0.16);
    ring(ctx, change, CORAL, 3.2);
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.max(6, rx - 3.2), Math.max(6, ry - 3.2), 0, 0, TAU);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(255, 252, 240, 0.85)';
    ctx.stroke();
    const tab = { x: cx + rx * 0.72, y: cy - ry * 0.72 };
    ctx.beginPath();
    ctx.arc(tab.x, tab.y, 13, 0, TAU);
    ctx.fillStyle = CORAL;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = CREAM;
    ctx.font = `900 15px ${TYPE.mono}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(number), tab.x, tab.y + 0.5);
    ctx.textAlign = 'left';
  });
}

/** The flare of a fresh find: two gold rings running outward over half a second. */
export function drawPop(ctx, change, print, t) {
  if (t < 0 || t >= 0.55) return;
  const life = t / 0.55;
  const out = 1 - (1 - life) ** 2;
  clipToPrint(ctx, print, () => {
    ctx.globalAlpha *= 1 - life;
    ring(ctx, change, UI.gold, 4.5 - 2.5 * life, 4 + 26 * out);
    ring(ctx, change, UI.gold, 1.6, 12 + 32 * out);
  });
}

/** The hint: one gold dashed ring, breathing and drifting, on the next change still unfound. */
export function drawHint(ctx, change, print, t) {
  clipToPrint(ctx, print, () => {
    const pulse = (1 + Math.sin(t * 7)) / 2;
    const grow = 8 + 4 * pulse;
    ctx.beginPath();
    ctx.ellipse(change.cx, change.cy, change.rx + grow, change.ry + grow, 0, 0, TAU);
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

/** A wrong click: a cream and coral cross where it landed, gone in two fifths of a second. */
export function drawMiss(ctx, point, t) {
  if (t < 0 || t >= 0.42) return;
  const { x, y } = point;
  const arm = 7 + 3 * (1 - t / 0.42);
  ctx.save();
  try {
    ctx.globalAlpha *= 1 - t / 0.42;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - arm, y - arm);
    ctx.lineTo(x + arm, y + arm);
    ctx.moveTo(x + arm, y - arm);
    ctx.lineTo(x - arm, y + arm);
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
  clipToPrint(ctx, print, () => {
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, TAU);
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

/** The magnifier: the print under it at `zoom`, inside a brass rim, with a handle to hold it by. */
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
    const window = (radius * 2) / zoom;
    ctx.drawImage(image, x - window / 2, y - window / 2, window, window, -radius, -radius, radius * 2, radius * 2);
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
    ctx.lineTo(radius * 1.24, radius * 1.24);
    ctx.lineCap = 'round';
    ctx.lineWidth = 16;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#c08a2e';
    ctx.stroke();
  } finally {
    ctx.restore();
  }
}

/** The keyboard probe: four gold corner brackets and a label, on the print it is over. */
export function drawProbe(ctx, key) {
  clipToPrint(ctx, key.print, () => {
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
    const beside = Math.max(92, Math.min(PANEL.w - 92, x));
    drawCaption(ctx, beside, y > 36 ? y - 30 : y + 30, 'SPACE TO SEARCH', { bg: UI.gold });
  });
}

/** A small label pill, used for the print names and the keyboard probe. */
export function drawCaption(ctx, x, y, text, { bg = CREAM, colour = INK, size = 11, spacing = 1.8 } = {}) {
  ctx.save();
  try {
    const width = trackedWidth(ctx, text, spacing, size, 800, TYPE.mono) + 24;
    roundRect(ctx, x - width / 2, y - 11, width, 22, 11);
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

/** The tag on a print's awning naming it, so the two pictures read as a pair at a glance. */
export function drawTag(ctx, x, y, text) {
  drawCaption(ctx, x, y, text, { bg: 'rgba(16, 22, 30, 0.86)', colour: CREAM, size: 12, spacing: 2.1 });
}
