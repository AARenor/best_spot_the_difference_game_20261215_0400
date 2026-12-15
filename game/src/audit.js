// Development probes: the two prints compared pixel by pixel, and the frame's text boxes checked
// for clipping and overlap. Not part of play; they exist so a fix can be proven rather than eyeballed.
import { LEDGER, PRINT, W } from './layout.js';
import { drawPrint, auditFrame, ringRadius } from './render.js';
import { PLATES, plateOf } from './session.js';

export function comparePrints(session) {
  const plate = plateOf(session);
  const render = (side) => {
    const canvas = document.createElement('canvas');
    canvas.width = PRINT.w;
    canvas.height = PRINT.h;
    drawPrint(canvas.getContext('2d'), session.index, side, 0);
    return canvas.getContext('2d').getImageData(0, 0, PRINT.w, PRINT.h).data;
  };
  const left = render(0);
  const right = render(1);
  const inside = plate.diffs.map(() => 0);
  const stray = [];
  for (let y = 0; y < PRINT.h; y++) {
    for (let x = 0; x < PRINT.w; x++) {
      const i = (y * PRINT.w + x) * 4;
      if (left[i] === right[i] && left[i + 1] === right[i + 1] && left[i + 2] === right[i + 2]) continue;
      const k = plate.diffs.findIndex((d) => x >= d.box[0] && x < d.box[0] + d.box[2] && y >= d.box[1] && y < d.box[1] + d.box[3]);
      if (k >= 0) inside[k] += 1;
      else stray.push([x, y]);
    }
  }
  const clusters = [];
  for (const [x, y] of stray) {
    const hit = clusters.find((c) => Math.abs(c.x0 - x) < 40 && Math.abs(c.y0 - y) < 40);
    if (hit) {
      hit.x0 = Math.min(hit.x0, x);
      hit.y0 = Math.min(hit.y0, y);
      hit.x1 = Math.max(hit.x1, x);
      hit.y1 = Math.max(hit.y1, y);
      hit.n += 1;
    } else clusters.push({ x0: x, y0: y, x1: x, y1: y, n: 1 });
  }
  return {
    plate: plate.key,
    outside: stray.length,
    clusters,
    perChange: plate.diffs.map((d, i) => ({ id: d.id, pixels: inside[i] })),
  };
}

export function checkFrame(ctx, session, view) {
  const items = auditFrame(ctx, session, view);
  const texts = items.filter((i) => !i.box);
  const chips = items.filter((i) => i.box);

  const offCanvas = texts.filter((t) => t.right > W || t.x < 0 || t.y > 760 || t.y - t.size < 0)
    .map((t) => ({ text: t.text, x: t.x, y: t.y, right: t.right }));

  const chipsOutside = chips.filter((c) => c.box.x < c.box.inner.x || c.box.y < c.box.inner.y
    || c.box.x + c.box.w > c.box.inner.x + c.box.inner.w || c.box.y + c.box.h > c.box.inner.y + c.box.inner.h)
    .map((c) => c.text);

  const labelOverflow = chips.map((c) => {
    const name = c.text.slice(5);
    const label = texts.find((t) => t.text === name);
    if (!label) return { chip: name, missing: true };
    if (label.right > c.box.x + c.box.w - 24) return { chip: name, right: label.right, limit: c.box.x + c.box.w - 24 };
    return null;
  }).filter(Boolean);

  const bar = texts.filter((t) => t.chrome)
    .map((t) => ({ ...t, left: t.right - t.w, top: t.y - t.size * 0.78, bottom: t.y + t.size * 0.24 }))
    .sort((p, q) => p.left - q.left);
  const collisions = [];
  for (let i = 1; i < bar.length; i++) {
    const prev = bar[i - 1];
    const cur = bar[i];
    if (prev.bottom <= cur.top || cur.bottom <= prev.top) continue;
    if (prev.right > cur.left + 1.5) collisions.push([prev.text, cur.text, Math.round(prev.right), Math.round(cur.left)]);
  }

  const blankRows = [];
  for (let side = 0; side < 2; side++) {
    const canvas = document.createElement('canvas');
    canvas.width = PRINT.w;
    canvas.height = PRINT.h;
    drawPrint(canvas.getContext('2d'), session.index, side, view.seed ?? 1);
    const data = canvas.getContext('2d').getImageData(0, 0, PRINT.w, PRINT.h).data;
    for (let y = 0; y < PRINT.h; y++) {
      const seen = new Set();
      for (let x = 0; x < PRINT.w; x += 6) {
        const k = (y * PRINT.w + x) * 4;
        seen.add(`${data[k]},${data[k + 1]},${data[k + 2]}`);
      }
      if (seen.size < 3) blankRows.push([side, y]);
    }
  }

  const chipOverlaps = [];
  for (let i = 0; i < chips.length; i++) {
    for (let j = i + 1; j < chips.length; j++) {
      const a = chips[i].box;
      const b = chips[j].box;
      if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) chipOverlaps.push([chips[i].text, chips[j].text]);
    }
  }

  const heading = texts.find((t) => t.text === 'THE LEDGER');
  const tally = texts.find((t) => t.text.includes('changes on this print'));
  const hintLine = texts.find((t) => t.text.startsWith('HINT LIGHTS'));
  const gaps = {
    headingTally: heading && tally ? Math.round(tally.right - tally.w - (heading.right)) : null,
    tallyHint: hintLine && tally ? Math.round(hintLine.right - hintLine.w - tally.right) : null,
  };
  const headerOutside = [heading, tally, hintLine]
    .filter((t) => t && (t.right > LEDGER.x + LEDGER.w - 8 || t.y - t.size < LEDGER.y + 4))
    .map((t) => t.text);

  return {
    offCanvas,
    chipsOutside,
    labelOverflow,
    collisions,
    blankRows: blankRows.slice(0, 12),
    chipOverlaps,
    gaps,
    headerOutside,
    plates: PLATES.map((p) => p.key),
    rings: ringRadius(session.hint ? [0, 0, 40, 40] : [0, 0, 40, 40], session.hint ? 1 : 0),
  };
}
