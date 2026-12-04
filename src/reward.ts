/**
 * The reward for reading every story: the little pink numbers peel off the CV
 * like a sheet of stickers, fly down to the postcard and get stuck all over
 * its front. Then the card turns over to say thanks, and the numbers grow
 * back on the CV for the next read.
 */
import { thump } from './sounds'

// Where the stickers land on the card's front, in % of its width and height:
// two loose rows across the sky, and a few down the right under the stamp.
const SLOTS: [number, number][] = [
  [9, 13], [22, 9], [35, 15], [48, 8], [61, 14],
  [15, 30], [29, 33], [43, 28], [57, 32],
  [88, 55], [77, 66], [91, 77], [80, 88],
]

const STAGGER = 120
const FLIGHT = 1400

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const tilt = () => Math.round(Math.random() * 36 - 18)

/** Resolves once the open note is out of the card's way (or there is none). */
function noteClear(card: HTMLElement) {
  const covers = () => {
    const open = document.querySelector<HTMLElement>('.note.is-in')
    if (!open || !document.body.classList.contains('has-note')) return false
    // Under 1180px the note is a bottom sheet over everything; wider, it's a
    // panel on the right that only matters if the card reaches under it.
    if (!matchMedia('(min-width: 1180px)').matches) return true
    return open.getBoundingClientRect().left < card.getBoundingClientRect().right
  }
  return new Promise<void>((resolve) => {
    if (!covers()) return resolve()
    const watch = new MutationObserver(() => {
      if (covers()) return
      watch.disconnect()
      resolve()
    })
    watch.observe(document.body, { attributes: true, attributeFilter: ['class'] })
  })
}

/** Where a mark's little number (its ::after) sits, in the viewport. */
function numberAt(mark: HTMLElement) {
  const lines = mark.getClientRects()
  const line = lines[lines.length - 1] ?? mark.getBoundingClientRect()
  const fs = parseFloat(getComputedStyle(mark).fontSize) || 16
  const size = 0.58 * fs
  const width = size * 0.62 * (mark.dataset.n ?? '').length
  return { x: line.right - 0.12 * fs - width / 2, y: line.top + 0.2 * fs, size }
}

/** A point on the card's front in the viewport, following its slight tilt. */
function onCard(card: HTMLElement, [px, py]: [number, number]) {
  const r = card.getBoundingClientRect()
  const turn = ((parseFloat(getComputedStyle(card).rotate) || 0) * Math.PI) / 180
  const dx = (px / 100 - 0.5) * card.offsetWidth
  const dy = (py / 100 - 0.5) * card.offsetHeight
  return {
    x: r.left + r.width / 2 + dx * Math.cos(turn) - dy * Math.sin(turn),
    y: r.top + r.height / 2 + dx * Math.sin(turn) + dy * Math.cos(turn),
  }
}

function makeSticker(n: string, className: string) {
  const s = document.createElement('span')
  s.className = className
  s.textContent = n
  s.setAttribute('aria-hidden', 'true')
  return s
}

let running = false

