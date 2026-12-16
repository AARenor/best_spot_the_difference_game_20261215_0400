// Type for the board and the prints. Three helpers: text drawn with extra letter spacing, a rounded
// rectangle, and chalk writing on slate. No font file ships with the stall; it leans on the grotesque
// every desktop browser already has.
export const TYPE = {
  sans: '"Trebuchet MS", "DejaVu Sans", "Verdana", sans-serif',
  mono: '"DejaVu Sans Mono", "Menlo", "Consolas", monospace',
};

export function roundRect(ctx, x, y, w, h, r) {
  const corner = Math.max(0, Math.min(r, Math.min(w, h) / 2));
  const right = x + w;
  const bottom = y + h;
  ctx.beginPath();
  ctx.moveTo(x + corner, y);
  ctx.lineTo(right - corner, y);
  ctx.quadraticCurveTo(right, y, right, y + corner);
  ctx.lineTo(right, bottom - corner);
  ctx.quadraticCurveTo(right, bottom, right - corner, bottom);
  ctx.lineTo(x + corner, bottom);
  ctx.quadraticCurveTo(x, bottom, x, bottom - corner);
  ctx.lineTo(x, y + corner);
  ctx.quadraticCurveTo(x, y, x + corner, y);
  ctx.closePath();
}

/** Width of `text` in the current font when `spacing` pixels trail every letter. */
export function trackedWidth(ctx, text, spacing) {
  let total = 0;
  for (const letter of text) total += ctx.measureText(letter).width + spacing;
  return Math.max(0, total - spacing);
}

/**
 * Draw `text` with hand-placed letter spacing, since canvas does not honour letter-spacing
 * everywhere. `align` (left, center, right) positions the run about `x`.
 */
export function tracked(ctx, text, x, y, options = {}) {
  const {
    size = 14, weight = 700, font = TYPE.sans, spacing = 1, colour = '#fff', align = 'left',
  } = options;
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textBaseline = 'middle';
  const width = trackedWidth(ctx, text, spacing);
  const offset = align === 'center' ? width / 2 : align === 'right' ? width : 0;
  let pen = x - offset;
  ctx.fillStyle = colour;
  for (const letter of text) {
    ctx.fillText(letter, pen, y);
    pen += ctx.measureText(letter).width + spacing;
  }
  ctx.restore();
  return width;
}

/** A line of chalk: a wide faint pass under a tighter brighter one, so it looks like dust on slate. */
export function chalk(ctx, text, x, y, options = {}) {
  const { size = 16, colour = '#fdf3dd', align = 'left', spacing = 1.4, weight = 700 } = options;
  ctx.save();
  const shadow = 0.28;
  const face = 0.95;
  ctx.globalAlpha *= shadow;
  tracked(ctx, text, x + 0.7, y + 0.6, { size: size + 1.2, colour, align, spacing, weight, font: TYPE.sans });
  ctx.globalAlpha /= shadow;
  ctx.globalAlpha *= face;
  tracked(ctx, text, x, y, { size, colour, align, spacing, weight, font: TYPE.sans });
  ctx.restore();
}
