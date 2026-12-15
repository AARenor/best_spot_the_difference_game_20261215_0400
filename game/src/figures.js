import { CREAM, INK, ink } from './palette.js'

const TURN = Math.PI * 2
const LINE = 2.2

function strokeInk(ctx) {
  ctx.strokeStyle = INK
  ctx.lineWidth = LINE
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke()
}

function fillAndOutline(ctx, colour) {
  ctx.fillStyle = colour
  ctx.fill()
  strokeInk(ctx)
}

function disc(ctx, x, y, r) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TURN)
}

function box(ctx, x, y, w, h, colour) {
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  fillAndOutline(ctx, colour)
}

// Scaling the two side curves across the width gives each gore the envelope's taper.
function envelope(ctx, r, left, right) {
  const top = -r * 1.06
  const equator = r * 0.2
  const waist = r * 0.94
  const l = r * left
  const q = r * right
  ctx.beginPath()
  ctx.moveTo(0, top)
  ctx.bezierCurveTo(q * 0.6, top, q, -r * 0.49, q, equator)
  ctx.bezierCurveTo(q, r * 0.61, q * 0.66, waist, q * 0.34, waist)
  ctx.lineTo(l * 0.34, waist)
  ctx.bezierCurveTo(l * 0.66, waist, l, r * 0.61, l, equator)
  ctx.bezierCurveTo(l, -r * 0.49, l * 0.6, top, 0, top)
  ctx.closePath()
}

export function balloon(ctx, { x, y, r, tilt = 0, skin, basket = '#8a5a34', gores = 4, glow = null }) {
  ctx.save()
  ctx.translate(x, y)
  if (glow) {
    const spread = r * 2.05
    const halo = ctx.createRadialGradient(0, 0, r * 0.35, 0, 0, spread)
    halo.addColorStop(0, glow)
    halo.addColorStop(1, 'transparent')
    const alpha = ctx.globalAlpha
    ctx.globalAlpha = alpha * 0.65
    ctx.fillStyle = halo
    ctx.fillRect(-spread, -spread, spread * 2, spread * 2)
    ctx.globalAlpha = alpha
  }
  ctx.rotate(tilt)

  const waist = r * 0.94
  const basketTop = r * 1.23
  ctx.beginPath()
  ctx.moveTo(-r * 0.31, waist)
  ctx.lineTo(-r * 0.24, basketTop)
  ctx.moveTo(r * 0.31, waist)
  ctx.lineTo(r * 0.24, basketTop)
  strokeInk(ctx)
  box(ctx, -r * 0.34, basketTop, r * 0.68, r * 0.3, basket)

  envelope(ctx, r, -1, 1)
  ctx.fillStyle = skin[0]
  ctx.fill()
  for (let i = 1; i < gores; i++) {
    const colourIndex = i % skin.length
    if (colourIndex === 0) continue
    envelope(ctx, r, (2 * i) / gores - 1, (2 * (i + 1)) / gores - 1)
    ctx.fillStyle = skin[colourIndex]
    ctx.fill()
  }
  envelope(ctx, r, -1, 1)
  strokeInk(ctx)
  ctx.restore()
}

// The arcs trace the outside of three overlapping puffs on one flat bar.
const PUFF_RX = 0.27
const PUFF_OFFSET = 0.23
const PUFF_JOIN = Math.acos(PUFF_OFFSET / PUFF_RX)
const PUFF_DROP = 0.5 * (1 - Math.sin(PUFF_JOIN))

export function cloud(ctx, { x, y, w, h, colour = CREAM, alpha = 0.9 }) {
  const rx = w * PUFF_RX
  const ry = h * 0.5
  const offset = w * PUFF_OFFSET
  const sideY = y + h * PUFF_DROP
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.beginPath()
  ctx.moveTo(x - w * 0.5, y + ry)
  ctx.ellipse(x - offset, sideY, rx, ry, 0, Math.PI, Math.PI * 1.5)
  ctx.ellipse(x, y, rx, ry, 0, Math.PI + PUFF_JOIN, TURN - PUFF_JOIN)
  ctx.ellipse(x + offset, sideY, rx, ry, 0, Math.PI * 1.5, TURN)
  ctx.lineTo(x + w * 0.5, y + ry)
  ctx.closePath()
  fillAndOutline(ctx, colour)
  ctx.restore()
}

export function sun(ctx, { x, y, r, colour, rays = 0, rayColour = colour }) {
  if (rays > 0) {
    ctx.beginPath()
    for (let i = 0; i < rays; i++) {
      const angle = (i * TURN) / rays - Math.PI / 2
      const dx = Math.cos(angle) * r
      const dy = Math.sin(angle) * r
      ctx.moveTo(x + dx * 1.28, y + dy * 1.28)
      ctx.lineTo(x + dx * 1.62, y + dy * 1.62)
    }
    ctx.strokeStyle = rayColour
    ctx.lineWidth = Math.max(3, r * 0.12)
    ctx.lineCap = 'round'
    ctx.stroke()
  }
  disc(ctx, x, y, r)
  fillAndOutline(ctx, colour)
}

