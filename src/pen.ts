import { currentTool, onTool } from './tools'
import { scratch } from './sounds'

/** A stroke is a list of points as fractions of the sheet's size. */
type Stroke = [x: number, y: number][]

const KEY = 'annotated:doodles'
const MAX_POINTS = 6000
const HUE_PER_PX = 0.9 // a full rainbow every 400px of ink
const HUE_STEP = 47 // each new stroke starts on a different colour

/** The pen: rainbow doodles straight onto the CV. Strokes are kept between visits. */
export function setupPen() {
  const sheet = document.querySelector<HTMLElement>('.sheet')!
  const canvas = document.createElement('canvas')
  canvas.className = 'pen-layer'
  canvas.setAttribute('aria-hidden', 'true')
  sheet.append(canvas)
  const ctx = canvas.getContext('2d')!

  let strokes: Stroke[] = load()
  let live: Stroke | null = null
  let sound: ReturnType<typeof scratch> | null = null
  let last = { x: 0, y: 0, t: 0 }

  // How light the rainbow is, so it reads on both cream paper and the dark theme.
  const light = () => getComputedStyle(document.documentElement).getPropertyValue('--pen-light').trim() || '45%'

  // A sheet-sized canvas is tens of megabytes, so it only gets pixels once there's ink or the pen is out.
  let sized = false
  const needed = () => strokes.length > 0 || currentTool() === 'pen'
  const size = () => {
    if (!needed()) return
    sized = true
    const dpr = Math.min(devicePixelRatio || 1, 2)
    canvas.width = Math.round(sheet.clientWidth * dpr)
    canvas.height = Math.round(sheet.clientHeight * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    redraw()
  }

  /** Draws one stroke a piece at a time, so a stroke in progress only paints what's new. */
  const tracer = (n: number, l: string, [x, y]: readonly [number, number]) => {
    let fx = x
    let fy = y
    let travelled = 0
    const hue = (d: number) => `hsl(${n * HUE_STEP + d * HUE_PER_PX} 85% ${l})`
    // Each piece of the stroke is its own colour, so the hue shifts along the line.
    return (cx: number, cy: number, tx: number, ty: number) => {
      const len = Math.hypot(tx - fx, ty - fy)
      // Blend across the piece so even one long, fast segment fades through colours.
      const paint = ctx.createLinearGradient(fx, fy, tx, ty)
      paint.addColorStop(0, hue(travelled))
      paint.addColorStop(1, hue(travelled + len))
      ctx.strokeStyle = paint
      ctx.beginPath()
      ctx.moveTo(fx, fy)
      ctx.quadraticCurveTo(cx, cy, tx, ty)
      ctx.stroke()
      travelled += len
      fx = tx
      fy = ty
    }
  }
  const scaled = ([x, y]: [number, number]) => [x * sheet.clientWidth, y * sheet.clientHeight] as const
  // Smooth through midpoints so fast strokes don't look polygonal.
  const through = (piece: ReturnType<typeof tracer>, stroke: Stroke, i: number) => {
    const [px, py] = scaled(stroke[i])
    const [nx, ny] = scaled(stroke[i + 1])
    piece(px, py, (px + nx) / 2, (py + ny) / 2)
  }
  const line = (stroke: Stroke, n: number, l: string) => {
    if (stroke.length < 2) return
    const piece = tracer(n, l, scaled(stroke[0]))
    for (let i = 1; i < stroke.length - 1; i++) through(piece, stroke, i)
    const [lx, ly] = scaled(stroke[stroke.length - 1])
    piece(lx, ly, lx, ly)
  }

  const ink = () => {
    ctx.lineWidth = 2.6
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
  }

  // The stroke being drawn right now, and how far along it the canvas has got.
  let livePiece: ReturnType<typeof tracer> | null = null
  let drawn = 0

  function redraw() {
    if (!sized) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ink()
    const l = light()
    strokes.forEach((s, n) => line(s, n, l))
    if (live) line(live, strokes.length, l)
  }

  /** Paints only the pieces of the live stroke that aren't on the canvas yet. */
  function extend() {
    if (!live || live.length < 2) return
    if (!livePiece) {
      livePiece = tracer(strokes.length, light(), scaled(live[0]))
      drawn = 1
    }
    ink()
    // a piece needs the point after it, so the newest point waits for the next move
    for (; drawn < live.length - 1; drawn++) through(livePiece, live, drawn)
  }

  const point = (e: PointerEvent): [number, number] => {
    const r = sheet.getBoundingClientRect()
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (currentTool() !== 'pen' || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    if (!sized) size()
    live = [point(e)]
    livePiece = null
    sound = scratch()
    last = { x: e.clientX, y: e.clientY, t: e.timeStamp }
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!live) return
    const batch = e.getCoalescedEvents?.() ?? []
    for (const ev of batch.length ? batch : [e]) live.push(point(ev))
    const dt = Math.max(e.timeStamp - last.t, 8)
    sound?.move((Math.hypot(e.clientX - last.x, e.clientY - last.y) / dt) * 1000)
    last = { x: e.clientX, y: e.clientY, t: e.timeStamp }
    extend()
  })
  const end = () => {
    if (!live) return
    sound?.stop()
    if (live.length > 1) strokes.push(live)
    live = null
    livePiece = null
    // Drop the oldest strokes once the page holds too much ink.
    while (strokes.reduce((n, s) => n + s.length, 0) > MAX_POINTS) strokes.shift()
    save(strokes)
    redraw()
  }
  canvas.addEventListener('pointerup', end)
  canvas.addEventListener('pointercancel', end)

  new ResizeObserver(size).observe(sheet)
  onTool(() => (sized ? redraw() : size()))

  return {
    get isEmpty() {
      return strokes.length === 0
    },
    /** Drops the strokes but leaves the ink showing, for the sponge to rub out. */
    forget() {
      strokes = []
      save(strokes)
    },
    /** Rubs the ink out around a point on the sheet. */
    scrub(x: number, y: number, radius: number) {
      const soft = ctx.createRadialGradient(x, y, radius * 0.4, x, y, radius)
      soft.addColorStop(0, '#000')
      soft.addColorStop(1, 'transparent')
      ctx.save()
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = soft
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
      ctx.restore()
    },
    clear() {
      strokes = []
      save(strokes)
      redraw()
    },
    redraw,
  }
}

function load(): Stroke[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Stroke[]
  } catch {
    return []
  }
}

function save(strokes: Stroke[]) {
  try {
    const rounded = strokes.map((s) => s.map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]))
    localStorage.setItem(KEY, JSON.stringify(rounded))
  } catch {
    /* too big or private mode: the doodle stays for this visit */
  }
}
