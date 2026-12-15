export const TYPE = {
  display: '"Trebuchet MS", "DejaVu Sans", sans-serif',
  mono: '"DejaVu Sans Mono", monospace',
};

export const UI = {
  board: '#0d1119', panel: '#fdf6e6', ink: '#151b28',
  soft: 'rgba(21,27,40,0.12)', dim: 'rgba(21,27,40,0.45)',
  coral: '#ff5a3c', gold: '#ffc93c', green: '#2fb07a', sky: '#1d6fb8',
};

function letterWidth(ctx, text, spacing) {
  let width = 0;
  let count = 0;
  for (const letter of text) {
    width += ctx.measureText(letter).width;
    count++;
  }
  return count ? width + (count - 1) * spacing : 0;
}

export function trackedWidth(ctx, text, size = 14, spacing = 1.4, weight = 700, font = TYPE.display) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  const width = letterWidth(ctx, String(text), spacing);
  ctx.restore();
  return width;
}

export function tracked(ctx, text, x, y, {
  size = 14, weight = 700, spacing = 1.4, font = TYPE.display, colour = UI.ink, align = 'left',
} = {}) {
  const label = String(text);
  if (!label) return 0;

  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = colour;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  if (align === 'center') x -= letterWidth(ctx, label, spacing) / 2;
  else if (align === 'right') x -= letterWidth(ctx, label, spacing);

  let width = 0;
  let count = 0;
  for (const letter of label) {
    ctx.fillText(letter, x + width + count * spacing, y);
    width += ctx.measureText(letter).width;
    count++;
  }
  ctx.restore();
  return width + (count - 1) * spacing;
}

// Starts a new path; callers choose how to fill or stroke it.
export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
