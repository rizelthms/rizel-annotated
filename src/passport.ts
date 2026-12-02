/**
 * English or Dutch, in a passport: it opens, gets stamped for the other
 * country, and closes again. The same trip I made to get here.
 */
import { getLang, onLang, setLang, tr } from './i18n'

const TRIP_MS = 1500

export function setupPassport() {
  const passport = document.querySelector<HTMLButtonElement>('[data-action="lang"]')!
  const cover = passport.querySelector<HTMLElement>('.pp__cover')!
  const word = passport.querySelector<HTMLElement>('.pp__word')!
  const stamp = passport.querySelector<HTMLElement>('.pp__stamp')!
  const label = passport.querySelector<HTMLElement>('.pp__label')!
  let travelling = false

  const sync = () => {
    const nl = getLang() === 'nl'
    passport.setAttribute('aria-pressed', String(nl))
    word.textContent = tr('PASSPORT', 'PASPOORT')
    stamp.textContent = nl ? 'NL' : 'EN'
    // The label offers the other language, in that language.
    label.textContent = tr('in het Nederlands?', 'in English?')
  }

  passport.addEventListener('click', () => {
    if (travelling) return
    const next = getLang() === 'nl' ? 'en' : 'nl'
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setLang(next)
    travelling = true
    // Open, hold while the stamp lands, close.
    cover.animate(
      [
        { transform: 'rotateY(0deg)', easing: 'cubic-bezier(.3,.7,.3,1)' },
        { transform: 'rotateY(-160deg)', offset: 0.25 },
        { transform: 'rotateY(-160deg)', offset: 0.72, easing: 'cubic-bezier(.6,0,.6,1)' },
        { transform: 'rotateY(0deg)' },
      ],
      { duration: TRIP_MS },
    )
    window.setTimeout(() => {
      setLang(next) // the new stamp's text comes from sync()
      stamp.animate(
        [
          { scale: 2.6, opacity: 0, rotate: '-4deg' },
          { scale: 0.88, opacity: 1, rotate: '-14deg', offset: 0.6 },
          { scale: 1, opacity: 1, rotate: '-12deg' },
        ],
        { duration: 320, easing: 'cubic-bezier(.5,0,.7,1)' },
      )
      passport.animate([{ translate: '0 0' }, { translate: '0 1.5px' }, { translate: '0 0' }], { duration: 160, delay: 190 })
    }, TRIP_MS * 0.3)
    window.setTimeout(() => (travelling = false), TRIP_MS)
  })

  onLang(sync)
  sync()
}
