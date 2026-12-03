/** Soap left behind by the sponge: lather that settles and fades, and bubbles that float up and pop. */

const between = (low: number, high: number) => low + Math.random() * (high - low)

function puff(layer: HTMLElement, kind: string, x: number, y: number, size: number, frames: Keyframe[], ms: number) {
  const el = document.createElement('span')
  el.className = kind
  el.style.cssText = `left:${x}px;top:${y}px;--s:${size.toFixed(1)}px;rotate:${between(0, 360).toFixed(0)}deg`
  layer.append(el)
  el.animate(frames, { duration: ms, easing: 'ease-out', fill: 'both' }).finished.then(() => el.remove())
}

export function lather(layer: HTMLElement, x: number, y: number, size: number) {
  puff(
    layer,
    'foam',
    x,
    y,
    size,
    [
      { opacity: 0, scale: 0.4 },
      { opacity: 1, scale: 1, offset: 0.1 },
      { opacity: 0.95, scale: 1.05, offset: 0.55 },
      { opacity: 0, scale: 0.55 },
    ],
    between(1300, 1900),
  )
}

export function bubble(layer: HTMLElement, x: number, y: number, size: number) {
  const drift = `${between(-30, 30).toFixed(0)}px ${(-between(40, 110)).toFixed(0)}px`
  puff(
    layer,
    'bubble',
    x,
    y,
    size,
    [
      { opacity: 0, scale: 0.3, translate: '0 0' },
      { opacity: 1, scale: 1, offset: 0.15 },
      { opacity: 1, scale: 1.05, translate: drift, offset: 0.88 },
      { opacity: 0, scale: 1.5, translate: drift },
    ],
    between(1200, 1900),
  )
}
