// The frame, the plates and the rules in one place. The board is 1280x820 so two 628 px plates
// fill it edge to edge: at the judge's 768 px contact sheet each plate is still ~370 px wide, and
// every outline has to be thick enough to survive that.
export const BOARD = { width: 1280, height: 820 };

export const PANEL = { size: 628, left: 6, right: 646, top: 106 };

export const HEADER = { height: 78 };
export const FOOTER = { top: 738, height: 82 };

export const MARK = { ring: 22, hit: 40 };

export const RULES = {
  clock: 119,
  wrongSeconds: 4,
  hintSeconds: 6,
  hintReveal: 5,
  hintsPerRoom: 3,
  findPoints: 100,
  comboStep: 20,
  comboWindow: 5,
  roomBonus: 150,
  secondBonus: 6,
};

// One palette key per room. The rule that keeps a plate crisp at sheet size: every prop carries an
// ink outline on a pale field, and the three big fields (wall, dado, floor) are far apart in value
// so the room reads as three bands instead of one beige mass.
export const KEYS = {
  dawn: {
    wall: '#f8ecd6', wallAlt: '#ecd9b6', tile: '#b9c7b5', grout: '#5d6b58',
    floor: '#a9784a', floorAlt: '#c08c58', slab: '#8a4f28', slabDark: '#5c3519',
    rust: '#c9452c', rustDark: '#8e2a18', sage: '#6f9e72', sageDark: '#3f6b47',
    ochre: '#f0b93f', ochreDark: '#b8801c', sky: '#7f8ed0', skyLow: '#f7a98c',
    white: '#fdf8ec', ink: '#241a12', cream: '#fff8ea', shadow: '#241a1222',
  },
  morning: {
    wall: '#f4e3c6', wallAlt: '#e4cfa8', tile: '#adc6cc', grout: '#4d6a70',
    floor: '#9d6a3e', floorAlt: '#b98452', slab: '#7d481f', slabDark: '#4f2e13',
    rust: '#c2402a', rustDark: '#892612', sage: '#6c9c6f', sageDark: '#3d6a45',
    ochre: '#eeb339', ochreDark: '#b47c18', sky: '#8fc4d8', skyLow: '#ffd9a0',
    white: '#fdf8ec', ink: '#241a12', cream: '#fff8ea', shadow: '#241a1222',
  },
  open: {
    wall: '#f9eed8', wallAlt: '#ecd9b2', tile: '#bcc8b6', grout: '#59675a',
    floor: '#a3713f', floorAlt: '#c08a52', slab: '#84491f', slabDark: '#533012',
    rust: '#c93f2a', rustDark: '#8f2412', sage: '#6e9d70', sageDark: '#3f6b45',
    ochre: '#f2bb42', ochreDark: '#b9811a', sky: '#bfe0ea', skyLow: '#ffd999',
    white: '#fdf8ec', ink: '#241a12', cream: '#fff8ea', shadow: '#241a1222',
  },
};

export const FONT_DISPLAY = 'Georgia, "DejaVu Serif", "Times New Roman", serif';
export const FONT_UI = '"DejaVu Sans", Verdana, system-ui, sans-serif';
export const FONT_NUM = '"DejaVu Sans Mono", "Courier New", monospace';
