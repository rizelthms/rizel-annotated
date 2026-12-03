import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createProgress } from './progress'

describe('progress', () => {
  beforeEach(() => localStorage.clear())

  it('reports the starting count', () => {
    const onChange = vi.fn()
    createProgress(Array.from({ length: 12 }, (_, i) => `s${i}`), onChange)
    expect(onChange).toHaveBeenCalledWith(0, 12)
  })

  it('counts a story once, however often it is opened', () => {
    const onChange = vi.fn()
    const progress = createProgress(['trimm', 'codhas', 'roots'], onChange)
    expect(progress.add('trimm')).toBe(true)
    expect(progress.add('trimm')).toBe(false)
    expect(progress.size).toBe(1)
    expect(onChange).toHaveBeenLastCalledWith(1, 3)
  })

  it('remembers found stories between visits', () => {
    createProgress(['trimm', 'codhas', 'roots'], () => {}).add('codhas')
    const again = createProgress(['trimm', 'codhas', 'roots'], () => {})
    expect(again.has('codhas')).toBe(true)
    expect(again.has('trimm')).toBe(false)
  })

  it('forgets stories that are no longer on the page', () => {
    localStorage.setItem('annotated:found', JSON.stringify(['trimm', 'old-story']))
    const onChange = vi.fn()
    const progress = createProgress(['trimm', 'codhas'], onChange)
    expect(onChange).toHaveBeenCalledWith(1, 2)
    expect(progress.has('old-story')).toBe(false)
  })

  it('survives corrupted storage', () => {
    localStorage.setItem('annotated:found', '{not json')
    expect(createProgress(['trimm', 'codhas', 'roots'], () => {}).size).toBe(0)
  })
})
