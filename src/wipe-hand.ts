/**
 * The wiper's hand, drawn like the avatar: flat skin with soft shade and
 * highlight shapes, blush on the knuckles, glossy pink nails, gold rings and
 * a pink knit sleeve. It's a still picture; everything that moves on it is
 * done by transforming the whole thing.
 */

/** The drawing's size, and the sponge's middle within it: the point the animation moves. */
export const VIEW = { width: 300, height: 420 }
export const SPONGE = { x: 150, y: 100, radius: 100 }

const SKIN = '#c88a62'
const SHADE = '#b5774f'
const DEEP = '#9b5f3f'
const LIGHT = '#dba27b'
const BLUSH = '#ff6fa8'
const POLISH = '#e8457f'
const GOLD = '#f2b705'

const n = (v: number) => +v.toFixed(1)

/** A rounded finger from `base` up to `tip`, `w` across, narrowing a touch to the tip. */
const digit = (cx: number, tip: number, base: number, w: number) => {
  const r = w / 2
  const t = r * 0.88
  const mid = base - (base - tip) * 0.55
  return `M${n(cx - r)} ${base}C${n(cx - r)} ${n(mid)} ${n(cx - t)} ${n(tip + t * 1.6)} ${n(cx - t)} ${n(tip + t)}A${n(t)} ${n(t)} 0 0 1 ${n(cx + t)} ${n(tip + t)}C${n(cx + t)} ${n(tip + t * 1.6)} ${n(cx + r)} ${n(mid)} ${n(cx + r)} ${base}Z`
}

/** One finger lying flat: shaded edge, a highlight, wrinkles over the joints, a polished nail, maybe a ring. */
function finger(cx: number, tip: number, base: number, w: number, tilt: number, ring = false) {
  const r = w / 2
  const len = base - tip
  const crease = (at: number, rings: number) =>
    Array.from({ length: rings }, (_, i) => {
      const y = tip + len * at + i * 3.4
      const half = r * (0.42 - i * 0.07)
      return `M${n(cx - half)} ${n(y)}q${n(half)} -2.4 ${n(half * 2)} 0`
    }).join('')
  const nail = { top: tip + 4, bottom: tip + len * 0.27, half: r * 0.6 }
  const nailPath = `M${n(cx - nail.half)} ${n(nail.bottom)}V${n(nail.top + nail.half)}Q${n(cx - nail.half)} ${n(nail.top)} ${cx} ${n(nail.top)}Q${n(cx + nail.half)} ${n(nail.top)} ${n(cx + nail.half)} ${n(nail.top + nail.half)}V${n(nail.bottom)}Q${cx} ${n(nail.bottom + 3)} ${n(cx - nail.half)} ${n(nail.bottom)}Z`
  const band = base - len * 0.2
  return `<g transform="rotate(${tilt} ${cx} ${base})">
    <path fill="${SHADE}" d="${digit(cx, tip, base, w)}"/>
    <path fill="${SKIN}" d="${digit(cx - r * 0.16, tip + 1.5, base, w * 0.74)}"/>
    <path fill="${LIGHT}" opacity=".7" d="${digit(cx - r * 0.42, tip + len * 0.3, base - len * 0.12, w * 0.16)}"/>
    <ellipse fill="${BLUSH}" opacity=".22" cx="${cx}" cy="${n(tip + len * 0.56)}" rx="${n(r * 0.6)}" ry="${n(len * 0.08)}"/>
    <path fill="none" stroke="${DEEP}" stroke-width="1.3" stroke-linecap="round" opacity=".6" d="${crease(0.3, 2)}${crease(0.54, 3)}"/>
    <path fill="${POLISH}" d="${nailPath}"/>
    <ellipse fill="#fff" opacity=".7" cx="${n(cx - nail.half * 0.35)}" cy="${n(nail.top + (nail.bottom - nail.top) * 0.4)}" rx="${n(nail.half * 0.22)}" ry="${n((nail.bottom - nail.top) * 0.26)}"/>
    ${
      ring
        ? `<rect fill="${GOLD}" x="${n(cx - r - 1)}" y="${n(band - 4)}" width="${n(w + 2)}" height="8" rx="4"/><rect fill="#ffe27a" x="${n(cx - r * 0.6)}" y="${n(band - 2.6)}" width="${n(r * 0.5)}" height="2.4" rx="1.2"/>`
        : ''
    }
  </g>`
}

