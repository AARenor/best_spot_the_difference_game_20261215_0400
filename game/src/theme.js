// Type and colour tokens, plus the three small canvas helpers every module shares.

export const TYPE = { display: '"Trebuchet MS", "DejaVu Sans", sans-serif', mono: '"DejaVu Sans Mono", monospace' };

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

// Width that `tracked` will take, without drawing anything.
export function trackedWidth(ctx, text, size = 14, spacing = 1.4, weight = 700, font = TYPE.display) {
  const str = String(text);
  if (!str.length) return 0;
  ctx.save();
  ctx.font = weight + ' ' + size + 'px ' + font;
  let w = 0;
  for (let i = 0; i < str.length; i++) {
    w += ctx.measureText(str[i]).width;
    if (i < str.length - 1) w += spacing;
  }
  ctx.restore();
  return w;
}

// Draws text letter by letter with extra tracking. Returns the width it took.
export function tracked(ctx, text, x, y, opts) {
  const o = opts || {};
  const size = o.size === undefined ? 14 : o.size;
  const weight = o.weight === undefined ? 700 : o.weight;
  const spacing = o.spacing === undefined ? 1.4 : o.spacing;
  const font = o.font === undefined ? TYPE.display : o.font;
  const colour = o.colour === undefined ? UI.ink : o.colour;
  const align = o.align === undefined ? 'left' : o.align;

  const str = String(text);
  const width = trackedWidth(ctx, str, size, spacing, weight, font);

  ctx.save();
  ctx.font = weight + ' ' + size + 'px ' + font;
  ctx.fillStyle = colour;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  let cx = x;
  if (align === 'center') cx = x - width / 2;
  else if (align === 'right') cx = x - width;

  for (let i = 0; i < str.length; i++) {
    ctx.fillText(str[i], cx, y);
    cx += ctx.measureText(str[i]).width + spacing;
  }
  ctx.restore();
  return width;
}

// Builds a rounded-rect path only; the caller fills or strokes it.
export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.arcTo(x + w, y, x + w, y + radius, radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  ctx.lineTo(x + radius, y + h);
  ctx.arcTo(x, y + h, x, y + h - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}
