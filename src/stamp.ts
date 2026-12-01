import { currentTool } from './tools'

interface Stamp {
  /** Position as a fraction of the sheet, so stamps survive a resize. */
  x: number
  y: number
  tilt: number
  word: string
}

// A few verdicts from code review, one in Hindi (well done!) and one in Arabic (congratulations!).
const WORDS = ['LGTM', 'SHABASH!', 'SHIP IT', 'MABROOK!', 'APPROVED']
const KEY = 'annotated:stamps'
const MAX = 40

/** The rubber stamp: press anywhere on the CV to leave your verdict on it. */
export function setupStamp(onStamp?: (word: string) => void) {
  const sheet = document.querySelector<HTMLElement>('.sheet')!
  const layer = document.createElement('div')
  layer.className = 'stamp-layer'
  layer.setAttribute('aria-hidden', 'true')
  sheet.append(layer)

  let stamps: Stamp[] = load()
  let next = stamps.length

  const draw = (s: Stamp, fresh = false) => {
    const el = document.createElement('span')
    el.className = `stamp${fresh ? ' is-fresh' : ''}`
    el.textContent = s.word
    el.style.left = `${s.x * 100}%`
    el.style.top = `${s.y * 100}%`
    el.style.setProperty('--tilt', `${s.tilt}deg`)
    layer.append(el)
  }
  stamps.forEach((s) => draw(s))

  sheet.addEventListener('pointerdown', (e) => {
    if (currentTool() !== 'stamp' || e.button !== 0) return
    e.preventDefault()
    const r = sheet.getBoundingClientRect()
    const stamp: Stamp = {
      x: (e.clientX - r.left) / r.width,
      y: (e.clientY - r.top) / r.height,
      tilt: Math.round(Math.random() * 28 - 14),
      word: WORDS[next++ % WORDS.length],
    }
    stamps = [...stamps, stamp].slice(-MAX)
    if (layer.children.length >= MAX) layer.firstElementChild?.remove()
    draw(stamp, true)
    save(stamps)
    onStamp?.(stamp.word)
  })

  return {
    clear() {
      stamps = []
      layer.replaceChildren()
      save(stamps)
    },
    get count() {
      return stamps.length
    },
  }
}

function load(): Stamp[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Stamp[]
  } catch {
    return []
  }
}

function save(stamps: Stamp[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(stamps))
  } catch {
    /* kept for this visit only */
  }
}
