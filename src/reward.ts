import { SPARK } from './avatar'

/**
 * Highlighter confetti: when the last story opens, the line bursts into little
 * marker swipes, doodle stars and sparkles that arc up, flutter and drift down.
 * One canvas over the page, gone again when the last piece fades.
 */

type Rgb = [number, number, number]
type Kind = 'swipe' | 'star' | 'spark'

interface Bit {
  kind: Kind
  x: number // page coordinates, so the burst stays on its line while the page scrolls
  y: number
  vx: number
  vy: number
  angle: number
  spin: number
  flip: number // phase of the paper-like tumble
  flipRate: number
  sway: number
  drag: number
  size: number
  colour: string
  born: number
  life: number
}

const GRAVITY = 1500 // px/s²
const STAR_D = 'M12 1.5c.9 5.4 3.6 8.1 9 9-5.4.9-8.1 3.6-9 9-.9-5.4-3.6-8.1-9-9 5.4-.9 8.1-3.6 9-9Z' // the cursor's sparkle, centred at 12,10.5
// the avatar's four-point glint (SPARK) is centred at 0,0
let shapes: { star: Path2D; spark: Path2D } | undefined

export function celebrate(mark: HTMLElement) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const canvas = document.createElement('canvas')
  canvas.className = 'confetti'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.append(canvas)
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas.remove()
  shapes ??= { star: new Path2D(STAR_D), spark: new Path2D(SPARK) }

  const marker = getComputedStyle(mark).getPropertyValue('--marker').trim() || '#ff4fa3'
  const palette = tintsOf(toRgb(marker))
  const bits = calm ? gentle(mark, palette) : burst(mark, palette)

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
      if (b.y - scrollY > h + 60) {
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
  // Never outstay the burst, even if a hidden tab stops the frames.
  setTimeout(() => canvas.remove(), 4000)
}

function step(b: Bit, dt: number, age: number) {
  const k = Math.exp(-b.drag * dt)
  b.vx *= k
  b.vy = b.vy * k + GRAVITY * dt
  // Light pieces sway side to side once they start falling, like paper does.
  if (b.vy > 0) b.vx += Math.sin(age * 7 + b.flip) * b.sway * dt
  b.x += b.vx * dt
  b.y += b.vy * dt
  b.angle += b.spin * dt
  b.spin *= Math.exp(-0.6 * dt)
  b.flip += b.flipRate * dt
}

function draw(ctx: CanvasRenderingContext2D, b: Bit, age: number, dpr: number) {
  const p = age / b.life
  const pop = Math.min(1, age / 0.12) // grow in over the first few frames
  ctx.globalAlpha = Math.min(1, (1 - p) / 0.35) * Math.min(1, age / 0.05)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.translate(b.x - scrollX, b.y - scrollY)
  ctx.rotate(b.angle)

  if (b.kind === 'swipe') {
    // A short chisel-tip swipe, tumbling: squash it across its width as it turns over.
    const tumble = Math.cos(b.flip)
    ctx.scale(pop, pop * (0.25 + 0.75 * Math.abs(tumble)))
    ctx.lineCap = 'round'
    ctx.strokeStyle = b.colour
    ctx.lineWidth = b.size * 0.32
    ctx.beginPath()
    ctx.moveTo(-b.size / 2, b.size * 0.06)
    ctx.quadraticCurveTo(0, -b.size * 0.08, b.size / 2, 0)
    ctx.stroke()
    // where the pen paused, the ink went over twice
    ctx.globalAlpha *= 0.45
    ctx.beginPath()
    ctx.moveTo(b.size * 0.28, 0)
    ctx.lineTo(b.size / 2, 0)
    ctx.stroke()
  } else if (b.kind === 'star') {
    const s = (b.size / 21) * pop * (0.8 + 0.2 * Math.abs(Math.cos(b.flip)))
    ctx.scale(s, s)
    ctx.translate(-12, -10.5)
    ctx.fillStyle = b.colour
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 1.6
    ctx.lineJoin = 'round'
    ctx.fill(shapes!.star)
    ctx.stroke(shapes!.star)
  } else {
    const twinkle = 0.65 + 0.35 * Math.sin(age * 16 + b.flip)
    const s = (b.size / 12) * pop * twinkle
    ctx.scale(s, s)
    ctx.shadowColor = b.colour
    ctx.shadowBlur = 8
    ctx.fillStyle = '#fff'
    ctx.fill(shapes!.spark)
    ctx.shadowBlur = 0
  }
}

