/**
 * The wiper: a hand with a soapy sponge scrubs across the CV in a zigzag,
 * and each stamp smears away the moment the sponge passes over it.
 */

const PASSES = 4 // left-right sweeps down the visible part of the sheet
const PASS_MS = 520
const HOP = 90 // dropping down to the next sweep
const ENTER = 420 // swooping in from the corner, and back out
const HAND = `<svg viewBox="0 0 150 120" aria-hidden="true">
  <path class="wiper__sleeve" d="M98 82l40 30 10-14-38-30z"/>
  <path class="wiper__cuff" d="M94 78l18 16 9-11-17-15z"/>
  <g class="wiper__sponge">
    <rect x="8" y="40" width="74" height="40" rx="11"/>
    <rect class="wiper__scrub" x="8" y="66" width="74" height="14" rx="7"/>
    <circle cx="24" cy="52" r="3.2"/><circle cx="40" cy="58" r="2.4"/><circle cx="62" cy="50" r="3"/><circle cx="70" cy="60" r="2"/>
  </g>
  <path class="wiper__hand" d="M44 38c4-10 14-13 22-10l26 10c9 3 14 10 13 19l-3 20c-1 8-8 13-16 12l-28-4c-8-1-14-7-15-15z"/>
  <path class="wiper__finger" d="M50 34c-2-9 3-16 10-16 6 0 9 5 9 11"/>
  <path class="wiper__finger" d="M64 30c0-9 6-14 12-13 6 1 8 7 7 13"/>
  <path class="wiper__finger" d="M79 33c2-8 8-11 13-9 5 2 6 8 4 13"/>
  <path class="wiper__thumb" d="M48 60c-9 2-15-3-15-10 0-5 5-8 10-7"/>
  <g class="wiper__bubbles"><circle cx="20" cy="30" r="5"/><circle cx="8" cy="40" r="3.5"/><circle cx="32" cy="22" r="3"/></g>
</svg>`

export function wipeStamps(stamps: HTMLElement[], done: () => void) {
  const sheet = document.querySelector<HTMLElement>('.sheet')!
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

  // Scrub the part of the sheet you can see; stamps above or below it go with the last sweep.
  const box = sheet.getBoundingClientRect()
  const top = Math.max(box.top, 0) + 50
  const bottom = Math.min(box.bottom, innerHeight) - 60
  const left = box.left + 40
  const right = box.right - 40
  const band = (bottom - top) / (PASSES - 1)

  // The timeline: swoop in, sweep, hop down, sweep back, …, swoop out.
  const start = (pass: number) => ENTER + pass * (PASS_MS + HOP)
  const end = start(PASSES - 1) + PASS_MS
  const total = end + ENTER

  /** When the sponge passes over a point on screen. */
  const reach = (x: number, y: number) => {
    if (y < top - band / 2 || y > bottom + band / 2) return end - PASS_MS / 2
    const pass = Math.min(PASSES - 1, Math.max(0, Math.round((y - top) / band)))
    const along = Math.min(1, Math.max(0, (x - left) / (right - left)))
    return start(pass) + (pass % 2 ? 1 - along : along) * PASS_MS
  }

  stamps.forEach((el) => {
    const r = el.getBoundingClientRect()
    el.animate(
      [
        { opacity: 0.82, filter: 'blur(0)', transform: 'none' },
        { opacity: 0.35, filter: 'blur(2px)', transform: 'scaleX(1.25) skewX(-12deg)', offset: 0.45 },
        { opacity: 0, filter: 'blur(6px)', transform: 'scaleX(1.6) skewX(-20deg)' },
      ],
      {
        duration: calm ? 300 : 420,
        delay: calm ? 0 : reach(r.left + r.width / 2, r.top + r.height / 2),
        easing: 'ease-out',
        fill: 'forwards',
      },
    )
  })

  if (calm) {
    setTimeout(done, 320)
    return
  }

  const hand = document.createElement('div')
  hand.className = 'wiper'
  hand.innerHTML = HAND
  document.body.append(hand)

  const at = (x: number, y: number, tilt: number, ms: number): Keyframe => ({
    transform: `translate(${x}px, ${y}px) rotate(${tilt}deg)`,
    offset: ms / total,
  })
  const away = { x: innerWidth + 80, y: innerHeight + 80 }
  const frames: Keyframe[] = [at(away.x, away.y, -25, 0)]
  for (let pass = 0; pass < PASSES; pass++) {
    const y = top + pass * band
    const [from, to] = pass % 2 ? [right, left] : [left, right]
    const lean = pass % 2 ? 1 : -1
    frames.push(at(from, y, 6 * lean, start(pass)))
    frames.push(at((from + to) / 2, y + 6, 0, start(pass) + PASS_MS / 2))
    frames.push(at(to, y, -6 * lean, start(pass) + PASS_MS))
  }
  frames.push(at(away.x, away.y, -25, total))

  hand.animate(frames, { duration: total, easing: 'ease-in-out' }).finished.then(() => {
    hand.remove()
    done()
  })
}