function hillRidge(ctx, x, y, w, h) {
  ctx.beginPath()
  ctx.moveTo(x, y + h * 0.48)
  ctx.bezierCurveTo(x + w * 0.28, y - h * 0.28, x + w * 0.72, y - h * 0.08, x + w, y + h * 0.54)
}

export function hill(ctx, { x, y, w, h, colour }) {
  hillRidge(ctx, x, y, w, h)
  ctx.lineTo(x + w, y + h)
  ctx.lineTo(x, y + h)
  ctx.closePath()
  ctx.fillStyle = colour
  ctx.fill()
  hillRidge(ctx, x, y, w, h)
  strokeInk(ctx)
}

export function tent(ctx, { x, y, w, h, skin, door = 0, pennant = null }) {
  const centre = x + w * 0.5
  const peak = y - h
  const seam = w / 5
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(centre, peak)
  ctx.lineTo(x + w, y)
  ctx.closePath()
  fillAndOutline(ctx, skin[0])

  ctx.beginPath()
  for (let i = 1; i < 5; i += 2) {
    ctx.moveTo(x + i * seam, y - LINE / 2)
    ctx.lineTo(centre, peak + LINE)
    ctx.lineTo(x + (i + 1) * seam, y - LINE / 2)
    ctx.closePath()
  }
  ctx.fillStyle = skin[1]
  ctx.fill()

  if (door) {
    const half = w * 0.15
    const top = y - h * 0.43
    ctx.beginPath()
    ctx.moveTo(centre - half, y)
    ctx.lineTo(centre - half, top + h * 0.14)
    ctx.bezierCurveTo(centre - half, top - h * 0.05, centre + half, top - h * 0.05, centre + half, top + h * 0.14)
    ctx.lineTo(centre + half, y)
    ctx.closePath()
    fillAndOutline(ctx, door)
  }

  if (pennant) {
    const mast = peak - h * 0.29
    ctx.beginPath()
    ctx.moveTo(centre, peak)
    ctx.lineTo(centre, mast)
    strokeInk(ctx)
    ctx.beginPath()
    ctx.moveTo(centre, mast)
    ctx.lineTo(centre + pennant.dir * w * 0.17, mast + h * 0.075)
    ctx.lineTo(centre, mast + h * 0.16)
    ctx.closePath()
    fillAndOutline(ctx, pennant.colour)
  }
}

export function fence(ctx, { x, y, w, h, posts, colour }) {
  const rail = h * 0.16
  const post = h * 0.16
  box(ctx, x, y - h * 0.78, w, rail, colour)
  box(ctx, x, y - h * 0.38, w, rail, colour)
  for (let i = 0; i < posts; i++) {
    const px = posts === 1 ? x + w / 2 : x + (i * w) / (posts - 1)
    const left = px - post / 2
    const right = px + post / 2
    ctx.beginPath()
    ctx.moveTo(left, y)
    ctx.lineTo(left, y - h + post * 0.6)
    ctx.lineTo(px, y - h)
    ctx.lineTo(right, y - h + post * 0.6)
    ctx.lineTo(right, y)
    ctx.closePath()
    fillAndOutline(ctx, colour)
  }
}

export function tree(ctx, { x, y, h, canopy, trunk = '#6b4a2f' }) {
  ctx.beginPath()
  ctx.moveTo(x - h * 0.085, y)
  ctx.lineTo(x - h * 0.047, y - h * 0.57)
  ctx.lineTo(x + h * 0.047, y - h * 0.57)
  ctx.lineTo(x + h * 0.085, y)
  ctx.closePath()
  fillAndOutline(ctx, trunk)

  ctx.beginPath()
  ctx.moveTo(x - h * 0.21, y - h * 0.43)
  ctx.bezierCurveTo(x - h * 0.45, y - h * 0.45, x - h * 0.43, y - h * 0.76, x - h * 0.24, y - h * 0.78)
  ctx.bezierCurveTo(x - h * 0.27, y - h * 1.08, x + h * 0.22, y - h * 1.08, x + h * 0.24, y - h * 0.78)
  ctx.bezierCurveTo(x + h * 0.47, y - h * 0.72, x + h * 0.41, y - h * 0.45, x + h * 0.21, y - h * 0.43)
  ctx.quadraticCurveTo(x, y - h * 0.34, x - h * 0.21, y - h * 0.43)
  ctx.closePath()
  fillAndOutline(ctx, canopy)
}

