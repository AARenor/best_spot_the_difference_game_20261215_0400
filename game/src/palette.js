// The stall's inks plus the two colour utilities used by every painter: blending one ink towards
// another, and a translucent wash of an ink. Everything is an #rrggbb string so a change can
// substitute one ink for another without touching the painters.
export const INK = '#20120c';
export const CHALK = '#fff2d6';
export const PAPER = '#f7e6c4';

const channels = (hex) => {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

const byte = (n) => n.toString(16).padStart(2, '0');

/** `a` advanced `t` of the distance towards `b`, returned as an #rrggbb string. */
export function mix(a, b, t) {
  const from = channels(a);
  const to = channels(b);
  const blend = (i) => byte(Math.round(from[i] + (to[i] - from[i]) * t));
  return `#${blend(0)}${blend(1)}${blend(2)}`;
}

/** `hex` rendered at `alpha`, ready for use as a canvas fillStyle. */
export function wash(hex, alpha) {
  const [r, g, b] = channels(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** `hex` pushed `t` towards ink, for the shaded edge of a shape. */
export function darken(hex, t) {
  return mix(hex, INK, t);
}

/** `hex` pushed `t` towards white, for the highlight on a shape. */
export function lighten(hex, t) {
  return mix(hex, '#ffffff', t);
}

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
