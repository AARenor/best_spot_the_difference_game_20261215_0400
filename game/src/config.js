export const BOARD_WIDTH = 1280;
export const BOARD_HEIGHT = 820;
export const MASTHEAD_HEIGHT = 78;
export const FOOTER_Y = 740;
export const PLATE_SIZE = 628;
export const LEFT_X = 6;
export const RIGHT_X = 646;
export const PLATE_Y = 106;
export const PLATE_RIM = 5;
export const PLATE_X = [LEFT_X, RIGHT_X];
export const COVER_ACTION = { x: 415, width: 450, height: 62, titleY: 628, resultY: 610 };

export const MARK_RADIUS = 22;
export const HIT_REACH = 40;
export const HINT_RADIUS = 40;
export const MIN_SHIFT_SPACING = 60;
export const MIN_CHANGED_PIXELS = 140;
export const DIFF_THRESHOLD = 42;

export const CLOCK_SECONDS = 119;
export const ROOM_BONUS_SECONDS = 6;
export const MISS_SECONDS = 4;
export const HINT_SECONDS = 6;
export const HINTS_PER_ROOM = 3;
export const HINT_RING_SECONDS = 5;
export const FIND_POINTS = 100;
export const STREAK_STEP_POINTS = 20;
export const CLEAR_POINTS = 150;
export const STREAK_WINDOW = 5;
export const BURST_SECONDS = 0.6;
export const CHIP_SECONDS = 1.15;

export const DISPLAY_FONT = 'Georgia, serif';
export const UI_FONT = 'system-ui, sans-serif';
export const CLOCK_FONT = 'monospace';
export const INK = '#2c211c';

export const PRINT = {
  paper: '#f6e9ce', slip: '#ebd8b3', rule: '#ac8b61', gold: '#edb955',
  rust: '#914b36', red: '#a43e33', green: '#3e5b47', dim: '#5e493a', white: '#fff9e9',
};

export const DOUGH = {
  wall: '#ead3a5', plaster: '#f4dfb7', grout: '#917960',
  tile: ['#b2b69a', '#c4c6a9', '#a2ad93'], floor: ['#bc8c65', '#c89a71', '#ad7b59'],
  grain: '#845c46', oak: '#a7623e', honey: '#d8a066', endgrain: '#79482f',
  sage: '#668476', rust: '#a74f39', wine: '#774047', sky: '#779ca4',
  sunrise: '#efb755', roof: '#536765', cream: '#f5e1b5', gold: '#eab252',
  crust: '#bb793f', forest: '#495e4a',
};

export const EMBER = {
  wall: '#ddaa8d', plaster: '#ecc1a5', grout: '#845f58',
  tile: ['#849a92', '#a4ada0', '#728d86'], floor: ['#a77760', '#bb8d71', '#b18168'],
  grain: '#744f44', oak: '#935841', honey: '#d49560', endgrain: '#714331',
  sage: '#667f78', rust: '#b55b40', wine: '#783e48', sky: '#96aead',
  sunrise: '#f4c274', roof: '#6b5c61', cream: '#f7dcb1', gold: '#eab04d',
  crust: '#b76a3a', forest: '#465d54',
};

export const SUNLIT = {
  wall: '#efd595', plaster: '#f6e2ae', grout: '#8b8262',
  tile: ['#a7c7ae', '#c6d1ad', '#91b5a2'], floor: ['#c39566', '#d2a574', '#b8855f'],
  grain: '#8b6349', oak: '#a46c49', honey: '#dfa568', endgrain: '#784e38',
  sage: '#609482', rust: '#b65e44', wine: '#764354', sky: '#90bbc0',
  sunrise: '#f6c650', roof: '#65817a', cream: '#f9e8bc', gold: '#eeb84e',
  crust: '#ba7739', forest: '#406253',
};

export const ROOM_PALETTES = [DOUGH, EMBER, SUNLIT];
