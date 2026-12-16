// The stall itself: one spice merchant's counter painted three times, at first light, at noon and
// under lamps. Each pass is the same plan with a different light laid over the same fixed shapes, so
// the two prints of a pass differ only where a change's patch says they do. A patch edits the plan's
// numbers - a colour, a count, a height, a word - and the change's ring is then measured off the two
// rendered prints, never guessed.
//
// Every shape is kept inside the print with room to spare, because a change's ring has to close
// around it: nothing hangs off the top edge and nothing touches a side.
import { byId } from './figures.js';
import { mix } from './palette.js';

/** The stall's own colours, the same wood and cloth under any light. */
function surfaces(dim = 0) {
  const deepen = (hex) => (dim > 0 ? mix(hex, '#20120c', dim) : hex);
  return {
    wall: deepen('#b96a4a'),
    wallShade: deepen('#7d4230'),
    awningA: deepen('#f2e0b6'),
    awningB: deepen('#a72f2a'),
    counterFront: deepen('#8b5a33'),
    counterTop: deepen('#c8955a'),
    shelf: deepen('#8b5c34'),
    frame: deepen('#6f4527'),
  };
}

/**
 * The three lights the stall is printed under, in play order. `count` is how many changes that
 * print carries, `lanterns` how many of the stall's two lanterns are already lit.
 */
export const PASSES = [
  {
    key: 'dawn',
    title: 'Spice Row at First Light',
    sign: 'SPICE ROW',
    tint: '#ffcf9b',
    blend: 0.1,
    surfaces: surfaces(0),
    lanterns: 0,
    count: 6,
  },
  {
    key: 'noon',
    title: 'Spice Row at Noon',
    sign: 'SPICE ROW',
    tint: '#ffffff',
    blend: 0,
    surfaces: surfaces(0),
    lanterns: 0,
    count: 8,
  },
  {
    key: 'lamplit',
    title: 'Spice Row Under Lamps',
    sign: 'SPICE ROW',
    tint: '#1d2a52',
    blend: 0.34,
    surfaces: surfaces(0.12),
    lanterns: 1,
    count: 10,
  },
];

const PASS_WORDS = ['ONE', 'TWO', 'THREE'];
const COUNT_WORDS = { 6: 'SIX', 8: 'EIGHT', 10: 'TEN' };

/** The line under the shop's name: which pass this is and how many changes it carries. */
function kickerFor(at, count) {
  const pass = PASS_WORDS[at] ?? PASS_WORDS[0];
  const many = COUNT_WORDS[count] ?? `${count}`;
  return `PASS ${pass} · ${many} CHANGES`;
}

/** The six jars on the shelf, left to right: each its own spice, its own glass and a red or green lid. */
const JARS = [
  { id: 'jar-fenugreek', tag: 'FENUGREEK', contents: '#c9a13f', lid: '#b23a2c' },
  { id: 'jar-cumin', tag: 'CUMIN', contents: '#8a5a2b', lid: '#3d7a4a' },
  { id: 'jar-saffron', tag: 'SAFFRON', contents: '#d9741f', lid: '#b23a2c' },
  { id: 'jar-sesame', tag: 'SESAME', contents: '#e8dbb2', lid: '#3d7a4a' },
  { id: 'jar-clove', tag: 'CLOVE', contents: '#4f3524', lid: '#b23a2c' },
  { id: 'jar-anise', tag: 'ANISE', contents: '#7a7d3a', lid: '#3d7a4a' },
];

const JAR_X = [16, 77, 138, 199, 260, 321];

/**
 * One pass of the stall: the plan to paint, and the changes that make the second print differ.
 * `c` tints a colour for this pass's light, and every patch uses it, so a recoloured object keeps the
 * same light as the object it was recoloured from.
 */
