// The stall's inks, and the colour arithmetic every painter uses: mix toward another ink, wash one at
// an alpha, darken it, lighten it. Colours are #rrggbb strings so a change can swap one for another.
export const INK = '#20120c';
export const CHALK = '#fff2d6';
export const PAPER = '#f7e6c4';

/** The three bytes of an #rrggbb string. */
function bytes(hex) {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** `a` mixed `t` of the way to `b`, as an #rrggbb string. */
export function mix(a, b, t) {
  const from = bytes(a);
  const to = bytes(b);
  const byte = (i) => Math.round(from[i] + (to[i] - from[i]) * t).toString(16).padStart(2, '0');
  return `#${byte(0)}${byte(1)}${byte(2)}`;
}

/** `hex` at `alpha`, as a canvas fillStyle. */
export function wash(hex, alpha) {
  const [r, g, b] = bytes(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** `hex` pulled `t` of the way to the ink, for a shape's shaded edge. */
export const darken = (hex, t) => mix(hex, INK, t);

/** `hex` pulled `t` of the way to white, for a shape's highlight. */
export const lighten = (hex, t) => mix(hex, '#ffffff', t);

/** The board's own chrome, which is not part of either print. */
export const UI = {
  board: '#12202e',
  panel: '#f6ecdb',
  card: '#1b2b3d',
  rule: '#39485c',
  soft: '#8796a8',
  dim: '#5d6b7d',
  gold: '#ffc857',
  coral: '#ff5a3c',
  green: '#63d6a3',
  ink: INK,
};