export async function stickerSheet(marks: HTMLElement[]) {
  const card = document.querySelector<HTMLElement>('[data-postcard]')
  const front = card?.querySelector<HTMLElement>('.postcard__front')
  if (!card || !front || running) return
  running = true
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const numbered = marks.filter((m) => m.dataset.n).slice(0, SLOTS.length)

  // Give the last story a moment, and wait until the note isn't over the card.
  await sleep(1200)
  await noteClear(card)

  front.querySelectorAll('.pc-sticker').forEach((s) => s.remove())
  const turnBack = card.getAttribute('aria-pressed') === 'true'
  if (turnBack) card.click() // the stickers go on the front

  card.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' })

  const stick = (mark: HTMLElement, i: number, turn = tilt()) => {
    const s = makeSticker(mark.dataset.n!, 'pc-sticker')
    s.style.left = `${SLOTS[i][0]}%`
    s.style.top = `${SLOTS[i][1]}%`
    s.style.setProperty('--tilt', `${turn}deg`)
    front.append(s)
  }

  if (calm) {
    // No flying: the stickers are simply there, and the card turns over.
    numbered.forEach((mark, i) => stick(mark, i))
    thump()
    await sleep(1400)
  } else {
    // Stickers fly in page coordinates, so they find the card mid-scroll.
    const layer = document.createElement('div')
    layer.className = 'sticker-flight'
    document.body.append(layer)
    await sleep(250)

    const flights = numbered.map(async (mark, i) => {
      await sleep(i * STAGGER)
      const origin = layer.getBoundingClientRect()
      const from = numberAt(mark)
      const to = onCard(card, SLOTS[i])
      const x0 = from.x - origin.left
      const y0 = from.y - origin.top
      const x1 = to.x - origin.left
      const y1 = to.y - origin.top
      const lift = Math.min(180, Math.hypot(x1 - x0, y1 - y0) * 0.22)
      const sway = (i % 2 ? 1 : -1) * Math.min(90, lift * 0.6)
      const mx = (x0 + x1) / 2 + sway
      const my = (y0 + y1) / 2 - lift

      const s = makeSticker(mark.dataset.n!, 'sticker-flight__one')
      layer.append(s)
      const d = s.offsetWidth || 28
      const small = Math.max(0.3, (from.size * 1.25) / d)
      const end = tilt()
      mark.classList.add('is-peeled')

      await s.animate(
        [
          { transform: `translate(${x0}px, ${y0}px) scale(${small}) rotate(0deg)`, filter: 'drop-shadow(0 0 0 rgb(40 30 20 / 0))' },
          { transform: `translate(${x0 + 4}px, ${y0 - 16}px) scale(1.05) rotate(-16deg)`, filter: 'drop-shadow(0 6px 6px rgb(40 30 20 / 0.3))', offset: 0.16, easing: 'cubic-bezier(.4,0,.6,1)' },
          { transform: `translate(${mx}px, ${my}px) scale(1.3) rotate(${end / 2 + 12}deg)`, filter: 'drop-shadow(0 18px 14px rgb(40 30 20 / 0.28))', offset: 0.55, easing: 'cubic-bezier(.4,0,.8,.6)' },
          { transform: `translate(${x1}px, ${y1}px) scale(1.35) rotate(${end}deg)`, filter: 'drop-shadow(0 8px 8px rgb(40 30 20 / 0.3))', offset: 0.86, easing: 'cubic-bezier(.3,1.4,.6,1)' },
          { transform: `translate(${x1}px, ${y1}px) scale(1) rotate(${end}deg)`, filter: 'drop-shadow(0 1px 1px rgb(40 30 20 / 0.3))' },
        ],
        { duration: FLIGHT, fill: 'forwards' },
      ).finished
      // The card leans -1.5deg, so straighten by that much to keep the angle.
      stick(mark, i, end + 1.5)
      s.remove()
      if (i === numbered.length - 1) thump()
    })
    await Promise.all(flights)
    layer.remove()
    // A little bounce for the full sheet.
    card.animate([{ scale: 1 }, { scale: 1.035 }, { scale: 1 }], { duration: 420, easing: 'cubic-bezier(.3,1.5,.6,1)' })
    await sleep(900)
  }

  // Turn it over to the thank-you, and make sure it's in view.
  if (card.getAttribute('aria-pressed') !== 'true') card.click()
  card.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' })

  // Meanwhile the numbers grow back on the CV, one after another.
  numbered.forEach((mark, i) =>
    setTimeout(() => {
      mark.classList.remove('is-peeled')
      if (calm) return
      mark.classList.add('is-restuck')
      setTimeout(() => mark.classList.remove('is-restuck'), 600)
    }, calm ? 0 : 600 + i * 70),
  )
  running = false
}