export function build(index) {
  const asked = Number.isFinite(index) ? Math.round(index) : 0;
  const at = Math.max(0, Math.min(PASSES.length - 1, asked));
  const light = PASSES[at];
  const c = (hex, amount = light.blend) => mix(hex, light.tint, amount);
  const s = light.surfaces;
  const lit = light.lanterns;
  const kicker = kickerFor(at, light.count);

  const plan = [
    // the wall and the canopy over it
    {
      id: 'wall-back',
      kind: 'wall',
      x: 0,
      y: 0,
      w: 604,
      h: 596,
      colour: c(s.wall),
      shade: c(s.wallShade),
    },
    {
      id: 'awning-stripes',
      kind: 'awning',
      x: -12,
      y: 0,
      w: 628,
      h: 40,
      stripeA: c(s.awningA),
      stripeB: c(s.awningB),
      count: 9,
    },

    // the two lanterns, one either side of the board
    {
      id: 'lantern-west',
      kind: 'lantern',
      x: 74,
      y: 148,
      h: 96,
      brass: c('#cf9a2f'),
      lit,
      glow: c('#ffc96b'),
    },
    {
      id: 'lantern-east',
      kind: 'lantern',
      x: 526,
      y: 142,
      h: 90,
      brass: c('#cf9a2f'),
      lit,
      glow: c('#ffc96b'),
    },

    // the shop's name over the middle of the wall
    {
      id: 'sign-board',
      kind: 'sign',
      x: 152,
      y: 62,
      w: 300,
      h: 68,
      colour: c('#2e4a6e'),
      text: light.sign,
      sub: kicker,
    },

    // the strings of chilli and garlic that hang beside the board
    {
      id: 'chilli-string',
      kind: 'chilliString',
      x: 108,
      y: 116,
      h: 112,
      count: 7,
      colour: c('#a5251f'),
      thread: c('#c9b18a'),
    },
    {
      id: 'garlic-braid',
      kind: 'garlic',
      x: 578,
      y: 112,
      h: 104,
      count: 5,
      skin: c('#efe3c6'),
      thread: c('#c9b18a'),
    },

    // the day's prices
    {
      id: 'slate-prices',
      kind: 'slate',
      x: 372,
      y: 148,
      w: 188,
      h: 128,
      frame: c(s.frame),
      lines: [
        { text: 'TODAY', size: 18, colour: c('#ffe4a8') },
        { text: 'PAPRIKA  40', size: 13, colour: c('#fff2d6') },
        { text: 'TURMERIC 30', size: 13, colour: c('#fff2d6') },
        { text: 'SUMAC    55', size: 13, colour: c('#fff2d6') },
      ],
    },

    // the shelf and its six jars
    {
      id: 'shelf-plank',
      kind: 'shelf',
      x: 8,
      y: 288,
      w: 372,
      h: 14,
      colour: c(s.shelf),
    },
    ...JARS.map((spice, at) => ({
      id: spice.id,
      kind: 'jar',
      x: JAR_X[at],
      y: 190,
      w: 56,
      h: 98,
      contents: c(spice.contents),
      lid: c(spice.lid),
      tag: spice.tag,
    })),

    // the floor of the stall: rice, paprika tins and the two heaped cones
    {
      id: 'sack-rice',
      kind: 'sack',
      x: 12,
      y: 352,
      w: 116,
      h: 104,
      colour: c('#cfae74'),
      contents: c('#f0e2bf'),
    },
    {
      id: 'tin-paprika',
      kind: 'tin',
      x: 132,
      y: 378,
      w: 52,
      h: 78,
      colour: c('#9d2f25'),
      band: c('#d9a53f'),
    },
    {
      id: 'cone-paprika',
      kind: 'cone',
      x: 190,
      y: 312,
      w: 138,
      h: 144,
      colour: c('#b5352a'),
      tag: 'PAPRIKA',
      tagColour: c('#f2e2bb'),
    },
    {
      id: 'cone-turmeric',
      kind: 'cone',
      x: 330,
      y: 322,
      w: 132,
      h: 134,
      colour: c('#d99a2b'),
      tag: 'TURMERIC',
      tagColour: c('#f2e2bb'),
    },

    // the brass scale and the little bowl of chilli beside it
    {
      id: 'scale-brass',
      kind: 'scale',
      x: 466,
      y: 380,
      w: 88,
      h: 76,
      brass: c('#cf9a2f'),
      pan: c('#dcae4a'),
    },
    {
      id: 'bowl-chilli',
      kind: 'bowl',
      x: 548,
      y: 408,
      w: 40,
      h: 48,
      colour: c('#b5563a'),
      contents: c('#a82a22'),
      specks: c('#f1d9a8'),
    },

    // the counter and everything laid out along it
    {
      id: 'counter-front',
      kind: 'counter',
      x: 0,
      y: 456,
      w: 604,
      h: 140,
      top: c(s.counterTop),
      front: c(s.counterFront),
      trim: c('#d9a85e'),
    },
    {
      id: 'drawers-row',
      kind: 'drawers',
      x: 14,
      y: 490,
      w: 288,
      h: 96,
      colour: c('#6f4526'),
      face: c('#96683c'),
      handle: c('#e3c98d'),
      missingHandle: -1,
    },
    {
      id: 'cloth-counter',
      kind: 'cloth',
      x: 312,
      y: 470,
      w: 118,
      h: 126,
      colour: c('#2f7a74'),
      edge: c('#bfe0d2'),
    },
    {
      id: 'cat-counter',
      kind: 'cat',
      x: 388,
      y: 464,
      r: 44,
      fur: c('#d9863a'),
      furDark: c('#b3652a'),
      stripe: c('#a8561f'),
      tail: 1,
    },
    {
      id: 'lemons-bowl',
      kind: 'lemons',
      x: 452,
      y: 438,
      w: 112,
      r: 15,
      colour: c('#e8c341'),
      bowlColour: c('#c98a4a'),
      count: 7,
    },
  ];

  return { plan, changes: buildChanges(at, c), title: light.title, kicker };
}

