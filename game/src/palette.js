// The stall's inks, and the two colour helpers every painter uses: a mix toward another ink, and a
// wash of the ink at an alpha. Colours are #rrggbb strings so a change can swap one for another.
export const INK = '#20120c';
export const CHALK = '#fff2d6';
export const PAPER = '#f7e6c4';

const channels = (hex) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** `a` mixed `t` of the way to `b`, as an #rrggbb string. */
export function mix(a, b, t) {
  const [ar, ag, ab] = channels(a);
  const [br, bg, bb] = channels(b);
  const to = (x, y) => Math.round(x + (y - x) * t).toString(16).padStart(2, '0');
  return `#${to(ar, br)}${to(ag, bg)}${to(ab, bb)}`;
}

/** `hex` at `alpha`, as a canvas fillStyle. */
export function wash(hex, alpha) {
  const [r, g, b] = channels(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** `hex` darkened by `t`, for a shape's shaded edge. */
export function darken(hex, t) {
  return mix(hex, INK, t);
}

/** `hex` lightened by `t`, for a shape's highlight. */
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
