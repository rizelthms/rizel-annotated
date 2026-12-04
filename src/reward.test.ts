import { describe, expect, it } from 'vitest'
import { tintsOf, toHsl } from './reward'

describe('confetti colours', () => {
  it('reads a colour as hue, saturation and lightness', () => {
    expect(toHsl(255, 0, 0)).toEqual([0, 100, 50])
    expect(toHsl(0, 0, 255)).toEqual([240, 100, 50])
    expect(toHsl(128, 128, 128)).toEqual([0, 0, 50])
  })

  it('leads with the theme marker and adds a neighbour and its opposite', () => {
    const [ink, near, far] = tintsOf([255, 79, 163])
    expect(ink).toBe('rgb(255 79 163)')
    expect(near).toMatch(/^hsl\(11 /)
    expect(far).toMatch(/^hsl\(151 /)
  })

  it('keeps the tints bright when the marker is a dull grey', () => {
    const [, near] = tintsOf([90, 90, 90])
    expect(near).toBe('hsl(40 55% 55%)')
  })
})
