import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { setLang, translate } from './i18n'
import { stories } from './stories'
import { storiesNl } from './stories-nl'

describe('English and Dutch', () => {
  it('has every story in Dutch', () => {
    for (const [id, en] of Object.entries(stories)) {
      const nl = storiesNl[id]
      expect(nl, id).toBeDefined()
      expect(nl.body.length, id).toBe(en.body.length)
      expect(nl.links?.length ?? 0, id).toBeLessThanOrEqual(en.links?.length ?? 0)
      if (nl.demo) expect(en.demo, id).toBeDefined()
    }
  })

  it('switches the page to Dutch and back without losing the story lines', () => {
    document.body.innerHTML = readFileSync('index.html', 'utf8').split('<body>')[1].split('<script')[0]
    const about = () => document.querySelector('#h-about')!.textContent
    const mark = document.querySelector('[data-story="about"]')!
    translate(document.body)
    setLang('nl')
    expect(about()).toBe('Over mij')
    expect(document.documentElement.lang).toBe('nl')
    expect(document.querySelector('[data-story="about"]')).toBe(mark)
    expect(mark.textContent).toBe('Bekend als betrouwbaar en precies')
    expect(document.querySelector('.cv-avatar')!.getAttribute('aria-label')).toMatch(/Dat ben ik/)
    setLang('en')
    expect(about()).toBe('About me')
    expect(mark.textContent).toBe('Known for being reliable and detail-oriented')
  })
})
