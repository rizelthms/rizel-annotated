import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { inks } from './ink'
import { stories } from './stories'

// The CV lives in index.html and the stories in TypeScript; these checks keep them in step.
const doc = new DOMParser().parseFromString(readFileSync('index.html', 'utf8'), 'text/html')
const attr = (selector: string, name: string) =>
  [...doc.querySelectorAll(selector)].map((el) => el.getAttribute(name)!)

describe('CV content', () => {
  const marked = attr('.mark[data-story]', 'data-story')

  it('has a story for every highlighted line', () => {
    for (const id of marked) expect(stories, `story "${id}"`).toHaveProperty(id)
  })

  it('highlights a line for every story', () => {
    expect(new Set(marked)).toEqual(new Set(Object.keys(stories)))
  })

  it('anchors every invisible-ink note to something on the CV', () => {
    for (const ink of inks) expect(doc.querySelector(ink.near), ink.near).not.toBeNull()
  })

  it('points every desk prop at a real story', () => {
    for (const id of attr('[data-prop-for]', 'data-prop-for')) expect(stories).toHaveProperty(id)
    for (const id of attr('[data-prop-at]', 'data-prop-at')) expect(marked).toContain(id)
  })

  it('lists every skill a story mentions', () => {
    const listed = new Set(attr('[data-skill]', 'data-skill'))
    for (const story of Object.values(stories)) {
      for (const skill of story.skills) expect(listed, skill).toContain(skill)
    }
  })
})
