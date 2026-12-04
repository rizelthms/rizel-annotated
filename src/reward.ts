/**
 * The reward for reading every story: the boarding pass on the desk gets
 * stamped ARRIVED and upgraded. The stamp sits inside the pass, so it moves
 * when the pass is dragged, and it lasts for this visit only.
 */
import { onLang, tr } from './i18n'
import { thump } from './sounds'

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const wide = () => matchMedia('(min-width: 1180px)').matches
const wait = (ms: number) => new Promise<void>((done) => window.setTimeout(done, ms))

/** Resolves once the page stops scrolling, or after `ms` at the latest. */
function settled(ms: number) {
  return new Promise<void>((done) => {
    const finish = () => {
      window.clearTimeout(timer)
      removeEventListener('scrollend', finish)
      done()
    }
    const timer = window.setTimeout(finish, ms)
    addEventListener('scrollend', finish)
  })
}

/** On phones the open story covers the desk, so wait for it to be closed. */
function noteOutOfTheWay() {
  return new Promise<void>((done) => {
    const clear = () => wide() || !document.body.classList.contains('has-note')
    if (clear()) return done()
    const watch = new MutationObserver(() => {
      if (!clear()) return
      watch.disconnect()
      done()
    })
    watch.observe(document.body, { attributes: true, attributeFilter: ['class'] })
  })
}

let stamped = false

export async function stampBoardingPass() {
  const pass = document.querySelector<HTMLElement>('.pass')
  if (!pass || stamped) return
  stamped = true

  // Let the last story land first.
  await wait(wide() ? 1400 : 300)
  await noteOutOfTheWay()

  const still = calm()
  pass.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' })
  if (!still) await settled(1200)

  const ink = document.createElement('span')
  ink.className = 'stamp-layer pass__ink'
  ink.setAttribute('aria-hidden', 'true')
  const stamp = document.createElement('span')
  stamp.className = `stamp stamp--arrived${still ? '' : ' is-fresh'}`
  ink.append(stamp)

  const upgrade = document.createElement('span')
  upgrade.className = 'pass__upgrade'
  upgrade.setAttribute('aria-hidden', 'true')

  // Runs after the page's own translation pass, so it gets the last word.
  const words = () => {
    stamp.textContent = tr('ARRIVED', 'AANGEKOMEN')
    upgrade.textContent = tr('★ upgraded', '★ geüpgraded')
    pass.setAttribute(
      'aria-label',
      tr(
        'A boarding pass from the UAE to the Netherlands, 2021, stamped arrived and upgraded',
        'Een instapkaart van de VAE naar Nederland, 2021, gestempeld aangekomen en geüpgraded',
      ),
    )
  }
  words()
  onLang(words)

  pass.classList.add('is-arrived')
  pass.querySelector('.pass__label')?.append(upgrade)
  pass.append(ink)
  thump()
  if (still) return
  pass.classList.add('is-thunked')
  const done = (e: AnimationEvent) => {
    if (e.target !== pass) return
    pass.classList.remove('is-thunked')
    pass.removeEventListener('animationend', done)
  }
  pass.addEventListener('animationend', done)
}
