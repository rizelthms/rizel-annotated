import { currentTool, onTool } from './tools'

/** A stroke is a list of points as fractions of the sheet's size. */
type Stroke = [x: number, y: number][]

const KEY = 'annotated:doodles'
const MAX_POINTS = 6000

/** The pen: doodle straight onto the CV. Strokes are kept between visits. */
export function setupPen(onStroke?: () => void) {
  const sheet = document.querySelector<HTMLElement>('.sheet')!
  const canvas = document.createElement('canvas')
  canvas.className = 'pen-layer'
  canvas.setAttribute('aria-hidden', 'true')
  sheet.append(canvas)
  const ctx = canvas.getContext('2d')!

  let strokes: Stroke[] = load()
  let live: Stroke | null = null

  const ink = () => getComputedStyle(document.documentElement).getPropertyValue('--pen').trim() || '#2b2a8c'

  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    canvas.width = Math.round(sheet.clientWidth * dpr)
    canvas.height = Math.round(sheet.clientHeight * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    redraw()
  }

  const line = (stroke: Stroke) => {
    if (stroke.length < 2) return
    const w = sheet.clientWidth
    const h = sheet.clientHeight
    ctx.beginPath()
    ctx.moveTo(stroke[0][0] * w, stroke[0][1] * h)
    // Smooth through midpoints so fast strokes don't look polygonal.
    for (let i = 1; i < stroke.length - 1; i++) {
      const mx = ((stroke[i][0] + stroke[i + 1][0]) / 2) * w
      const my = ((stroke[i][1] + stroke[i + 1][1]) / 2) * h
      ctx.quadraticCurveTo(stroke[i][0] * w, stroke[i][1] * h, mx, my)
    }
    const last = stroke[stroke.length - 1]
    ctx.lineTo(last[0] * w, last[1] * h)
    ctx.stroke()
  }

  function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.strokeStyle = ink()
    ctx.lineWidth = 2.2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    strokes.forEach(line)
    if (live) line(live)
  }

  const point = (e: PointerEvent): [number, number] => {
    const r = sheet.getBoundingClientRect()
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (currentTool() !== 'pen' || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    live = [point(e)]
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!live) return
    const batch = e.getCoalescedEvents?.() ?? []
    for (const ev of batch.length ? batch : [e]) live.push(point(ev))
    redraw()
  })
  const end = () => {
    if (!live) return
    if (live.length > 1) {
      strokes.push(live)
      onStroke?.()
    }
    live = null
    // Drop the oldest strokes once the page holds too much ink.
    while (strokes.reduce((n, s) => n + s.length, 0) > MAX_POINTS) strokes.shift()
    save(strokes)
    redraw()
  }
  canvas.addEventListener('pointerup', end)
  canvas.addEventListener('pointercancel', end)

  new ResizeObserver(size).observe(sheet)
  onTool(() => redraw())

  return {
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
