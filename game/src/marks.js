// The marks laid over the prints. A find is a bare coral ring whose number sits in a small tab at its
// edge, so the change stays visible inside its own ring; a hint is gold and dashed, so it can never be
// read as a find; a miss is a cross that fades where it was clicked.
import { PANELS, PANEL } from './layout.js';
import { UI, TYPE, tracked, trackedWidth, roundRect } from './theme.js';

const CORAL = '#f0543a';
const CREAM = '#fff6e4';
const TAU = Math.PI * 2;

function circle(ctx, x, y, radius) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
}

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

/** A found change: a 3 px ring with a cream under-stroke so it reads on both a pale and a dark plate. */
export function drawRing(ctx, change, print, { age = 9 } = {}) {
  onPrint(ctx, print, () => {
    const { cx, cy, radius: r, number } = change;
    ctx.globalAlpha *= 0.74 + 0.26 * Math.min(1, Math.max(0, age) / 0.16);
    ctx.strokeStyle = UI.ink;
    ctx.lineWidth = 5.4;
    circle(ctx, cx, cy, r);
    ctx.stroke();
    ctx.strokeStyle = CORAL;
    ctx.lineWidth = 3;
    circle(ctx, cx, cy, r);
    ctx.stroke();

    const at = -0.72;
    const tabX = cx + Math.cos(at) * (r + 1);
    const tabY = cy + Math.sin(at) * (r + 1);
    circle(ctx, tabX, tabY, 13.5);
    ctx.fillStyle = CORAL;
    ctx.fill();
    ctx.strokeStyle = UI.ink;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = CREAM;
    ctx.font = `bold 16px ${TYPE.mono}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(number, tabX, tabY + 0.5);
  });
}

/** The ring a fresh find throws outward, so a find is felt as well as seen. */
export function drawPop(ctx, change, print, t) {
  if (t < 0 || t >= 0.55) return;
  const life = t / 0.55;
  const outward = 1 - (1 - life) ** 2;
  onPrint(ctx, print, () => {
    ctx.globalAlpha *= 1 - life;
    ctx.strokeStyle = UI.gold;
    ctx.lineWidth = 4 - 2 * life;
    circle(ctx, change.cx, change.cy, change.radius + 4 + 26 * outward);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    circle(ctx, change.cx, change.cy, change.radius + 11 + 33 * outward);
    ctx.stroke();
  });
}

/** A hint: a wide dashed gold ring, pulsing, clearly not the solid coral of a find. */
export function drawHint(ctx, change, print, t) {
  onPrint(ctx, print, () => {
    const pulse = (1 + Math.sin(t * 7)) / 2;
    circle(ctx, change.cx, change.cy, change.radius + 8 + 4 * pulse);
    ctx.globalAlpha *= 0.72 + 0.28 * pulse;
    ctx.setLineDash([10, 7]);
    ctx.lineDashOffset = -t * 20;
    ctx.lineWidth = 5.5;
    ctx.strokeStyle = UI.ink;
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = UI.gold;
    ctx.stroke();
    ctx.setLineDash([]);
  });
}

/** A miss: two strokes crossing where the click landed, gone in under half a second. */
export function drawMiss(ctx, point, t) {
  if (t < 0 || t >= 0.42) return;
  ctx.save();
  try {
    const { x, y } = point;
    const r = 7 + 3 * (1 - t / 0.42);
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
    ctx.strokeStyle = UI.ink;
    ctx.lineWidth = 2.6;
    ctx.stroke();
  } finally {
    ctx.restore();
  }
}

/** The mouse aim: a ring with four ticks, drawn on both plates so either can be searched. */
export function drawCursor(ctx, { x, y }, print) {
  onPrint(ctx, print, () => {
    circle(ctx, x, y, 13);
    const arms = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    for (const [dx, dy] of arms) {
      ctx.moveTo(x + dx * 8, y + dy * 8);
      ctx.lineTo(x + dx * 18, y + dy * 18);
    }
    ctx.strokeStyle = UI.ink;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  });
}

export function drawCaption(ctx, x, y, text, { bg = CREAM } = {}) {
  ctx.save();
  try {
    const w = trackedWidth(ctx, text, 10, 1.7, 700, TYPE.mono) + 22;
    roundRect(ctx, x - w / 2, y - 8, w, 16, 8);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.textBaseline = 'middle';
    tracked(ctx, text, x, y + 0.5, {
      align: 'center', size: 10, spacing: 1.7, font: TYPE.mono, colour: UI.ink,
    });
  } finally {
    ctx.restore();
  }
}

/** The keyboard aim: corner brackets, so a player without a mouse can walk either plate. */
export function drawProbe(ctx, key) {
  onPrint(ctx, key.print, () => {
    const { x, y } = key;
    ctx.beginPath();
    for (const dx of [-1, 1]) {
      for (const dy of [-1, 1]) {
        ctx.moveTo(x + dx * 9, y + dy * 17);
        ctx.lineTo(x + dx * 17, y + dy * 17);
        ctx.lineTo(x + dx * 17, y + dy * 9);
      }
    }
    ctx.strokeStyle = UI.ink;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.strokeStyle = UI.gold;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    const labelX = Math.max(78, Math.min(PANEL.w - 78, x));
    drawCaption(ctx, labelX, y > 36 ? y - 28 : y + 28, 'SPACE TO SEARCH', { bg: UI.gold });
  });
}
