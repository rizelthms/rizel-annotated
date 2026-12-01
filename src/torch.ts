import { inks } from './ink'
import { MEHNDI } from './mehndi'
import { onTool } from './tools'

const RADIUS = 140
const KEY = 'annotated:inks'

/**
 * The UV torch: darkens the desk except for a violet circle under the
 * pointer, and reveals the invisible-ink notes that fall inside it.
 */
export function setupTorch(onFound: (found: number, total: number) => void) {
  const root = document.documentElement
  const sheet = document.querySelector<HTMLElement>('.sheet')!
  const layer = document.createElement('div')
  layer.className = 'ink-layer'
  layer.setAttribute('aria-hidden', 'true')
  sheet.append(layer)
  for (const corner of ['tl', 'br']) {
    const art = document.createElement('div')
    art.className = `ink-art ink-art--${corner}`
    art.innerHTML = MEHNDI
    layer.append(art)
  }

  const dark = document.createElement('div')
  dark.className = 'uv'
  dark.setAttribute('aria-hidden', 'true')
  document.body.append(dark)

  const notes = inks.map((ink, i) => {
    const el = document.createElement('p')
    el.className = 'ink'
    el.textContent = ink.text
    el.style.setProperty('--tilt', `${(i % 3) - 1.5}deg`)
    layer.append(el)
    return { el, near: ink.near }
  })

  const found = new Set<number>(JSON.parse(localStorage.getItem(KEY) ?? '[]') as number[])
  const report = () => onFound(found.size, notes.length)

  const layout = () => {
    const sheetTop = sheet.getBoundingClientRect().top
    for (const n of notes) {
      const anchor = sheet.querySelector(n.near)
      if (!anchor) continue
      n.el.style.top = `${Math.round(anchor.getBoundingClientRect().top - sheetTop)}px`
    }
  }

  let x = innerWidth / 2
  let y = innerHeight / 2
  let frame = 0
  const paint = () => {
    frame = 0
    root.style.setProperty('--tx', `${x}px`)
    root.style.setProperty('--ty', `${y}px`)
    const r = layer.getBoundingClientRect()
    layer.style.setProperty('--lx', `${x - r.left}px`)
    layer.style.setProperty('--ly', `${y - r.top}px`)
    notes.forEach((n, i) => {
      if (found.has(i)) return
      const b = n.el.getBoundingClientRect()
      if (Math.hypot(b.left + b.width / 2 - x, b.top + b.height / 2 - y) < RADIUS) {
        found.add(i)
        n.el.classList.add('is-found')
        try {
          localStorage.setItem(KEY, JSON.stringify([...found]))
        } catch {
          /* still counted for this visit */
        }
        report()
      }
    })
  }
  const track = (e: PointerEvent) => {
    x = e.clientX
    y = e.clientY
    if (!frame) frame = requestAnimationFrame(paint)
  }

  onTool((tool) => {
    if (tool === 'torch') {
      layout()
      addEventListener('pointermove', track)
      addEventListener('scroll', paint, { passive: true })
      paint()
      report()
    } else {
      removeEventListener('pointermove', track)
      removeEventListener('scroll', paint)
    }
  })
  addEventListener('resize', layout)
  report()
  return { found: () => found.size, total: notes.length }
}
