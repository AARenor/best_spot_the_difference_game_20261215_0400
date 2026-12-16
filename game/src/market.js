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

export const PASSES = [
  {
    key: 'dawn',
    title: 'Spice Row at First Light',
    sign: 'SPICE ROW',
    tint: '#ffcf9b',
    blend: 0.1,
    surfaces: { wall: '#a5532c', wallShade: '#7c3620', awningA: '#f6e6c2', awningB: '#cf3a2b', counterFront: '#9c5a2e', counterTop: '#c08046', shelf: '#8b5c33', frame: '#6d4726' },
    lanterns: 0,
    count: 6,
  },
  {
    key: 'noon',
    title: 'Spice Row at Noon',
    sign: 'SPICE ROW',
    tint: '#ffffff',
    blend: 0,
    surfaces: { wall: '#b05a2f', wallShade: '#87401f', awningA: '#fdf1d2', awningB: '#dd4534', counterFront: '#a96733', counterTop: '#c98c4c', shelf: '#94633a', frame: '#76502c' },
    lanterns: 0,
    count: 8,
  },
  {
    key: 'lamplit',
    title: 'Spice Row Under Lamps',
    sign: 'SPICE ROW',
    tint: '#1d2a52',
    blend: 0.34,
    surfaces: { wall: '#96502b', wallShade: '#6f321c', awningA: '#e8dbb9', awningB: '#c33a2c', counterFront: '#8d5529', counterTop: '#b07a40', shelf: '#7d5330', frame: '#5f4023' },
    lanterns: 1,
    count: 10,
  },
];

