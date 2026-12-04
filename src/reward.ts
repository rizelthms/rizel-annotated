/**
 * The reward for reading every story. A corner of the last note folds itself
 * into a paper plane, which loops the loop once and glides down to the
 * postcard at the bottom of the page. It lands on the card's top edge and
 * the card turns over to show its back. With reduced motion there is no
 * flight: the plane is simply resting on the turned-over card.
 */
import { courseAt, heading, type Course, type Leg, type Pt } from './flight'
import { cardTurn, whoosh } from './sounds'

/* Drawn nose-right on a 64 by 40 sheet: the top wing, the folded keel under
   it, the centre crease, and a couple of the note's ruled lines on the wing. */
const PLANE = `<svg viewBox="0 0 64 40" aria-hidden="true">
  <path class="plane__keel" d="M22 21 62 19 15 35Z"/>
  <path class="plane__wing" d="M3 5 62 19 22 21Z"/>
  <path class="plane__rule" d="M14 10.5 44 16.4M10 14 32 18.7"/>
  <path class="plane__crease" d="M22 21 62 19"/>
  <path class="plane__hi" d="M9 8.4 36 14.6"/>
</svg>`

/* How long each part of the flight takes, in ms. */
const SETTLE = 700 // let the note slide in first
const FOLD = 650
const TIMES: Record<Leg, number> = { climb: 900, loop: 1500, glide: 2300 }
const LEGS: Leg[] = ['climb', 'loop', 'glide']
const TRAIL_MS = 420
/** How far above the card's edge the plane's middle sits once it lands (matches --perch in reward.css). */
const PERCH = 14

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const easeOut = (t: number) => 1 - (1 - t) ** 2
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

let flown = false

export function flyPaperPlane({ onLanded }: { onLanded: () => void }) {
  if (flown) return
  flown = true
  const card = document.querySelector<HTMLButtonElement>('[data-postcard]')
  const wrap = card?.closest<HTMLElement>('.postcard-wrap')
  if (!card || !wrap) return onLanded()

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    park(wrap)
    turnOver(card, false)
    return onLanded()
  }
  void fly(card, wrap).then(onLanded)
}

/** Leave the plane resting on the postcard's top edge. Purely decoration. */
function park(wrap: HTMLElement) {
  const plane = document.createElement('span')
  plane.className = 'plane plane--parked'
  plane.innerHTML = PLANE
  wrap.append(plane)
}

function turnOver(card: HTMLButtonElement, loud: boolean) {
  if (card.getAttribute('aria-pressed') === 'true') return
  if (loud) cardTurn()
  card.click() // setupPostcard writes the P.S. as it turns
}

/** Where the plane leaves from: the top corner of the open note, or the middle of the screen. */
function launchPoint(): Pt {
  const paper = document.querySelector<HTMLElement>('.note:not([hidden]) .note__paper')
  if (!paper) return { x: innerWidth / 2, y: innerHeight / 3 }
  const r = paper.getBoundingClientRect()
  return {
    x: r.left + Math.min(r.width * 0.2, 90),
    y: Math.min(Math.max(r.top + 40, 70), innerHeight - 70),
  }
}

/** On phones, and wherever the note covers the postcard, put the note away for the landing. */
function clearTheWay(card: HTMLElement) {
  const note = document.querySelector<HTMLElement>('.note:not([hidden])')
  if (!note) return
  const n = note.getBoundingClientRect()
  const c = card.getBoundingClientRect()
  if (n.left < c.right && n.right > c.left) {
    document.querySelector<HTMLButtonElement>('[data-action="close-note"]')?.click()
  }
}

