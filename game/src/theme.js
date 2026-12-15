// Type and colour tokens for the frame around the prints: one cream panel, one ink, one coral for a
// find, one gold for the clock and one green for a settled ledger.
export const TYPE = {
  display: '"Trebuchet MS", "DejaVu Sans", sans-serif',
  mono: '"DejaVu Sans Mono", "Courier New", monospace',
};

export const UI = {
  board: '#0d1119',
  panel: '#fdf6e6',
  ink: '#151b28',
  soft: 'rgba(21, 27, 40, 0.12)',
  dim: 'rgba(21, 27, 40, 0.45)',
  coral: '#ff5a3c',
  gold: '#ffc93c',
  green: '#2fb07a',
  sky: '#1d6fb8',
  glow: 'rgba(255, 201, 60, 0.18)',
};

/** Draws letter-spaced text, returning the width it took, so labels can be centred to the pixel. */
export function tracked(ctx, text, x, y, { size = 16, weight = 700, spacing = 1.4, font = TYPE.display, colour = UI.ink, align = 'left' }) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = colour;
  ctx.textBaseline = 'middle';
  const chars = [...text];
  let width = 0;
  for (const ch of chars) width += ctx.measureText(ch).width + spacing;
  width -= spacing;
  let pen = x;
  if (align === 'center') pen = x - width / 2;
  if (align === 'right') pen = x - width;
  ctx.textAlign = 'left';
  for (const ch of chars) {
    ctx.fillText(ch, pen, y);
    pen += ctx.measureText(ch).width + spacing;
  }
  ctx.restore();
  return width;
}

/** The width `tracked` would take, without drawing. */
export function trackedWidth(ctx, text, size = 16, spacing = 1.4, weight = 700, font = TYPE.display) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  let width = 0;
  for (const ch of [...text]) width += ctx.measureText(ch).width + spacing;
  ctx.restore();
  return Math.max(0, width - spacing);
}

/** A rounded rectangle path, filled and/or stroked by the caller. */
export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
