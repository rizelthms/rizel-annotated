/**
 * The wiper: a giant hand pushes a soapy sponge across the CV in a zigzag.
 * Stamps smear away and pen ink rubs out wherever the sponge passes, and the
 * clean sheet sparkles when it's done.
 */

const PASSES = 4 // left-right sweeps down the visible part of the sheet
const PASS_MS = 620
const HOP = 110 // dropping down to the next sweep
const ENTER = 520 // reaching in from the corner, and back out
const TILT = -28 // the arm comes in from the bottom right

/* ---------- the hand, drawn from above: back of a right hand on a sponge ---------- */

const n = (v: number) => +v.toFixed(1)

/** One finger lying flat, pointing up, with its nail and the wrinkles over its joints. */
function finger(cx: number, tip: number, base: number, w: number, tilt: number) {
  const r = w / 2
  const t = r * 0.86 // a little narrower at the tip
  const len = base - tip
  const joint = (at: number, rings: number) =>
    Array.from({ length: rings }, (_, i) => {
      const y = tip + len * at + i * 3.2
      const half = r * (0.5 - i * 0.08)
      return `<path class="wiper__crease" d="M${n(cx - half)} ${n(y)} q${n(half)} ${-2.6} ${n(half * 2)} 0"/>`
    }).join('')
  const nail = { top: tip + 3.5, bottom: tip + len * 0.27, half: t * 0.68 }
  return `<g transform="rotate(${tilt} ${cx} ${base})">
    <path class="wiper__gap" d="M${n(cx - r)} ${base} V${n(tip + t)} a${n(t)} ${n(t)} 0 0 1 ${n(2 * t)} 0 V${base} Z" transform="translate(3 5)"/>
    <path fill="url(#wiper-digit)" d="M${n(cx - r)} ${base} C${n(cx - r)} ${n(base - len * 0.55)} ${n(cx - t)} ${n(tip + t * 1.6)} ${n(cx - t)} ${n(tip + t)} A${n(t)} ${n(t)} 0 0 1 ${n(cx + t)} ${n(tip + t)} C${n(cx + t)} ${n(tip + t * 1.6)} ${n(cx + r)} ${n(base - len * 0.55)} ${n(cx + r)} ${base} Z"/>
    <ellipse class="wiper__knuckle" cx="${cx}" cy="${n(tip + len * 0.6)}" rx="${n(r * 0.55)}" ry="${n(len * 0.07)}"/>
    ${joint(0.31, 2)}${joint(0.56, 3)}
    <path fill="url(#wiper-nail)" d="M${n(cx - nail.half)} ${n(nail.bottom)} V${n(nail.top + nail.half)} Q${n(cx - nail.half)} ${n(nail.top)} ${cx} ${n(nail.top)} Q${n(cx + nail.half)} ${n(nail.top)} ${n(cx + nail.half)} ${n(nail.top + nail.half)} V${n(nail.bottom)} Q${cx} ${n(nail.bottom + 3.5)} ${n(cx - nail.half)} ${n(nail.bottom)} Z"/>
    <path class="wiper__shine" d="M${n(cx - nail.half * 0.45)} ${n(nail.top + nail.half * 0.9)} V${n(nail.bottom - 4)}"/>
  </g>`
}

/** Sponge pores, scattered the same way every time. */
const noise = (i: number) => {
  const v = Math.sin(i * 12.9898) * 43758.5453
  return v - Math.floor(v)
}
const pores = Array.from({ length: 70 }, (_, i) => {
  const x = n(36 + noise(i) * 228)
  const y = n(22 + noise(i + 99) * 156)
  return `<ellipse cx="${x}" cy="${y}" rx="${n(1.2 + noise(i + 7) * 2.6)}" ry="${n(1 + noise(i + 3) * 1.6)}"/>`
}).join('')

