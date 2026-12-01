import { sounds } from './sound'

const KEY = 'annotated:opened'

// Three stamps for three places: a lotus, a dhow and a tulip.
const STAMPS = [
  {
    name: 'India',
    art: '<path d="M16 25c-5-3-7-8-6-14 4 2 6 6 6 14Zm0 0c5-3 7-8 6-14-4 2-6 6-6 14Zm0 0c-3-5-3-11 0-16 3 5 3 11 0 16ZM7 26c3 1 6 0 9-1-4-1-7-3-11-2 0 1 1 2 2 3Zm18 0c-3 1-6 0-9-1 4-1 7-3 11-2 0 1-1 2-2 3Z"/>',
  },
  {
    name: 'UAE',
    art: '<path d="M6 21h20l-3 4H9Z"/><path d="M15 20V6l-8 13Zm2 0V8c4 3 7 7 8 12Z" opacity=".8"/><path d="M4 27c3 1 5-1 8 0s5 1 8 0 5-1 8 0" fill="none" stroke="currentColor" stroke-width="1.2"/>',
  },
  {
    name: 'the Netherlands',
    art: '<path d="M10 9c2 2 4 2 6 0 2 2 4 2 6 0v6a6 6 0 0 1-12 0Z"/><path d="M16 21v7M16 25c-2-2-5-2-6-1 2 2 4 2 6 1Z" fill="none" stroke="currentColor" stroke-width="1.4"/>',
  },
]

const EASE = 'cubic-bezier(.2,.8,.2,1)'
const SPRING = 'cubic-bezier(.3,1.35,.5,1)'

/**
 * The envelope: on a visitor's first page view of a session the CV arrives
 * sealed. Opening it cracks the seal, lifts the flap, lets the letter rise and
 * then fills the screen with it as the envelope falls away.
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
        <span class="envelope__letter-hi">hi, come on in</span>
        <span class="envelope__letter-line"></span><span class="envelope__letter-line"></span><span class="envelope__letter-line short"></span>
      </span>
      <span class="envelope__pocket">
        <span class="envelope__to">To: whoever’s curious</span>
        <span class="envelope__from">CV enclosed · handle with curiosity</span>
        <span class="envelope__stamps" aria-hidden="true">${STAMPS.map(
          (s) => `<span class="envelope__stamp" title="${s.name}"><svg viewBox="0 0 32 32">${s.art}</svg></span>`,
        ).join('')}</span>
        <span class="envelope__postmark" aria-hidden="true">UAE · NL</span>
      </span>
      <span class="envelope__flap"></span>
      <span class="envelope__seal" aria-hidden="true"><i>R</i><i>R</i></span>
    </button>
    <p class="intro__hint">${matchMedia('(hover: none)').matches ? 'tap' : 'click'} to open · <button type="button" class="intro__skip">skip</button></p>`
  document.body.append(scene)
  document.documentElement.classList.add('is-sealed')

  const $ = (s: string) => scene.querySelector<HTMLElement>(s)!
  const envelope = $('.envelope') as HTMLButtonElement
  const letter = $('.envelope__letter')
  const [sealL, sealR] = scene.querySelectorAll<HTMLElement>('.envelope__seal i')

  let opened = false
  const finish = () => {
    if (!scene.isConnected) return
    scene.remove()
    document.documentElement.classList.remove('is-sealed')
    onDone()
  }
  const play = (el: Element, frames: Keyframe[], delay: number, duration: number, easing = EASE) =>
    el.animate(frames, { delay, duration, easing, fill: 'both' }).finished

  const open = async (fast = false) => {
    if (opened) return
    opened = true
    sessionStorage.setItem(KEY, '1')
    envelope.disabled = true
    if (fast) {
      await play(scene, [{ opacity: 1 }, { opacity: 0 }], 0, 250)
      return finish()
    }
    sounds.pop()
    scene.classList.add('is-open')
    // If the animation clock stalls (a background tab), never leave the page sealed.
    window.setTimeout(finish, 3000)

    // The seal cracks and both halves drop away.
    play($('.intro__hint'), [{ opacity: 1 }, { opacity: 0 }], 0, 200)
    play(sealL, [{ transform: 'none' }, { transform: 'translate(-70%, 90%) rotate(-40deg)', opacity: 0 }], 0, 450)
    play(sealR, [{ transform: 'none' }, { transform: 'translate(70%, 110%) rotate(35deg)', opacity: 0 }], 30, 450)
    play(envelope, [{ rotate: '-2deg' }, { rotate: '0deg', translate: '0 4vh' }], 0, 600)

    // The flap swings up and over, then tucks behind the letter halfway through.
    play($('.envelope__flap'), [
      { transform: 'rotateX(0)', zIndex: 2 },
      { transform: 'rotateX(90deg)', zIndex: 2, offset: 0.5 },
      { transform: 'rotateX(90deg)', zIndex: 0, offset: 0.5 },
      { transform: 'rotateX(180deg)', zIndex: 0 },
    ], 120, 520, 'cubic-bezier(.5,0,.3,1)')

    // The letter rises out with a little spring.
    await play(letter, [{ transform: 'none', zIndex: 1 }, { transform: 'translateY(-62%)', zIndex: 1 }], 480, 650, SPRING)

    // The envelope falls away while the letter comes forward and becomes the page.
    for (const part of scene.querySelectorAll('.envelope__back, .envelope__pocket, .envelope__flap')) {
      play(part, [{ translate: '0 0', opacity: 1 }, { translate: '0 45%', opacity: 0 }], 0, 500)
    }
    play(letter, [
      { transform: 'translateY(-62%)', zIndex: 3 },
      { transform: 'translateY(-20%) scale(1.8)', zIndex: 3 },
    ], 60, 650, 'cubic-bezier(.5,0,.2,1)')
    await play(scene, [{ opacity: 1 }, { opacity: 0 }], 200, 520)
    finish()
  }

  envelope.addEventListener('click', () => void open())
  $('.intro__skip').addEventListener('click', () => void open(true))
  document.addEventListener('keydown', function esc(e) {
    if (e.key !== 'Escape') return
    document.removeEventListener('keydown', esc)
    void open(true)
  })
  envelope.focus({ preventScroll: true })
}
