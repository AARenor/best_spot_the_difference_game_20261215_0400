// Plate two: two in the afternoon, hard light through the window, ten changes. Same room, same props,
// a colder wall: the hunt is harder because nothing glows and every shape sits flat.
import { attic, skyPane, PLATE } from './room.js'
import { byId } from '../plan.js'

export const title = 'High Sun'
export const hour = '2 PM'
export const note = 'TEN CHANGES'

const LIST = {
  ink: '#16262e',
  wall: '#1c6e80',
  stripe: '#18606f',
  bands: 12,
  seam: '',
  dado: '#12464f',
  rail: '#0a2b31',
  floor: '#9a6a3c',
  floorSeam: '#754d28',
  wood: '#c98a4a',
  woodDark: '#6b4520',
  cream: '#fff8e8',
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
  face: '#fffaf0',
  lampShade: '#f7d76f',
  glow: 'rgba(255,224,140,0.3)',
  curtain: '#f0a48c',
  curtainFold: '#d9866f',
  bench: '#c98a52',
  rug: '#7c4a6d',
  rugStripe: '#c76f92',
  cat: '#f3c98b',
  catStripe: '#c98a4e',
  pot: '#cf6a4c',
  motes: [[0.42, 0.12, 2.2], [0.58, 0.3, 1.8], [0.34, 0.46, 2], [0.66, 0.62, 2.4], [0.5, 0.74, 1.7]],
  moteColour: 'rgba(255,250,236,0.5)',
}

const WEATHER = skyPane(LIST, [
  { at: 0, colour: '#5aa8d8' },
  { at: 0.6, colour: '#8ecbe8' },
  { at: 1, colour: '#cfeee6' },
], [
  { id: 'cloud-one', kind: 'clouds', x: 334, y: 92, w: 88, h: 46, colour: '#fdfcf4' },
  { id: 'cloud-two', kind: 'clouds', x: 400, y: 156, w: 72, h: 34, colour: '#eef8f4' },
  { id: 'ridge', kind: 'hills', x: 316, y: 208, w: 186, h: 58, colour: '#9fc0a4', rise: 26 },
  { id: 'ridge-near', kind: 'hills', x: 316, y: 228, w: 186, h: 38, colour: '#6f9e83', rise: 14 },
])

export function build() {
  const plan = attic(LIST, WEATHER)

  const changes = [
    {
      id: 'saucer-ticks',
      label: 'The saucer clock has six marks round its face, not eight.',
      patch(p) { byId(p, 'clock-saucer').ticks = 6 },
    },
    {
      id: 'cuckoo-bird',
      label: 'The cuckoo bird has flown back inside.',
      patch(p) { byId(p, 'cuckoo').bird = null },
    },
    {
      id: 'green-bottle',
      label: 'The green bottle has been drunk dry.',
      patch(p) { byId(p, 'bottle-green').liquid = null },
    },
    {
      id: 'honey-label',
      label: 'The plum jam jar has a gold lid.',
      patch(p) { byId(p, 'jar-plum').lid = '#f5b93c' },
    },
    {
      id: 'gear-teeth',
      label: 'The big brass gear has three more teeth.',
      patch(p) { byId(p, 'gear-big').teeth = 15 },
    },
    {
      id: 'curtain-right',
      label: 'The right curtain has been taken down.',
      patch(p) { byId(p, 'curtain-right').h = 0 },
    },
    {
      id: 'picture-hill',
      label: 'The middle book on the bench has a teal spine.',
      patch(p) { byId(p, 'books').spines[1].colour = '#f0b93f' },
    },
    {
      id: 'rug-stripe',
      label: 'The rug lost its pale stripe.',
      patch(p) { byId(p, 'rug').stripes = '#7c4a6d' },
    },
    {
      id: 'plant-leaf',
      label: 'One leaf of the pot plant is gone.',
      patch(p) { byId(p, 'plant').leaves = [{ a: -0.5, w: 11, h: 32 }, { a: 0.24, w: 11, h: 36 }, { a: 0.6, w: 10, h: 26 }] },
    },
    {
      id: 'window-bars',
      label: 'The lamp shade turned coral.',
      patch(p) { byId(p, 'lamp').shade = '#f08a5d' },
    },
  ]

  return { plan, changes, plate: PLATE }
}
