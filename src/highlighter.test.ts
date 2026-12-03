import { beforeEach, describe, expect, it, vi } from 'vitest'
import { setupHighlighter } from './highlighter'

function line(id: string) {
  document.body.innerHTML = `<article class="sheet"><p><span class="mark" data-story="${id}">Software Engineer Intern</span></p></article>`
  document.body.dataset.tool = 'hand'
  return document.querySelector<HTMLElement>('.mark')!
}

const press = (el: HTMLElement, key: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))

describe('highlighter', () => {
  beforeEach(() => vi.useFakeTimers())

  it('makes each line a numbered, focusable button', () => {
    const mark = line('trimm')
    setupHighlighter([mark], () => false, () => {})
    expect(mark.getAttribute('role')).toBe('button')
    expect(mark.tabIndex).toBe(0)
    expect(mark.dataset.n).toBe('1')
  })

  it('sweeps and opens the story from the keyboard', async () => {
    const mark = line('trimm')
    const open = vi.fn()
    setupHighlighter([mark], () => false, open)
    press(mark, 'Enter')
    expect(open).not.toHaveBeenCalled()
    await vi.runAllTimersAsync()
    expect(open).toHaveBeenCalledWith('trimm', mark)
    expect(document.querySelector('.ink')).toBeNull()
    expect(mark.classList.contains('is-done')).toBe(true)
  })

  it('opens an already-inked line straight away', () => {
    const mark = line('codhas')
    const open = vi.fn()
    setupHighlighter([mark], (id) => id === 'codhas', open)
    expect(mark.classList.contains('is-done')).toBe(true)
    press(mark, ' ')
    expect(open).toHaveBeenCalledOnce()
  })

  it('ignores other keys', () => {
    const mark = line('trimm')
    const open = vi.fn()
    setupHighlighter([mark], () => false, open)
    press(mark, 'a')
    vi.runAllTimers()
    expect(open).not.toHaveBeenCalled()
  })
})
