// Spice Row's stall: the three passes of light, the plan of flat shapes that
// paints the stall, and the changes hidden in each pass's print.
//
// build(index) returns a fresh plan every call, so a pass can be patched,
// measured and repainted without disturbing the next pass. The plan is listed
// in paint order, back to front, so every object that a change touches is
// drawn after anything that could stand in front of it.

import { INK, mix } from './palette.js';
import { byId } from './figures.js';

// How each change count is spelled on the sign and in the kicker.
const COUNT_WORDS = { 6: 'SIX', 8: 'EIGHT', 10: 'TEN' };

// How each pass number is spelled in the kicker.
const PASS_WORDS = ['ONE', 'TWO', 'THREE'];

// The stall's paint: a warm terracotta wall, cream and deep red awning
// stripes, a mid brown counter under a lighter top, and a mid brown shelf and
// slate frame. All three passes are the same brushwork on the same boards;
// only the light thrown over it changes.
const PAINT = {
  wall: '#b96a4b',
  wallShade: '#8e4f38',
  awningA: '#f2e1bd',
  awningB: '#a8302b',
  counterFront: '#8b5b35',
  counterTop: '#b17d4d',
  shelf: '#8a5f36',
  frame: '#6f4a2a'
};

// The same boards with the lamps low: each colour pulled a little toward the
// ink, so the night pass reads as the same stall dimmed, not repainted.
function dimmed(base) {
  const out = {};
  for (const name of Object.keys(base)) out[name] = mix(base[name], INK, 0.1);
  return out;
}

// The three lights of the same stall. Every pass carries its light (a tint
// and how far it washes the paint), the stall's surfaces, whether the
// lanterns burn, and how many changes that print hides.
export const PASSES = [
  {
    key: 'dawn',
    title: 'Spice Row at First Light',
    sign: 'SPICE ROW',
    tint: '#ffcf9b',
    blend: 0.1,
    surfaces: { ...PAINT },
    lanterns: 0,
    count: 6
  },
  {
    key: 'noon',
    title: 'Spice Row at Noon',
    sign: 'SPICE ROW',
    tint: '#ffffff',
    blend: 0,
    surfaces: { ...PAINT },
    lanterns: 0,
    count: 8
  },
  {
    key: 'lamplit',
    title: 'Spice Row Under Lamps',
    sign: 'SPICE ROW',
    tint: '#1d2a52',
    blend: 0.34,
    surfaces: dimmed(PAINT),
    lanterns: 1,
    count: 10
  }
];

// The six jars on the shelf, left to right: each its own spice colour and an
// alternating red and green lid, with a tag naming the spice. The row starts
// in far enough that the leftmost jar still has room for a ring around it.
const JAR_ROW = [
  { id: 'jar-fenugreek', x: 24, tag: 'FENUGREEK', contents: '#c9a13a', lid: '#9e2f28' },
  { id: 'jar-cumin', x: 84, tag: 'CUMIN', contents: '#8a5a2b', lid: '#2f6b3a' },
  { id: 'jar-saffron', x: 144, tag: 'SAFFRON', contents: '#e07a1f', lid: '#9e2f28' },
  { id: 'jar-sesame', x: 204, tag: 'SESAME', contents: '#e8dbb4', lid: '#2f6b3a' },
  { id: 'jar-clove', x: 264, tag: 'CLOVE', contents: '#4a2c1a', lid: '#9e2f28' },
  { id: 'jar-anise', x: 324, tag: 'ANISE', contents: '#6f7a33', lid: '#2f6b3a' }
];

// The slate's price list, in the order it is chalked on the board.
function priceLines(c) {
  return [
    { text: 'TODAY', size: 19, colour: c('#fff2d6') },
    { text: 'PAPRIKA  40', size: 15, colour: c('#ffe6b8') },
    { text: 'TURMERIC 30', size: 15, colour: c('#ffe6b8') },
    { text: 'SUMAC    55', size: 15, colour: c('#ffe6b8') }
  ];
}

