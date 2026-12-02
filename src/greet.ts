import { say } from './i18n'

/** Hello in the languages that shaped me: English, Arabic, Hindi, Dutch. */
const GREETINGS: [word: string, language: string][] = [
  ['hi', 'English'],
  ['marhaba', 'Arabic, from growing up in the UAE'],
  ['namaste', 'Hindi, for my Indian roots'],
  ['hallo', 'Dutch, for where I live now'],
]

export function setupGreeting() {
  const el = document.querySelector<HTMLElement>('[data-greet]')
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  let i = 0
  window.setInterval(() => {
    if (document.hidden) return
    el.classList.add('is-out')
    window.setTimeout(() => {
      i = (i + 1) % GREETINGS.length
      const [word, language] = GREETINGS[i]
      el.textContent = word
      el.title = say(language)
      el.classList.remove('is-out')
    }, 380)
  }, 2800)
}
