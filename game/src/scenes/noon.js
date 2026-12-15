// Field 2 — Noon Regatta.
// High blue sky with big white clouds, a regatta field with a blue water band
// and a striped green shore, three balloons at different heights, a big
// two-colour marquee, a sign board that says RALLY on two posts, a crowd of
// five, bunting and two flag poles.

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
      id: 'noon-sky',
      kind: 'sky',
      x: 0,
      y: 0,
      w: 538,
      h: 520,
      stops: [
        { at: 0, colour: '#1a63b0' },
        { at: 0.4, colour: '#4695d6' },
        { at: 0.7, colour: '#8ec9ea' },
        { at: 1, colour: '#cfe9f2' },
      ],
    },
    {
      id: 'noon-sun',
      kind: 'sun',
      x: 470,
      y: 150,
      r: 26,
      colour: '#fff6bc',
      rays: 10,
      rayColour: '#ffe883',
    },
    {
      id: 'noon-cloud-a',
      kind: 'cloud',
      x: 24,
      y: 140,
      w: 224,
      h: 66,
      colour: '#ffffff',
      alpha: 0.96,
    },
    {
      id: 'noon-cloud-b',
      kind: 'cloud',
      x: 226,
      y: 92,
      w: 256,
      h: 72,
      colour: '#fdfdff',
      alpha: 0.96,
    },
    {
      id: 'noon-balloon-main',
      kind: 'balloon',
      x: 244,
      y: 214,
      r: 62,
      tilt: -0.04,
      skin: ['#e0392b', '#ffc93c', '#fdf6e6'],
      basket: '#8a5a34',
      gores: 4,
      glow: null,
    },
    {
      id: 'noon-balloon-left',
      kind: 'balloon',
      x: 100,
      y: 284,
      r: 38,
      tilt: 0.06,
      skin: ['#2f6fa8', '#ffc93c', '#fdf6e6'],
      basket: '#8a5a34',
      gores: 4,
      glow: null,
    },
    {
      id: 'noon-balloon-right',
      kind: 'balloon',
      x: 466,
      y: 280,
      r: 32,
      tilt: -0.05,
      skin: ['#f2a63c', '#e0392b'],
      basket: '#8a5a34',
      gores: 4,
      glow: null,
    },
    {
      id: 'noon-ridge',
      kind: 'band',
      x: -70,
      y: 298,
      w: 690,
      h: 66,
      rise: 20,
      colour: '#86bccb',
    },
    {
      id: 'noon-water',
      kind: 'band',
      x: -20,
      y: 318,
      w: 580,
      h: 90,
      rise: 12,
      colour: '#2f8ec8',
    },
    {
      id: 'noon-field',
      kind: 'field',
      x: 0,
      y: 356,
      w: 538,
      h: 164,
      colour: '#5aa24e',
      stripe: '#79bf5f',
      stripes: 7,
    },
    { id: 'noon-shadow-tent', kind: 'shadow', x: 134, y: 476, rx: 104, ry: 12, alpha: 0.18 },
    {
      id: 'noon-marquee',
      kind: 'tent',
      x: 34,
      y: 470,
      w: 200,
      h: 104,
      skin: ['#2f6fa8', '#fdf6e6'],
      door: '#243a63',
      pennant: { dir: 1, colour: '#ff5a3c' },
    },
    { id: 'noon-sign-post-a', kind: 'pole', x: 402, y: 466, h: 44, colour: '#8a5a34', width: 7 },
    { id: 'noon-sign-post-b', kind: 'pole', x: 506, y: 466, h: 44, colour: '#8a5a34', width: 7 },
    {
      id: 'noon-sign',
      kind: 'sign',
      x: 378,
      y: 428,
      w: 152,
      h: 60,
      colour: '#fdf6e6',
      ink: '#151b28',
      text: 'RALLY',
      size: 26,
    },
    { id: 'noon-pole-a', kind: 'pole', x: 16, y: 312, h: 118, colour: '#8a5a34', width: 6 },
    { id: 'noon-flag-a', kind: 'flag', x: 16, y: 316, w: 34, h: 26, colour: '#ff5a3c' },
    { id: 'noon-pole-b', kind: 'pole', x: 520, y: 312, h: 118, colour: '#8a5a34', width: 6 },
    { id: 'noon-flag-b', kind: 'flag', x: 510, y: 316, w: 24, h: 22, colour: '#2fb07a' },
    {
      id: 'noon-bunting',
      kind: 'bunting',
      x1: 0,
      y1: 10,
      x2: 538,
      y2: 16,
      sag: 8,
      flags: 16,
      colours: ['#ff5a3c', '#ffc93c', '#2fb07a', '#fdf6e6'],
      skip: -1,
    },
    { id: 'noon-person-a', kind: 'person', x: 240, y: 512, h: 54, coat: '#d9584a', hat: '#ffc93c' },
    { id: 'noon-person-b', kind: 'person', x: 268, y: 518, h: 46, coat: '#2f5d8a', hat: null },
    { id: 'noon-person-c', kind: 'person', x: 296, y: 508, h: 58, coat: '#2fb07a', hat: '#fdf6e6' },
    { id: 'noon-person-d', kind: 'person', x: 324, y: 516, h: 46, coat: '#ffc93c', hat: null },
    { id: 'noon-person-e', kind: 'person', x: 350, y: 510, h: 50, coat: '#3a3f5c', hat: '#ff5a3c' },
    {
      id: 'noon-tuft-a',
      kind: 'tuft',
      x: 20,
      y: 502,
      colour: '#347a3c',
      width: 4,
      blades: [{ x: 0, h: 14 }, { x: 1, h: 18 }, { x: 2, h: 11 }, { x: 3, h: 16 }],
    },
    {
      id: 'noon-tuft-b',
      kind: 'tuft',
      x: 470,
      y: 508,
      colour: '#347a3c',
      width: 4,
      blades: [{ x: 0, h: 12 }, { x: 1, h: 16 }, { x: 2, h: 10 }, { x: 3, h: 15 }],
    },
    {
      id: 'noon-grain',
      kind: 'grain',
      x: 0,
      y: 0,
      w: 538,
      h: 520,
      count: 1000,
      colour: '#151b28',
      alpha: 0.05,
    },
  ]

  const changes = [
    {
      id: 'noon-sign-letter',
      label: 'The sign lost a letter',
      patch(target) {
        swap(target, 'noon-sign', { text: 'RALL' })
      },
    },
    {
      id: 'noon-cloud-gone',
      label: 'A big cloud blew away',
      patch(target) {
        drop(target, 'noon-cloud-b')
      },
    },
    {
      id: 'noon-gore',
      label: 'A gore turned teal',
      patch(target) {
        swap(target, 'noon-balloon-main', { skin: ['#e0392b', '#2fb07a', '#fdf6e6'] })
      },
    },
    {
      id: 'noon-flags',
      label: 'Two flags went missing',
      patch(target) {
        swap(target, 'noon-bunting', { skip: [7, 8] })
      },
    },
    {
      id: 'noon-marquee-stripes',
      label: 'The marquee stripes turned gold',
      patch(target) {
        swap(target, 'noon-marquee', { skin: ['#2f6fa8', '#ffc93c'] })
      },
    },
    {
      id: 'noon-flag-colour',
      label: 'The left flag turned gold',
      patch(target) {
        swap(target, 'noon-flag-a', { colour: '#ffc93c' })
      },
    },
    {
      id: 'noon-crowd',
      label: 'A person left the crowd',
      patch(target) {
        drop(target, 'noon-person-d')
      },
    },
  ]

  return { plan, changes }
}
