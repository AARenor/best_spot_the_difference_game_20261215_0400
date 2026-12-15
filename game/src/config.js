// Every number the layout, the palette and the rules use, in one place. The board is a fixed
// 1280 x 820 logical area; the renderer letterboxes it into the window, so nothing below depends
// on the screen size.

export const BOARD = { width: 1280, height: 820 };

/** The two picture frames: same size, side by side, one gap down the middle. */
export const PANEL = { width: 610, height: 610, top: 128, left: 18, gap: 24 };

/** The strip of small caps labels that names each frame, above it. */
export const LABEL = { top: 100, height: 24 };

export const HEADER = { height: 96 };
export const FOOTER = { top: 742, height: 78 };

/** The scene's own drawing space, in picture pixels: a prop is placed in something like this. */
export const ART = { width: 610, height: 610 };

/** Where the found marks sit and how big they are, in picture pixels. */
export const MARK = { radius: 23, ring: 2.6, badge: 9.5 };

/** Hit tolerance around a difference's own centre, in picture pixels. */
export const HIT_RADIUS = 40;

export const RULES = {
  /** One clock for the whole run, in seconds; each scene cleared adds the bonus back. */
  clock: 120,
  sceneBonus: 12,
  wrongCost: 3,
  hintCost: 10,
  hintsPerScene: 3,
  hintSeconds: 4,
  findPoints: 100,
  comboPoints: 25,
  comboSeconds: 6,
  scenePoints: 250,
  clearBanner: 1.5,
  /** Seconds a clear banner stays up before the next scene is dealt. */
  shiftSeconds: 1.8,
};

export const PALETTE = {
  night: '#0b1116',
  ink: '#101820',
  wall: '#243440',
  wallDeep: '#1b2731',
  wallLit: '#314754',
  wood: '#7a4b2a',
  woodDark: '#54341e',
  woodLight: '#a16b3c',
  brass: '#e3ad46',
  brassDark: '#a97a22',
  cream: '#f4e6c8',
  paper: '#f8f0dd',
  paperShade: '#e2d3b2',
  ember: '#ff8a4c',
  glow: '#ffc46b',
  teal: '#3fa89b',
  tealDeep: '#256a63',
  seal: '#d8502f',
  sealDeep: '#9c2f1a',
  sky: '#131f30',
  sea: '#1c3b4a',
  slate: '#55697a',
  slateDeep: '#3a4a58',
  text: '#f4e6c8',
  muted: '#9fb0bb',
  good: '#8fd6a2',
  bad: '#e8664a',
};

/** The header and footer type; the picture frame labels use the same stack. */
export const FONT = '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
export const FONT_NUM = '"SFMono-Regular", Menlo, Consolas, "Liberation Mono", monospace';

export const BEST_KEY = 'night-post.best';