/** Lather piled on the sponge's edges: white puffs with a cool shadow under each. */
const lather = (puffs: [number, number, number][]) =>
  puffs
    .map(
      ([x, y, r]) =>
        `<circle cx="${x}" cy="${y + r * 0.25}" r="${r}" fill="#cfe4f2"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${n(x - r * 0.35)}" cy="${n(y - r * 0.35)}" r="${n(r * 0.28)}" fill="#e9f4fb"/>`,
    )
    .join('')

/** Sponge pores, scattered the same way every time. */
const noise = (i: number) => {
  const v = Math.sin(i * 12.9898) * 43758.5453
  return v - Math.floor(v)
}
const pores = Array.from(
  { length: 60 },
  (_, i) =>
    `<ellipse cx="${n(38 + noise(i) * 224)}" cy="${n(26 + noise(i + 99) * 150)}" rx="${n(1.4 + noise(i + 7) * 2.4)}" ry="${n(1 + noise(i + 3) * 1.4)}"/>`,
).join('')

export const HAND = `<svg viewBox="0 0 ${VIEW.width} ${VIEW.height}" aria-hidden="true">
  <ellipse cx="160" cy="150" rx="150" ry="120" fill="#4a2a1c" opacity=".12"/>
  <rect x="24" y="19" width="252" height="176" rx="30" fill="#3aa76d"/>
  <rect x="24" y="12" width="252" height="176" rx="30" fill="#ffd84d"/>
  <rect x="34" y="18" width="232" height="34" rx="17" fill="#ffe88a"/>
  <g fill="#f2bd2c" opacity=".7">${pores}</g>

  <path fill="#7a4a33" opacity=".22" d="M84 190C80 150 250 146 252 190C256 236 240 280 222 316L104 316C96 280 88 240 84 190Z"/>

  <path fill="#ff4fa3" d="M88 400C140 392 196 392 250 402L300 1000H40Z"/>
  <path fill="#d42f6e" opacity=".35" d="M88 400C110 398 120 397 140 396L120 1000H40Z"/>
  <path fill="${SHADE}" d="M112 290C110 320 106 340 104 360H226C222 340 218 318 216 288Z"/>
  <path fill="${SKIN}" d="M122 292C120 320 118 340 116 360H206C204 340 200 318 198 290Z"/>
  ${finger(108, 172, 292, 44, -38)}
  <path fill="${SHADE}" d="M86 178C84 150 240 146 244 182C248 222 236 262 218 300C182 314 142 314 110 300C98 266 88 226 86 178Z"/>
  <path fill="${SKIN}" d="M96 180C96 156 226 154 230 184C232 222 222 258 206 292C176 302 146 302 118 292C106 260 98 224 96 180Z"/>
  <ellipse fill="${LIGHT}" opacity=".6" cx="138" cy="214" rx="34" ry="44"/>
  ${finger(112, 52, 188, 34, -7)}
  ${finger(151, 36, 180, 36, -1)}
  ${finger(189, 50, 184, 33, 5, true)}
  ${finger(224, 82, 192, 28, 12)}
  <g fill="${LIGHT}" opacity=".75">
    <ellipse cx="114" cy="180" rx="12" ry="7"/><ellipse cx="152" cy="174" rx="13" ry="7"/>
    <ellipse cx="189" cy="178" rx="11" ry="6"/><ellipse cx="222" cy="188" rx="9" ry="5"/>
  </g>
  <g fill="${BLUSH}" opacity=".2">
    <ellipse cx="116" cy="186" rx="13" ry="7"/><ellipse cx="154" cy="181" rx="14" ry="7"/><ellipse cx="190" cy="185" rx="12" ry="6"/>
  </g>

  <rect x="106" y="326" width="118" height="14" rx="7" fill="${GOLD}"/>
  <rect x="122" y="329" width="38" height="4" rx="2" fill="#ffe27a"/>
  <path fill="#ff4fa3" d="M98 352C140 342 190 342 232 352L240 408C190 398 140 398 92 408Z"/>
  <path fill="none" stroke="#d42f6e" stroke-width="3" stroke-linecap="round" opacity=".55" d="M112 356L108 402M134 352L132 398M156 350V397M178 350L180 397M200 352L202 398M222 356L226 402"/>
  <path fill="none" stroke="#ff8cc4" stroke-width="2.5" stroke-linecap="round" d="M104 360C150 350 186 350 226 358"/>

  ${lather([
    [30, 34, 14],
    [16, 60, 10],
    [48, 16, 9],
    [272, 44, 12],
    [286, 70, 8],
    [262, 20, 7],
    [270, 176, 11],
    [36, 180, 9],
  ])}
</svg>`
