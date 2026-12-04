/**
 * The glass of karak on the desk slowly empties while you read.
 * Tap it for a refill.
 */
import { onLang, tr } from './i18n'

const FULL = 62 // y of the tea's surface in the glass SVG
const EMPTY = 114 // the bottom of the glass
const SIP_EVERY = 1000 // ms
const SIPS = 100 // one minute forty of reading to finish a glass

// The glass narrows towards the bottom, so the surface does too.
const edges = (y: number) => {
  const inset = ((y - FULL) / (EMPTY - FULL)) * 4.6
  return [21 + inset, 69 - inset]
}

export function setupKarak(toast: (text: string) => void) {
  const glass = document.querySelector<HTMLElement>('.prop--karak')
  if (!glass) return () => {}
  const level = glass.querySelector<SVGRectElement>('[data-karak-level]')!
  const foam = glass.querySelector<SVGLineElement>('[data-karak-foam]')!
  let y = FULL

  const draw = () => {
    level.setAttribute('y', String(y))
    const [x1, x2] = edges(y)
    foam.setAttribute('y1', String(y))
    foam.setAttribute('y2', String(y))
    foam.setAttribute('x1', String(x1))
    foam.setAttribute('x2', String(x2))
    glass.classList.toggle('is-empty', y >= EMPTY)
  }

  setInterval(() => {
    if (document.hidden || y >= EMPTY) return
    y = Math.min(EMPTY, y + (EMPTY - FULL) / SIPS)
    draw()
    if (y >= EMPTY) label()
  }, SIP_EVERY)

  const label = () => {
    glass.dataset.label = y >= EMPTY ? tr('empty glass (tap to refill)', 'leeg glas (tik voor meer)') : 'karak'
  }
  onLang(label)

  draw()

  return () => {
    const wasEmpty = y >= EMPTY
    const from = y
    const start = performance.now()
    const pour = (now: number) => {
      const t = Math.min(1, (now - start) / 700)
      y = from + (FULL - from) * (1 - (1 - t) ** 3)
      draw()
      if (t < 1) requestAnimationFrame(pour)
    }
    requestAnimationFrame(pour)
    glass.dataset.label = 'karak'
    toast(
      wasEmpty
        ? tr('Topped up. Thanks for staying this long!', 'Bijgeschonken. Fijn dat je zo lang blijft!')
        : tr('Karak: sweet, milky tea with cardamom. A taste of home. Have some more.', 'Karak: zoete thee met melk en kardemom. Een beetje thuis. Neem nog wat.'),
    )
  }
}
