import {
  balloon, bird, bunting, cloud, fence, hill, lantern, person, shadow, star, sun, tent, tree,
} from './figures.js'

const INK = '#151b28'
const TAU = Math.PI * 2

function sky(ctx, {x, y, w, h, stops}) {
  const gradient = ctx.createLinearGradient(x, y, x, y + h)
  for (const {at, colour} of stops) gradient.addColorStop(at, colour)
  ctx.fillStyle = gradient
  ctx.fillRect(x, y, w, h)
}

function band(ctx, {x, y, w, h, rise, colour}) {
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.quadraticCurveTo(x + w * 0.5, y - rise * 2, x + w, y)
  ctx.lineTo(x + w, y + h)
  ctx.lineTo(x, y + h)
  ctx.closePath()
  ctx.fillStyle = colour
  ctx.fill()
}

function field(ctx, {x, y, w, h, colour, stripe, stripes}) {
  ctx.fillStyle = colour
  ctx.fillRect(x, y, w, h)
  if (!stripes) return

  const step = h / (stripes + 1)
  const depth = step * 0.42
  ctx.fillStyle = stripe
  ctx.beginPath()
  for (let i = 1; i <= stripes; i++) {
    const yy = y + step * i
    const lift = step * (i % 2 ? 0.54 : 0.34)
    ctx.moveTo(x, yy)
    ctx.bezierCurveTo(x + w * 0.25, yy - lift, x + w * 0.57, yy + lift, x + w, yy - lift)
    ctx.lineTo(x + w, yy - lift + depth)
    ctx.bezierCurveTo(x + w * 0.57, yy + lift + depth, x + w * 0.25, yy - lift + depth, x, yy + depth)
    ctx.closePath()
  }
  ctx.fill()
}

function path(ctx, {x, y, w, h, colour}) {
  ctx.beginPath()
  ctx.moveTo(x - w * 0.08, y)
  ctx.bezierCurveTo(x - w * 0.17, y + h * 0.26, x + w * 0.18, y + h * 0.35, x - w * 0.48, y + h)
  ctx.lineTo(x + w * 0.52, y + h)
  ctx.bezierCurveTo(x + w * 0.68, y + h * 0.42, x + w * 0.08, y + h * 0.25, x + w * 0.10, y)
  ctx.closePath()
  ctx.fillStyle = colour
  ctx.fill()
}

function moon(ctx, {x, y, r, colour, bite}) {
  ctx.save()
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fillStyle = colour
  ctx.fill()
  ctx.lineWidth = 2.2
  ctx.strokeStyle = INK
  ctx.stroke()
  if (bite) {
    ctx.beginPath()
    ctx.arc(x, y, r + ctx.lineWidth / 2, 0, TAU)
    ctx.clip()
    ctx.beginPath()
    ctx.arc(x + r * 0.52, y - r * 0.34, r * 0.86, 0, TAU)
    ctx.stroke()
    ctx.fillStyle = bite
    ctx.fill()
  }
  ctx.restore()
}

function pole(ctx, {x, y, h, colour, width = 5}) {
  ctx.fillStyle = INK
  ctx.fillRect(x - width / 2 - 1.1, y - 1.1, width + 2.2, h + 2.2)
  ctx.fillStyle = colour
  ctx.fillRect(x - width / 2, y, width, h)
}

function sign(ctx, {x, y, w, h, colour, ink = INK, text, size = 18}) {
  ctx.save()
  ctx.lineWidth = 2.2
  ctx.lineJoin = 'round'
  ctx.strokeStyle = INK
  ctx.fillStyle = colour
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, 3)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = ink
  ctx.font = `900 ${size}px "Trebuchet MS", "DejaVu Sans", sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const lines = Array.isArray(text) ? text : [text]
  const leading = Math.min(size * 1.10, (h - 6) / lines.length)
  const top = y + h / 2 - (lines.length - 1) * leading / 2
  for (let i = 0; i < lines.length; i++) ctx.fillText(lines[i], x + w / 2, top + i * leading, w - 13)
  ctx.restore()
}

function tuft(ctx, {x, y, colour, width = 3, blades}) {
  ctx.save()
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.strokeStyle = colour
  ctx.beginPath()
  for (let i = 0; i < blades.length; i++) {
    const start = x + i * 6
    const blade = blades[i]
    ctx.moveTo(start, y)
    ctx.quadraticCurveTo(start, y - blade.h * 0.62, start + blade.x, y - blade.h)
  }
  ctx.stroke()
  ctx.restore()
}

function flag(ctx, {x, y, w, h, colour}) {
  ctx.save()
  ctx.lineWidth = 2.2
  ctx.lineJoin = 'round'
  ctx.strokeStyle = INK
  ctx.fillStyle = colour
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + w, y + h * 0.42)
  ctx.lineTo(x, y + h)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

function grain(ctx, {x, y, w, h, count, colour, alpha = 0.05}) {
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.fillStyle = colour
  let state = 0x9e3779b9
  for (let i = 0; i < count; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    const px = x + Math.floor(state / 0x100000000 * (w - 1))
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    const py = y + Math.floor(state / 0x100000000 * (h - 1))
    ctx.fillRect(px, py, 2, 2)
  }
  ctx.restore()
}

const PAINTERS = {
  __proto__: null,
  sky, band, field, path, hill, cloud, sun, moon, balloon, tent, fence, tree,
  bunting, person, bird, star, lantern, shadow, pole, sign, tuft, flag, grain,
}

export function byId(plan, id) {
  const item = plan.find(item => item.id === id)
  if (!item) throw new Error('unknown plan id ' + id)
  return item
}

export function paintPlan(ctx, plan) {
  ctx.save()
  try {
    for (const item of plan) {
      const paint = PAINTERS[item.kind]
      if (!paint) throw new Error('unknown plan kind ' + item.kind)
      paint(ctx, item)
    }
  } finally {
    ctx.restore()
  }
}
