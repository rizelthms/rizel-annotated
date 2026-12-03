import { currentTool } from './tools'

interface Stamp {
  /** Position as a fraction of the sheet, so stamps survive a resize. */
  x: number
  y: number
  tilt: number
  word: string
}

// A few verdicts from code review, plus a rare pink one.
const WORDS = ['LGTM', 'SHIP IT', 'NICE!', 'TOP PICK', 'APPROVED']
const DIVA = 'CERTIFIED DIVA'
const DIVA_ODDS = 0.25
const KEY = 'annotated:stamps'
export const MAX_STAMPS = 40

/**
 * The rubber stamp: press anywhere on the CV to leave your verdict on it.
 * Up to 40 stamps stay between visits, the oldest making way for new ones.
 * `onStamp` hears each one land, `onCount` each new stamp and each wipe, and
 * `onFull` the one that fills the CV up.
 */
export function setupStamp({
  onStamp,
  onCount,
  onFull,
}: {
  onStamp: () => void
  onCount: (n: number) => void
  onFull: () => void
}) {
  const sheet = document.querySelector<HTMLElement>('.sheet')!
  const layer = document.createElement('div')
  layer.className = 'stamp-layer'
  layer.setAttribute('aria-hidden', 'true')
  sheet.append(layer)

  let stamps: Stamp[] = load()
  let next = stamps.length

  const draw = (s: Stamp, fresh = false) => {
    const el = document.createElement('span')
    el.className = `stamp${s.word === DIVA ? ' stamp--diva' : ''}${fresh ? ' is-fresh' : ''}`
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
      word: Math.random() < DIVA_ODDS ? DIVA : WORDS[next++ % WORDS.length],
    }
    const filling = stamps.length === MAX_STAMPS - 1
    stamps.push(stamp)
    draw(stamp, true)
    if (stamps.length > MAX_STAMPS) {
      stamps.shift()
      layer.firstElementChild?.remove()
    }
    save(stamps)
    onStamp()
    onCount(stamps.length)
    if (filling) onFull()
  })

  return {
    clear() {
      stamps = []
      layer.replaceChildren()
      save(stamps)
      onCount(0)
    },
    /** The stamps on the page right now, for the wiper to scrub. */
    elements() {
      return [...layer.children] as HTMLElement[]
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
