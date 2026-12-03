import { isTyping } from './keys'

const KEYS: [string, string][] = [
  ['Tab / Enter', 'highlight the focused line'],
  ['n', 'next story you haven’t read'],
  ['1 / 2', 'pick up (or put down) the stamp or pen'],
  ['3', 'wipe the stamps off'],
  ['Esc', 'put the note away'],
  ['?', 'this sticky note'],
]

/** Keyboard shortcuts, plus a sticky note listing them on `?`. */
export function setupShortcuts({ nextUnread }: { nextUnread: () => void }) {
  const card = document.createElement('aside')
  card.className = 'keys sticky'
  card.setAttribute('aria-label', 'Keyboard shortcuts')
  card.hidden = true
  card.innerHTML = `<p class="keys__title">Shortcuts</p><dl>${KEYS.map(
    ([k, v]) => `<div><dt><kbd>${k}</kbd></dt><dd>${v}</dd></div>`,
  ).join('')}</dl>`
  document.body.append(card)

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
    if (e.key === '?') card.hidden = !card.hidden
    else if (e.key === 'Escape') card.hidden = true
    else if (e.key === 'n') nextUnread()
  })
}
