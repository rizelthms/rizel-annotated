import { describe, expect, it } from 'vitest'
import { NEXT, can, canSeeName, countByCategory } from './cases-rules'

describe('CODHAS case rules', () => {
  it('hides names from field officers unless they filed the case', () => {
    expect(canSeeName('field', { mine: false })).toBe(false)
    expect(canSeeName('field', { mine: true })).toBe(true)
  })

  it('lets coordinators and admins see every name', () => {
    expect(canSeeName('coordinator', { mine: false })).toBe(true)
    expect(canSeeName('admin', { mine: false })).toBe(true)
  })

  it('only gives admins the report', () => {
    expect(Object.entries(can).filter(([, r]) => r.report).map(([role]) => role)).toEqual(['admin'])
  })

  it('cycles a case through its statuses', () => {
    expect(NEXT.open).toBe('in mediation')
    expect(NEXT['in mediation']).toBe('closed')
    expect(NEXT.closed).toBe('open')
  })

  it('counts cases per category, including empty ones', () => {
    const counts = countByCategory([{ category: 'Threats' }, { category: 'Threats' }, { category: 'Detention' }])
    expect(Object.fromEntries(counts)).toEqual({
      'Land dispute': 0,
      Detention: 1,
      Threats: 2,
      'Mediation request': 0,
    })
  })
})
