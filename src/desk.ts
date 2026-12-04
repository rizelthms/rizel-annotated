/**
 * The desk: scraps, sticky notes and objects you can pick up and move.
 * Dragging tilts things with your hand's speed and drops them back to rest;
 * a tap on a desk prop opens the story it belongs to.
 */
import { AVATAR_WAVE } from './avatar'
import { tr } from './i18n'

interface DragOptions {
  onTap?: () => void
}

let topZ = 10

const FRICTION = 0.92
const BOUNCE = 0.55

export function makeDraggable(el: HTMLElement, { onTap }: DragOptions = {}) {
  let x = 0
  let y = 0
  let spin = 0
  let start: { px: number; py: number; x: number; y: number; t: number; lastX: number } | null = null
  let moved = false
  let flight = 0
  // Recent pointer samples, used to work out the throw velocity on release.
  let samples: { x: number; y: number; t: number }[] = []
  const rest = getComputedStyle(el).getPropertyValue('--rest').trim() || '0deg'

  const place = (tilt = 0) => {
    el.style.translate = `${x}px ${y}px`
    el.style.rotate = `calc(${rest} + ${tilt + spin}deg)`
  }

  /** Let a thrown object slide on with friction, bouncing off the screen edges. */
  const glide = (vx: number, vy: number) => {
    let last = performance.now()
    el.classList.add('is-flying')
    const step = (now: number) => {
      const dt = Math.min(32, now - last) / 16
      last = now
      x += vx * dt
      y += vy * dt
      spin += vx * 0.25 * dt
      const r = el.getBoundingClientRect()
      if (r.left < 0 && vx < 0) vx = -vx * BOUNCE
      if (r.right > innerWidth && vx > 0) vx = -vx * BOUNCE
      if (r.top < 0 && vy < 0) vy = -vy * BOUNCE
      if (r.bottom > innerHeight && vy > 0) vy = -vy * BOUNCE
      vx *= Math.pow(FRICTION, dt)
      vy *= Math.pow(FRICTION, dt)
      place(0)
      if (Math.hypot(vx, vy) > 0.25) flight = requestAnimationFrame(step)
      else el.classList.remove('is-flying')
    }
    flight = requestAnimationFrame(step)
  }

  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    cancelAnimationFrame(flight)
    el.classList.remove('is-flying')
    start = { px: e.clientX, py: e.clientY, x, y, t: performance.now(), lastX: e.clientX }
    samples = []
    moved = false
    el.setPointerCapture(e.pointerId)
    el.style.zIndex = String(++topZ)
    el.classList.add('is-held')
  })

  el.addEventListener('pointermove', (e) => {
    if (!start) return
    const dx = e.clientX - start.px
    const dy = e.clientY - start.py
    if (!moved && Math.hypot(dx, dy) < 5) return
    moved = true
    x = start.x + dx
    y = start.y + dy
    samples.push({ x: e.clientX, y: e.clientY, t: performance.now() })
    if (samples.length > 5) samples.shift()
    const velocity = e.clientX - start.lastX
    start.lastX = e.clientX
    place(Math.max(-14, Math.min(14, velocity * 0.9)))
  })

  const drop = () => {
    if (!start) return
    start = null
    el.classList.remove('is-held')
    place(0)
    if (!moved) return onTap?.()
    const first = samples[0]
    const last = samples[samples.length - 1]
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!first || !last || last.t === first.t || reduce || performance.now() - last.t > 80) return
    // px per ms, scaled to px per 16 ms frame
    const vx = ((last.x - first.x) / (last.t - first.t)) * 16
    const vy = ((last.y - first.y) / (last.t - first.t)) * 16
    if (Math.hypot(vx, vy) > 4) glide(vx, vy)
  }
  el.addEventListener('pointerup', drop)
  el.addEventListener('pointercancel', drop)
  // Let touch users scroll past scraps; dragging starts on a deliberate press.
  el.style.touchAction = 'none'
}

/** Line each prop up with the CV line it belongs to, in the desk margin. */
export function placeProps(props: HTMLElement[], markFor: (id: string) => HTMLElement | undefined) {
  const desk = document.querySelector<HTMLElement>('.desk')!
  const layout = () => {
    if (!props[0]?.offsetParent) return // the desk margin is hidden on narrow screens
    // Measure everything first, then move: interleaving the two forces a layout per prop.
    const deskTop = desk.getBoundingClientRect().top
    const tops = props.map((prop) => {
      // A prop sits beside the story it opens, or beside the line named in data-prop-at.
      const mark = markFor(prop.dataset.propAt ?? prop.dataset.propFor!)
      return mark ? mark.getBoundingClientRect().top - deskTop : null
    })
    props.forEach((prop, i) => {
      if (tops[i] === null) return
      prop.style.top = `${Math.round(tops[i]! - 30)}px`
      prop.dataset.side ||= i % 2 ? 'right' : 'left'
    })
  }
  layout()
  let queued = 0
  addEventListener('resize', () => {
    cancelAnimationFrame(queued)
    queued = requestAnimationFrame(layout)
  })
  document.fonts?.ready.then(layout)
}

export function setupPostcard(onCopy: (text: string) => void, summary: () => string) {
  const card = document.querySelector<HTMLButtonElement>('[data-postcard]')!
  const visit = card.querySelector<HTMLElement>('[data-visit]')!
  card.querySelector<HTMLElement>('[data-avatar]')!.innerHTML = AVATAR_WAVE
  card.addEventListener('click', () => {
    const flipped = card.getAttribute('aria-pressed') !== 'true'
    // Written fresh each time it's turned over: a P.S. about this visit.
    if (flipped) visit.textContent = summary()
    card.setAttribute('aria-pressed', String(flipped))
  })
  document.querySelector('[data-action="copy-email"]')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('rizel.a@icloud.com')
      onCopy(tr('Copied rizel.a@icloud.com', 'rizel.a@icloud.com gekopieerd'))
    } catch {
      onCopy('rizel.a@icloud.com')
    }
  })
}
