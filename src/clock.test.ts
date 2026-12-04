import { describe, expect, it } from 'vitest'
import { guess } from './clock'

describe('desk clock', () => {
  it('starts weekdays with karak', () => {
    expect(guess('Mon', 7)).toBe('first karak of the day')
    expect(guess('Thu', 8)).toBe('first karak of the day')
  })
  it('is at work on weekdays from 9 to 5', () => {
    expect(guess('Mon', 9)).toBe('in the zone at IACT')
    expect(guess('Fri', 16)).toBe('in the zone at IACT')
  })
  it('is off duty after 5 on weekdays', () => {
    expect(guess('Wed', 17)).toBe('off duty: crochet hook in hand')
    expect(guess('Tue', 22)).toBe('off duty: crochet hook in hand')
  })
  it('is off on weekends, mornings included', () => {
    expect(guess('Sat', 8)).toBe('weekend: no laptop, promise')
    expect(guess('Sun', 15)).toBe('weekend: no laptop, promise')
  })
  it('sleeps at night', () => {
    expect(guess('Mon', 3)).toBe('asleep (dreaming in code)')
    expect(guess('Sat', 23)).toBe('asleep (dreaming in code)')
  })
})
