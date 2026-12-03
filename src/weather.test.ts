import { describe as group, expect, it } from 'vitest'
import { describe, skyFor } from './weather'

group('weather window', () => {
  it('folds WMO codes into skies it can draw', () => {
    expect([0, 2, 45, 61, 81, 73, 86, 95].map(skyFor)).toEqual([
      'clear',
      'cloudy',
      'fog',
      'rain',
      'rain',
      'snow',
      'snow',
      'storm',
    ])
  })

  it('says it in English or Dutch, and guesses when offline', () => {
    expect(describe('rain', 11.6, 'en')).toBe('12° and raining in NL')
    expect(describe('clear', 3, 'nl')).toBe('3° en helder in NL')
    expect(describe('rain', null, 'en')).toBe('probably raining in NL')
  })
})
