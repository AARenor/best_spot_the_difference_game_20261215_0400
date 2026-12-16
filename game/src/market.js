// The stall itself: one spice merchant's counter painted three times, at first light, at noon and
// under lamps. Each pass is the same plan under a different light, so the two prints of a pass differ
// only where a change's patch says they do. A patch edits the plan's numbers - a colour, a count, a
// height, a word - and the change's ring is then measured off the two rendered prints, never guessed.
//
// Every shape is kept well inside the print, because a change's ring has to close around it: nothing
// hangs off an edge, nothing is hidden behind anything else, and a hanging string stays in the clear
// band between the awning and the jar shelf.
import { byId } from './figures.js';
import { mix } from './palette.js';

/** The same wood, cloth and glass under every light; `dim` deepens it for the lamplit pass. */
function surfaces(dim) {
  const deepen = (hex) => (dim > 0 ? mix(hex, '#20120c', dim) : hex);
  return {
    wall: deepen('#b96a4a'),
    wallShade: deepen('#7d4230'),
    awningA: deepen('#f2e0b6'),
    awningB: deepen('#a72f2a'),
    counterFront: deepen('#8b5a33'),
    counterTop: deepen('#c08b4c'),
    shelf: deepen('#8f6134'),
    frame: deepen('#6d4726'),
    drawers: deepen('#a06a3a'),
  };
}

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
    surfaces: surfaces(0.04),
    lanterns: 0,
    count: 8,
  },
  {
    key: 'lamplit',
    title: 'Spice Row Under Lamps',
    sign: 'SPICE ROW',
    tint: '#1d2a52',
    blend: 0.34,
    surfaces: surfaces(0.34),
    lanterns: 1,
    count: 10,
  },
];

const ORDINALS = ['ONE', 'TWO', 'THREE'];
// Keyed by the change count itself, because that is what the plan carries: 6/8/10 -> SIX/EIGHT/TEN.
const SPELLED = { 6: 'SIX', 7: 'SEVEN', 8: 'EIGHT', 9: 'NINE', 10: 'TEN' };

/** The sign's subtitle for a pass: its ordinal and its change count, read off the picture itself. */
function subtitle(index, count) {
  return `PASS ${ORDINALS[index] ?? 'ONE'} · ${SPELLED[count] ?? `${count}`} CHANGES`;
}

/**
 * One pass of the stall: the plan to paint, and the changes that make the second print differ.
 * `c` tints a colour for this pass's light, and every patch tints through it too, so a recoloured
 * object keeps the light of the objects around it.
 */
