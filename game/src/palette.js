export const INK = '#151b28';
export const CREAM = '#fff4e0';
export const PAPER = '#f7ead3';

export function ink(alpha) {
  return `rgba(21, 27, 40, ${alpha})`;
}

function mixChannel(a, b, t, shift) {
  const from = (a >> shift) & 255;
  const to = (b >> shift) & 255;
  return Math.round(from + (to - from) * t);
}

export function mix(a, b, t) {
  const from = Number.parseInt(a.slice(1), 16);
  const to = Number.parseInt(b.slice(1), 16);
  const r = mixChannel(from, to, t, 16);
  const g = mixChannel(from, to, t, 8);
  const blue = mixChannel(from, to, t, 0);
  return `rgb(${r}, ${g}, ${blue})`;
}