/**
 * The changes each print carries. Every patch edits exactly one object's numbers, so the print differs
 * in one place; every colour it sets goes through `c`, so it keeps this pass's light.
 */
function buildChanges(index, c) {
  const dawn = [
    {
      id: 'paprika-pile-dulled',
      label: 'The paprika pile was scooped down to a dull brick red.',
      patch(plan) {
        byId(plan, 'cone-paprika').colour = c('#8b4a33');
      },
    },
    {
      id: 'saffron-jar-greened',
      label: 'The saffron jar was refilled with green cardamom.',
      patch(plan) {
        byId(plan, 'jar-saffron').contents = c('#6f9a3a');
      },
    },
    {
      id: 'east-lantern-lit',
      label: 'The east lantern was lit while the west one stayed dark.',
      patch(plan) {
        byId(plan, 'lantern-east').lit = 1;
      },
    },
    {
      id: 'cloth-rusted',
      label: 'The cloth over the counter was swapped for a rust red one.',
      patch(plan) {
        byId(plan, 'cloth-counter').colour = c('#a34a2c');
      },
    },
    {
      id: 'cat-tail-turned',
      label: 'The cat turned its tail the other way in its sleep.',
      patch(plan) {
        byId(plan, 'cat-counter').tail = -1;
      },
    },
    {
      id: 'lemon-missing',
      label: 'One lemon went missing from the bowl on the counter.',
      patch(plan) {
        byId(plan, 'lemons-bowl').count = 6;
      },
    },
  ];

  const noon = [
    {
      id: 'sign-raw',
      label: 'The board over the stall was repainted to read SPICE RAW.',
      patch(plan) {
        byId(plan, 'sign-board').text = 'SPICE RAW';
      },
    },
    {
      id: 'cumin-lid-red',
      label: 'The cumin jar was capped with a red lid.',
      patch(plan) {
        byId(plan, 'jar-cumin').lid = c('#b23a2c');
      },
    },
    {
      id: 'clove-jar-gone',
      label: 'The clove jar was cleared off the shelf.',
      patch(plan) {
        byId(plan, 'jar-clove').x = -400;
      },
    },
    {
      id: 'slate-sumac-gone',
      label: 'The slate lost its line of sumac.',
      patch(plan) {
        byId(plan, 'slate-prices').lines.pop();
      },
    },
    {
      id: 'chilli-missing',
      label: 'A chilli went missing from the string beside the board.',
      patch(plan) {
        byId(plan, 'chilli-string').count = 6;
      },
    },
    {
      id: 'turmeric-lower',
      label: 'The turmeric cone was heaped lower than it was at dawn.',
      patch(plan) {
        const cone = byId(plan, 'cone-turmeric');
        cone.h = 112;
        cone.y = 344;
      },
    },
    {
      id: 'anise-sesame',
      label: 'The anise jar was refilled with pale sesame.',
      patch(plan) {
        byId(plan, 'jar-anise').contents = c('#efe3c2');
      },
    },
    {
      id: 'garlic-bulb-gone',
      label: 'A bulb came off the garlic braid by the lantern.',
      patch(plan) {
        byId(plan, 'garlic-braid').count = 4;
      },
    },
  ];

  const lamplit = [
    {
      id: 'west-lantern-out',
      label: 'The west lantern went out.',
      patch(plan) {
        byId(plan, 'lantern-west').lit = 0;
      },
    },
    {
      id: 'sesame-lid-red',
      label: 'The sesame jar was capped with a red lid.',
      patch(plan) {
        byId(plan, 'jar-sesame').lid = c('#b23a2c');
      },
    },
    {
      id: 'fenugreek-green',
      label: 'The fenugreek jar was refilled with green cardamom.',
      patch(plan) {
        byId(plan, 'jar-fenugreek').contents = c('#6f9a3a');
      },
    },
    {
      id: 'paprika-pile-higher',
      label: 'The paprika cone was heaped higher than it was by day.',
      patch(plan) {
        const cone = byId(plan, 'cone-paprika');
        cone.h = 166;
        cone.y = 290;
      },
    },
    {
      id: 'scale-iron',
      label: 'The brass scale was swapped for one of dark iron.',
      patch(plan) {
        const scale = byId(plan, 'scale-brass');
        scale.brass = c('#3f4650');
        scale.pan = c('#4a515b');
      },
    },
    {
      id: 'cat-grey',
      label: 'The cat turned out to be a grey tabby.',
      patch(plan) {
        const cat = byId(plan, 'cat-counter');
        cat.fur = c('#9aa0a6');
        cat.furDark = c('#6f757c');
        cat.stripe = c('#565b61');
      },
    },
    {
      id: 'slate-tomorrow',
      label: 'The slate was rewritten to promise tomorrow instead of today.',
      patch(plan) {
        byId(plan, 'slate-prices').lines[0].text = 'TOMORROW';
      },
    },
    {
      id: 'chilli-bowl-seed',
      label: 'The chilli bowl was filled with pale seed instead.',
      patch(plan) {
        const bowl = byId(plan, 'bowl-chilli');
        bowl.contents = c('#e7d9a8');
        bowl.specks = c('#8a6a3a');
      },
    },
    {
      id: 'lemons-two-missing',
      label: 'Two lemons went missing from the bowl.',
      patch(plan) {
        byId(plan, 'lemons-bowl').count = 5;
      },
    },
    {
      id: 'tin-band-blue',
      label: 'The paprika tin was given a blue band.',
      patch(plan) {
        byId(plan, 'tin-paprika').band = c('#2f5f8a');
      },
    },
  ];

  if (index === 0) return dawn;
  if (index === 1) return noon;
  return lamplit;
}
