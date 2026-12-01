import { describe, expect, it } from 'vitest'
import { guess } from './clock'

describe('desk clock', () => {
  it('covers every hour of the day', () => {
    for (let h = 0; h < 24; h++) expect(guess(h)).toMatch(/^probably /)
  })
  it('knows the working day', () => {
    expect(guess(10)).toBe('probably building something')
    expect(guess(8)).toBe('probably on my first karak')
    expect(guess(3)).toBe('probably asleep (or debugging)')
  })
})
