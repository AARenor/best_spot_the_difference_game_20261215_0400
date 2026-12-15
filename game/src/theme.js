// The frame's palette and its type: a warm cream page on a deep blue desk, with coral for what is
// still hidden, gold for the clock and the hint, green for what is cleared. Every colour is flat, so
// the frame reads as one poster at the judge's scale.
export const TYPE = {
  display: '"Trebuchet MS", "DejaVu Sans", sans-serif',
  mono: '"DejaVu Sans Mono", monospace',
};

export const UI = {
  board: '#111722',
  panel: '#fff6e4',
  ink: '#1e2433',
  soft: 'rgba(30,36,51,0.14)',
  dim: 'rgba(30,36,51,0.4)',
  coral: '#f0543a',
  gold: '#ffc63c',
  green: '#2fae7a',
  rose: '#ff8f7a',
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
