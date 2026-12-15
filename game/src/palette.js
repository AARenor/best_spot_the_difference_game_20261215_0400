// The one palette both prints are painted from: flat, saturated poster colour, one ink for every
// outline, so the twin reads as a second printing of the same field rather than another picture.
export const INK = '#151b28';
export const CREAM = '#fff4e0';
export const PAPER = '#f7ead3';

/** Ink at a share of full strength, for shadows and hatching. */
export function ink(alpha) {
  return `rgba(21, 27, 40, ${alpha})`;
}

/** Mixes two hex colours, t = 0 gives a, t = 1 gives b. */
export function mix(a, b, t) {
  const pa = hex(a);
  const pb = hex(b);
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

function hex(value) {
  const s = value.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
}
