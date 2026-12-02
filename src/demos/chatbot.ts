import type { Demo } from '../note'
import { intents, reply, suggestions, type Lang } from './chatbot-brain'
import { getLang, tr } from '../i18n'

const mount: Demo = (root) => {
  let lang: Lang = getLang()
  let timer = 0

  root.innerHTML = `
    <div class="cb">
      <div class="d-row cb__models" role="group" aria-label="${tr('Language model', 'Taalmodel')}">
        <span class="d-label">model</span>
        <button type="button" class="d-btn" data-lang="en" aria-pressed="${lang === 'en'}">rizel-en</button>
        <button type="button" class="d-btn" data-lang="nl" aria-pressed="${lang === 'nl'}">rizel-nl</button>
      </div>
      <ol class="cb__log" data-log aria-live="polite"></ol>
      <div class="d-row cb__sugs" data-sugs></div>
      <form class="cb__form" data-form>
        <input class="d-input" name="q" autocomplete="off" aria-label="${tr('Your question', 'Jouw vraag')}" />
        <button class="d-btn d-btn--ink" type="submit">${tr('Send', 'Verstuur')}</button>
      </form>
    </div>`

  const log = root.querySelector<HTMLElement>('[data-log]')!
  const sugs = root.querySelector<HTMLElement>('[data-sugs]')!
  const form = root.querySelector<HTMLFormElement>('[data-form]')!
  const input = form.querySelector<HTMLInputElement>('input')!

  const say = (who: 'bot' | 'you', text: string) => {
    const li = document.createElement('li')
    li.className = `cb__msg cb__msg--${who}`
    li.textContent = text
    log.append(li)
    log.scrollTop = log.scrollHeight
    return li
  }

  const renderSugs = () => {
    input.placeholder = lang === 'en' ? 'Ask about Rizel…' : 'Vraag iets over Rizel…'
    sugs.innerHTML = suggestions[lang].map((s) => `<button type="button" class="cb__sug">${s}</button>`).join('')
  }

  const ask = (q: string) => {
    if (!q.trim()) return
    say('you', q)
    const typing = say('bot', '…')
    typing.classList.add('is-typing')
    clearTimeout(timer)
    timer = window.setTimeout(() => {
      typing.classList.remove('is-typing')
      typing.textContent = reply(q, lang)
      log.scrollTop = log.scrollHeight
    }, 550)
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    ask(input.value)
    input.value = ''
  })
  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement
    if (t.matches('.cb__sug')) ask(t.textContent ?? '')
    const l = t.closest<HTMLElement>('[data-lang]')?.dataset.lang as Lang | undefined
    if (l && l !== lang) {
      lang = l
      root.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b === t)))
      say('bot', lang === 'en' ? 'Switched to the English model.' : 'Overgeschakeld naar het Nederlandse model.')
      renderSugs()
    }
  })

  say('bot', intents[0][lang])
  renderSugs()
  return () => clearTimeout(timer)
}

export default mount
