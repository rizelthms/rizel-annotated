import { describe, expect, it } from 'vitest'
import { guess } from './clock'

describe('desk clock', () => {
  it('is at work on weekdays from 9 to 5', () => {
    expect(guess('Mon', 9)).toBe('busy building at IACT')
    expect(guess('Fri', 16)).toBe('busy building at IACT')
  })
  it('is at home after 5 on weekdays', () => {
    expect(guess('Wed', 17)).toBe('at home: relaxing, crocheting or reading')
    expect(guess('Tue', 20)).toBe('at home: relaxing, crocheting or reading')
  })
  it('is off on weekends', () => {
    expect(guess('Sat', 11)).toBe('weekend: relaxing, out of office')
    expect(guess('Sun', 15)).toBe('weekend: relaxing, out of office')
  })
  it('sleeps at night', () => {
    expect(guess('Mon', 3)).toBe('probably asleep')
  })
})
