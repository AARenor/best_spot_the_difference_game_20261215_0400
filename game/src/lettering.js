// Type for the board and the prints. One helper draws text with letter spacing, one draws a rounded
// rectangle, and one draws chalk on a slate. No font file is loaded: the stall uses the desktop's own
// grotesque, which every machine running a desktop browser has.
export const TYPE = {
  sans: '"Trebuchet MS", "DejaVu Sans", "Verdana", sans-serif',
  mono: '"DejaVu Sans Mono", "Menlo", "Consolas", monospace',
};

export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, Math.min(w, h) / 2));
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

/** Width of `text` once `spacing` pixels are added after every letter, measured in the current font. */
export function trackedWidth(ctx, text, spacing) {
  let width = 0;
  for (const letter of text) width += ctx.measureText(letter).width + spacing;
  return Math.max(0, width - spacing);
}

/**
 * Draw `text` with extra letter spacing: canvas has no letter-spacing everywhere, so each letter is
 * placed by hand. `align` is left, center or right about `x`.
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

/** A line of chalk: two passes, a wider soft one under a crisper one, so it reads as dust on slate. */
export function chalk(ctx, text, x, y, options = {}) {
  const { size = 16, colour = '#fdf3dd', align = 'left', spacing = 1.4, weight = 700 } = options;
  ctx.save();
  ctx.globalAlpha *= 0.28;
  tracked(ctx, text, x + 0.7, y + 0.6, { size: size + 1.2, colour, align, spacing, weight, font: TYPE.sans });
  ctx.globalAlpha /= 0.28;
  ctx.globalAlpha *= 0.95;
  tracked(ctx, text, x, y, { size, colour, align, spacing, weight, font: TYPE.sans });
  ctx.restore();
}
