import { describe, expect, it } from 'vitest'
import { courseAt, heading, loopBottom, type Course } from './flight'

const course: Course = { start: { x: 900, y: 140 }, centre: { x: 600, y: 380 }, radius: 180, end: { x: 520, y: 640 } }

const near = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  expect(a.x).toBeCloseTo(b.x, 6)
  expect(a.y).toBeCloseTo(b.y, 6)
}

describe('the paper plane’s course', () => {
  it('leaves the note and lands on the postcard', () => {
    near(courseAt(course, 'climb', 0), course.start)
    near(courseAt(course, 'glide', 1), course.end)
  })

  it('joins each leg to the next without a gap', () => {
    near(courseAt(course, 'climb', 1), loopBottom(course))
    near(courseAt(course, 'loop', 0), loopBottom(course))
    near(courseAt(course, 'loop', 1), loopBottom(course))
    near(courseAt(course, 'glide', 0), loopBottom(course))
  })

  it('flies right through the bottom of the loop, then climbs', () => {
    const e = 1e-3
    for (const [leg, t] of [['climb', 1 - e], ['loop', 0], ['loop', 1 - e], ['glide', 0]] as const) {
      const a = heading(courseAt(course, leg, t), courseAt(course, leg, t + e))
      expect(Math.abs(a)).toBeLessThan(0.05)
    }
    // a quarter of the way round it is going straight up
    expect(courseAt(course, 'loop', 0.25).x).toBeCloseTo(course.centre.x + course.radius, 6)
    expect(courseAt(course, 'loop', 0.5).y).toBeCloseTo(course.centre.y - course.radius, 6)
  })
})