async function fly(card: HTMLButtonElement, wrap: HTMLElement) {
  await wait(SETTLE)
  const start = launchPoint()

  // A scrap of the note folds up into a dart...
  const scrap = document.createElement('span')
  scrap.className = 'plane-scrap'
  scrap.style.translate = `${start.x}px ${start.y}px`
  document.body.append(scrap)
  await scrap.animate(
    [
      { rotate: '-6deg', scale: '1', clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' },
      { rotate: '8deg', scale: '0.85 0.7', clipPath: 'polygon(0 0, 100% 38%, 100% 62%, 0 100%)', offset: 0.55 },
      { rotate: '0deg', scale: '0.7 0.45', clipPath: 'polygon(0 10%, 100% 50%, 100% 50%, 0 90%)', opacity: 0.4 },
    ],
    { duration: FOLD, easing: 'cubic-bezier(0.5, 0, 0.3, 1)', fill: 'forwards' },
  ).finished
  scrap.remove()

  // ...and the dart takes off.
  const plane = document.createElement('span')
  plane.className = 'plane plane--flying'
  plane.innerHTML = PLANE
  const trail = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  trail.classList.add('plane-trail')
  trail.setAttribute('aria-hidden', 'true')
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  trail.append(line)
  document.body.append(trail, plane)

  const radius = Math.max(70, Math.min(innerWidth, innerHeight) * 0.2)
  const course: Course = {
    start,
    centre: { x: innerWidth / 2, y: Math.min(innerHeight * 0.42, innerHeight - radius * 2.1) },
    radius,
    end: start, // set when the glide begins
  }

  // The glide scrolls the page down to the card as the plane comes in.
  let scroll = { from: scrollY, to: scrollY, driving: false }
  const letGo = () => (scroll.driving = false)
  const hands = ['wheel', 'touchstart', 'keydown'] as const
  hands.forEach((e) => addEventListener(e, letGo, { passive: true }))

  const air = whoosh()
  const points: { x: number; y: number; at: number }[] = []
  let flip = 1

  for (const leg of LEGS) {
    if (leg === 'glide') {
      clearTheWay(card)
      const c = card.getBoundingClientRect()
      const top = c.top + scrollY
      const most = document.documentElement.scrollHeight - innerHeight
      scroll = { from: scrollY, to: Math.max(0, Math.min(most, top + c.height / 2 - innerHeight * 0.55)), driving: true }
      course.end = { x: c.left + c.width * 0.3, y: top - scroll.to - PERCH }
    }
    let t = 0
    let last = performance.now()
    let prev = courseAt(course, leg, 0)
    while (t < 1) {
      const now = await new Promise<number>(requestAnimationFrame)
      // a hidden tab pauses the frames; pick up where it left off, not at the end
      t = Math.min(1, t + Math.min(50, now - last) / TIMES[leg])
      last = now

      let p: Pt
      if (leg === 'glide') {
        const e = easeOut(t)
        if (scroll.driving) scrollTo({ top: scroll.from + (scroll.to - scroll.from) * easeInOut(t), behavior: 'instant' })
        else {
          // the visitor took over the scrolling: aim for wherever the card is now
          const c = card.getBoundingClientRect()
          course.end = { x: c.left + c.width * 0.3, y: c.top - PERCH }
        }
        p = courseAt(course, leg, e)
      } else p = courseAt(course, leg, t)

      const angle = heading(prev, p)
      // Upside down is fine in the loop; elsewhere a plane flying left turns round.
      if (leg !== 'loop') flip = Math.cos(angle) < 0 ? -1 : 1
      const bank = leg === 'glide' ? Math.sin(t * Math.PI * 3) * 0.08 * (1 - t) : 0
      const nose = leg === 'glide' && t > 0.85 ? angle * (1 - (t - 0.85) / 0.15) : angle
      plane.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${nose + bank}rad) scale(1, ${flip})`
      air.move(Math.hypot(p.x - prev.x, p.y - prev.y) * 60)
      prev = p

      points.push({ ...p, at: now })
      while (points.length && now - points[0].at > TRAIL_MS) points.shift()
      line.setAttribute('d', points.map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(''))
    }
  }

  air.stop()
  hands.forEach((e) => removeEventListener(e, letGo))
  trail.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => trail.remove())

  // Touch down: hand over to a plane resting on the card's edge, then turn the card.
  plane.remove()
  park(wrap)
  turnOver(card, true)
}
