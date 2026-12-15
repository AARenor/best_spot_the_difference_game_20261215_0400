import { PANELS, PANEL, boardPoint } from './layout.js';
import { UI, TYPE, tracked, trackedWidth, roundRect } from './theme.js';

const CORAL = '#ff5a3c';
const CREAM = '#fdf6e6';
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

export function drawRing(ctx, change, print, { age = 9 } = {}) {
  onPrint(ctx, print, () => {
    const { cx, cy, radius: r, number } = change;
    ctx.globalAlpha *= 0.72 + 0.28 * Math.min(1, Math.max(0, age) / 0.16);
    ctx.strokeStyle = CORAL;
    ctx.lineWidth = 3;
    circle(ctx, cx, cy, r);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    circle(ctx, cx, cy, r + 5.4);
    ctx.stroke();

    const x = cx + r * 0.72;
    const y = cy - r * 0.72;
    circle(ctx, x, y, 11.5);
    ctx.fillStyle = CORAL;
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.font = `bold 13px ${TYPE.mono}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(number, x, y + 0.5);
  });
}

export function drawPop(ctx, change, print, t) {
  if (t < 0 || t >= 0.55) return;
  const life = t / 0.55;
  const outward = 1 - (1 - life) ** 2;
  onPrint(ctx, print, () => {
    ctx.globalAlpha *= 1 - life;
    ctx.strokeStyle = UI.gold;
    ctx.lineWidth = 4 - 2 * life;
    circle(ctx, change.cx, change.cy, change.radius + 3 + 25 * outward);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    circle(ctx, change.cx, change.cy, change.radius + 10 + 31 * outward);
    ctx.stroke();
  });
}

export function drawHint(ctx, change, print, t) {
  onPrint(ctx, print, () => {
    const pulse = (1 + Math.sin(t * 7)) / 2;
    circle(ctx, change.cx, change.cy, change.radius + 7 + 4 * pulse);
    ctx.globalAlpha *= 0.7 + 0.3 * pulse;
    ctx.setLineDash([9, 6]);
    ctx.lineDashOffset = -t * 18;
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = UI.ink;
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = UI.gold;
    ctx.stroke();
  });
}

export function drawMiss(ctx, point, t) {
  if (t < 0 || t >= 0.42) return;
  ctx.save();
  try {
    const { x, y } = point;
    const r = 5 + 2 * (1 - t / 0.42);
    ctx.globalAlpha *= 1 - t / 0.42;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r, y - r);
    ctx.lineTo(x + r, y + r);
    ctx.moveTo(x + r, y - r);
    ctx.lineTo(x - r, y + r);
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = UI.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
  } finally {
    ctx.restore();
  }
}

export function drawCursor(ctx, { x, y }, print) {
  onPrint(ctx, print, () => {
    circle(ctx, x, y, 13);
    const arms = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    for (const [dx, dy] of arms) {
      ctx.moveTo(x + dx * 8, y + dy * 8);
      ctx.lineTo(x + dx * 18, y + dy * 18);
    }
    ctx.strokeStyle = UI.ink;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = 1.5;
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

export function drawProbe(ctx, key) {
  onPrint(ctx, key.print, () => {
    const { x, y } = key;
    ctx.beginPath();
    for (const dx of [-1, 1]) {
      for (const dy of [-1, 1]) {
        ctx.moveTo(x + dx * 8, y + dy * 16);
        ctx.lineTo(x + dx * 16, y + dy * 16);
        ctx.lineTo(x + dx * 16, y + dy * 8);
      }
    }
    ctx.strokeStyle = UI.ink;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.strokeStyle = UI.gold;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    const labelX = Math.max(74, Math.min(PANEL.w - 74, x));
    drawCaption(ctx, labelX, y > 34 ? y - 27 : y + 27, 'SPACE TO SEARCH', { bg: UI.gold });
  });
}
