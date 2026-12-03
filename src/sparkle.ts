import { SPARK } from './avatar'

/** Squeaky clean: a glint sweeps over `area` and the avatar's sparkles twinkle across it. */
export function sparkle(area: DOMRect, calm: boolean) {
  const layer = document.createElement('div')
  layer.className = 'sparkles'
  layer.style.cssText = `left:${area.left}px;top:${area.top}px;width:${area.width}px;height:${area.height}px`
  document.body.append(layer)

  const glint = document.createElement('span')
  glint.className = 'sparkles__glint'
  layer.append(glint)
  if (!calm) glint.animate([{ translate: '-120% 0' }, { translate: '120% 0' }], { duration: 900, easing: 'ease-in-out', fill: 'both' })

  // Spread out on a loose grid so they don't clump.
  const count = Math.round(Math.min(30, Math.max(16, (area.width * area.height) / 18000)))
  const rows = Math.ceil(count / 5)
  const twinkles = Array.from({ length: count }, (_, i) => {
    const star = document.createElement('span')
    star.className = 'sparkles__star'
    star.innerHTML = `<svg viewBox="-6 -6 12 12" aria-hidden="true"><path d="${SPARK}"/></svg>`
    star.style.left = `${(((i % 5) + 0.2 + Math.random() * 0.6) / 5) * 100}%`
    star.style.top = `${((Math.floor(i / 5) + 0.2 + Math.random() * 0.6) / rows) * 100}%`
    star.style.setProperty('--size', `${(1.1 + Math.random() * 2).toFixed(2)}rem`)
    if (i % 4 === 0) star.dataset.tint = 'pink'
    layer.append(star)
    return star.animate(
      calm
        ? [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }]
        : [
            { opacity: 0, scale: 0, rotate: '0deg' },
            { opacity: 1, scale: 1.15, rotate: '45deg', offset: 0.35 },
            { opacity: 1, scale: 0.9, rotate: '70deg', offset: 0.6 },
            { opacity: 0, scale: 0, rotate: '110deg' },
          ],
      { duration: calm ? 900 : 760, delay: calm ? 0 : 120 + Math.random() * 900, easing: 'ease-out', fill: 'both' },
    ).finished
  })
  Promise.all(twinkles).then(() => layer.remove())
}