const ORDINALS = ['ONE', 'TWO', 'THREE'];
const SPELLED = ['', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN'];

/** The sign's subtitle for a pass: its ordinal and its change count, read off the picture itself. */
function subtitle(index, count) {
  return `PASS ${ORDINALS[index] ?? 'ONE'} · ${SPELLED[count] ?? `${count}`} CHANGES`;
}

/**
 * One pass of the stall: the plan to paint, and the changes that make the second print differ.
 * `c` tints a colour for this pass's light, and every patch uses it, so a recoloured object keeps the
 * same light as the object it was recoloured from.
 */
export function build(index) {
  const light = PASSES[index] ?? PASSES[0];
  const c = (hex, amount = light.blend) => mix(hex, light.tint, amount);
  const s = light.surfaces;
  const lit = light.lanterns;

  const plan = [
    { id: 'wall', kind: 'wall', x: 0, y: 0, w: 604, h: 596, colour: c(s.wall), shade: c(s.wallShade) },
    { id: 'awning', kind: 'awning', x: -12, y: 0, w: 628, h: 40, stripeA: c(s.awningA), stripeB: c(s.awningB), count: 9 },
    { id: 'lantern-west', kind: 'lantern', x: 74, y: 148, h: 96, brass: c('#cf9a2f'), lit, glow: '#ffc96b' },
    { id: 'lantern-east', kind: 'lantern', x: 526, y: 142, h: 90, brass: c('#cf9a2f'), lit, glow: '#ffc96b' },
    { id: 'shop-sign', kind: 'sign', x: 152, y: 62, w: 300, h: 68, colour: c('#1e3c5b'), text: light.sign, sub: subtitle(index, light.count) },
    { id: 'chilli-string', kind: 'chilliString', x: 108, y: 116, h: 112, count: 7, colour: c('#c8321f', 0.06), thread: c('#6b3a2a', 0.1) },
    { id: 'garlic-string', kind: 'garlic', x: 578, y: 112, h: 104, count: 5, skin: c('#f4e8cd', 0.08), thread: c('#7a5c3c', 0.1) },
    { id: 'price-slate', kind: 'slate', x: 372, y: 148, w: 188, h: 128, frame: c(s.frame), lines: [
      { text: 'TODAY', size: 16, colour: '#fff6dd' },
      { text: 'PAPRIKA  40', size: 12 },
      { text: 'TURMERIC 30', size: 12 },
      { text: 'SUMAC    55', size: 12 },
    ] },
    { id: 'jar-shelf', kind: 'shelf', x: 8, y: 288, w: 372, h: 14, colour: c(s.shelf) },
    { id: 'jar-fenugreek', kind: 'jar', x: 16, y: 190, w: 56, h: 98, contents: c('#d9a531', 0.08), lid: c('#b8452c', 0.08), tag: 'FENUGREEK' },
    { id: 'jar-cumin', kind: 'jar', x: 77, y: 190, w: 56, h: 98, contents: c('#a9682c', 0.08), lid: c('#2f6b5a', 0.08), tag: 'CUMIN' },
    { id: 'jar-saffron', kind: 'jar', x: 138, y: 190, w: 56, h: 98, contents: c('#e8662a', 0.08), lid: c('#b8452c', 0.08), tag: 'SAFFRON' },
    { id: 'jar-sesame', kind: 'jar', x: 199, y: 190, w: 56, h: 98, contents: c('#efe0bd', 0.08), lid: c('#2f6b5a', 0.08), tag: 'SESAME' },
    { id: 'jar-clove', kind: 'jar', x: 260, y: 190, w: 56, h: 98, contents: c('#6d3a28', 0.08), lid: c('#b8452c', 0.08), tag: 'CLOVE' },
    { id: 'jar-anise', kind: 'jar', x: 321, y: 190, w: 56, h: 98, contents: c('#8f7a3a', 0.08), lid: c('#2f6b5a', 0.08), tag: 'ANISE' },
    { id: 'sack-rice', kind: 'sack', x: 12, y: 352, w: 116, h: 104, colour: c('#d9b473', 0.08), contents: c('#f2e2bb', 0.08) },
    { id: 'tin-paprika', kind: 'tin', x: 132, y: 378, w: 52, h: 78, colour: c('#a8321f', 0.07), band: c('#f0c766', 0.07) },
    { id: 'cone-paprika', kind: 'cone', x: 190, y: 312, w: 138, h: 144, colour: c('#cc2f18', 0.07), tag: 'PAPRIKA', tagColour: c('#f6dcae', 0.05) },
    { id: 'cone-turmeric', kind: 'cone', x: 330, y: 322, w: 132, h: 134, colour: c('#f2a51b', 0.07), tag: 'TURMERIC', tagColour: c('#f6dcae', 0.05) },
    { id: 'brass-scale', kind: 'scale', x: 466, y: 380, w: 88, h: 76, brass: c('#cc9a31', 0.08), pan: c('#b98a3c', 0.08) },
    { id: 'bowl-chilli', kind: 'bowl', x: 556, y: 408, w: 40, h: 48, colour: c('#b8452c', 0.07), contents: c('#d8452a', 0.07), specks: 0 },
    { id: 'counter', kind: 'counter', x: 0, y: 456, w: 604, h: 140, top: c(s.counterTop), front: c(s.counterFront), trim: c('#ffd9a0') },
    { id: 'drawers', kind: 'drawers', x: 14, y: 490, w: 288, h: 96, colour: c(s.counterFront), face: c(s.counterTop), handle: c('#f3d79c') },
    { id: 'cloth', kind: 'cloth', x: 312, y: 470, w: 118, h: 126, colour: c('#2f6b7a', 0.08), edge: '#9fd2d8' },
    { id: 'stall-cat', kind: 'cat', x: 388, y: 464, r: 44, fur: c('#d98a41', 0.08), furDark: c('#a8602c', 0.08), stripe: c('#8d4a22', 0.08), tail: 1 },
    { id: 'lemon-bowl', kind: 'lemons', x: 452, y: 438, w: 112, r: 15, colour: c('#f7c93c', 0.08), bowlColour: c('#c08046'), count: 7 },
  ];

  return { plan, changes: buildChanges(index, c, { lit }), title: light.title, kicker: subtitle(index, light.count) };
}

/** The changes of each pass: six at first light, eight at noon, ten under the lamps. */
function buildChanges(index, c) {
  const dawn = [
    {
      id: 'paprika-pile',
      label: 'The paprika pile was scooped down to a dull brick red.',
      patch(plan) { byId(plan, 'cone-paprika').colour = c('#8f4230', 0.07); },
    },
    {
      id: 'saffron-jar',
      label: 'The saffron jar was refilled with green cardamom.',
      patch(plan) { byId(plan, 'jar-saffron').contents = c('#5e8f42', 0.08); },
    },
    {
      id: 'east-lantern',
      label: 'The eastern lantern was lit against the dawn.',
      patch(plan) { byId(plan, 'lantern-east').lit = 1; },
    },
    {
      id: 'cloth-colour',
      label: 'The cloth over the counter was swapped for a rust-red one.',
      patch(plan) { byId(plan, 'cloth').colour = c('#a8412c', 0.08); },
    },
    {
      id: 'cat-tail',
      label: 'The cat curled its tail the other way.',
      patch(plan) { byId(plan, 'stall-cat').tail = -1; },
    },
    {
      id: 'lemon-count',
      label: 'One lemon is missing from the bowl.',
      patch(plan) { byId(plan, 'lemon-bowl').count = 6; },
    },
  ];
  const noon = [
    {
      id: 'sign-word',
      label: 'The shop sign reads SPICE RAW.',
      patch(plan) { byId(plan, 'shop-sign').text = 'SPICE RAW'; },
    },
    {
      id: 'cumin-lid',
      label: 'The cumin jar lost its green lid for a red one.',
      patch(plan) { byId(plan, 'jar-cumin').lid = c('#b8452c', 0.08); },
    },
    {
      id: 'clove-jar-gone',
      label: 'The clove jar is gone from the shelf.',
      patch(plan) { byId(plan, 'jar-clove').x = -400; },
    },
    {
      id: 'slate-sumac',
      label: 'The slate no longer lists sumac.',
      patch(plan) { byId(plan, 'price-slate').lines.pop(); },
    },
    {
      id: 'chilli-count',
      label: 'One chilli is missing from the string.',
      patch(plan) { byId(plan, 'chilli-string').count = 6; },
    },
    {
      id: 'turmeric-height',
      label: 'The turmeric pile is heaped lower than it was.',
      patch(plan) { const cone = byId(plan, 'cone-turmeric'); cone.h = 112; cone.y = 344; },
    },
    {
      id: 'anise-contents',
      label: 'The anise jar was refilled with pale sesame.',
      patch(plan) { byId(plan, 'jar-anise').contents = c('#efe0bd', 0.08); },
    },
    {
      id: 'garlic-count',
      label: 'One bulb is missing from the garlic braid.',
      patch(plan) { byId(plan, 'garlic-string').count = 4; },
    },
  ];
  const lamplit = [
    {
      id: 'west-lantern-dark',
      label: 'The western lantern is out.',
      patch(plan) { byId(plan, 'lantern-west').lit = 0; },
    },
    {
      id: 'sesame-lid',
      label: 'The sesame jar was capped in red.',
      patch(plan) { byId(plan, 'jar-sesame').lid = c('#b8452c', 0.08); },
    },
    {
      id: 'fenugreek-green',
      label: 'The fenugreek jar holds green seed now.',
      patch(plan) { byId(plan, 'jar-fenugreek').contents = c('#5e8f42', 0.08); },
    },
    {
      id: 'paprika-taller',
      label: 'The paprika pile is heaped higher than it was.',
      patch(plan) { const cone = byId(plan, 'cone-paprika'); cone.h = 166; cone.y = 290; },
    },
    {
      id: 'scale-brass',
      label: 'The brass scale was swapped for a dark iron one.',
      patch(plan) {
        byId(plan, 'brass-scale').brass = c('#4a5158', 0.08);
        byId(plan, 'brass-scale').pan = c('#6c7377', 0.08);
      },
    },
    {
      id: 'cat-fur',
      label: 'The cat is a grey tabby tonight, not a ginger one.',
      patch(plan) {
        const cat = byId(plan, 'stall-cat');
        cat.fur = c('#8c8a86', 0.08);
        cat.furDark = c('#5d5b58', 0.08);
        cat.stripe = c('#3f3d3b', 0.08);
      },
    },
    {
      id: 'slate-today',
      label: 'The slate says TOMORROW.',
      patch(plan) { byId(plan, 'price-slate').lines[0].text = 'TOMORROW'; },
    },
    {
      id: 'chilli-bowl',
      label: 'The chilli bowl holds pale seed, not red chilli.',
      patch(plan) { byId(plan, 'bowl-chilli').contents = c('#efe0bd', 0.07); },
    },
    {
      id: 'lemon-two',
      label: 'Two lemons are missing from the bowl.',
      patch(plan) { byId(plan, 'lemon-bowl').count = 5; },
    },
    {
      id: 'tin-paprika-band',
      label: 'The paprika tin has a blue band, not a gold one.',
      patch(plan) { byId(plan, 'tin-paprika').band = c('#2d5d80', 0.08); },
    },
  ];
  return [dawn, noon, lamplit][index] ?? dawn;
}
