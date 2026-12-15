// Paints a field's plan — the ordered list of sky, ground and props a scene builds — onto a context
// of the panel's size. The same plan paints the first print; the second print is the same plan with a
// scene's change patches applied, so the two pictures differ only where a change says they do.
import * as fig from './figures.js';

/** A plan property by its id, for a change patch to alter. */
export function byId(plan, id) {
  const found = plan.find((item) => item.id === id);
  if (!found) throw new Error(`plan has no item ${id}`);
  return found;
}

/** Paints sky bands, hills and every prop in order. */
export function paintPlan(ctx, plan) {
  ctx.save();
  for (const item of plan) paintItem(ctx, item);
  ctx.restore();
}

function paintItem(ctx, item) {
  switch (item.kind) {
    case 'sky':
      paintSky(ctx, item);
      break;
    case 'band':
      ctx.save();
      ctx.fillStyle = item.colour;
      ctx.beginPath();
      ctx.moveTo(item.x, item.y);
      ctx.quadraticCurveTo(item.x + item.w * 0.5, item.y - (item.rise ?? 0), item.x + item.w, item.y);
      ctx.lineTo(item.x + item.w, item.y + item.h);
      ctx.lineTo(item.x, item.y + item.h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    case 'field':
      paintField(ctx, item);
      break;
    case 'path':
      ctx.save();
      ctx.fillStyle = item.colour;
      ctx.beginPath();
      ctx.moveTo(item.x, item.y + item.h);
      ctx.quadraticCurveTo(item.x + item.w * 0.22, item.y - item.h * 0.4, item.x + item.w * 0.52, item.y - item.h * 0.5);
      ctx.quadraticCurveTo(item.x + item.w * 0.84, item.y - item.h * 0.6, item.x + item.w, item.y + item.h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    case 'hill':
      fig.hill(ctx, item);
      break;
    case 'cloud':
      fig.cloud(ctx, item);
      break;
    case 'sun':
      fig.sun(ctx, item);
      break;
    case 'moon':
      paintMoon(ctx, item);
      break;
    case 'balloon':
      fig.balloon(ctx, item);
      break;
    case 'tent':
      fig.tent(ctx, item);
      break;
    case 'fence':
      fig.fence(ctx, item);
      break;
    case 'tree':
      fig.tree(ctx, item);
      break;
    case 'bunting':
      fig.bunting(ctx, item);
      break;
    case 'person':
      fig.person(ctx, item);
      break;
    case 'bird':
      fig.bird(ctx, item);
      break;
    case 'star':
      fig.star(ctx, item);
      break;
    case 'lantern':
      fig.lantern(ctx, item);
      break;
    case 'shadow':
      fig.shadow(ctx, item);
      break;
    case 'pole':
      paintPole(ctx, item);
      break;
    case 'sign':
      paintSign(ctx, item);
      break;
    case 'tuft':
      paintTuft(ctx, item);
      break;
    case 'flag':
      paintFlag(ctx, item);
      break;
    case 'grain':
      paintGrain(ctx, item);
      break;
    default:
      throw new Error(`unknown plan kind ${item.kind}`);
  }
}

function paintSky(ctx, item) {
  const g = ctx.createLinearGradient(0, item.y, 0, item.y + item.h);
  for (const stop of item.stops) g.addColorStop(stop.at, stop.colour);
  ctx.fillStyle = g;
  ctx.fillRect(item.x, item.y, item.w, item.h);
}

function paintField(ctx, item) {
  ctx.save();
  ctx.fillStyle = item.colour;
  ctx.fillRect(item.x, item.y, item.w, item.h);
  // Flat contour stripes, wide enough to read at judge scale.
  ctx.fillStyle = item.stripe;
  for (let i = 0; i < item.stripes; i++) {
    const t = i / item.stripes;
    const y = item.y + item.h * (0.12 + t * 0.92);
    ctx.beginPath();
    ctx.moveTo(item.x, y + item.h * 0.03);
    ctx.quadraticCurveTo(item.x + item.w * 0.5, y - item.h * 0.05, item.x + item.w, y + item.h * 0.02);
    ctx.lineTo(item.x + item.w, y + item.h * 0.075);
    ctx.quadraticCurveTo(item.x + item.w * 0.5, y + item.h * 0.005, item.x, y + item.h * 0.08);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function paintMoon(ctx, item) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
  ctx.fillStyle = item.colour;
  ctx.fill();
  if (item.bite) {
    ctx.beginPath();
    ctx.arc(item.x + item.r * 0.52, item.y - item.r * 0.34, item.r * 0.86, 0, Math.PI * 2);
    ctx.fillStyle = item.bite;
    ctx.fill();
  }
  ctx.restore();
}

function paintPole(ctx, item) {
  ctx.save();
  ctx.strokeStyle = item.colour;
  ctx.lineWidth = item.width ?? 5;
  ctx.beginPath();
  ctx.moveTo(item.x, item.y);
  ctx.lineTo(item.x, item.y + item.h);
  ctx.stroke();
  ctx.restore();
}

function paintSign(ctx, item) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(item.x, item.y, item.w, item.h);
  ctx.fillStyle = item.colour;
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#151b28';
  ctx.stroke();
  ctx.fillStyle = item.ink ?? '#151b28';
  ctx.font = `700 ${item.size ?? 18}px "Trebuchet MS", "DejaVu Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = Array.isArray(item.text) ? item.text : [item.text];
  lines.forEach((line, i) => {
    ctx.fillText(line, item.x + item.w / 2, item.y + item.h / 2 + (i - (lines.length - 1) / 2) * (item.size ?? 18) * 1.05);
  });
  ctx.restore();
}

function paintTuft(ctx, item) {
  ctx.save();
  ctx.strokeStyle = item.colour;
  ctx.lineWidth = item.width ?? 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < item.blades.length; i++) {
    const blade = item.blades[i];
    ctx.beginPath();
    ctx.moveTo(item.x + i * 6, item.y);
    ctx.quadraticCurveTo(item.x + i * 6 + blade.x * 0.4, item.y - blade.h * 0.6, item.x + i * 6 + blade.x, item.y - blade.h);
    ctx.stroke();
  }
  ctx.restore();
}

function paintFlag(ctx, item) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(item.x, item.y);
  ctx.lineTo(item.x + item.w, item.y + item.h * 0.5);
  ctx.lineTo(item.x, item.y + item.h);
  ctx.closePath();
  ctx.fillStyle = item.colour;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#151b28';
  ctx.stroke();
  ctx.restore();
}

function paintGrain(ctx, item) {
  ctx.save();
  ctx.globalAlpha = item.alpha ?? 0.05;
  ctx.fillStyle = item.colour;
  for (let i = 0; i < item.count; i++) {
    const x = item.x + ((i * 97) % item.w);
    const y = item.y + ((i * 53) % item.h);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();
}
