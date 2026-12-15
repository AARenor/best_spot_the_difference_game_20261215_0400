// The pen every room is drawn with: flat fills, ink outlines and halftone shading, all measured in
// the plate's own 552 by 470 space so a change lands where the plate says it will.

export function makePen(ctx, room) {
  const pen = {
    ctx,
    room,
    flat(x, y, w, h, colour) {
      ctx.fillStyle = colour;
      ctx.fillRect(x, y, w, h);
    },
    rect(x, y, w, h, opts = {}) {
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      finish(ctx, opts, room);
    },
    round(x, y, w, h, r, opts = {}) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
      finish(ctx, opts, room);
    },
    circle(cx, cy, r, opts = {}) {
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(0.5, r), 0, Math.PI * 2);
      finish(ctx, opts, room);
    },
    arc(cx, cy, r, from, to, opts = {}) {
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(0.5, r), from, to);
      ctx.strokeStyle = opts.stroke ?? room.ink;
      ctx.lineWidth = opts.width ?? 2.2;
      ctx.stroke();
    },
    line(x1, y1, x2, y2, opts = {}) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = opts.stroke ?? room.ink;
      ctx.lineWidth = opts.width ?? 2.2;
      ctx.lineCap = 'round';
      ctx.stroke();
    },
    poly(points, opts = {}) {
      ctx.beginPath();
      points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      if (opts.close !== false) ctx.closePath();
      finish(ctx, opts, room);
    },
    text(x, y, body, opts = {}) {
      ctx.save();
      ctx.fillStyle = opts.colour ?? room.ink;
      ctx.font = `${opts.weight ?? 600} ${opts.size ?? 14}px ${opts.font ?? 'Georgia, "Times New Roman", serif'}`;
      ctx.textAlign = opts.align ?? 'left';
      ctx.textBaseline = opts.baseline ?? 'alphabetic';
      if (opts.spacing) ctx.letterSpacing = opts.spacing;
      ctx.fillText(body, x, y);
      ctx.restore();
    },
    // Rows of dots: the shading that gives the flat fills a printed edge.
    dots(x, y, w, h, opts = {}) {
      const step = opts.step ?? 6;
      const size = opts.size ?? 1.3;
      ctx.save();
      ctx.fillStyle = opts.colour ?? room.ink;
      for (let row = 0; row * step < h; row += 1) {
        for (let col = 0; col * step < w; col += 1) {
          const px = x + col * step + (row % 2 ? step / 2 : 0);
          const py = y + row * step;
          if (px > x + w || py > y + h) continue;
          const fall = 1 - Math.min(1, (row * step) / Math.max(1, h)) * 0.6;
          ctx.globalAlpha = (opts.alpha ?? 0.30) * fall;
          ctx.beginPath();
          ctx.arc(px, py, size * fall, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    },
    // Diagonal hatching, for glass, metal and shadow under a ledge.
    hatch(x, y, w, h, opts = {}) {
      const step = opts.step ?? 7;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      ctx.strokeStyle = opts.colour ?? room.ink;
      ctx.globalAlpha = opts.alpha ?? 0.28;
      ctx.lineWidth = opts.width ?? 1;
      for (let i = -h; i < w; i += step) {
        ctx.beginPath();
        ctx.moveTo(x + i, y + h);
        ctx.lineTo(x + i + h, y);
        ctx.stroke();
      }
      ctx.restore();
    },
    clipTo(x, y, w, h, body) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      body();
      ctx.restore();
    },
  };
  return pen;
}

function finish(ctx, opts, room) {
  if (opts.fill) {
    ctx.fillStyle = opts.fill;
    ctx.fill();
  }
  if (opts.stroke !== null) {
    ctx.strokeStyle = opts.stroke ?? room.ink;
    ctx.lineWidth = opts.width ?? 2.2;
    ctx.stroke();
  }
}