const HAND = `<svg viewBox="0 0 300 420" aria-hidden="true">
  <defs>
    <linearGradient id="wiper-digit" x1="0" x2="1">
      <stop offset="0" stop-color="#7d4a2f"/><stop offset=".22" stop-color="#ad6f4b"/>
      <stop offset=".48" stop-color="#cf966f"/><stop offset=".78" stop-color="#ad6f4b"/>
      <stop offset="1" stop-color="#6f3f27"/>
    </linearGradient>
    <radialGradient id="wiper-back" cx=".42" cy=".3" r=".8">
      <stop offset="0" stop-color="#d29a73"/><stop offset=".5" stop-color="#b17350"/>
      <stop offset="1" stop-color="#7a4529"/>
    </radialGradient>
    <linearGradient id="wiper-arm" x1="0" x2="1">
      <stop offset="0" stop-color="#7a4529"/><stop offset=".35" stop-color="#b87a55"/>
      <stop offset=".6" stop-color="#c88d66"/><stop offset="1" stop-color="#76432a"/>
    </linearGradient>
    <linearGradient id="wiper-nail" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f6e4d6"/><stop offset=".25" stop-color="#e2b49b"/>
      <stop offset="1" stop-color="#c98c74"/>
    </linearGradient>
    <linearGradient id="wiper-foam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#f2bd2c"/>
    </linearGradient>
    <linearGradient id="wiper-knit" x1="0" x2="1">
      <stop offset="0" stop-color="#c2306f"/><stop offset=".45" stop-color="#ff5fa2"/>
      <stop offset="1" stop-color="#b02a63"/>
    </linearGradient>
    <filter id="wiper-skin" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" result="noise"/>
      <feColorMatrix in="noise" values="0 0 0 0 .35  0 0 0 0 .2  0 0 0 0 .12  0 0 0 .22 0" result="tint"/>
      <feComposite in="tint" in2="SourceGraphic" operator="in" result="grain"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="grain"/></feMerge>
    </filter>
    <filter id="wiper-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>

  <g class="wiper__sponge">
    <rect x="24" y="12" width="252" height="176" rx="28" fill="#2f8f5b" transform="translate(0 7)"/>
    <rect x="24" y="12" width="252" height="176" rx="28" fill="url(#wiper-foam)"/>
    <g class="wiper__pores">${pores}</g>
  </g>

  <ellipse class="wiper__shadow" cx="160" cy="215" rx="95" ry="70" filter="url(#wiper-blur)"/>

  <g filter="url(#wiper-skin)">
    <path class="wiper__sleeve" d="M86 400 C140 392 196 392 248 402 L300 1000 L40 1000 Z" fill="url(#wiper-knit)"/>
    <path class="wiper__sleeve" d="M98 352 C140 342 190 342 232 352 L240 408 C190 398 140 398 92 408 Z" fill="url(#wiper-knit)"/>
    <path fill="url(#wiper-arm)" d="M112 292 C110 320 106 340 104 360 L226 360 C222 340 218 318 216 290 Z"/>
    ${finger(108, 172, 292, 44, -38)}
    <path fill="url(#wiper-back)" d="M86 178 C84 150 240 146 244 182 C248 222 236 262 218 300 C182 314 142 314 110 300 C98 266 88 226 86 178 Z"/>
    <path class="wiper__tendon" d="M112 176 L150 296 M150 168 L158 296 M188 172 L170 296 M222 182 L182 294"/>
    <path class="wiper__vein" d="M128 300 C134 270 124 246 138 222 M196 302 C190 280 204 258 196 236 C192 226 200 214 206 206"/>
    ${finger(112, 52, 188, 34, -7)}
    ${finger(151, 36, 180, 36, -1)}
    ${finger(189, 50, 184, 33, 5)}
    ${finger(224, 82, 192, 28, 12)}
    <g class="wiper__knuckles">
      <ellipse cx="114" cy="180" rx="15" ry="9"/><ellipse cx="152" cy="174" rx="16" ry="9"/>
      <ellipse cx="189" cy="178" rx="14" ry="8"/><ellipse cx="222" cy="188" rx="12" ry="7"/>
    </g>
    <path class="wiper__rib" d="M112 356 L108 402 M134 352 L132 398 M156 350 L156 397 M178 350 L180 397 M200 352 L202 398 M222 356 L226 402"/>
  </g>

  <g class="wiper__bubbles">
    <circle cx="30" cy="30" r="11"/><circle cx="12" cy="52" r="7"/><circle cx="52" cy="10" r="6"/>
    <circle cx="276" cy="40" r="9"/><circle cx="292" cy="62" r="5"/><circle cx="268" cy="176" r="8"/>
  </g>
</svg>`

/* ---------- the sparkle once the sheet is clean ---------- */

const STAR = `<svg viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0-10C1 -2 2-1 10 0 2 1 1 2 0 10-1 2-2 1-10 0-2-1-1-2 0-10Z"/></svg>`

