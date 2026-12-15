export const TYPE = {
  display: '"Trebuchet MS", "DejaVu Sans", sans-serif',
  mono: '"DejaVu Sans Mono", monospace',
};

export const UI = {
  board: '#0d1119',
  panel: '#fdf6e6',
  ink: '#151b28',
  soft: 'rgba(21,27,40,0.12)',
  dim: 'rgba(21,27,40,0.45)',
  coral: '#ff5a3c',
  gold: '#ffc93c',
  green: '#2fb07a',
  sky: '#1d6fb8',
};

function advance(ctx, text, spacing, place) {
  let width = 0;
  let gap = 0;
  for (const char of text) {
    width += gap;
    if (place) place(char, width);
    width += ctx.measureText(char).width;
    gap = spacing;
  }
  return width;
}

export function trackedWidth(ctx, text, size = 14, spacing = 1.4, weight = 700, font = TYPE.display) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  const width = advance(ctx, text, spacing);
  ctx.restore();
  return width;
}

export function tracked(ctx, text, x, y, {
  size = 14,
  weight = 700,
  spacing = 1.4,
  font = TYPE.display,
  colour = UI.ink,
  align = 'left',
} = {}) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = colour;
  ctx.textAlign = 'left';

  let width;
  if (align === 'left') {
    width = advance(ctx, text, spacing, (char, offset) => ctx.fillText(char, x + offset, y));
  } else {
    const offsets = [];
    width = advance(ctx, text, spacing, (_, offset) => offsets.push(offset));
    const left = x - (align === 'center' ? width / 2 : width);
    let index = 0;
    for (const char of text) {
      ctx.fillText(char, left + offsets[index++], y);
    }
  }
  ctx.restore();
  return width;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
