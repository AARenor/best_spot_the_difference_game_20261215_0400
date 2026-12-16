// Type for the board and the prints. One helper draws text with letter spacing, one draws a rounded
// rectangle, one measures a tracked line so a label can be fitted to its card, and one draws chalk on
// a slate. No font file is loaded: the stall uses the desktop's own grotesque and mono.
export const TYPE = {
  sans: '"Trebuchet MS", "DejaVu Sans", "Verdana", sans-serif',
  mono: '"DejaVu Sans Mono", "Menlo", "Consolas", monospace',
};

/** Build a rounded-rectangle path on the context; the caller fills or strokes it. */
export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, Math.min(w, h) / 2));
  const right = x + w;
  const bottom = y + h;
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(right - radius, y);
  ctx.quadraticCurveTo(right, y, right, y + radius);
  ctx.lineTo(right, bottom - radius);
  ctx.quadraticCurveTo(right, bottom, right - radius, bottom);
  ctx.lineTo(x + radius, bottom);
  ctx.quadraticCurveTo(x, bottom, x, bottom - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Width of `text` once `spacing` pixels are added after every letter. When `size` is given the font is
 * set from it first (with `weight` and `font`), so a caller can measure in the face it will draw.
 */
export function trackedWidth(ctx, text, spacing, size = null, weight = 700, font = TYPE.sans) {
  ctx.save();
  if (size !== null) ctx.font = `${weight} ${size}px ${font}`;
  let width = 0;
  for (const letter of text) width += ctx.measureText(letter).width + spacing;
  ctx.restore();
  return Math.max(0, width - spacing);
}

/**
 * Draw `text` with extra letter spacing: canvas has no letter-spacing everywhere, so each letter is
 * placed by hand. `align` is left, center or right about `x`. Returns the width it drew.
 */
export function tracked(ctx, text, x, y, options = {}) {
  const {
    size = 14, weight = 700, font = TYPE.sans, spacing = 1, colour = '#fff', align = 'left',
  } = options;
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textBaseline = 'middle';
  const width = trackedWidth(ctx, text, spacing);
  let cursor = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x;
  ctx.fillStyle = colour;
  for (const letter of text) {
    ctx.fillText(letter, cursor, y);
    cursor += ctx.measureText(letter).width + spacing;
  }
  ctx.restore();
  return width;
}

/** A line of chalk: a wide soft pass under a crisper one, so it reads as dust on slate. */
export function chalk(ctx, text, x, y, options = {}) {
  const { size = 16, colour = '#fdf3dd', align = 'left', spacing = 1.4, weight = 700 } = options;
  ctx.save();
  ctx.globalAlpha *= 0.3;
  tracked(ctx, text, x + 0.7, y + 0.6, { size: size + 1.2, colour, align, spacing, weight });
  ctx.restore();
  ctx.save();
  ctx.globalAlpha *= 0.94;
  tracked(ctx, text, x, y, { size, colour, align, spacing, weight });
  ctx.restore();
}