// The six changes of the first pass, at first light.
function dawnChanges(c) {
  return [
    {
      id: 'paprika-dull',
      label: 'The paprika cone was piled from a duller, older batch.',
      patch(plan) {
        byId(plan, 'cone-paprika').colour = c('#7d3a2a');
      }
    },
    {
      id: 'saffron-green',
      label: 'The saffron jar was refilled with green cardamom.',
      patch(plan) {
        byId(plan, 'jar-saffron').contents = c('#4f8a3a');
      }
    },
    {
      id: 'east-lantern-lit',
      label: 'The east lantern was lit while the stall was set up.',
      patch(plan) {
        byId(plan, 'lantern-east').lit = 1;
      }
    },
    {
      id: 'cloth-rust',
      label: 'The cloth over the counter was swapped for a rust red one.',
      patch(plan) {
        byId(plan, 'stall-cloth').colour = c('#b0442a');
      }
    },
    {
      id: 'cat-tail-turned',
      label: 'The cat rolled over and its tail curled the other way.',
      patch(plan) {
        byId(plan, 'shop-cat').tail = -1;
      }
    },
    {
      id: 'lemon-missing',
      label: 'One lemon was taken out of the bowl.',
      patch(plan) {
        byId(plan, 'lemon-bowl').count = 6;
      }
    }
  ];
}

// The eight changes of the second pass, at noon, all freshly made since dawn.
function noonChanges(c) {
  return [
    {
      id: 'sign-repainted',
      label: 'The sign was repainted to read SPICE RAW.',
      patch(plan) {
        const sign = byId(plan, 'shop-sign');
        sign.text = 'SPICE RAW';
        sign.colour = c('#1b3f86');
      }
    },
    {
      id: 'cumin-lid-red',
      label: 'The cumin jar was capped with a red lid.',
      patch(plan) {
        byId(plan, 'jar-cumin').lid = c('#9e2f28');
      }
    },
    {
      id: 'clove-jar-gone',
      label: 'The clove jar was sold and taken off the shelf.',
      patch(plan) {
        byId(plan, 'jar-clove').x = -400;
      }
    },
    {
      id: 'slate-sumac-gone',
      label: 'The slate lost its line of sumac.',
      patch(plan) {
        byId(plan, 'price-slate').lines.pop();
      }
    },
    {
      id: 'chilli-picked',
      label: 'One chilli was picked from the hanging string.',
      patch(plan) {
        byId(plan, 'chilli-string').count = 6;
      }
    },
    {
      id: 'turmeric-lower',
      label: 'The turmeric cone was heaped lower in the afternoon.',
      patch(plan) {
        const cone = byId(plan, 'cone-turmeric');
        cone.h = 112;
        cone.y = 344;
      }
    },
    {
      id: 'anise-sesame',
      label: 'The anise jar was refilled with pale sesame seed.',
      patch(plan) {
        byId(plan, 'jar-anise').contents = c('#e8dbb4');
      }
    },
    {
      id: 'garlic-picked',
      label: 'A bulb went from the garlic braid into the stew.',
      patch(plan) {
        byId(plan, 'garlic-braid').count = 4;
      }
    }
  ];
}

