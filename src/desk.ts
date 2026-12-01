/**
 * The desk: scraps, sticky notes and objects you can pick up and move.
 * Dragging tilts things with your hand's speed and drops them back to rest;
 * a tap on a desk prop opens the story it belongs to.
 */

interface DragOptions {
  onTap?: () => void
}

let topZ = 10

export function makeDraggable(el: HTMLElement, { onTap }: DragOptions = {}) {
  let x = 0
  let y = 0
  let start: { px: number; py: number; x: number; y: number; t: number; lastX: number } | null = null
  let moved = false
  const rest = getComputedStyle(el).getPropertyValue('--rest').trim() || '0deg'

  const place = (tilt = 0) => {
    el.style.translate = `${x}px ${y}px`
    el.style.rotate = `calc(${rest} + ${tilt}deg)`
  }

  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    start = { px: e.clientX, py: e.clientY, x, y, t: performance.now(), lastX: e.clientX }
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
    const velocity = e.clientX - start.lastX
    start.lastX = e.clientX
    place(Math.max(-14, Math.min(14, velocity * 0.9)))
  })

  const drop = () => {
    if (!start) return
    start = null
    el.classList.remove('is-held')
    place(0)
    if (!moved) onTap?.()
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
    const deskTop = desk.getBoundingClientRect().top + scrollY
    props.forEach((prop, i) => {
      const mark = markFor(prop.dataset.propFor!)
      if (!mark) return
      const top = mark.getBoundingClientRect().top + scrollY - deskTop
      prop.style.top = `${Math.round(top - 30)}px`
      prop.dataset.side = i % 2 ? 'right' : 'left'
    })
  }
  layout()
  addEventListener('resize', layout)
  document.fonts?.ready.then(layout)
}

export function setupPostcard(onCopy: (text: string) => void) {
  const card = document.querySelector<HTMLButtonElement>('[data-postcard]')!
  card.addEventListener('click', () => {
    const flipped = card.getAttribute('aria-pressed') !== 'true'
    card.setAttribute('aria-pressed', String(flipped))
  })
  document.querySelector('[data-action="copy-email"]')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('rizel.a@icloud.com')
      onCopy('Copied rizel.a@icloud.com')
    } catch {
      onCopy('rizel.a@icloud.com')
    }
  })
}
