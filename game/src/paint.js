import { DISPLAY_FONT, INK, UI_FONT } from './config.js';

export function pen(ctx, width = 3, color = INK) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(3, width);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

export function inkPath(ctx, fill, width = 3) {
  if (fill !== null) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  pen(ctx, width);
  ctx.stroke();
}

export function rect(ctx, x, y, w, h, fill, radius = 0, width = 3) {
  ctx.beginPath();
  if (radius) ctx.roundRect(x, y, w, h, radius);
  else ctx.rect(x, y, w, h);
  inkPath(ctx, fill, width);
}

export function disc(ctx, x, y, rx, fill, ry = rx, width = 3) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  inkPath(ctx, fill, width);
}

export function ring(ctx, x, y, radius, color = INK, width = 3) {
  pen(ctx, width, color);
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
}

export function poly(ctx, points, fill, width = 3) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  inkPath(ctx, fill, width);
}

export function bell(ctx, x, y, w, h, fill) {
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.quadraticCurveTo(x + w * 0.12, y, x, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.quadraticCurveTo(x + w * 0.88, y, x + w / 2, y);
  ctx.closePath();
  inkPath(ctx, fill);
}

export function strokeLine(ctx, points, color = INK, width = 3) {
  pen(ctx, width, color);
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.stroke();
}

export function label(ctx, text, x, y, size, fill = INK, font = DISPLAY_FONT, weight = 700) {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export function caps(ctx, text, x, y, size = 16, spacing = 2, fill = INK, align = 'center') {
  ctx.font = `700 ${size}px ${UI_FONT}`;
  ctx.fillStyle = fill;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const letters = Array.from(text.toUpperCase());
  const widths = letters.map(letter => ctx.measureText(letter).width + spacing);
  const length = widths.reduce((total, width) => total + width, -spacing);
  let cursor = x - (align === 'center' ? length / 2 : align === 'right' ? length : 0);
  for (let i = 0; i < letters.length; i++) {
    ctx.fillText(letters[i], cursor, y);
    cursor += widths[i];
  }
}

export function numeral(ctx, text, x, y, size, fill = INK, font = DISPLAY_FONT, weight = 700) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = fill;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText(text);
  ctx.fillText(text, x + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2,
    y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
}
