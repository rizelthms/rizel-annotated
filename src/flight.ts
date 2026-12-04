/**
 * The paper plane's course, in screen pixels: a climb off the note, one loop
 * the loop, and a glide down onto the postcard. Each leg starts where the one
 * before ends, heading the same way, so the flight never kinks.
 */

export interface Pt {
  x: number
  y: number
}

export interface Course {
  /** Where the plane leaves the note. */
  start: Pt
  /** The middle of the loop. */
  centre: Pt
  radius: number
  /** Where it touches down. */
  end: Pt
}

export type Leg = 'climb' | 'loop' | 'glide'

export function bezier(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const u = 1 - t
  const a = u * u * u
  const b = 3 * u * u * t
  const c = 3 * u * t * t
  const d = t * t * t
  return { x: a * p0.x + b * p1.x + c * p2.x + d * p3.x, y: a * p0.y + b * p1.y + c * p2.y + d * p3.y }
}

/** The bottom of the loop, where the plane enters and leaves it flying right. */
export const loopBottom = ({ centre, radius }: Course): Pt => ({ x: centre.x, y: centre.y + radius })

/** Where the plane is `t` (0 to 1) of the way along one leg. */
export function courseAt(course: Course, leg: Leg, t: number): Pt {
  const { start, centre, radius, end } = course
  const bottom = loopBottom(course)
  if (leg === 'loop') {
    // Up and over, anticlockwise on screen: a full turn back to the bottom.
    const a = Math.PI / 2 - t * Math.PI * 2
    return { x: centre.x + radius * Math.cos(a), y: centre.y + radius * Math.sin(a) }
  }
  if (leg === 'climb') {
    // Lift off the paper first, then swoop down into the loop.
    const lift = Math.max(40, Math.min(radius * 1.4, start.y - 24))
    return bezier(start, { x: start.x, y: start.y - lift }, { x: bottom.x - radius * 1.6, y: bottom.y }, bottom, t)
  }
  return bezier(
    bottom,
    { x: bottom.x + radius * 1.5, y: bottom.y },
    { x: Math.max(16, end.x - radius * 1.6), y: end.y - radius * 1.2 },
    end,
    t,
  )
}

/** The way the nose points, in radians, between two points a moment apart. */
export const heading = (from: Pt, to: Pt) => Math.atan2(to.y - from.y, to.x - from.x)
