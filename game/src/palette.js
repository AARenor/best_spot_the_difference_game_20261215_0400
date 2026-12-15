export const INK = '#151b28';
export const CREAM = '#fff4e0';
export const PAPER = '#f7ead3';

export function ink(alpha) {
  return `rgba(21, 27, 40, ${alpha})`;
}

function blend(a, b, t) {
  return Math.round(a + (b - a) * t);
}

export function mix(a, b, t) {
  const start = parseInt(a.slice(1), 16);
  const end = parseInt(b.slice(1), 16);
  const red = blend(start >>> 16, end >>> 16, t);
  const green = blend((start >>> 8) & 255, (end >>> 8) & 255, t);
  const blue = blend(start & 255, end & 255, t);
  return `rgb(${red}, ${green}, ${blue})`;
}
