/**
 * The sponge in the pencil case: a hand reaches in and scrubs the CV in soapy
 * circles. Stamps smear and ink rubs out as the sponge gets to them, lather
 * and bubbles trail behind it, and the clean sheet sparkles at the end.
 */
import { tr } from './i18n'
import { setTool } from './tools'
import { planScrub, type Point } from './scrub-path'
import { bubble, lather } from './suds'
import { sparkle } from './sparkle'
import { HAND, SPONGE, VIEW } from './wipe-hand'
import type { Toast } from './toast'
import { squeaky, swish } from './sounds'

interface Stamps {
  elements(): HTMLElement[]
  clear(): void
}
interface Pen {
  readonly isEmpty: boolean
  forget(): void
  scrub(x: number, y: number, radius: number): void
  clear(): void
}

/** Returns what the sponge button (and key 3) does. */
export function setupWiper({ stamps, pen, say }: { stamps: Stamps; pen: Pen; say: Toast }) {
  let busy = false
  return () => {
    if (busy) return
    const marks = stamps.elements()
    const inky = !pen.isEmpty
    if (!marks.length && !inky)
      return say(tr('Nothing to wipe yet. Stamp or doodle on my CV first!', 'Nog niks om weg te poetsen. Stempel of krabbel eerst op mijn cv!'), { doodle: 'sponge' })

    busy = true
    // Put the tool down and let go of the ink in one go; what's on screen is the sponge's now.
    setTool('hand')
    pen.forget()
    scrubAway(marks, inky ? pen.scrub : null).then(() => {
      stamps.clear()
      pen.clear()
      busy = false
      squeaky()
      say(tr('Squeaky clean!', 'Brandschoon!'), { doodle: 'sparkles' })
    })
  }
}

/** The part of the sheet on screen. */
function visiblePart(sheet: HTMLElement) {
  const box = sheet.getBoundingClientRect()
  const top = Math.max(box.top, 0)
  return new DOMRect(box.left, top, box.width, Math.min(box.bottom, innerHeight) - top)
}

const centre = (el: HTMLElement): Point => {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

function smear(el: HTMLElement, delay: number) {
  el.animate(
    [
      { opacity: 0.82, filter: 'blur(0)', transform: 'none' },
      { opacity: 0.35, filter: 'blur(2px)', transform: 'scaleX(1.25) skewX(-12deg)', offset: 0.45 },
      { opacity: 0, filter: 'blur(6px)', transform: 'scaleX(1.6) skewX(-20deg)' },
    ],
    { duration: 420, delay, easing: 'ease-out', fill: 'forwards' },
  )
}

type Scrub = (x: number, y: number, radius: number) => void

async function scrubAway(stamps: HTMLElement[], scrub: Scrub | null) {
  const sheet = document.querySelector<HTMLElement>('.sheet')!
  const page = sheet.getBoundingClientRect()
  const area = visiblePart(sheet)

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    await Promise.all(stamps.map((el) => el.animate({ opacity: 0 }, { duration: 300, fill: 'forwards' }).finished))
    sparkle(area, true)
    return
  }

  const hand = document.createElement('div')
  hand.className = 'wiper'
  hand.innerHTML = HAND
  hand.style.setProperty('--ox', String(SPONGE.x / VIEW.width))
  hand.style.setProperty('--oy', String(SPONGE.y / VIEW.width))
  const suds = document.createElement('div')
  suds.className = 'suds'
  document.body.append(suds, hand)

  const size = hand.offsetWidth
  const radius = (size * SPONGE.radius) / VIEW.width
  const plan = planScrub(
    { left: area.left + size * 0.22, right: area.right - size * 0.22, top: area.top + size * 0.16, bottom: area.bottom - size * 0.16 },
    { x: innerWidth + size * 0.4, y: innerHeight + size * 0.7 },
    // someone sitting just past the bottom right corner, reaching over the page
    { x: innerWidth + size * 1.2, y: innerHeight + size * 2.6 },
    size * 0.05,
  )
  stamps.forEach((el) => smear(el, plan.reach(centre(el), radius * 0.85)))

  const motion = hand.animate(plan.keyframes(), { duration: plan.duration })

  // Each frame, rub out the ink under the sponge and leave soap where it's been.
  let trail: Point | null = null
  let puffs = 0
  let was: { p: Point; t: number } | null = null
  const sound = swish()
  const frame = () => {
    const t = Number(motion.currentTime)
    if (t >= plan.from && t <= plan.to) {
      const p = plan.poseAt(t)
      if (was && t > was.t) sound.move((Math.hypot(p.x - was.p.x, p.y - was.p.y) / (t - was.t)) * 1000)
      was = { p, t }
      scrub?.(p.x - page.left, p.y - page.top, radius)
      if (!trail || Math.hypot(p.x - trail.x, p.y - trail.y) > size * 0.05) {
        trail = p
        const angle = Math.random() * Math.PI * 2
        const off = Math.random() * radius * 0.8
        const x = p.x + Math.cos(angle) * off
        const y = p.y + Math.sin(angle) * off * 0.7
        if (puffs++ % 4 === 0) bubble(suds, x, y, size * (0.05 + Math.random() * 0.06))
        else lather(suds, x, y, size * (0.08 + Math.random() * 0.08))
      }
    }
    else sound.move(0)
    if (motion.playState === 'running') requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)

  await motion.finished
  sound.stop()
  hand.remove()
  sparkle(area, false)
  setTimeout(() => suds.remove(), 2000) // the last of the lather is still fading
}
