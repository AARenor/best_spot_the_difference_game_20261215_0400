// Measuring a change off the two prints. Painting both prints offscreen and diffing them pixel by
// pixel is what tells the board where each change actually landed: its ink box, its centre of mass
// and an ellipse that holds it, so a ring sits on the change in both pictures instead of on a number
// typed in by hand. A change that paints nothing throws, which is how a patch that forgot to edit
// the plan is caught before the game ships.
import { PANEL, PRINT_INSET } from './layout.js';
import { paintPlan } from './figures.js';

// A pixel differs when the summed difference of its four channels is above this.
const DIFF_SUM = 24;
// Clearance left around the ink, so a ring never bites the mark it rings.
const RING_MARGIN = 11;
// Smallest half-extent, so a ring still reads once the sheet is shrunk.
const RING_MIN = 30;
// Widest half-extent, so one big change cannot swallow the print.
const RING_MAX = 148;
// Pixel sliver kept between a ring's far edge and the print's edge inset, for the rare centre that
// sits almost on the inset: a tiny ring still beats a degenerate one.
const RING_FLOOR = 6;

// Two print-sized surfaces, made once and reused: measuring three passes should not build six
// canvases. They are created with the faster readback hint because every change reads them back.
let baseSurface = null;
let patchSurface = null;

function surfaces() {
  if (!baseSurface) {
    const base = document.createElement('canvas');
    base.width = PANEL.w;
    base.height = PANEL.h;
    baseSurface = base.getContext('2d', { willReadFrequently: true });
    const patch = document.createElement('canvas');
    patch.width = PANEL.w;
    patch.height = PANEL.h;
    patchSurface = patch.getContext('2d', { willReadFrequently: true });
  }
  return { baseSurface, patchSurface };
}

// Paint a plan and hand back its pixels, plus a 32-bit view of them so the diff can rule out an
// unchanged pixel with a single comparison instead of four subtractions.
function readPixels(ctx, plan) {
  ctx.clearRect(0, 0, PANEL.w, PANEL.h);
  ctx.save();
  try {
    paintPlan(ctx, plan);
  } finally {
    ctx.restore();
  }
  const image = ctx.getImageData(0, 0, PANEL.w, PANEL.h);
  // The view is built over the buffer's own byte offset: a browser may hand back an ImageData that
  // is a window onto a bigger, shared buffer.
  const words = new Uint32Array(image.data.buffer, image.data.byteOffset, PANEL.w * PANEL.h);
  return { data: image.data, words };
}

// The box, ink weight and centre of every pixel that differs between the two prints.
function diffBox(original, changed) {
  let x0 = PANEL.w;
  let y0 = PANEL.h;
  let x1 = -1;
  let y1 = -1;
  let weight = 0;
  let sumX = 0;
  let sumY = 0;
  for (let y = 0; y < PANEL.h; y += 1) {
    const row = y * PANEL.w;
    for (let x = 0; x < PANEL.w; x += 1) {
      const pixel = row + x;
      if (original.words[pixel] === changed.words[pixel]) continue;
      const i = pixel * 4;
      const delta =
        Math.abs(original.data[i] - changed.data[i]) +
        Math.abs(original.data[i + 1] - changed.data[i + 1]) +
        Math.abs(original.data[i + 2] - changed.data[i + 2]) +
        Math.abs(original.data[i + 3] - changed.data[i + 3]);
      if (delta <= DIFF_SUM) continue;
      if (x < x0) x0 = x;
      if (y < y0) y0 = y;
      if (x > x1) x1 = x;
      if (y > y1) y1 = y;
      weight += 1;
      sumX += x;
      sumY += y;
    }
  }
  if (weight === 0) return null;
  return { x0, y0, x1, y1, weight, cx: sumX / weight, cy: sumY / weight };
}

