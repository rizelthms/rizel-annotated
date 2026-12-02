import { afterEach, describe, expect, it } from 'vitest'
import { setLang } from '../i18n'
import booking from './booking'
import cases from './cases'
import defuse from './defuse'
import review from './review'

describe('demos in Dutch', () => {
  afterEach(() => setLang('en'))

  it('speak Dutch once the page does', () => {
    setLang('nl')
    const checks: [typeof booking, RegExp][] = [
      [booking, /Reserveren/],
      [cases, /Veldmedewerker.*Landconflict/s],
      [defuse, /Lees het knipperen/],
      [review, /Praktijkopdracht 3/],
    ]
    for (const [demo, dutch] of checks) {
      const root = document.createElement('div')
      const stop = demo(root)
      expect(root.textContent).toMatch(dutch)
      stop()
    }
  })
})
