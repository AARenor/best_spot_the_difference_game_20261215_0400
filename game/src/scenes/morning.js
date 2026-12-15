// Plate one: six in the morning, pale lemon light, eight changes. The clockmaker has been up since
// four; the kettle is cold and the cat has the only warm spot on the rug.
import { attic, skyPane, PLATE } from './room.js'
import { byId } from '../plan.js'

export const title = 'First Light'
export const hour = '6 AM'
export const note = 'EIGHT CHANGES'

const LIST = {
  ink: '#2a1a2e',
  wall: '#8c3f5e',
  stripe: '#7a3352',
  bands: 12,
  seam: '',
  dado: '#5e2a44',
  rail: '#3a1a2c',
  floor: '#a35a3c',
  floorSeam: '#7d3f28',
  wood: '#c9793f',
  woodDark: '#6b3520',
  cream: '#ffeccd',
  red: '#e2564e',
  accent: '#2f8f8a',
  gold: '#f5b93c',
  brass: '#d99a3f',
  honey: '#f0b93f',
  plum: '#a45b93',
  leaf: '#3f9c62',
  glass: '#cfe4e2',
  lid: '#8a5a3c',
  bottle: '#9fc9be',
  steel: '#b9c2cc',
  rim: '#e2b078',
  face: '#fff6e2',
  lampShade: '#f7d76f',
  glow: 'rgba(255,224,140,0.55)',
  curtain: '#f0a48c',
  curtainFold: '#d9866f',
  bench: '#c98a52',
  rug: '#4b2a5e',
  rugStripe: '#c76f92',
  cat: '#f3c98b',
  catStripe: '#c98a4e',
  pot: '#cf6a4c',
  motes: [[0.42, 0.12, 2.2], [0.58, 0.3, 1.8], [0.34, 0.46, 2], [0.66, 0.62, 2.4], [0.5, 0.74, 1.7]],
  moteColour: 'rgba(255,246,214,0.75)',
}

const WEATHER = skyPane(LIST, [
  { at: 0, colour: '#ffd9a0' },
  { at: 0.55, colour: '#ffe9bd' },
  { at: 1, colour: '#fff6dd' },
], [
  { id: 'sun', kind: 'sun', x: 366, y: 116, r: 28, colour: '#fff2b8' },
  { id: 'ridge', kind: 'hills', x: 316, y: 208, w: 186, h: 58, colour: '#9fc0a4', rise: 26 },
  { id: 'ridge-near', kind: 'hills', x: 316, y: 228, w: 186, h: 38, colour: '#6f9e83', rise: 14 },
])

export function build() {
  const plan = attic(LIST, WEATHER)

  const changes = [
    {
      id: 'hour-hand',
      label: 'The big clock now reads five past instead of twenty past.',
      patch(p) { byId(p, 'clock-large').hour = 1.0 },
    },
    {
      id: 'plum-jam',
      label: 'Someone has eaten a third of the plum jam.',
      patch(p) { byId(p, 'jar-plum').level = 0.34 },
    },
    {
      id: 'lamp-shade',
      label: 'The lamp shade turned coral.',
      patch(p) { byId(p, 'lamp').shade = '#f08a5d' },
    },
    {
      id: 'cat-coat',
      label: 'The cat lying on the stool is grey, not ginger.',
      patch(p) { byId(p, 'cat').fur = '#b9b2a8' },
    },
    {
      id: 'bottle-cork',
      label: 'Someone has pulled the cork out of the red bottle.',
      patch(p) { byId(p, 'bottle-red').cork = null },
    },
    {
      id: 'curtain-left',
      label: 'The left curtain is green now.',
      patch(p) { byId(p, 'curtain-left').colour = '#7fbf95' },
    },
    {
      id: 'tie-back',
      label: 'The right curtain has been tied back.',
      patch(p) { byId(p, 'curtain-right').w = 24 },
    },
    {
      id: 'sun-height',
      label: 'The jar of tacks has been filled up.',
      patch(p) { byId(p, 'jar-tacks').level = 0.82 },
    },
    {
      id: 'rug-stripe',
      label: 'The rug lost its pale stripe.',
      patch(p) { byId(p, 'rug').stripes = '#4b2a5e' },
    },
  ]

  return { plan, changes, plate: PLATE }
}
