/**
 * A cute cursor: a wobbling pink sparkle with a soft ring that trails behind,
 * grows over anything clickable and leaves a little glitter as it moves.
 * Mouse and trackpad only; touch screens and text fields keep the normal one.
 */
const CLICKABLE = 'a, button, label, summary, select, [data-drag], .mark'
const TYPING = 'input, textarea, [contenteditable="true"]'
const TRAIL_EVERY = 46 // px of travel between glitter specks
const MAX_SPECKS = 24

// a span around the svg, because Chromium only wobbles HTML boxes on the GPU
const SPARKLE = `<span class="cursor__icon cursor__icon--sparkle"><svg viewBox="0 0 24 24"><path d="M12 1.5c.9 5.4 3.6 8.1 9 9-5.4.9-8.1 3.6-9 9-.9-5.4-3.6-8.1-9-9 5.4-.9 8.1-3.6 9-9Z" fill="var(--marker)" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/><circle cx="9.5" cy="8.5" r="1.3" fill="#fff" opacity=".85"/></svg></span>`
const STAMP = `<svg class="cursor__icon cursor__icon--stamp" viewBox="0 0 24 24"><rect x="9" y="1" width="6" height="9" rx="3" fill="#1d1b22"/><rect x="4.5" y="10" width="15" height="6" rx="1.5" fill="#1d1b22"/><rect x="3.5" y="18" width="17" height="4" rx="1" fill="var(--marker)"/></svg>`
const PEN = `<svg class="cursor__icon cursor__icon--pen" viewBox="0 0 24 24"><path d="M2 22l1.6-6L17 2.6l4.4 4.4L8 20.4z" fill="#1d1b22"/><path d="M2 22l1.6-6 4.4 4.4z" fill="var(--marker)"/></svg>`

export function setupCursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

  const root = document.createElement('div')
  root.className = 'cursor'
  root.setAttribute('aria-hidden', 'true')
  root.innerHTML = `<span class="cursor__ring"></span><span class="cursor__dot">${SPARKLE}${STAMP}${PEN}</span>`
  document.body.append(root)
  document.documentElement.classList.add('has-cursor')

  const dot = root.querySelector<HTMLElement>('.cursor__dot')!
  const ring = root.querySelector<HTMLElement>('.cursor__ring')!
  let x = -100
  let y = -100
  let rx = x
  let ry = y
  let travelled = 0
  let raf = 0
  let over: Element | null = null

  const follow = () => {
    rx += (x - rx) * 0.2
    ry += (y - ry) * 0.2
    ring.style.translate = `${rx}px ${ry}px`
    raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.3 ? requestAnimationFrame(follow) : 0
  }

  const speck = (px: number, py: number, burst = false) => {
    if (calm || root.childElementCount > MAX_SPECKS + 2) return
    const s = document.createElement('span')
    s.className = `cursor__speck${Math.random() < 0.35 ? ' is-gold' : ''}`
    s.style.translate = `${px}px ${py}px`
    const angle = Math.random() * Math.PI * 2
    const reach = burst ? 18 + Math.random() * 16 : 6
    s.style.setProperty('--dx', `${Math.cos(angle) * reach}px`)
    s.style.setProperty('--dy', `${Math.sin(angle) * reach + (burst ? 0 : 14)}px`)
    s.addEventListener('animationend', () => s.remove())
    root.append(s)
  }

  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    const first = x < 0
    const step = first ? 0 : Math.hypot(e.clientX - x, e.clientY - y)
    x = e.clientX
    y = e.clientY
    if (first) {
      rx = x
      ry = y
      ring.style.translate = `${rx}px ${ry}px`
    }
    dot.style.translate = `${x}px ${y}px`
    root.classList.remove('is-away')

    // Only look up what's under the pointer when that changes, not on every pixel of travel.
    const target = e.target as Element
    if (target !== over) {
      over = target
      const typing = !!target.closest(TYPING)
      root.classList.toggle('is-typing', typing)
      root.classList.toggle('is-hover', !typing && !!target.closest(CLICKABLE))
      root.classList.toggle('is-grab', !!target.closest('[data-drag]'))
    }

    travelled += step
    if (travelled > TRAIL_EVERY && step < 200) {
      travelled = 0
      speck(x, y)
    }
    if (!raf) raf = requestAnimationFrame(follow)
  })
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return
    root.classList.add('is-down')
    for (let i = 0; i < 5; i++) speck(e.clientX, e.clientY, true)
  })
  document.addEventListener('pointerup', () => root.classList.remove('is-down'))
  document.documentElement.addEventListener('pointerleave', () => root.classList.add('is-away'))
}
