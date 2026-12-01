import { sounds } from './sound'

const KEY = 'annotated:opened'

/**
 * The envelope: on a visitor's first page view of a session the CV arrives
 * sealed. Opening it lifts the flap, slides the letter out and clears the desk.
 * Built in JS so visitors without it, or who prefer less motion, go straight in.
 */
export function playIntro(onDone: () => void = () => {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce || sessionStorage.getItem(KEY) || location.hash) return onDone()

  const scene = document.createElement('div')
  scene.className = 'intro'
  scene.innerHTML = `
    <button type="button" class="envelope" aria-label="Open the envelope">
      <span class="envelope__back"></span>
      <span class="envelope__letter">
        <span class="envelope__letter-name">Rizel Thomas</span>
        <span class="envelope__letter-line"></span><span class="envelope__letter-line"></span><span class="envelope__letter-line short"></span>
      </span>
      <span class="envelope__pocket">
        <span class="envelope__to">To: whoever’s hiring</span>
        <span class="envelope__from">CV enclosed · handle with curiosity</span>
        <span class="envelope__stamp" aria-hidden="true">RT</span>
        <span class="envelope__postmark" aria-hidden="true">AMSTERDAM · 2026</span>
      </span>
      <span class="envelope__flap"></span>
      <span class="envelope__seal" aria-hidden="true">R</span>
    </button>
    <p class="intro__hint">click to open · <button type="button" class="intro__skip">skip</button></p>`
  document.body.append(scene)
  document.documentElement.classList.add('is-sealed')

  const envelope = scene.querySelector<HTMLButtonElement>('.envelope')!
  let opened = false
  const finish = () => {
    scene.remove()
    document.documentElement.classList.remove('is-sealed')
    onDone()
  }
  const open = (fast = false) => {
    if (opened) return
    opened = true
    sessionStorage.setItem(KEY, '1')
    if (fast) return finish()
    sounds.pop()
    scene.classList.add('is-open')
    window.setTimeout(() => scene.classList.add('is-leaving'), 1100)
    window.setTimeout(finish, 1700)
  }

  envelope.addEventListener('click', () => open())
  scene.querySelector('.intro__skip')!.addEventListener('click', () => open(true))
  document.addEventListener('keydown', function esc(e) {
    if (e.key !== 'Escape') return
    document.removeEventListener('keydown', esc)
    open(true)
  })
  envelope.focus({ preventScroll: true })
}
