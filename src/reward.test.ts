import { describe, expect, it } from 'vitest'
import { gold, launch, twinkle } from './reward'

describe('gold confetti', () => {
  it('fires from both bottom corners and showers across the whole width', () => {
    const bits = launch(1200, 800)
    expect(bits.some((b) => b.x === 0 && b.y > 800)).toBe(true)
    expect(bits.some((b) => b.x === 1200 && b.y > 800)).toBe(true)
    const shower = bits.filter((b) => b.y < 0)
    expect(Math.min(...shower.map((b) => b.x))).toBeLessThan(200)
    expect(Math.max(...shower.map((b) => b.x))).toBeGreaterThan(1000)
  })

  it('aims each cannon up and in towards the middle', () => {
    for (const b of launch(1200, 800).filter((b) => b.y > 800)) {
      expect(b.vy).toBeLessThan(0)
      expect(Math.sign(b.vx)).toBe(b.x === 0 ? 1 : -1)
    }
  })

  it('sends fewer pieces on a phone', () => {
    expect(launch(375, 812).length).toBeLessThan(launch(1200, 800).length)
  })

  it('keeps still when motion is reduced', () => {
    expect(twinkle(1200, 800).every((b) => b.vx === 0 && b.vy === 0 && b.spin === 0)).toBe(true)
  })

  it('makes foil brighter as it turns to face you', () => {
    const light = (c: string) => Number(c.match(/(\d+)%\)$/)![1])
    expect(light(gold(45, 1))).toBeGreaterThan(light(gold(45, 0)))
  })
})
