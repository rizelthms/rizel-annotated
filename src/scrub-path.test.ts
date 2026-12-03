import { describe, expect, it } from 'vitest'
import { aim, planScrub } from './scrub-path'

const box = { left: 100, top: 100, right: 900, bottom: 700 }
const away = { x: 1400, y: 1200 }
const shoulder = { x: 1600, y: 1800 }
const plan = planScrub(box, away, shoulder, 12)

const posesWhileScrubbing = () => {
  const poses = []
  for (let t = plan.from; t <= plan.to; t += 4) poses.push(plan.poseAt(t))
  return poses
}

describe('planScrub', () => {
  it('reaches in from away and goes back there', () => {
    expect(plan.poseAt(0)).toMatchObject(away)
    expect(plan.poseAt(plan.duration)).toMatchObject(away)
  })

  it('covers the whole box, corner to corner', () => {
    const poses = posesWhileScrubbing()
    const xs = poses.map((p) => p.x)
    const ys = poses.map((p) => p.y)
    expect(Math.min(...xs)).toBeLessThan(box.left + 20)
    expect(Math.max(...xs)).toBeGreaterThan(box.right - 20)
    expect(Math.min(...ys)).toBeLessThan(box.top + 20)
    expect(Math.max(...ys)).toBeGreaterThan(box.bottom - 20)
  })

  it('moves smoothly, with no jumps between frames', () => {
    const poses = posesWhileScrubbing()
    const steps = poses.slice(1).map((p, i) => Math.hypot(p.x - poses[i].x, p.y - poses[i].y))
    expect(Math.max(...steps)).toBeLessThan(12)
  })

  it('keeps the arm pointing back at the shoulder, give or take a wrist rock', () => {
    for (let t = 0; t <= plan.duration; t += 50) {
      const p = plan.poseAt(t)
      expect(Math.abs(p.tilt - aim(p, shoulder))).toBeLessThanOrEqual(3)
    }
    // straight down when the shoulder is straight below, leaning left when it's to the right
    expect(aim({ x: 0, y: 0 }, { x: 0, y: 10 })).toBeCloseTo(0)
    expect(aim({ x: 0, y: 0 }, { x: 10, y: 10 })).toBeCloseTo(-45)
  })

  it('knows when the sponge first gets to a point', () => {
    const t = plan.reach({ x: 500, y: 300 }, 40)
    const p = plan.poseAt(t)
    expect(Math.hypot(p.x - 500, p.y - 300)).toBeLessThanOrEqual(40)
    expect(plan.reach({ x: 500, y: 300 }, 40)).toBeLessThan(plan.reach({ x: 500, y: 650 }, 40))
  })

  it('sends points it never reaches off as it leaves', () => {
    expect(plan.reach({ x: 5000, y: 5000 }, 10)).toBeLessThan(plan.to)
    expect(plan.reach({ x: 5000, y: 5000 }, 10)).toBeGreaterThan(plan.from)
  })

  it('plays as one keyframe per frame from start to end', () => {
    const frames = plan.keyframes()
    expect(frames[0].offset).toBe(0)
    expect(frames.at(-1)!.offset).toBe(1)
    expect(frames.length).toBeGreaterThan(200)
  })
})