function sparkle(area: DOMRect, calm: boolean) {
  const layer = document.createElement('div')
  layer.className = 'sparkles'
  Object.assign(layer.style, {
    left: `${area.left}px`,
    top: `${area.top}px`,
    width: `${area.width}px`,
    height: `${area.height}px`,
  })
  document.body.append(layer)

  const glint = document.createElement('span')
  glint.className = 'sparkles__glint'
  layer.append(glint)
  if (!calm)
    glint.animate([{ translate: '-120% 0' }, { translate: '120% 0' }], { duration: 900, easing: 'ease-in-out', fill: 'both' })

  const count = Math.round(Math.min(30, Math.max(16, (area.width * area.height) / 18000)))
  const stars = Array.from({ length: count }, (_, i) => {
    const star = document.createElement('span')
    star.className = 'sparkles__star'
    star.innerHTML = STAR
    // Spread them out on a loose grid, so they don't clump.
    const col = i % 5
    const row = Math.floor(i / 5)
    const rows = Math.ceil(count / 5)
    star.style.left = `${((col + 0.2 + Math.random() * 0.6) / 5) * 100}%`
    star.style.top = `${((row + 0.2 + Math.random() * 0.6) / rows) * 100}%`
    star.style.setProperty('--size', `${1.1 + Math.random() * 2}rem`)
    if (i % 4 === 0) star.dataset.tint = 'pink'
    layer.append(star)
    const delay = calm ? 0 : 120 + Math.random() * 900
    return star.animate(
      calm
        ? [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }]
        : [
            { opacity: 0, scale: 0, rotate: '0deg' },
            { opacity: 1, scale: 1.15, rotate: '45deg', offset: 0.35 },
            { opacity: 1, scale: 0.9, rotate: '70deg', offset: 0.6 },
            { opacity: 0, scale: 0, rotate: '110deg' },
          ],
      { duration: calm ? 900 : 760, delay, easing: 'ease-out', fill: 'both' },
    ).finished
  })
  Promise.all(stars).then(() => layer.remove())
}

/* ---------- the wipe ---------- */

export function wipeClean({
  stamps,
  scrub,
  done,
}: {
  stamps: HTMLElement[]
  /** Rubs out pen ink under a point on screen. */
  scrub: (x: number, y: number, radius: number) => void
  done: () => void
}) {
  const sheet = document.querySelector<HTMLElement>('.sheet')!
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

  // Scrub the part of the sheet you can see; marks above or below it go with the last sweep.
  const box = sheet.getBoundingClientRect()
  const area = new DOMRect(
    box.left,
    Math.max(box.top, 0),
    box.width,
    Math.min(box.bottom, innerHeight) - Math.max(box.top, 0),
  )
  const top = area.top + 70
  const bottom = area.bottom - 70
  const left = area.left + 60
  const right = area.right - 60
  const band = Math.max(1, (bottom - top) / (PASSES - 1))

  // The timeline: reach in, sweep, hop down, sweep back, …, pull out.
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

  const finish = () => {
    done()
    sparkle(area, calm)
  }

  if (calm) {
    setTimeout(finish, 320)
    return
  }

  const hand = document.createElement('div')
  hand.className = 'wiper'
  hand.innerHTML = HAND
  document.body.append(hand)

  const at = (x: number, y: number, tilt: number, ms: number): Keyframe => ({
    transform: `translate(${x}px, ${y}px) rotate(${TILT + tilt}deg)`,
    offset: ms / total,
  })
  const away = { x: innerWidth + hand.offsetWidth * 0.4, y: innerHeight + hand.offsetWidth * 0.9 }
  const frames: Keyframe[] = [at(away.x, away.y, 8, 0)]
  for (let pass = 0; pass < PASSES; pass++) {
    const y = top + pass * band
    const [from, to] = pass % 2 ? [right, left] : [left, right]
    const lean = pass % 2 ? 1 : -1
    frames.push(at(from, y, 7 * lean, start(pass)))
    frames.push(at((from + to) / 2, y + 8, 0, start(pass) + PASS_MS / 2))
    frames.push(at(to, y, -7 * lean, start(pass) + PASS_MS))
  }
  frames.push(at(away.x, away.y, 8, total))

  const motion = hand.animate(frames, { duration: total, easing: 'ease-in-out' })

  // The sponge rubs the pen ink out right where it is, frame by frame.
  const radius = hand.offsetWidth * 0.38
  const rub = () => {
    if (motion.playState !== 'running') return
    const t = Number(motion.currentTime ?? 0)
    if (t > start(0) - 60 && t < end + 60) {
      const m = new DOMMatrix(getComputedStyle(hand).transform)
      scrub(m.e, m.f, radius)
    }
    requestAnimationFrame(rub)
  }
  requestAnimationFrame(rub)

  motion.finished.then(() => {
    hand.remove()
    finish()
  })
}
