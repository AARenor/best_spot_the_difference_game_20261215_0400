// Field 2 — the regatta at noon: a high blue sky with big white clouds, three
// balloons at different heights, a big two-colour marquee, the RALLY sign on
// two posts, a crowd of five and bunting strung between two flag poles.

export const title = 'Noon Regatta'
export const kicker = 'FIELD 2 · SEVEN CHANGES'

function swap(plan, id, next) {
  const at = plan.findIndex((item) => item.id === id)
  if (at < 0) throw new Error('noon plan has no item ' + id)
  plan[at] = { ...plan[at], ...next }
}

function drop(plan, id) {
  const at = plan.findIndex((item) => item.id === id)
  if (at < 0) throw new Error('noon plan has no item ' + id)
  plan.splice(at, 1)
}

export function build() {
  const plan = [
    {
      id: 'sky',
      kind: 'sky',
      x: 0,
      y: 0,
      w: 538,
      h: 520,
      stops: [
        { at: 0, colour: '#1d6fb8' },
        { at: 0.58, colour: '#5aa8dd' },
        { at: 1, colour: '#b9e2f5' },
      ],
    },
    {
      id: 'far-hills',
      kind: 'band',
      x: -40,
      y: 302,
      w: 640,
      h: 120,
      rise: 26,
      colour: '#7fa8b4',
    },
    {
      id: 'far-hills-two',
      kind: 'band',
      x: 150,
      y: 328,
      w: 460,
      h: 100,
      rise: 18,
      colour: '#6d97a6',
    },

    { id: 'cloud-1', kind: 'cloud', x: 250, y: 30, w: 210, h: 58, colour: '#ffffff', alpha: 0.94 },
    { id: 'cloud-2', kind: 'cloud', x: 26, y: 44, w: 160, h: 46, colour: '#ffffff', alpha: 0.9 },
    { id: 'cloud-3', kind: 'cloud', x: 352, y: 176, w: 150, h: 44, colour: '#f4fbff', alpha: 0.86 },

    { id: 'bird-1', kind: 'bird', x: 196, y: 120, size: 11, colour: '#15202c' },
    { id: 'bird-2', kind: 'bird', x: 220, y: 108, size: 9, colour: '#15202c' },

    {
      id: 'balloon-high',
      kind: 'balloon',
      x: 118,
      y: 140,
      r: 36,
      tilt: 0.03,
      skin: ['#1d6fb8', '#f7f1e2', '#ff5a3c'],
      basket: '#8a5a34',
      gores: 4,
      glow: null,
    },
    {
      id: 'balloon-mid',
      kind: 'balloon',
      x: 268,
      y: 212,
      r: 28,
      tilt: -0.06,
      skin: ['#2fb07a', '#ffc93c'],
      basket: '#8a5a34',
      gores: 4,
      glow: null,
    },
    {
      id: 'balloon-low',
      kind: 'balloon',
      x: 486,
      y: 110,
      r: 24,
      tilt: 0.05,
      skin: ['#ff5a3c', '#f7f1e2'],
      basket: '#8a5a34',
      gores: 4,
      glow: null,
    },

    {
      id: 'ground',
      kind: 'field',
      x: 0,
      y: 350,
      w: 538,
      h: 170,
      colour: '#7cb35e',
      stripe: '#8ec26d',
      stripes: 7,
    },
    {
      id: 'track',
      kind: 'path',
      x: 26,
      y: 396,
      w: 486,
      h: 124,
      colour: '#d8c08a',
    },
    {
      id: 'hedge',
      kind: 'fence',
      x: 14,
      y: 356,
      w: 510,
      h: 26,
      posts: 11,
      colour: '#5c7f43',
    },

    { id: 'shadow-marquee', kind: 'shadow', x: 228, y: 464, rx: 92, ry: 12, alpha: 0.18 },

    { id: 'tree-left', kind: 'tree', x: 26, y: 402, h: 80, canopy: '#2f7a4a', trunk: '#6b4a2f' },

    { id: 'pole-left', kind: 'pole', x: 58, y: 300, h: 164, colour: '#8a5a34', width: 6 },
    { id: 'pole-left-flag', kind: 'flag', x: 64, y: 306, w: 26, h: 19, colour: '#1d6fb8' },
    { id: 'pole-right', kind: 'pole', x: 498, y: 300, h: 164, colour: '#8a5a34', width: 6 },
    { id: 'pole-right-flag', kind: 'flag', x: 504, y: 306, w: 26, h: 19, colour: '#ffc93c' },

    {
      id: 'marquee',
      kind: 'tent',
      x: 140,
      y: 462,
      w: 176,
      h: 104,
      skin: ['#f7f1e2', '#1d6fb8'],
      door: '#8a3a2a',
      pennant: { dir: 1, colour: '#ff5a3c' },
    },

    { id: 'sign-post-left', kind: 'pole', x: 372, y: 440, h: 44, colour: '#8a5a34', width: 7 },
    { id: 'sign-post-right', kind: 'pole', x: 466, y: 440, h: 44, colour: '#8a5a34', width: 7 },
    {
      id: 'sign',
      kind: 'sign',
      x: 344,
      y: 380,
      w: 150,
      h: 60,
      colour: '#f7f1e2',
      ink: '#15202c',
      text: ['RALLY', 'AT NOON'],
      size: 20,
    },

    {
      id: 'bunting',
      kind: 'bunting',
      x1: 58,
      y1: 284,
      x2: 498,
      y2: 284,
      sag: 12,
      flags: 16,
      colours: ['#1d6fb8', '#ff5a3c', '#ffc93c', '#f7f1e2'],
      skip: -1,
    },

    { id: 'crowd-1', kind: 'person', x: 176, y: 506, h: 54, coat: '#1d6fb8', hat: '#ffc93c' },
    { id: 'crowd-2', kind: 'person', x: 212, y: 510, h: 50, coat: '#ff5a3c', hat: null },
    { id: 'crowd-3', kind: 'person', x: 340, y: 508, h: 56, coat: '#2fb07a', hat: '#f7f1e2' },
    { id: 'crowd-4', kind: 'person', x: 376, y: 512, h: 50, coat: '#ffc93c', hat: '#1d6fb8' },
    { id: 'crowd-5', kind: 'person', x: 412, y: 508, h: 52, coat: '#f7f1e2', hat: null },

    {
      id: 'tuft-a',
      kind: 'tuft',
      x: 330,
      y: 512,
      colour: '#4d8a3f',
      width: 3,
      blades: [{ x: 0, h: 11 }, { x: 1, h: 8 }, { x: 2, h: 13 }, { x: 3, h: 9 }],
    },
    {
      id: 'tuft-b',
      kind: 'tuft',
      x: 450,
      y: 504,
      colour: '#4d8a3f',
      width: 3,
      blades: [{ x: 0, h: 9 }, { x: 1, h: 12 }, { x: 2, h: 8 }, { x: 3, h: 14 }],
    },

    {
      id: 'grain',
      kind: 'grain',
      x: 0,
      y: 0,
      w: 538,
      h: 520,
      count: 900,
      colour: '#15202c',
      alpha: 0.05,
    },
  ]

  const changes = [
    {
      id: 'noon-sign',
      label: 'The sign lost a letter',
      patch(target) {
        swap(target, 'sign', { text: ['RALLY', 'AT NOO'] })
      },
    },
    {
      id: 'noon-marquee',
      label: 'The marquee stripes went green',
      patch(target) {
        swap(target, 'marquee', { skin: ['#f7f1e2', '#2fb07a'] })
      },
    },
    {
      id: 'noon-cloud',
      label: 'The big cloud went grey',
      patch(target) {
        swap(target, 'cloud-1', { colour: '#c4ccd4' })
      },
    },
    {
      id: 'noon-balloon',
      label: 'The low balloon climbed higher',
      patch(target) {
        swap(target, 'balloon-low', { y: 62 })
      },
    },
    {
      id: 'noon-bunting',
      label: 'Two flags fell off the bunting',
      patch(target) {
        swap(target, 'bunting', { skip: [3, 9] })
      },
    },
    {
      id: 'noon-pole',
      label: 'The right pole lost its flag',
      patch(target) {
        drop(target, 'pole-right-flag')
      },
    },
    {
      id: 'noon-tree',
      label: 'The left tree shot up',
      patch(target) {
        swap(target, 'tree-left', { h: 122 })
      },
    },
  ]

  return { plan, changes }
}