/** Where on the page the line sits: the burst comes out of its top edge. */
function origin(mark: HTMLElement) {
  const r = mark.getBoundingClientRect()
  return { left: r.left + scrollX, top: r.top + scrollY, width: Math.max(r.width, 24), height: r.height }
}

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]

function burst(mark: HTMLElement, palette: string[]): Bit[] {
  const o = origin(mark)
  const small = innerWidth < 600
  const count = small ? 46 : 72
  const reach = small ? 0.8 : 1
  const [ink, ...tints] = palette
  return Array.from({ length: count }, (_, i): Bit => {
    const kind: Kind = i % 6 === 0 ? 'star' : i % 5 === 0 ? 'spark' : 'swipe'
    // Mostly up, fanned out, with the outer pieces thrown wider and lower.
    const spread = rand(-1, 1)
    const angle = -Math.PI / 2 + spread * 1.05
    const speed = rand(520, 1050) * reach * (1 - 0.25 * Math.abs(spread))
    return {
      kind,
      x: o.left + rand(0.1, 0.9) * o.width,
      y: o.top + o.height * rand(0.2, 0.6),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      angle: rand(0, Math.PI * 2),
      spin: rand(-9, 9),
      flip: rand(0, Math.PI * 2),
      flipRate: kind === 'swipe' ? rand(6, 14) : rand(2, 5),
      sway: kind === 'swipe' ? rand(160, 340) : rand(60, 140),
      drag: kind === 'swipe' ? rand(2.4, 3.4) : kind === 'star' ? rand(1.6, 2.2) : rand(2.8, 3.6),
      size: kind === 'swipe' ? rand(16, 26) : kind === 'star' ? rand(13, 19) : rand(9, 14),
      colour: kind === 'spark' ? ink : i % 3 === 0 ? pick(tints) : ink,
      born: i < count * 0.8 ? 0 : 0.14, // a little second pop
      life: rand(2.1, 2.8),
    }
  })
}

/** Reduced motion: a few sparkles glow in place over the line and fade. */
function gentle(mark: HTMLElement, palette: string[]): Bit[] {
  const o = origin(mark)
  return Array.from({ length: 6 }, (_, i): Bit => ({
    kind: i % 3 === 0 ? 'star' : 'spark',
    x: o.left + ((i + 0.5) / 6) * o.width,
    y: o.top - 10 + (i % 2) * 6,
    vx: 0,
    vy: 0,
    angle: 0,
    spin: 0,
    flip: i,
    flipRate: 0,
    sway: 0,
    drag: 0,
    size: i % 3 === 0 ? 14 : 10,
    colour: palette[i % palette.length],
    born: i * 0.05,
    life: 1.4,
  }))
}

/* ---------- colour ---------- */

/** Any CSS colour to RGB, by painting one pixel with it. */
function toRgb(colour: string): Rgb {
  const c = document.createElement('canvas')
  c.width = c.height = 1
  const x = c.getContext('2d', { willReadFrequently: true })
  if (!x) return [255, 79, 163]
  x.fillStyle = colour
  x.fillRect(0, 0, 1, 1)
  const [r, g, b] = x.getImageData(0, 0, 1, 1).data
  return [r, g, b]
}

/** The theme's marker, then two friends: a neighbour on the colour wheel and its opposite, kept bright. */
export function tintsOf([r, g, b]: Rgb): string[] {
  const [h, s, l] = toHsl(r, g, b)
  const sat = Math.max(s, 55)
  const light = Math.min(Math.max(l, 55), 72)
  return [
    `rgb(${r} ${g} ${b})`,
    `hsl(${Math.round((h + 40) % 360)} ${sat}% ${light}%)`,
    `hsl(${Math.round((h + 180) % 360)} ${sat}% ${light}%)`,
  ]
}

export function toHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  if (!d) return [0, 0, Math.round(l * 100)]
  const s = d / (1 - Math.abs(2 * l - 1))
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [Math.round((h * 60 + 360) % 360), Math.round(s * 100), Math.round(l * 100)]
}