// The ellipse that holds a diff box: the distance from the ink's centre of mass out to the further edge
// of its box on each axis, plus an 11 px margin, so an uneven mark whose weight sits to one side is still
// closed around; then held to the room between that centre and the print's edge inset so a ring stays off
// the cream mount, and — when either side would still be wider than a ring may be — both brought down
// together so the shape of the mark is kept.
//
// Those two rules can meet at a mark painted close to the rim, where the inset leaves less than 30 px:
// there the cap wins, as the contract has it, and the ring comes out a little tighter than the readable
// floor. RING_FLOOR only stops a centre sitting almost on the inset from yielding an ellipse too
// degenerate to stroke; the stall's art leaves every mark clear of that, so a ring closes around its ink.
function ringFor(box) {
  let rx = Math.max(RING_MIN, Math.max(box.cx - box.x0, box.x1 - box.cx) + RING_MARGIN);
  let ry = Math.max(RING_MIN, Math.max(box.cy - box.y0, box.y1 - box.cy) + RING_MARGIN);
  const roomX = Math.max(RING_FLOOR, Math.min(box.cx - PRINT_INSET, PANEL.w - PRINT_INSET - box.cx));
  const roomY = Math.max(RING_FLOOR, Math.min(box.cy - PRINT_INSET, PANEL.h - PRINT_INSET - box.cy));
  if (rx > roomX) rx = roomX;
  if (ry > roomY) ry = roomY;
  const shrink = Math.min(1, RING_MAX / Math.max(rx, ry));
  return { rx: Math.max(RING_FLOOR, rx * shrink), ry: Math.max(RING_FLOOR, ry * shrink) };
}

// A copy of a plan that a patch may edit freely: the items are flat, except the slate's lines and the
// awning's highlight, which are copied as well so a change that pops a line or recolours a stripe
// cannot leak into the plan of the next change.
export function clonePlan(plan) {
  return plan.map((item) => ({
    ...item,
    ...(Array.isArray(item.lines) ? { lines: item.lines.map((line) => ({ ...line })) } : null),
    ...(item.highlight ? { highlight: { ...item.highlight } } : null),
  }));
}

/**
 * Measure every change of a pass: paint the plan, then paint the plan with that one change's patch
 * applied, and keep where the two differ.
 */
export function measureChanges({ plan, changes, title, kicker }) {
  const pair = surfaces();
  const original = readPixels(pair.baseSurface, plan);
  const measured = changes.map((change, index) => {
    const patched = clonePlan(plan);
    change.patch(patched);
    const box = diffBox(original, readPixels(pair.patchSurface, patched));
    if (!box) throw new Error(`change ${change.id} paints nothing in ${title}`);
    const { rx, ry } = ringFor(box);
    return {
      ...change,
      number: index + 1,
      box: { x0: box.x0, y0: box.y0, x1: box.x1, y1: box.y1 },
      ink: box.weight,
      cx: box.cx,
      cy: box.cy,
      rx,
      ry,
      radius: Math.max(rx, ry),
    };
  });
  return { plan, changes: measured, title, kicker };
}

/**
 * The change under a point in a print, if any: the one whose ring the point sits most deeply inside, or
 * null when no ring holds it at all. The test is elliptical and `slack` widens every ring a little, so a
 * click that lands just outside the ring the player is aiming at still counts, and the hit area follows
 * the mark the player can see rather than a box drawn around it.
 *
 * "Most deeply inside" is measured as a fraction of each ring's own half-extents rather than in plain
 * pixels, so where two rings overlap — a cat curled against a drape, a jar beside its neighbour — the
 * tight ring around a small mark answers a click on its own middle instead of losing it to a wide
 * neighbour whose ring happens to sweep over the spot.
 */
export function changeAt(measured, x, y, slack = 12) {
  const list = measured.changes ?? measured;
  let nearest = null;
  let best = Infinity;
  for (const change of list) {
    const nx = (x - change.cx) / (change.rx + slack);
    const ny = (y - change.cy) / (change.ry + slack);
    const reach = nx * nx + ny * ny;
    if (reach > 1) continue;
    if (reach < best) {
      nearest = change;
      best = reach;
    }
  }
  return nearest;
}
