import { SPARK } from './avatar'

/**
 * Gold confetti: when the last story opens, the whole page celebrates. Gold
 * foil and streamers shoot up from both bottom corners while a shower of foil,
 * stars and glitter falls across the full width. Foil catches the light as it
 * tumbles. One fixed canvas over the page, gone again when the last piece fades.
 */

export type Kind = 'foil' | 'streamer' | 'star' | 'spark' | 'glitter'

export interface Bit {
  kind: Kind
  x: number // screen coordinates: the celebration fills the window, wherever you've scrolled
  y: number
  vx: number
  vy: number
  angle: number
  spin: number
  flip: number // phase of the tumble; foil is brightest when it faces you
  flipRate: number
  sway: number
  drag: number
  size: number
  hue: number // a few golds, from warm honey to pale champagne
  born: number
  life: number
}

const GRAVITY = 1400 // px/s²
const STAR_D = 'M12 1.5c.9 5.4 3.6 8.1 9 9-5.4.9-8.1 3.6-9 9-.9-5.4-3.6-8.1-9-9 5.4-.9 8.1-3.6 9-9Z' // the cursor's sparkle, centred at 12,10.5
let shapes: { star: Path2D; spark: Path2D; glow: HTMLCanvasElement } | undefined

/** A soft gold halo, painted once: blurring every star on every frame is too slow for a laptop. */
function halo() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const x = c.getContext('2d')!
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255, 224, 130, 0.85)')
  g.addColorStop(0.35, 'rgba(255, 205, 90, 0.35)')
  g.addColorStop(1, 'rgba(255, 200, 80, 0)')
  x.fillStyle = g
  x.fillRect(0, 0, 64, 64)
  return c
}

export function celebrate() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const canvas = document.createElement('canvas')
  canvas.className = 'confetti'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.append(canvas)
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas.remove()
  shapes ??= { star: new Path2D(STAR_D), spark: new Path2D(SPARK), glow: halo() }

  const bits = calm ? twinkle(innerWidth, innerHeight) : launch(innerWidth, innerHeight)

  let dpr = 0
  let w = 0
  let h = 0
  const fit = () => {
    if (w === innerWidth && h === innerHeight && dpr === devicePixelRatio) return
    w = innerWidth
    h = innerHeight
    dpr = Math.min(devicePixelRatio || 1, 2)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }

  let last = performance.now()
  const start = last
  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 1 / 30) // a dropped frame shouldn't teleport anything
    last = now
    fit()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalAlpha = 1
    ctx.clearRect(0, 0, w, h)
    const t = (now - start) / 1000
    let alive = 0
    for (const b of bits) {
      const age = t - b.born
      if (age < 0) {
        alive++
        continue
      }
      if (age > b.life) continue
      if (!calm) step(b, dt, age)
      if (b.y > h + 40) {
        b.life = 0 // fell off the bottom
        continue
      }
      alive++
      draw(ctx, b, age, dpr)
    }
    if (alive && canvas.isConnected) requestAnimationFrame(frame)
    else canvas.remove()
  }
  requestAnimationFrame(frame)
  // Never outstay the party, even if a hidden tab stops the frames.
  setTimeout(() => canvas.remove(), 7000)
}

function step(b: Bit, dt: number, age: number) {
  const k = Math.exp(-b.drag * dt)
  b.vx *= k
  b.vy = b.vy * k + GRAVITY * dt
  // Light pieces sway side to side once they start falling, like foil does.
  if (b.vy > 0) b.vx += Math.sin(age * 6 + b.flip) * b.sway * dt
  b.x += b.vx * dt
  b.y += b.vy * dt
  b.angle += b.spin * dt
  b.spin *= Math.exp(-0.5 * dt)
  b.flip += b.flipRate * dt
}

/** Gold under a light: deep amber when foil turns edge-on, pale champagne when it faces you. */
export function gold(hue: number, shine: number) {
  return `hsl(${hue} ${Math.round(88 - shine * 18)}% ${Math.round(34 + shine * 50)}%)`
}

