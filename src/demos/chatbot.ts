import type { Demo } from '../note'

type Lang = 'en' | 'nl'

interface Intent {
  match: RegExp
  en: string
  nl: string
}

// A tiny rule-based bot. It only knows what's on this CV, which is honest at least.
const intents: Intent[] = [
  {
    match: /\b(hi|hello|hey|hoi|hallo|goedemiddag|goedemorgen)\b/i,
    en: 'Hi! I’m a very small bot that knows about Rizel. Ask me about Rizel’s work, skills, studies or how to get in touch.',
    nl: 'Hoi! Ik ben een heel klein botje dat alles over Rizel weet. Vraag me naar werk, skills, studie of contact.',
  },
  {
    match: /(work|experience|job|intern|trimm|gomeddo|werk|ervaring|stage)/i,
    en: 'Most recently: software engineer intern at TRIMM (2025–2026), building a Mendix design system with runtime theming. Before that, frontend intern at GoMeddo, building examples on their JavaScript SDK.',
    nl: 'Meest recent: software engineer stagiair bij TRIMM (2025–2026): een Mendix design system met runtime theming. Daarvoor frontend stagiair bij GoMeddo, met voorbeelden op hun JavaScript SDK.',
  },
  {
    match: /(skill|stack|language|tech|react|flutter|java|vaardig|talen)/i,
    en: 'Day to day: JavaScript/TypeScript, React, HTML and CSS. Also Java, Flutter/Dart, SQL, C#, a bit of C++ on Arduino, Mendix and Docker.',
    nl: 'Dagelijks: JavaScript/TypeScript, React, HTML en CSS. Daarnaast Java, Flutter/Dart, SQL, C#, wat C++ op Arduino, Mendix en Docker.',
  },
  {
    match: /(project|built|build|codhas|chatbot|gebouwd|bouw)/i,
    en: 'Rizel’s favourite is probably CODHAS: the first digital case system for a human-rights organisation in Congo, offline-first, built in 8 weeks. Highlight it on the CV for the full story.',
    nl: 'Rizels favoriet is waarschijnlijk CODHAS: het eerste digitale casussysteem voor een mensenrechtenorganisatie in Congo, offline-first, gebouwd in 8 weken. Markeer het op het cv voor het hele verhaal.',
  },
  {
    match: /(study|studied|school|education|degree|saxion|studie|opleiding)/i,
    en: 'ICT – Software Engineering at Saxion University of Applied Sciences (2021–2026), with a minor in Digital Intelligence (grade 8).',
    nl: 'HBO-ICT Software Engineering aan Saxion (2021–2026), met een minor Digital Intelligence (cijfer 8).',
  },
  {
    match: /(where|location|live|based|amsterdam|waar|woon)/i,
    en: 'Amsterdam, the Netherlands.',
    nl: 'Amsterdam.',
  },
  {
    match: /(hire|available|job|open to|contact|email|reach|beschikbaar|bereik|mail)/i,
    en: 'Rizel is looking for a first junior software engineering role. Email: rizel.a@icloud.com, or LinkedIn: linkedin.com/in/rizelt.',
    nl: 'Rizel zoekt een eerste baan als junior software engineer. Mail: rizel.a@icloud.com, of LinkedIn: linkedin.com/in/rizelt.',
  },
  {
    match: /(colou?r|pink|kleur|roze)/i,
    en: 'Pink. You may have noticed the highlighter.',
    nl: 'Roze. Misschien had je de markeerstift al gezien.',
  },
]

const fallback: Record<Lang, string> = {
  en: 'I’m a small bot, so that one’s beyond me. Try asking about Rizel’s work, skills, projects or how to get in touch.',
  nl: 'Daar ben ik te klein voor. Vraag me naar werk, skills, projecten of hoe je contact opneemt.',
}

const suggestions: Record<Lang, string[]> = {
  en: ['What has Rizel built?', 'Skills?', 'Available for work?'],
  nl: ['Wat heeft Rizel gebouwd?', 'Welke skills?', 'Beschikbaar?'],
}

const mount: Demo = (root) => {
  let lang: Lang = 'en'
  let timer = 0

  root.innerHTML = `
    <div class="cb">
      <div class="d-row cb__models" role="group" aria-label="Language model">
        <span class="d-label">model</span>
        <button type="button" class="d-btn" data-lang="en" aria-pressed="true">rizel-en</button>
        <button type="button" class="d-btn" data-lang="nl" aria-pressed="false">rizel-nl</button>
      </div>
      <ol class="cb__log" data-log aria-live="polite"></ol>
      <div class="d-row cb__sugs" data-sugs></div>
      <form class="cb__form" data-form>
        <input class="d-input" name="q" autocomplete="off" aria-label="Your question" />
        <button class="d-btn d-btn--ink" type="submit">Send</button>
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
      const hit = intents.find((i) => i.match.test(q))
      typing.classList.remove('is-typing')
      typing.textContent = hit ? hit[lang] : fallback[lang]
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

  say('bot', intents[0].en)
  renderSugs()
  return () => clearTimeout(timer)
}

export default mount