export function bunting(ctx, { x1, y1, x2, y2, sag, flags, colours, skip = -1 }) {
  const dx = x2 - x1
  const dy = y2 - y1
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.quadraticCurveTo(x1 + dx * 0.5, y1 + dy * 0.5 + sag * 2, x2, y2)
  strokeInk(ctx)

  const halfSpan = dx === 0 ? 0 : 10 / dx
  const skipList = Array.isArray(skip) ? skip : null
  for (let i = 0; i < flags; i++) {
    if (i === skip || skipList?.includes(i)) continue
    const t = (i + 0.5) / flags
    const px = x1 + t * dx
    const centreY = y1 + t * (dy + 4 * sag * (1 - t))
    const drop = halfSpan * (dy + 4 * sag * (1 - 2 * t))
    const curve = 4 * sag * halfSpan * halfSpan
    ctx.beginPath()
    ctx.moveTo(px - 10, centreY - drop - curve)
    ctx.lineTo(px + 10, centreY + drop - curve)
    ctx.lineTo(px, centreY + 21 - curve)
    ctx.closePath()
    fillAndOutline(ctx, colours[i % colours.length])
  }
}

export function person(ctx, { x, y, h, coat, hat = null, skin = '#f0c9a0' }) {
  const head = h * 0.145
  const headY = y - h * 0.82
  const shoulder = y - h * 0.66
  const hem = y - h * 0.15
  ctx.beginPath()
  ctx.moveTo(x - h * 0.12, shoulder)
  ctx.quadraticCurveTo(x - h * 0.28, shoulder + h * 0.13, x - h * 0.23, hem)
  ctx.quadraticCurveTo(x, hem + h * 0.06, x + h * 0.23, hem)
  ctx.quadraticCurveTo(x + h * 0.28, shoulder + h * 0.13, x + h * 0.12, shoulder)
  ctx.quadraticCurveTo(x, shoulder - h * 0.07, x - h * 0.12, shoulder)
  ctx.closePath()
  fillAndOutline(ctx, coat)

  ctx.beginPath()
  ctx.moveTo(x - h * 0.11, hem + h * 0.02)
  ctx.lineTo(x - h * 0.14, y)
  ctx.lineTo(x - h * 0.08, y)
  ctx.moveTo(x + h * 0.11, hem + h * 0.02)
  ctx.lineTo(x + h * 0.14, y)
  ctx.lineTo(x + h * 0.2, y)
  strokeInk(ctx)

  disc(ctx, x, headY, head)
  fillAndOutline(ctx, skin)
  if (hat) {
    const brim = headY - head * 0.54
    ctx.beginPath()
    ctx.moveTo(x - head, brim)
    ctx.quadraticCurveTo(x - head * 0.9, brim - head * 1.8, x + head * 0.36, brim - head * 1.08)
    ctx.lineTo(x + head * 0.93, brim)
    ctx.closePath()
    fillAndOutline(ctx, hat)
    box(ctx, x - head * 1.38, brim, head * 2.76, head * 0.27, hat)
  }
}

export function bird(ctx, { x, y, size = 12, colour = INK }) {
  ctx.beginPath()
  ctx.moveTo(x - size, y - size * 0.13)
  ctx.quadraticCurveTo(x - size * 0.52, y - size * 0.53, x, y)
  ctx.quadraticCurveTo(x + size * 0.52, y - size * 0.53, x + size, y - size * 0.13)
  ctx.strokeStyle = colour
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke()
}

export function star(ctx, { x, y, r, colour }) {
  const d = r * 0.28
  ctx.beginPath()
  ctx.moveTo(x, y - r)
  ctx.lineTo(x + d, y - d)
  ctx.lineTo(x + r, y)
  ctx.lineTo(x + d, y + d)
  ctx.lineTo(x, y + r)
  ctx.lineTo(x - d, y + d)
  ctx.lineTo(x - r, y)
  ctx.lineTo(x - d, y - d)
  ctx.closePath()
  fillAndOutline(ctx, colour)
}

export function lantern(ctx, { x, y, r, colour, glow = null, lit = true }) {
  const frame = '#2a2f3d'
  if (lit && glow) {
    ctx.save()
    ctx.globalAlpha *= 0.25
    disc(ctx, x, y, r * 2.05)
    ctx.fillStyle = glow
    ctx.fill()
    ctx.restore()
  }
  box(ctx, x - r * 0.48, y - r * 1.22, r * 0.96, r * 0.38, frame)
  box(ctx, x - r * 0.77, y - r * 0.84, r * 1.54, r * 1.68, lit ? colour : frame)
  if (lit) {
    ctx.save()
    ctx.globalAlpha *= 0.5
    ctx.fillStyle = CREAM
    ctx.fillRect(x - r * 0.45, y - r * 0.57, r * 0.19, r * 1.14)
    ctx.restore()
  }
  box(ctx, x - r * 0.68, y + r * 0.84, r * 1.36, r * 0.23, frame)
}

export function shadow(ctx, { x, y, rx, ry, alpha = 0.18 }) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, TURN)
  ctx.fillStyle = ink(alpha)
  ctx.fill()
}
