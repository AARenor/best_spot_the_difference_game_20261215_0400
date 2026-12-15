// The one ink system: three flat colours and two conversions.

export const INK = '#151b28';
export const CREAM = '#fff4e0';
export const PAPER = '#f7ead3';

// INK at any alpha, as a css colour.
export function ink(alpha) {
  const a = alpha === undefined ? 1 : alpha;
  return 'rgba(21, 27, 40, ' + String(a) + ')';
}

function channels(hex) {
  let h = String(hex).replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// Two '#rrggbb' colours blended by t (0 -> a, 1 -> b).
export function mix(a, b, t) {
  const ca = channels(a);
  const cb = channels(b);
  const f = t < 0 ? 0 : t > 1 ? 1 : t;
  const r = Math.round(ca[0] + (cb[0] - ca[0]) * f);
  const g = Math.round(ca[1] + (cb[1] - ca[1]) * f);
  const bl = Math.round(ca[2] + (cb[2] - ca[2]) * f);
  return 'rgb(' + r + ', ' + g + ', ' + bl + ')';
}
