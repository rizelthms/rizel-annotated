/**
 * The wiper's hand, drawn like the avatar: flat skin with one soft shade on
 * the side away from the light, blush on the knuckles, glossy pink nails, a
 * gold ring and bangle, and a pink knit sleeve. It's a still picture; all of
 * its movement comes from moving the whole thing.
 *
 * The arm is drawn pointing straight down from the sponge and runs far past
 * the drawing, so wherever the hand is it reaches off the edge of the screen.
 */

/** The drawing's size, and the sponge's middle within it: the point the animation moves. */
export const VIEW = { width: 300, height: 420 }
export const SPONGE = { x: 150, y: 118, radius: 100 }

const SKIN = '#c88a62'
const SHADE = '#a96b45'
const DEEP = '#9b5f3f'
const LIGHT = '#dba27b'
const BLUSH = '#ff6fa8'
const POLISH = '#e8457f'
const GLOSS = '#ff8cc4'
const GOLD = '#f2b705'
const GOLD_LIGHT = '#ffe27a'
const KNIT = '#ff4fa3'
const KNIT_SHADE = '#e23d8f'
const KNIT_DEEP = '#d42f6e'
const ARM_END = 6000

const n = (v: number) => +v.toFixed(1)

interface Digit {
  /** Where it joins the hand. */
  x: number
  y: number
  /** Degrees it leans from straight up. */
  lean: number
  length: number
  base: number
  tip: number
}

const thumb: Digit = { x: 106, y: 226, lean: -48, length: 78, base: 40, tip: 31 }
/** Index to little finger, lying close together and fanning out a touch. */
const fingers: Digit[] = [
  { x: 108, y: 154, lean: -5, length: 104, base: 35, tip: 31 },
  { x: 139, y: 147, lean: -1, length: 116, base: 36, tip: 32 },
  { x: 169, y: 151, lean: 3.5, length: 106, base: 34, tip: 30 },
  { x: 196, y: 163, lean: 8, length: 86, base: 30, tip: 26 },
]
const RING_FINGER = 2

/** A finger pointing up from 0,0, sunk a little into the hand so the join doesn't show. */
const outline = ({ length: l, base, tip }: Digit) => {
  const b = base / 2
  const t = tip / 2
  return `M${-b} 14C${-b} ${n(-l * 0.5)} ${-t} ${n(-l * 0.72)} ${-t} ${n(-(l - t))}A${t} ${t} 0 0 1 ${t} ${n(-(l - t))}C${t} ${n(-l * 0.72)} ${b} ${n(-l * 0.5)} ${b} 14Z`
}
const place = (d: Digit, body: string) => `<g transform="translate(${d.x} ${d.y}) rotate(${d.lean})">${body}</g>`

/** The top side of a finger: a highlight down the lit side, a soft knuckle line and a polished nail. */
function detail(d: Digit, ring: boolean) {
  const { length: l, tip } = d
  const nail = { w: n(tip * 0.64), h: n(l * 0.24), top: -(l - 4) }
  const joint = -l * 0.48
  const half = tip * 0.22
  return place(
    d,
    `<path fill="${LIGHT}" opacity=".6" d="M${n(-tip * 0.3)} ${n(-l * 0.2)}V${n(-l * 0.66)}" stroke="${LIGHT}" stroke-width="${n(tip * 0.16)}" stroke-linecap="round"/>
    <path fill="none" stroke="${DEEP}" stroke-width="1.4" stroke-linecap="round" opacity=".32" d="M${n(-half)} ${n(joint)}q${n(half)} -3 ${n(half * 2)} 0"/>
    <rect fill="${POLISH}" x="${n(-nail.w / 2)}" y="${n(nail.top)}" width="${nail.w}" height="${nail.h}" rx="${n(nail.w / 2)}"/>
    <rect fill="${GLOSS}" x="${n(-nail.w / 2 + 2.5)}" y="${n(nail.top + 3)}" width="${n(nail.w * 0.3)}" height="${n(nail.h * 0.55)}" rx="${n(nail.w * 0.15)}"/>
    <circle fill="#fff" opacity=".85" cx="${n(-nail.w * 0.18)}" cy="${n(nail.top + 4.5)}" r="1.8"/>
    ${
      ring
        ? `<rect fill="${GOLD}" x="${n(-d.base / 2 - 1.5)}" y="${n(-l * 0.22)}" width="${n(d.base + 3)}" height="9" rx="4.5"/>
    <rect fill="${GOLD_LIGHT}" x="${n(-d.base / 2 + 3)}" y="${n(-l * 0.22 + 2)}" width="${n(d.base * 0.35)}" height="2.6" rx="1.3"/>`
        : ''
    }`,
  )
}

/** The back of the hand, from the knuckles down to the wrist. */
const BACK = 'M91 154C90 194 98 238 112 268H196C208 236 214 204 214 170C202 152 186 142 158 141C130 140 110 144 91 154Z'
const FOREARM = 'M112 260L110 304H198L196 260Z'

/** The whole hand's outline in one colour, for its shadow and its shaded rim. */
const silhouette = (fill: string) =>
  `<g fill="${fill}">${[thumb, ...fingers].map((d) => place(d, `<path d="${outline(d)}"/>`)).join('')}<path d="${BACK}"/><path d="${FOREARM}"/></g>`

