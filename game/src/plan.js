import { INK } from './palette.js'
import { TYPE } from './theme.js'
import { makeRng } from './rng.js'
import { balloon, cloud, sun, hill, tent, fence, tree, bunting, person, bird, star, lantern, shadow } from './figures.js'

const TURN = Math.PI * 2

function fillAndOutline(ctx, colour, ink = INK) {
  ctx.fillStyle = colour
  ctx.fill()
  ctx.strokeStyle = ink
  ctx.lineWidth = 2.2
  ctx.lineJoin = 'round'
  ctx.stroke()
}

function sky(ctx, { x, y, w, h, stops }) {
  const gradient = ctx.createLinearGradient(x, y, x, y + h)
  for (const { at, colour } of stops) gradient.addColorStop(at, colour)
  ctx.fillStyle = gradient
  ctx.fillRect(x, y, w, h)
}

function band(ctx, { x, y, w, h, rise, colour }) {
  ctx.beginPath()
  ctx.moveTo(x, y + rise)
  ctx.quadraticCurveTo(x + w * 0.5, y - rise, x + w, y + rise)
  ctx.lineTo(x + w, y + h)
  ctx.lineTo(x, y + h)
  ctx.closePath()
  ctx.fillStyle = colour
  ctx.fill()
}

function field(ctx, { x, y, w, h, colour, stripe, stripes }) {
  ctx.fillStyle = colour
  ctx.fillRect(x, y, w, h)
  const step = h / (stripes + 1)
  const thickness = Math.min(h * 0.06, step * 0.53)
  const bend = Math.min(h * 0.13, step * 0.85)
  ctx.fillStyle = stripe
  ctx.beginPath()
  for (let i = 1; i <= stripes; i++) {
    const top = y + i * step
    const bottom = top + thickness
    ctx.moveTo(x, top)
    ctx.quadraticCurveTo(x + w * 0.5, top + bend, x + w, top)
    ctx.lineTo(x + w, bottom)
    ctx.quadraticCurveTo(x + w * 0.5, bottom + bend, x, bottom)
    ctx.closePath()
  }
  ctx.fill()
}

function path(ctx, { x, y, w, h, colour }) {
  const bottom = y + h
  ctx.beginPath()
  ctx.moveTo(x + w * 0.06, bottom)
  ctx.bezierCurveTo(x + w * 0.26, y + h * 0.4, x + w * 0.5, y + h * 0.07, x + w * 0.7, y)
  ctx.lineTo(x + w * 0.94, y)
  ctx.bezierCurveTo(x + w * 0.72, y + h * 0.33, x + w * 0.65, y + h * 0.62, x + w, bottom)
  ctx.closePath()
  fillAndOutline(ctx, colour)
}

function moon(ctx, { x, y, r, colour, bite }) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TURN)
  fillAndOutline(ctx, colour)
  if (bite) {
    ctx.save()
    ctx.clip()
    ctx.beginPath()
    ctx.arc(x + r * 0.52, y - r * 0.34, r * 0.86, 0, TURN)
    ctx.fillStyle = bite
    ctx.fill()
    ctx.restore()
  }
}

function pole(ctx, { x, y, h, colour, width = 5 }) {
  ctx.beginPath()
  ctx.rect(x - width / 2, y, width, h)
  fillAndOutline(ctx, colour)
}

function sign(ctx, { x, y, w, h, colour, ink = INK, text, size = 18 }) {
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  fillAndOutline(ctx, colour, ink)
  ctx.fillStyle = ink
  ctx.font = `700 ${size}px ${TYPE.display}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const centreX = x + w / 2
  const centreY = y + h / 2
  if (Array.isArray(text)) {
    const gap = size * 1.12
    const top = centreY - (text.length - 1) * gap / 2
    for (let i = 0; i < text.length; i++) ctx.fillText(text[i], centreX, top + i * gap)
  } else {
    ctx.fillText(text, centreX, centreY)
  }
}

function tuft(ctx, { x, y, colour, width = 3, blades }) {
  ctx.beginPath()
  for (const blade of blades) {
    const base = x + blade.x * 6
    ctx.moveTo(base, y)
    ctx.quadraticCurveTo(base + width * 0.33, y - blade.h * 0.65, base + width * 1.65, y - blade.h)
  }
  ctx.strokeStyle = colour
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.stroke()
}

function flag(ctx, { x, y, w, h, colour }) {
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + w, y + h * 0.5)
  ctx.lineTo(x, y + h)
  ctx.closePath()
  fillAndOutline(ctx, colour)
}

function grain(ctx, { x, y, w, h, count, colour, alpha = 0.05 }) {
  const random = makeRng(0x72616c6c)
  const spanX = w - 1
  const spanY = h - 1
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.fillStyle = colour
  for (let i = 0; i < count; i++) {
    ctx.fillRect(x + Math.floor(random() * spanX), y + Math.floor(random() * spanY), 2, 2)
  }
  ctx.restore()
}

const PAINTERS = {
  __proto__: null,
  sky,
  band,
  field,
  path,
  hill,
  cloud,
  sun,
  moon,
  balloon,
  tent,
  fence,
  tree,
  bunting,
  person,
  bird,
  star,
  lantern,
  shadow,
  pole,
  sign,
  tuft,
  flag,
  grain,
}

export function byId(plan, id) {
  for (const item of plan) {
    if (item.id === id) return item
  }
  throw new Error('plan has no item ' + id)
}

export function paintPlan(ctx, plan) {
  ctx.save()
  try {
    for (const item of plan) {
      const { kind } = item
      const paint = PAINTERS[kind]
      if (!paint) throw new Error('unknown plan kind ' + kind)
      paint(ctx, item)
    }
  } finally {
    ctx.restore()
  }
}
