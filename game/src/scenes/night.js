// Plate three: ten at night, one candle and a moon, twelve changes. The hardest plate: the light is
// low, so every shape is a dark silhouette against a deep wall, and the changes sit in the gaps
// between things that already look alike.
import { attic, skyPane, PLATE } from './room.js'
import { byId } from '../plan.js'

export const title = 'Candle Hour'
export const hour = '10 PM'
export const note = 'TWELVE CHANGES'

const LIST = {
  ink: '#120d20',
  wall: '#2c2f63',
  stripe: '#252a57',
  bands: 12,
  seam: '',
  dado: '#1a1c40',
  rail: '#0e0f28',
  floor: '#6b4634',
  floorSeam: '#553526',
  wood: '#a86a3c',
  woodDark: '#54301f',
  cream: '#ffeccd',
  red: '#c9484d',
  accent: '#2f8f8a',
  gold: '#f5b93c',
  brass: '#c98c33',
  honey: '#e0a52f',
  plum: '#6d3a63',
  leaf: '#2f7a4e',
  glass: '#a8c8c6',
  lid: '#6b432c',
  bottle: '#7aab9f',
  steel: '#9aa5b0',
  rim: '#e2b078',
  face: '#ffeecb',
  lampShade: '#f0b93f',
  glow: 'rgba(255,190,90,0.6)',
  curtain: '#b56f74',
  curtainFold: '#95565c',
  bench: '#a87a4c',
  rug: '#4d3350',
  rugStripe: '#8a4f6e',
  cat: '#cfa46c',
  catStripe: '#9c6a37',
  pot: '#a9523c',
  motes: [[0.42, 0.12, 2.2], [0.58, 0.3, 1.8], [0.34, 0.46, 2], [0.66, 0.62, 2.4], [0.5, 0.74, 1.7]],
  moteColour: 'rgba(255,214,150,0.5)',
}

const WEATHER = skyPane(LIST, [
  { at: 0, colour: '#1d2447' },
  { at: 0.58, colour: '#33396a' },
  { at: 1, colour: '#5a4a72' },
], [
  { id: 'stars', kind: 'stars', x: 316, y: 56, w: 186, h: 210, colour: '#fff3c4', points: [
    [0.16, 0.12, 3.4], [0.42, 0.07, 2.8], [0.72, 0.18, 3.8], [0.88, 0.09, 2.9],
    [0.24, 0.33, 3], [0.60, 0.62, 3.6], [0.12, 0.52, 3.2], [0.84, 0.70, 3],
  ] },
  { id: 'moon', kind: 'moon', x: 444, y: 112, r: 28, colour: '#fff4cf', crater: '#e8dbb2' },
  { id: 'ridge', kind: 'hills', x: 316, y: 208, w: 186, h: 58, colour: '#3d4a63', rise: 26 },
  { id: 'ridge-near', kind: 'hills', x: 316, y: 228, w: 186, h: 38, colour: '#2b3549', rise: 14 },
])

export function build() {
  const plan = attic(LIST, WEATHER)

  const changes = [
    {
      id: 'moon-crater',
      label: 'The moon has lost one of its two craters.',
      patch(p) { byId(p, 'moon').crater = null },
    },
    {
      id: 'star-gone',
      label: 'One star has gone out.',
      patch(p) {
        const stars = byId(p, 'stars')
        stars.points = stars.points.filter((_, index) => index !== 4)
      },
    },
    {
      id: 'big-clock-minute',
      label: 'The big clock now reads five to, not twenty-five past.',
      patch(p) { byId(p, 'clock-large').minute = 5.9 },
    },
    {
      id: 'saucer-rim',
      label: 'The saucer clock has a teal rim.',
      patch(p) { byId(p, 'clock-saucer').rim = '#2f8f8a' },
    },
    {
      id: 'small-clock-gone',
      label: 'Someone has topped up the honey jar.',
      patch(p) { byId(p, 'jar-honey').level = 0.82 },
    },
    {
      id: 'tacks-level',
      label: 'Someone has pulled the cork out of the red bottle.',
      patch(p) { byId(p, 'bottle-red').cork = null },
    },
    {
      id: 'spool-colour',
      label: 'The spool of thread is red, not teal.',
      patch(p) { byId(p, 'spool-thread').thread = '#c9484d' },
    },
    {
      id: 'key-tag',
      label: 'The keyring has lost its tag.',
      patch(p) { byId(p, 'keyring').tag = null },
    },
    {
      id: 'teapot-lid',
      label: 'The teapot lid is the same colour as its body.',
      patch(p) {
        const pot = byId(p, 'teapot')
        pot.lid = pot.body
      },
    },
    {
      id: 'plant-pot',
      label: 'The plant is in a cream pot now.',
      patch(p) { byId(p, 'plant').pot = '#ffeccd' },
    },
    {
      id: 'cat-stripes',
      label: 'The cat lying on the stool lost its stripes.',
      patch(p) { byId(p, 'cat').stripe = null },
    },
    {
      id: 'cuckoo-roof',
      label: 'The hill in the little picture is gold now.',
      patch(p) { byId(p, 'frame-one').hill = '#f5b93c' },
    },
  ]

  return { plan, changes, plate: PLATE }
}