/** A digit in skin with its far side in shade, so each finger stands apart from the next. */
const rounded = (d: Digit) =>
  place(
    d,
    `<path fill="${SHADE}" d="${outline(d)}"/><path fill="${SKIN}" transform="translate(${n(-d.base * 0.11)} 0)" d="${outline({ ...d, length: d.length - 1.5, base: d.base * 0.8, tip: d.tip * 0.8 })}"/>`,
  )

/** Little finger first, so each finger's shaded side lies over its neighbour; the back of the hand covers their roots. */
const skin = () =>
  `${rounded(thumb)}${[...fingers].reverse().map(rounded).join('')}<g fill="${SKIN}"><path d="${BACK}"/><path d="${FOREARM}"/></g>`

/** Sponge pores, scattered the same way every time. */
const noise = (i: number) => {
  const v = Math.sin(i * 12.9898) * 43758.5453
  return v - Math.floor(v)
}
const pores = Array.from(
  { length: 70 },
  (_, i) =>
    `<ellipse cx="${n(34 + noise(i) * 232)}" cy="${n(40 + noise(i + 99) * 156)}" rx="${n(1.4 + noise(i + 7) * 2.6)}" ry="${n(1 + noise(i + 3) * 1.5)}"/>`,
).join('')

/** Lather piled on the sponge's edges: white puffs with a cool shadow under each. */
const lather = (puffs: [number, number, number][]) =>
  puffs
    .map(
      ([x, y, r]) =>
        `<circle cx="${x}" cy="${n(y + r * 0.25)}" r="${r}" fill="#cfe4f2"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${n(x - r * 0.35)}" cy="${n(y - r * 0.35)}" r="${n(r * 0.28)}" fill="#e9f4fb"/>`,
    )
    .join('')

/** A knit sleeve that runs off the drawing: a ribbed cuff, a shaded side and a few folds. */
const SLEEVE = `
  <path fill="${KNIT}" d="M96 330C130 324 180 324 214 330C228 420 240 520 246 640V${ARM_END}H62V640C68 520 80 420 96 330Z"/>
  <path fill="${KNIT_SHADE}" d="M190 328C200 328 208 329 214 330C228 420 240 520 246 640V${ARM_END}H206V640C206 520 200 420 190 328Z"/>
  <g fill="none" stroke="${KNIT_DEEP}" stroke-width="3" stroke-linecap="round" opacity=".22">
    <path d="M92 400C110 392 126 396 136 410"/><path d="M84 470C104 460 124 466 132 482"/><path d="M168 380C182 372 196 378 204 392"/>
    <path d="M176 540C192 530 210 536 220 552"/>
  </g>
  <path fill="${KNIT}" d="M100 292C136 284 174 284 208 292L216 340C176 332 132 332 92 340Z"/>
  <path fill="none" stroke="${KNIT_DEEP}" stroke-width="3" stroke-linecap="round" opacity=".45" d="M112 294L106 334M130 290L127 332M148 289V331M166 289L168 331M184 290L187 332M200 293L205 334"/>
  <path fill="none" stroke="#ff8cc4" stroke-width="3" stroke-linecap="round" d="M106 296C138 289 172 289 202 296"/>`

export const HAND = `<svg viewBox="0 0 ${VIEW.width} ${VIEW.height}" aria-hidden="true">
  <rect x="30" y="44" width="256" height="176" rx="34" fill="#4a2a1c" opacity=".12"/>
  <rect x="22" y="38" width="256" height="176" rx="32" fill="#3aa76d"/>
  <rect x="22" y="30" width="256" height="176" rx="32" fill="#ffd84d"/>
  <rect x="34" y="36" width="232" height="30" rx="15" fill="#ffe88a"/>
  <g fill="#f2bd2c" opacity=".7">${pores}</g>

  <g transform="translate(4 6)" opacity=".3">${silhouette('#7a4a33')}</g>
  <g transform="translate(3 3)">${silhouette(SHADE)}</g>
  ${skin()}
  <path fill="${LIGHT}" opacity=".25" d="M112 166C128 156 160 154 176 160C170 196 150 226 124 238C114 214 110 190 112 166Z"/>
  <g fill="${BLUSH}" opacity=".18">
    <ellipse cx="108" cy="163" rx="12" ry="6"/><ellipse cx="140" cy="156" rx="13" ry="6"/><ellipse cx="171" cy="160" rx="11" ry="6"/>
  </g>
  ${detail(thumb, false)}
  ${fingers.map((f, i) => detail(f, i === RING_FINGER)).join('')}

  ${SLEEVE}
  <rect x="106" y="270" width="98" height="13" rx="6.5" fill="${GOLD}"/>
  <rect x="120" y="273" width="34" height="3.5" rx="1.75" fill="${GOLD_LIGHT}"/>

  ${lather([
    [28, 52, 14],
    [16, 78, 9],
    [52, 30, 10],
    [274, 58, 12],
    [286, 84, 8],
    [258, 34, 8],
    [270, 196, 11],
    [36, 200, 9],
  ])}
</svg>`