function draw(ctx: CanvasRenderingContext2D, b: Bit, age: number, dpr: number) {
  const p = age / b.life
  const pop = Math.min(1, age / 0.1) // grow in over the first few frames
  ctx.globalAlpha = Math.min(1, (1 - p) / 0.3) * Math.min(1, age / 0.05)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.translate(b.x, b.y)
  ctx.rotate(b.angle)
  const facing = Math.abs(Math.cos(b.flip))

  if (b.kind === 'foil') {
    // A little square of foil, tumbling: it squashes as it turns and flashes when it faces you.
    ctx.scale(pop, pop * (0.15 + 0.85 * facing))
    ctx.fillStyle = gold(b.hue, facing)
    ctx.fillRect(-b.size / 2, -b.size * 0.35, b.size, b.size * 0.7)
    if (facing > 0.93) glint(ctx, b.size * 0.9)
  } else if (b.kind === 'streamer') {
    // A curly ribbon of gold, its curl rolling as it falls.
    const curl = Math.sin(b.flip) * b.size * 0.35
    ctx.scale(pop, pop)
    ctx.lineCap = 'round'
    ctx.lineWidth = b.size * 0.16
    ctx.strokeStyle = gold(b.hue, 0.35 + 0.6 * facing)
    ctx.beginPath()
    ctx.moveTo(-b.size / 2, 0)
    ctx.bezierCurveTo(-b.size / 6, -curl, b.size / 6, curl, b.size / 2, 0)
    ctx.stroke()
  } else if (b.kind === 'star') {
    const s = (b.size / 21) * pop * (0.75 + 0.25 * facing)
    ctx.scale(s, s)
    ctx.translate(-12, -10.5)
    ctx.drawImage(shapes!.glow, -6, -7.5, 36, 36) // centred on the star at 12,10.5
    ctx.fillStyle = gold(b.hue, 0.45 + 0.5 * facing)
    ctx.fill(shapes!.star)
  } else if (b.kind === 'spark') {
    const tw = 0.55 + 0.45 * Math.sin(age * 14 + b.flip)
    const s = (b.size / 12) * pop * tw
    ctx.scale(s, s)
    ctx.drawImage(shapes!.glow, -16, -16, 32, 32)
    ctx.fillStyle = '#fffbe6'
    ctx.fill(shapes!.spark)
  } else {
    // Glitter: a speck that winks in and out as it catches the light.
    const tw = Math.max(0, Math.sin(age * 18 + b.flip))
    ctx.globalAlpha *= 0.35 + 0.65 * tw
    ctx.fillStyle = gold(b.hue, 0.5 + 0.5 * tw)
    ctx.beginPath()
    ctx.arc(0, 0, b.size * pop, 0, Math.PI * 2)
    ctx.fill()
    if (tw > 0.9) glint(ctx, b.size * 4)
  }
}

/** A quick white cross of light, the flash you see on real foil and glitter. */
function glint(ctx: CanvasRenderingContext2D, r: number) {
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'
  ctx.lineWidth = 1.2
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-r / 2, 0)
  ctx.lineTo(r / 2, 0)
  ctx.moveTo(0, -r / 2)
  ctx.lineTo(0, r / 2)
  ctx.stroke()
}

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const HUES = [38, 42, 45, 48, 52]

function piece(kind: Kind, x: number, y: number, vx: number, vy: number, born: number, life: number): Bit {
  return {
    kind,
    x,
    y,
    vx,
    vy,
    angle: rand(0, Math.PI * 2),
    spin: rand(-8, 8),
    flip: rand(0, Math.PI * 2),
    flipRate: kind === 'foil' ? rand(5, 12) : kind === 'streamer' ? rand(3, 6) : rand(2, 5),
    sway: kind === 'glitter' ? rand(20, 60) : kind === 'foil' ? rand(120, 280) : rand(60, 160),
    drag: kind === 'foil' ? rand(2.2, 3.2) : kind === 'glitter' ? rand(3.5, 5) : rand(1.6, 2.6),
    size:
      kind === 'foil' ? rand(9, 15) : kind === 'streamer' ? rand(22, 36) : kind === 'star' ? rand(14, 22) : kind === 'spark' ? rand(9, 15) : rand(1.2, 2.4),
    hue: HUES[Math.floor(Math.random() * HUES.length)],
    born,
    life,
  }
}

const MIX: Kind[] = ['foil', 'foil', 'foil', 'glitter', 'glitter', 'glitter', 'streamer', 'star', 'spark']
const mix = (i: number) => MIX[i % MIX.length]

/**
 * The whole window celebrates: two cannons fire up and inward from the bottom
 * corners, then a shower falls from above across the full width.
 */
export function launch(w: number, h: number): Bit[] {
  const small = w < 600
  const perCannon = small ? 55 : 95
  const shower = small ? 70 : 140
  const bits: Bit[] = []
  for (const side of [-1, 1]) {
    // side -1 is the left cannon, aiming up and to the right
    const x0 = side < 0 ? 0 : w
    for (let i = 0; i < perCannon; i++) {
      const angle = -Math.PI / 2 - side * (small ? rand(0.08, 0.32) : rand(0.25, 0.75)) // narrow screens: aim steeper so it stays on screen
      const speed = rand(0.8, 1.25) * Math.max(h, 560) * 2.6
      const b = piece(mix(i), x0, h + 10, Math.cos(angle) * speed, Math.sin(angle) * speed, i < perCannon * 0.7 ? 0 : 0.18, rand(4, 5))
      b.drag *= 0.6 // fired hard enough to reach the top of the window
      bits.push(b)
    }
  }
  for (let i = 0; i < shower; i++) {
    bits.push(piece(mix(i + 1), rand(0, w), rand(-h * 0.5, -20), rand(-40, 40), rand(0, 160), rand(0.35, 1.6), rand(4, 5)))
  }
  return bits
}

/** Reduced motion: gold sparkles glow in place across the window and fade. */
export function twinkle(w: number, h: number): Bit[] {
  return Array.from({ length: 18 }, (_, i): Bit => ({
    ...piece(i % 3 === 0 ? 'star' : 'spark', ((i % 6) + 0.5) * (w / 6) + rand(-20, 20), (Math.floor(i / 6) + 0.5) * (h / 3) + rand(-30, 30), 0, 0, i * 0.04, 1.8),
    angle: 0,
    spin: 0,
  }))
}
