// Field two, noon: a regatta field with three balloons at the height of their burn, a big marquee
// with a crowd, and the airship the rally is named for. Seven changes, and the first two hide in the
// crowd rather than the sky.
import { byId } from '../plan.js';

export const title = 'Noon Regatta';
export const kicker = 'FIELD 2 · SEVEN CHANGES';

export function build() {
  const plan = [
    {
      id: 'sky',
      kind: 'sky',
      x: 0,
      y: 0,
      w: 538,
      h: 350,
      stops: [
        { at: 0, colour: '#1d6fb8' },
        { at: 0.55, colour: '#4aa8db' },
        { at: 1, colour: '#a8e0e6' },
      ],
    },
    { id: 'sun', kind: 'sun', x: 96, y: 82, r: 40, colour: '#fff3b0' },
    { id: 'cloud-1', kind: 'cloud', x: 300, y: 78, w: 152, h: 30, colour: '#ffffff', alpha: 0.95 },
    { id: 'cloud-2', kind: 'cloud', x: 470, y: 130, w: 112, h: 22, colour: '#f2fbff', alpha: 0.9 },
    { id: 'cloud-3', kind: 'cloud', x: 176, y: 148, w: 96, h: 18, colour: '#eef9ff', alpha: 0.8 },
    { id: 'ridge', kind: 'band', x: -20, y: 296, w: 580, h: 70, rise: 58, colour: '#2e8f7c' },
    { id: 'field', kind: 'field', x: 0, y: 336, w: 538, h: 184, colour: '#63c46a', stripe: '#4aa855', stripes: 5 },
    { id: 'path', kind: 'path', x: 236, y: 452, w: 300, h: 68, colour: '#eed7a4' },
    { id: 'pole-1', kind: 'pole', x: 26, y: 292, h: 96, colour: '#8a6b46', width: 6 },
    { id: 'flag-1', kind: 'flag', x: 26, y: 292, w: 42, h: 26, colour: '#ffd23f' },
    { id: 'pole-2', kind: 'pole', x: 512, y: 300, h: 90, colour: '#8a6b46', width: 6 },
    { id: 'flag-2', kind: 'flag', x: 470, y: 300, w: 42, h: 24, colour: '#e2453c' },
    {
      id: 'airship',
      kind: 'sign',
      x: 196,
      y: 96,
      w: 150,
      h: 44,
      colour: '#f4efe2',
      ink: '#1d6fb8',
      text: ['RALLY'],
      size: 20,
    },
    {
      id: 'tent-big',
      kind: 'tent',
      x: 300,
      y: 404,
      w: 214,
      h: 122,
      skin: ['#fdf6e6', '#2f8ad6'],
      door: '#8a4b2a',
      pennant: { dir: 1, colour: '#ffd23f' },
    },
    { id: 'shadow-tent', kind: 'shadow', x: 300, y: 408, rx: 116, ry: 13, alpha: 0.15 },
    {
      id: 'balloon-green',
      kind: 'balloon',
      x: 116,
      y: 204,
      r: 64,
      tilt: 0.04,
      skin: ['#38b26a', '#ffe066', '#38b26a', '#f7f3e6'],
      basket: '#8a5a34',
      gores: 4,
    },
    {
      id: 'balloon-yellow',
      kind: 'balloon',
      x: 246,
      y: 148,
      r: 34,
      tilt: -0.12,
      skin: ['#ffc93c', '#f4efe2', '#ff7a3d', '#f4efe2'],
      basket: '#a9743f',
      gores: 4,
    },
    {
      id: 'balloon-blue',
      kind: 'balloon',
      x: 430,
      y: 226,
      r: 44,
      tilt: 0.16,
      skin: ['#2f6fd6', '#a8e0e6', '#2f6fd6', '#f4efe2'],
      basket: '#8a5a34',
      gores: 4,
    },
    { id: 'shadow-green', kind: 'shadow', x: 116, y: 372, rx: 52, ry: 10, alpha: 0.14 },
    { id: 'fence', kind: 'fence', x: 344, y: 438, w: 200, h: 46, posts: 6, colour: '#d9c08a' },
    {
      id: 'bunting-line',
      kind: 'bunting',
      x1: -6,
      y1: 42,
      x2: 544,
      y2: 62,
      sag: 24,
      flags: 14,
      colours: ['#ffd23f', '#e2453c', '#f4efe2', '#2f8ad6'],
      skip: -1,
    },
    { id: 'person-1', kind: 'person', x: 60, y: 486, h: 56, coat: '#e2453c', hat: '#ffd23f' },
    { id: 'person-2', kind: 'person', x: 104, y: 494, h: 60, coat: '#2f8ad6', hat: null },
    { id: 'person-3', kind: 'person', x: 148, y: 480, h: 52, coat: '#ffd23f', hat: '#2a3a6b' },
    { id: 'person-4', kind: 'person', x: 190, y: 490, h: 58, coat: '#38b26a', hat: null },
    { id: 'person-5', kind: 'person', x: 420, y: 500, h: 54, coat: '#8a5cf0', hat: '#ffd23f' },
    { id: 'bird-1', kind: 'bird', x: 340, y: 178, size: 15 },
    { id: 'bird-2', kind: 'bird', x: 380, y: 158, size: 14 },
    { id: 'tuft-1', kind: 'tuft', x: 466, y: 514, colour: '#2f7f4f', blades: [{ x: -4, h: 14 }, { x: 0, h: 20 }, { x: 5, h: 12 }] },
    { id: 'grain', kind: 'grain', x: 0, y: 0, w: 538, h: 520, count: 420, colour: '#ffffff', alpha: 0.05 },
  ];
  const changes = [
    {
      id: 'flag-yellow',
      label: 'A flag turned green',
      patch: (p) => {
        byId(p, 'flag-1').colour = '#38b26a';
      },
    },
    {
      id: 'crowd-coat',
      label: "A coat went purple",
      patch: (p) => {
        byId(p, 'person-3').coat = '#8a5cf0';
      },
    },
    {
      id: 'tent-stripe',
      label: 'The tent stripe changed',
      patch: (p) => {
        byId(p, 'tent-big').skin = ['#fdf6e6', '#e2453c'];
      },
    },
    {
      id: 'balloon-tilt',
      label: 'A balloon leans the other way',
      patch: (p) => {
        byId(p, 'balloon-blue').tilt = -0.16;
      },
    },
    {
      id: 'bunting-gap',
      label: 'Two flags are missing',
      patch: (p) => {
        byId(p, 'bunting-line').skip = [8, 9];
      },
    },
    {
      id: 'airship-letter',
      label: 'The sign lost a letter',
      patch: (p) => {
        byId(p, 'airship').text = ['RALY'];
      },
    },
    {
      id: 'bird-gone',
      label: 'A bird has flown',
      patch: (p) => {
        const at = p.findIndex((item) => item.id === 'bird-2');
        p.splice(at, 1);
      },
    },
  ];
  return { plan, changes };
}
