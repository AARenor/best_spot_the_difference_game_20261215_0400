// Type for the poster: the two font stacks, a rounded-rectangle path, and
// letter-spaced drawing helpers. Letter spacing is what makes the stall's
// labels read as painted shop lettering rather than web text.

// The only two font families the game uses.
export const TYPE = {
  sans: '"Trebuchet MS", "DejaVu Sans", "Verdana", sans-serif',
  mono: '"DejaVu Sans Mono", "Menlo", "Consolas", monospace'
};

// The options every lettering helper accepts, filled in once.
function style(options) {
  const given = options || {};
  return {
    size: given.size == null ? 14 : given.size,
    weight: given.weight == null ? 700 : given.weight,
    font: given.font || TYPE.sans,
    spacing: given.spacing == null ? 1 : given.spacing,
    colour: given.colour || '#fff',
    align: given.align || 'left'
  };
}

// A css font string for one size of the chosen stack.
function fontOf(size, weight, family) {
  return `${weight} ${size}px ${family}`;
}

// Build a rounded-rectangle path on the context; the radius is capped so a
// short or narrow box cannot fold over itself.
export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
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

// Measure a text as it will be drawn: each letter's own width plus the gap
// that follows it, less the gap trailing the last letter — the visible width,
// which is what a card or a pill must be sized to. `size`, `weight` and `font`
// are optional: give a size to measure in a face other than the context's
// current one, which is how a painter fits a label to its board before drawing.
export function trackedWidth(ctx, text, spacing, size = null, weight = 700, font = TYPE.sans) {
  const gap = spacing || 0;
  const glyphs = String(text).split('');
  ctx.save();
  if (size != null) ctx.font = fontOf(size, weight, font);
  let total = 0;
  for (let i = 0; i < glyphs.length; i += 1) {
    total += ctx.measureText(glyphs[i]).width;
  }
  ctx.restore();
  return Math.max(0, total + gap * Math.max(0, glyphs.length - 1));
}

// The x where a run of tracked text starts, for the chosen alignment.
function startX(x, width, align) {
  if (align === 'center') return x - width / 2;
  if (align === 'right') return x - width;
  return x;
}

// Draw letter-spaced text. Sets the font and keeps the baseline at middle,
// restores the context, and returns the width the text occupies.
export function tracked(ctx, text, x, y, options) {
  const s = style(options);
  const glyphs = String(text).split('');
  ctx.save();
  ctx.font = fontOf(s.size, s.weight, s.font);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = s.colour;
  const width = trackedWidth(ctx, text, s.spacing);
  let cursor = startX(x, width, s.align);
  for (let i = 0; i < glyphs.length; i += 1) {
    ctx.fillText(glyphs[i], cursor, y);
    cursor += ctx.measureText(glyphs[i]).width + (i < glyphs.length - 1 ? s.spacing : 0);
  }
  ctx.restore();
  return width;
}

// Chalk lettering for the slate: a loose, wider low-alpha pass first, then a
// crisper pass on top, so the text has dust around it. Takes the same
// options as tracked and returns the width of the crisp pass.
export function chalk(ctx, text, x, y, options) {
  const s = style(options);
  ctx.save();
  ctx.globalAlpha = 0.34;
  tracked(ctx, text, x, y, {
    size: s.size + 0.7,
    weight: s.weight,
    font: s.font,
    spacing: s.spacing + 0.6,
    colour: s.colour,
    align: s.align
  });
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.92;
  const width = tracked(ctx, text, x, y, {
    size: s.size,
    weight: s.weight,
    font: s.font,
    spacing: s.spacing,
    colour: s.colour,
    align: s.align
  });
  ctx.restore();
  return width;
}