export function build(index) {
  const at = Math.max(0, Math.min(PASSES.length - 1, Number.isFinite(index) ? index : 0));
  const light = PASSES[at];
  const c = (hex, amount = light.blend) => mix(hex, light.tint, amount);
  const s = light.surfaces;
  const lit = light.lanterns;

  const plan = [
    { id: 'wall-back', kind: 'wall', x: 0, y: 0, w: 604, h: 596, colour: c(s.wall), shade: c(s.wallShade) },
    { id: 'awning-stripes', kind: 'awning', x: -12, y: 0, w: 628, h: 42, stripeA: c(s.awningA), stripeB: c(s.awningB), count: 9 },
    { id: 'lantern-west', kind: 'lantern', x: 84, y: 176, h: 92, brass: c('#cf9a2f'), lit, glow: '#ffc96b' },
    { id: 'lantern-east', kind: 'lantern', x: 524, y: 172, h: 86, brass: c('#cf9a2f'), lit, glow: '#ffc96b' },
    { id: 'sign-board', kind: 'sign', x: 152, y: 62, w: 300, h: 68, colour: c('#1e3c5b'), text: light.sign, sub: subtitle(at, light.count) },
    { id: 'chilli-string', kind: 'chilliString', x: 112, y: 118, h: 62, count: 7, colour: c('#c8321f', 0.06), thread: c('#6b3a2a', 0.1) },
    { id: 'garlic-braid', kind: 'garlic', x: 500, y: 116, h: 60, count: 5, skin: c('#f4e8cd', 0.08), thread: c('#7a5c3c', 0.1) },
    { id: 'slate-prices', kind: 'slate', x: 386, y: 152, w: 176, h: 122, frame: c(s.frame), lines: [
      { text: 'TODAY', size: 16, colour: '#fff6dd' },
      { text: 'PAPRIKA  40', size: 12 },
      { text: 'TURMERIC 30', size: 12 },
      { text: 'SUMAC    55', size: 12 },
    ] },
    { id: 'shelf-plank', kind: 'shelf', x: 8, y: 288, w: 372, h: 14, colour: c(s.shelf) },
    { id: 'jar-fenugreek', kind: 'jar', x: 16, y: 192, w: 56, h: 96, contents: c('#d9a531', 0.08), lid: c('#b8452c', 0.08), tag: 'FENUGREEK' },
    { id: 'jar-cumin', kind: 'jar', x: 77, y: 192, w: 56, h: 96, contents: c('#a9682c', 0.08), lid: c('#2f6b5a', 0.08), tag: 'CUMIN' },
    { id: 'jar-saffron', kind: 'jar', x: 138, y: 192, w: 56, h: 96, contents: c('#e8662a', 0.08), lid: c('#b8452c', 0.08), tag: 'SAFFRON' },
    { id: 'jar-sesame', kind: 'jar', x: 199, y: 192, w: 56, h: 96, contents: c('#efe0bd', 0.08), lid: c('#2f6b5a', 0.08), tag: 'SESAME' },
    { id: 'jar-clove', kind: 'jar', x: 260, y: 192, w: 56, h: 96, contents: c('#6d3a28', 0.08), lid: c('#b8452c', 0.08), tag: 'CLOVE' },
    { id: 'jar-anise', kind: 'jar', x: 321, y: 192, w: 56, h: 96, contents: c('#8f7a3a', 0.08), lid: c('#2f6b5a', 0.08), tag: 'ANISE' },
    { id: 'sack-rice', kind: 'sack', x: 14, y: 352, w: 112, h: 102, colour: c('#d9b473', 0.08), contents: c('#f2e2bb', 0.08) },
    { id: 'tin-paprika', kind: 'tin', x: 134, y: 378, w: 52, h: 76, colour: c('#a8321f', 0.07), band: c('#f0c766', 0.07) },
    { id: 'cone-paprika', kind: 'cone', x: 194, y: 312, w: 136, h: 142, colour: c('#cc2f18', 0.07), tag: 'PAPRIKA', tagColour: c('#f6dcae', 0.05) },
    { id: 'cone-turmeric', kind: 'cone', x: 332, y: 322, w: 130, h: 132, colour: c('#f2a51b', 0.07), tag: 'TURMERIC', tagColour: c('#f6dcae', 0.05) },
    { id: 'scale-brass', kind: 'scale', x: 466, y: 382, w: 78, h: 72, brass: c('#cc9a31', 0.08), pan: c('#b98a3c', 0.08) },
    { id: 'bowl-chilli', kind: 'bowl', x: 536, y: 410, w: 44, h: 44, colour: c('#b8452c', 0.07), contents: c('#d8452a', 0.07), specks: 0 },
    { id: 'counter-front', kind: 'counter', x: 0, y: 456, w: 604, h: 140, top: c(s.counterTop), front: c(s.counterFront), trim: c('#ffd9a0') },
    { id: 'drawers-row', kind: 'drawers', x: 14, y: 492, w: 286, h: 92, face: c(s.drawers), colour: c(s.counterFront), handle: c('#f3d79c') },
    { id: 'cloth-counter', kind: 'cloth', x: 314, y: 454, w: 104, h: 108, colour: c('#2f6b7a', 0.08), edge: '#9fd2d8' },
    { id: 'cat-counter', kind: 'cat', x: 388, y: 464, r: 44, fur: c('#d98a41', 0.08), furDark: c('#a8602c', 0.08), stripe: c('#8d4a22', 0.08), tail: 1 },
    { id: 'lemons-bowl', kind: 'lemons', x: 452, y: 438, w: 112, r: 15, colour: c('#f7c93c', 0.08), bowlColour: c('#c08046'), count: 7 },
  ];

  return { plan, changes: buildChanges(at, c), title: light.title, kicker: subtitle(at, light.count) };
}

