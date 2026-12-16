// The small colour kit every other module shares: the three base inks, a
// hex mixer, an alpha wash, and the interface colours for the board chrome.

// The ink every outline and every dark panel is built from.
export const INK = '#20120c';

// The warm cream used for chalk lettering and light print edges.
export const CHALK = '#fff2d6';

// The paper tone the prints are mounted on.
export const PAPER = '#f7e6c4';

// A channel triple for a '#rrggbb' or '#rgb' string.
function channels(hex) {
  let text = String(hex).replace('#', '');
  if (text.length === 3) {
    text = text[0] + text[0] + text[1] + text[1] + text[2] + text[2];
  }
  const value = parseInt(text, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

// Two hex digits for a channel value.
function pair(value) {
  const clamped = value < 0 ? 0 : value > 255 ? 255 : Math.round(value);
  return clamped.toString(16).padStart(2, '0');
}

// '#rrggbb' for three channel values.
function toHex(r, g, b) {
  return `#${pair(r)}${pair(g)}${pair(b)}`;
}

// Mix one hex colour a fraction t (0..1) of the way to another.
export function mix(a, b, t) {
  const amount = t < 0 ? 0 : t > 1 ? 1 : t;
  const from = channels(a);
  const to = channels(b);
  return toHex(
    from[0] + (to[0] - from[0]) * amount,
    from[1] + (to[1] - from[1]) * amount,
    from[2] + (to[2] - from[2]) * amount
  );
}

// The same colour as an 'rgba(r, g, b, a)' string, for glows and shadows.
export function wash(hex, alpha) {
  const [r, g, b] = channels(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// A colour shaded toward the ink.
export function darken(hex, t) {
  return mix(hex, INK, t);
}

// A colour tinted toward white.
export function lighten(hex, t) {
  return mix(hex, '#ffffff', t);
}

// The board's own palette: deep sea board, cream prints, slate cards, and
// the three signal colours the game speaks in.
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
  ink: INK
};