// The ten changes of the third pass, under the lamps.
function lamplitChanges(c) {
  return [
    {
      id: 'west-lantern-out',
      label: 'The west lantern was put out.',
      patch(plan) {
        byId(plan, 'lantern-west').lit = 0;
      }
    },
    {
      id: 'sesame-lid-red',
      label: 'The sesame jar was capped with a red lid.',
      patch(plan) {
        byId(plan, 'jar-sesame').lid = c('#9e2f28');
      }
    },
    {
      id: 'fenugreek-green',
      label: 'The fenugreek jar was swapped for green cardamom.',
      patch(plan) {
        byId(plan, 'jar-fenugreek').contents = c('#4f8a3a');
      }
    },
    {
      id: 'paprika-higher',
      label: 'The paprika cone was heaped higher for the night crowd.',
      patch(plan) {
        const cone = byId(plan, 'cone-paprika');
        cone.h = 166;
        cone.y = 290;
      }
    },
    {
      id: 'scale-iron',
      label: 'The brass scale was swapped for a dark iron one.',
      patch(plan) {
        const scale = byId(plan, 'brass-scale');
        scale.brass = c('#4a4f57');
        scale.pan = c('#3c4149');
      }
    },
    {
      id: 'cat-grey',
      label: 'The cat came back a grey tabby.',
      patch(plan) {
        const cat = byId(plan, 'shop-cat');
        cat.fur = c('#8b8f96');
        cat.furDark = c('#6a6f77');
        cat.stripe = c('#4f545c');
      }
    },
    {
      id: 'slate-tomorrow',
      label: 'The slate now opens with tomorrow.',
      patch(plan) {
        byId(plan, 'price-slate').lines[0].text = 'TOMORROW';
      }
    },
    {
      id: 'chilli-bowl-seed',
      label: 'The chilli bowl was filled with pale seed instead.',
      patch(plan) {
        byId(plan, 'chilli-bowl').contents = c('#e8d8a8');
      }
    },
    {
      id: 'lemons-missing',
      label: 'Two lemons were squeezed for the evening meal.',
      patch(plan) {
        byId(plan, 'lemon-bowl').count = 5;
      }
    },
    {
      id: 'tin-band-blue',
      label: 'The paprika tin was given a blue band.',
      patch(plan) {
        byId(plan, 'tin-paprika').band = c('#2f5f8a');
      }
    }
  ];
}

// One set of changes per pass, in play order.
const CHANGE_SETS = [dawnChanges, noonChanges, lamplitChanges];

