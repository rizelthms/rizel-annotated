import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createProgress } from './progress'

describe('progress', () => {
  beforeEach(() => localStorage.clear())

  it('reports the starting count', () => {
    const onChange = vi.fn()
    createProgress(12, onChange)
    expect(onChange).toHaveBeenCalledWith(0, 12)
  })

  it('counts a story once, however often it is opened', () => {
    const onChange = vi.fn()
    const progress = createProgress(3, onChange)
    expect(progress.add('trimm')).toBe(true)
    expect(progress.add('trimm')).toBe(false)
    expect(progress.size).toBe(1)
    expect(onChange).toHaveBeenLastCalledWith(1, 3)
  })

  it('remembers found stories between visits', () => {
    createProgress(3, () => {}).add('codhas')
    const again = createProgress(3, () => {})
    expect(again.has('codhas')).toBe(true)
    expect(again.has('trimm')).toBe(false)
  })

  it('survives corrupted storage', () => {
    localStorage.setItem('annotated:found', '{not json')
    expect(createProgress(3, () => {}).size).toBe(0)
  })
})
