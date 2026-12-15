// Field one, dawn: a launch field with one red balloon already up, a marquee, bunting and a flock
// coming over the hill. Its five changes are the gentlest in the run, each in open colour.
import { byId } from '../plan.js';

export const title = 'Dawn Launch';
export const kicker = 'FIELD 1 · FIVE CHANGES';

export function build() {
  const plan = [
    {
      id: 'sky',
      kind: 'sky',
      x: 0,
      y: 0,
      w: 538,
      h: 360,
      stops: [
        { at: 0, colour: '#2f4c9e' },
        { at: 0.42, colour: '#8a7bd8' },
        { at: 0.72, colour: '#f08a5d' },
        { at: 1, colour: '#ffd08a' },
      ],
    },
    { id: 'sun', kind: 'sun', x: 412, y: 148, r: 44, colour: '#ffe066', rays: 12, rayColour: '#ffd23f' },
    { id: 'cloud-1', kind: 'cloud', x: 96, y: 92, w: 132, h: 26, colour: '#ffe9d6', alpha: 0.92 },
    { id: 'cloud-2', kind: 'cloud', x: 306, y: 62, w: 108, h: 20, colour: '#ffdfd0', alpha: 0.8 },
    { id: 'cloud-3', kind: 'cloud', x: 466, y: 74, w: 86, h: 16, colour: '#ffd8c8', alpha: 0.7 },
    { id: 'hill-far', kind: 'band', x: -20, y: 300, w: 580, h: 70, rise: 46, colour: '#2f7f66' },
    { id: 'hill-near', kind: 'band', x: -20, y: 330, w: 580, h: 60, rise: 26, colour: '#3d9a6d' },
    {
      id: 'field',
      kind: 'field',
      x: 0,
      y: 336,
      w: 538,
      h: 184,
      colour: '#54b473',
      stripe: '#3f9c5d',
      stripes: 5,
    },
    { id: 'path', kind: 'path', x: 30, y: 470, w: 300, h: 62, colour: '#e6cc96' },
    { id: 'pole-1', kind: 'pole', x: 500, y: 300, h: 84, colour: '#8a6b46', width: 6 },
    { id: 'flag-1', kind: 'flag', x: 500, y: 300, w: 44, h: 26, colour: '#ff7a3d' },
    {
      id: 'tent',
      kind: 'tent',
      x: 132,
      y: 412,
      w: 176,
      h: 108,
      skin: ['#f4efe2', '#d8452f'],
      door: '#8a4b2a',
      pennant: { dir: 1, colour: '#ffd23f' },
    },
    { id: 'shadow-tent', kind: 'shadow', x: 132, y: 416, rx: 96, ry: 12, alpha: 0.16 },
    {
      id: 'balloon-red',
      kind: 'balloon',
      x: 392,
      y: 158,
      r: 56,
      tilt: -0.06,
      skin: ['#e2453c', '#f6d365', '#e2453c', '#f6d365'],
      basket: '#8a5a34',
      gores: 4,
    },
    {
      id: 'balloon-teal',
      kind: 'balloon',
      x: 300,
      y: 244,
      r: 38,
      tilt: 0.1,
      skin: ['#2fb0a6', '#f4f1e8', '#2fb0a6', '#f4f1e8'],
      basket: '#a9743f',
      gores: 4,
    },
    {
      id: 'balloon-plum',
      kind: 'balloon',
      x: 476,
      y: 268,
      r: 30,
      tilt: -0.14,
      skin: ['#8a5cf0', '#ffd166', '#8a5cf0', '#ffd166'],
      basket: '#8a5a34',
      gores: 4,
    },
    { id: 'shadow-red', kind: 'shadow', x: 392, y: 372, rx: 46, ry: 9, alpha: 0.14 },
    { id: 'fence', kind: 'fence', x: 18, y: 432, w: 504, h: 42, posts: 9, colour: '#d9c08a' },
    {
      id: 'bunting-line',
      kind: 'bunting',
      x1: -6,
      y1: 58,
      x2: 544,
      y2: 84,
      sag: 20,
      flags: 12,
      colours: ['#ffd23f', '#2fb0a6', '#f4efe2', '#e2453c'],
      skip: -1,
    },
    { id: 'person-1', kind: 'person', x: 88, y: 476, h: 52, coat: '#3f5fb8', hat: '#ffd23f' },
    { id: 'person-2', kind: 'person', x: 150, y: 486, h: 58, coat: '#e2453c', hat: null },
    { id: 'person-3', kind: 'person', x: 214, y: 478, h: 50, coat: '#2fb0a6', hat: '#2a3a6b' },
    { id: 'bird-1', kind: 'bird', x: 118, y: 172, size: 15 },
    { id: 'bird-2', kind: 'bird', x: 150, y: 152, size: 13 },
    { id: 'bird-3', kind: 'bird', x: 186, y: 178, size: 14 },
    { id: 'tuft-1', kind: 'tuft', x: 44, y: 512, colour: '#2f7f4f', blades: [{ x: -4, h: 14 }, { x: 0, h: 18 }, { x: 5, h: 12 }] },
    { id: 'grain', kind: 'grain', x: 0, y: 0, w: 538, h: 520, count: 420, colour: '#ffffff', alpha: 0.05 },
  ];
  const changes = [
    {
      id: 'sun-size',
      label: 'The sun is smaller',
      patch: (p) => {
        byId(p, 'sun').r = 36;
      },
    },
    {
      id: 'balloon-gore',
      label: 'A gore turned teal',
      patch: (p) => {
        byId(p, 'balloon-red').skin = ['#e2453c', '#2fb0a6', '#e2453c', '#f6d365'];
      },
    },
    {
      id: 'pennant',
      label: 'Pennant reversed',
      patch: (p) => {
        byId(p, 'tent').pennant = { dir: -1, colour: '#ffd23f' };
      },
    },
    {
      id: 'bunting-gap',
      label: 'Two flags are missing',
      patch: (p) => {
        byId(p, 'bunting-line').skip = [6, 7];
      },
    },
    {
      id: 'bird-gone',
      label: 'A bird has flown',
      patch: (p) => {
        const at = p.findIndex((item) => item.id === 'bird-3');
        p.splice(at, 1);
      },
    },
  ];
  return { plan, changes };
}