// The stall's plan: every shape in the print's own 604x596 space, in the
// order it is painted, with every colour washed by the pass's light. Each
// prop that a change touches is painted after everything that could overlap
// it and sits well clear of the print's edge, so a change is never hidden and
// its ring always has room to close.
function stallPlan(light, c) {
  const s = light.surfaces;
  return [
    {
      id: 'back-wall',
      kind: 'wall',
      x: 0,
      y: 0,
      w: 604,
      h: 596,
      colour: c(s.wall),
      shade: c(s.wallShade)
    },
    {
      id: 'awning',
      kind: 'awning',
      x: -12,
      y: 0,
      w: 628,
      h: 40,
      stripeA: c(s.awningA),
      stripeB: c(s.awningB),
      count: 9
    },
    {
      id: 'lantern-west',
      kind: 'lantern',
      x: 74,
      y: 148,
      h: 96,
      brass: c('#cf9a2f'),
      lit: light.lanterns,
      glow: c('#ffc96b')
    },
    {
      id: 'lantern-east',
      kind: 'lantern',
      x: 526,
      y: 142,
      h: 90,
      brass: c('#cf9a2f'),
      lit: light.lanterns,
      glow: c('#ffc96b')
    },
    {
      id: 'shop-sign',
      kind: 'sign',
      x: 152,
      y: 62,
      w: 300,
      h: 68,
      colour: c('#22366b'),
      text: light.sign,
      sub: kickerFor(light)
    },
    {
      id: 'price-slate',
      kind: 'slate',
      x: 392,
      y: 148,
      w: 172,
      h: 128,
      frame: c(s.frame),
      lines: priceLines(c)
    },
    {
      id: 'spice-shelf',
      kind: 'shelf',
      x: 8,
      y: 288,
      w: 380,
      h: 14,
      colour: c(s.shelf)
    },
    ...JAR_ROW.map((jar) => ({
      id: jar.id,
      kind: 'jar',
      x: jar.x,
      y: 190,
      w: 56,
      h: 98,
      contents: c(jar.contents),
      lid: c(jar.lid),
      tag: jar.tag
    })),
    {
      id: 'chilli-string',
      kind: 'chilliString',
      x: 116,
      y: 54,
      h: 104,
      count: 7,
      colour: c('#b0261f'),
      thread: c('#c9b18a')
    },
    {
      id: 'garlic-braid',
      kind: 'garlic',
      x: 548,
      y: 54,
      h: 88,
      count: 5,
      skin: c('#f0e6cf'),
      thread: c('#c9b18a')
    },
    {
      id: 'rice-sack',
      kind: 'sack',
      x: 12,
      y: 352,
      w: 116,
      h: 104,
      colour: c('#d9c9a4'),
      contents: c('#f0e3c4')
    },
    {
      id: 'tin-paprika',
      kind: 'tin',
      x: 132,
      y: 378,
      w: 52,
      h: 78,
      colour: c('#9e2b22'),
      band: c('#cf9a2f')
    },
    {
      id: 'cone-paprika',
      kind: 'cone',
      x: 190,
      y: 312,
      w: 138,
      h: 144,
      colour: c('#c4401f'),
      tag: 'PAPRIKA',
      tagColour: c('#f3e4c2')
    },
    {
      id: 'cone-turmeric',
      kind: 'cone',
      x: 330,
      y: 322,
      w: 132,
      h: 134,
      colour: c('#dfa41f'),
      tag: 'TURMERIC',
      tagColour: c('#f3e4c2')
    },
    {
      id: 'bowl-ledge',
      kind: 'shelf',
      x: 470,
      y: 344,
      w: 120,
      h: 12,
      colour: c(s.shelf)
    },
    {
      id: 'chilli-bowl',
      kind: 'bowl',
      x: 499,
      y: 300,
      w: 44,
      h: 44,
      colour: c('#a4553a'),
      contents: c('#b0261f')
    },
    {
      id: 'stall-counter',
      kind: 'counter',
      x: 0,
      y: 456,
      w: 604,
      h: 140,
      top: c(s.counterTop),
      front: c(s.counterFront),
      trim: c('#e8c27a')
    },
    {
      id: 'brass-scale',
      kind: 'scale',
      x: 466,
      y: 380,
      w: 88,
      h: 76,
      brass: c('#cf9a2f'),
      pan: c('#b9862a')
    },
    {
      id: 'counter-drawers',
      kind: 'drawers',
      x: 14,
      y: 490,
      w: 288,
      h: 96,
      colour: c(s.counterFront),
      face: c('#a06c40'),
      handle: c('#d8b25a'),
      missingHandle: -1
    },
    {
      id: 'stall-cloth',
      kind: 'cloth',
      x: 312,
      y: 466,
      w: 118,
      h: 112,
      colour: c('#2f6f6a'),
      edge: c('#e8dcc0')
    },
    {
      id: 'shop-cat',
      kind: 'cat',
      x: 388,
      y: 464,
      r: 44,
      fur: c('#d9803a'),
      furDark: c('#b25d22'),
      stripe: c('#a34d1c'),
      tail: 1
    },
    {
      id: 'lemon-bowl',
      kind: 'lemons',
      x: 452,
      y: 438,
      w: 112,
      r: 15,
      colour: c('#efc63c'),
      bowlColour: c('#3d6b86'),
      count: 7
    }
  ];
}

// The pass's label for the sign's sub-line and the nameplate: which pass it
// is and how many changes hide in it.
function kickerFor(light) {
  const index = PASSES.indexOf(light);
  const word = PASS_WORDS[index] || PASS_WORDS[0];
  return `PASS ${word} · ${COUNT_WORDS[light.count] || light.count} CHANGES`;
}

// Build one pass: its light, its plan and its changes, all fresh so the
// caller can patch the plan freely.
export function build(index) {
  const pass = Math.max(0, Math.min(PASSES.length - 1, index | 0));
  const light = PASSES[pass];
  // Every colour in the plan goes through the pass's own light, so a
  // recoloured object still belongs to dawn, noon or lamplight.
  const c = (hex, amount = light.blend) => mix(hex, light.tint, amount);
  const plan = stallPlan(light, c);
  const changes = CHANGE_SETS[pass](c);
  return { plan, changes, title: light.title, kicker: kickerFor(light) };
}