/** The changes of each pass: six at first light, eight at noon, ten under the lamps. */
function buildChanges(index, c) {
  const dawn = [
    {
      id: 'paprika-dulled',
      label: 'The paprika pile was scooped down to a dull brick red.',
      patch(plan) { byId(plan, 'cone-paprika').colour = c('#8f4230', 0.07); },
    },
    {
      id: 'saffron-greened',
      label: 'The saffron jar was refilled with green cardamom.',
      patch(plan) { byId(plan, 'jar-saffron').contents = c('#5e8f42', 0.08); },
    },
    {
      id: 'east-lantern-lit',
      label: 'The eastern lantern was lit against the dawn.',
      patch(plan) { byId(plan, 'lantern-east').lit = 1; },
    },
    {
      id: 'cloth-rusted',
      label: 'The cloth over the counter was swapped for a rust-red one.',
      patch(plan) { byId(plan, 'cloth-counter').colour = c('#a8412c', 0.08); },
    },
    {
      id: 'cat-tail-turned',
      label: 'The cat curled its tail the other way.',
      patch(plan) { byId(plan, 'cat-counter').tail = -1; },
    },
    {
      id: 'lemon-missing',
      label: 'One lemon is missing from the bowl.',
      patch(plan) { byId(plan, 'lemons-bowl').count = 6; },
    },
  ];
  const noon = [
    {
      id: 'sign-raw',
      label: 'The shop sign reads SPICE RAW.',
      patch(plan) { byId(plan, 'sign-board').text = 'SPICE RAW'; },
    },
    {
      id: 'cumin-lid-red',
      label: 'The cumin jar lost its green lid for a red one.',
      patch(plan) { byId(plan, 'jar-cumin').lid = c('#b8452c', 0.08); },
    },
    {
      id: 'clove-jar-gone',
      label: 'The clove jar is gone from the shelf.',
      patch(plan) { byId(plan, 'jar-clove').x = -400; },
    },
    {
      id: 'slate-sumac-gone',
      label: 'The slate no longer lists sumac.',
      patch(plan) { byId(plan, 'slate-prices').lines.pop(); },
    },
    {
      id: 'chilli-missing',
      label: 'One chilli is missing from the string.',
      patch(plan) { byId(plan, 'chilli-string').count = 6; },
    },
    {
      id: 'turmeric-lower',
      label: 'The turmeric pile is heaped lower than it was.',
      patch(plan) { const cone = byId(plan, 'cone-turmeric'); cone.h = 110; cone.y = 344; },
    },
    {
      id: 'anise-sesame',
      label: 'The anise jar was refilled with pale sesame.',
      patch(plan) { byId(plan, 'jar-anise').contents = c('#efe0bd', 0.08); },
    },
    {
      id: 'garlic-bulb-gone',
      label: 'One bulb is missing from the garlic braid.',
      patch(plan) { byId(plan, 'garlic-braid').count = 4; },
    },
  ];
  const lamplit = [
    {
      id: 'west-lantern-out',
      label: 'The western lantern is out.',
      patch(plan) { byId(plan, 'lantern-west').lit = 0; },
    },
    {
      id: 'sesame-lid-red',
      label: 'The sesame jar was capped in red.',
      patch(plan) { byId(plan, 'jar-sesame').lid = c('#b8452c', 0.08); },
    },
    {
      id: 'fenugreek-green',
      label: 'The fenugreek jar holds green seed now.',
      patch(plan) { byId(plan, 'jar-fenugreek').contents = c('#5e8f42', 0.08); },
    },
    {
      id: 'paprika-higher',
      label: 'The paprika pile is heaped higher than it was.',
      patch(plan) { const cone = byId(plan, 'cone-paprika'); cone.h = 164; cone.y = 290; },
    },
    {
      id: 'scale-iron',
      label: 'The brass scale was swapped for a dark iron one.',
      patch(plan) {
        byId(plan, 'scale-brass').brass = c('#4a5158', 0.08);
        byId(plan, 'scale-brass').pan = c('#6c7377', 0.08);
      },
    },
    {
      id: 'cat-grey',
      label: 'The cat is a grey tabby tonight, not a ginger one.',
      patch(plan) {
        const cat = byId(plan, 'cat-counter');
        cat.fur = c('#8c8a86', 0.08);
        cat.furDark = c('#5d5b58', 0.08);
        cat.stripe = c('#3f3d3b', 0.08);
      },
    },
    {
      id: 'slate-tomorrow',
      label: 'The slate says TOMORROW.',
      patch(plan) { byId(plan, 'slate-prices').lines[0].text = 'TOMORROW'; },
    },
    {
      id: 'chilli-bowl-seed',
      label: 'The chilli bowl holds pale seed, not red chilli.',
      patch(plan) {
        byId(plan, 'bowl-chilli').contents = c('#efe0bd', 0.07);
        byId(plan, 'bowl-chilli').colour = c('#6c7377', 0.07);
      },
    },
    {
      id: 'lemons-two-missing',
      label: 'Two lemons are missing from the bowl.',
      patch(plan) { byId(plan, 'lemons-bowl').count = 5; },
    },
    {
      id: 'tin-band-blue',
      label: 'The paprika tin has a blue band, not a gold one.',
      patch(plan) { byId(plan, 'tin-paprika').band = c('#2d5d80', 0.08); },
    },
  ];
  return [dawn, noon, lamplit][index] ?? dawn;
}
