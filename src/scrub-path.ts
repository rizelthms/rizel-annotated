/**
 * Where the sponge is at every moment of a wipe. People wipe a table in rows,
 * easing into each turn, with small circles on top of the stroke; this traces
 * the same thing as one smooth curve. The hand's animation, the stamps that
 * smear and the ink that rubs out all read this one model.
 */

export interface Point {
  x: number
  y: number
}
export interface Pose extends Point {
  /** Degrees the arm is turned from pointing straight down. */
  tilt: number
  /** Below 1 while the hand bears down at the bottom of each circle. */
  press: number
}
export interface Box {
  left: number
  top: number
  right: number
  bottom: number
}

const ROWS = 4
const ROW_MS = 820
const CIRCLES_PER_ROW = 4.5
const ENTER_MS = 620
const EXIT_MS = 560
const WOBBLE = 3 // degrees the wrist rocks with each circle
const FRAME_MS = 1000 / 60

/** How far to turn an arm drawn pointing down so it runs from `p` back to the shoulder. */
export const aim = (p: Point, shoulder: Point) =>
  (Math.atan2(-(shoulder.x - p.x), shoulder.y - p.y) * 180) / Math.PI

const easeOut = (k: number) => 1 - (1 - k) ** 3
const easeIn = (k: number) => k ** 3
const blend = (a: Pose, b: Pose, k: number): Pose => ({
  x: a.x + (b.x - a.x) * k,
  y: a.y + (b.y - a.y) * k,
  tilt: 0,
  press: a.press + (b.press - a.press) * k,
})

export const toTransform = (p: Pose) =>
  `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${p.tilt.toFixed(2)}deg) scale(${p.press.toFixed(3)})`

export interface Scrub {
  duration: number
  /** The sponge is on the sheet from `from` until `to`. */
  from: number
  to: number
  poseAt(ms: number): Pose
  /** When the sponge first comes within `radius` of a point. Points it never reaches go as it leaves. */
  reach(point: Point, radius: number): number
  keyframes(): Keyframe[]
}

/**
 * Plans a wipe over `box`, reaching in from and back out to `away`. The arm
 * always runs back to `shoulder`, somewhere off screen, the way a real one
 * pivots. `circle` is the radius of the little circles the hand makes as it goes.
 */
export function planScrub(box: Box, away: Point, shoulder: Point, circle: number): Scrub {
  const from = ENTER_MS
  const to = from + ROWS * ROW_MS
  const duration = to + EXIT_MS
  const width = box.right - box.left
  const row = (box.bottom - box.top) / ROWS

  /** `u` runs from 0 to ROWS along the rows. */
  const along = (u: number): Pose => {
    const sweep = Math.PI * u
    const spin = 2 * Math.PI * CIRCLES_PER_ROW * u
    return {
      // Slows into each turn and speeds out of it, like a swinging arm.
      x: box.left + width * (0.5 - 0.5 * Math.cos(sweep)) + circle * Math.cos(spin),
      // Drops to the next row around the turns and stays level in between.
      y: box.top + row * (u + Math.sin(2 * sweep) / (2 * Math.PI)) + circle * 0.6 * Math.sin(spin),
      tilt: WOBBLE * Math.sin(spin),
      press: 1 - 0.02 * (1 + Math.sin(spin)),
    }
  }

  const rest: Pose = { ...away, tilt: 0, press: 1 }
  const first = along(0)
  const last = along(ROWS)

  /** Where the sponge is, with the arm still to be pointed at the shoulder. */
  const place = (ms: number): Pose => {
    if (ms <= from) return blend(rest, first, easeOut(Math.max(0, ms) / ENTER_MS))
    if (ms >= to) return blend(last, rest, easeIn(Math.min(1, (ms - to) / EXIT_MS)))
    return along(((ms - from) / (to - from)) * ROWS)
  }
  const poseAt = (ms: number): Pose => {
    const p = place(ms)
    return { ...p, tilt: aim(p, shoulder) + p.tilt }
  }

  const times = Array.from({ length: Math.ceil(duration / FRAME_MS) + 1 }, (_, i) => Math.min(duration, i * FRAME_MS))

  return {
    duration,
    from,
    to,
    poseAt,
    reach(point, radius) {
      for (const t of times) {
        if (t < from || t > to) continue
        const p = poseAt(t)
        if (Math.hypot(p.x - point.x, p.y - point.y) <= radius) return t
      }
      return to - ROW_MS / 2
    },
    // One keyframe per display frame, played linearly: the curve itself carries the easing.
    keyframes: () => times.map((t) => ({ transform: toTransform(poseAt(t)), offset: t / duration })),
  }
}
