import '@fontsource-variable/bricolage-grotesque'
import '@fontsource/lilex/400.css'
import '@fontsource/lilex/600.css'
import '@fontsource/caveat/500.css'
import './styles/tokens.css'
import './styles/sheet.css'
import './styles/note.css'
import './styles/demos.css'
import './styles/desk.css'
import './styles/tools.css'
import './styles/intro.css'
import './styles/print.css'

import { setupHighlighter } from './highlighter'
import { createNote } from './note'
import { createProgress } from './progress'
import { stories, type SkillId } from './stories'
import { getTheme, onTheme, setTheme } from './theme'
import { greetDevelopers } from './console'
import { makeDraggable, placeProps, setupPostcard } from './desk'
import { setupTray } from './tray'
import { setupTorch } from './torch'
import { setupStamp } from './stamp'
import { setupPen } from './pen'
import { playIntro } from './intro'
import { isSoundOn, setSound, sounds } from './sound'
import { onTool } from './tools'
import { setupShortcuts } from './shortcuts'
import { setupClock } from './clock'
import { setupGreeting } from './greet'

const marks = [...document.querySelectorAll<HTMLElement>('.mark[data-story]')]
const markFor = (id: string) => marks.find((m) => m.dataset.story === id)!
const order = marks.map((m) => m.dataset.story!)

/* ---------- toast ---------- */

const toastEl = document.querySelector<HTMLElement>('.toast')!
let toastTimer = 0
function toast(text: string, ms = 3200) {
  toastEl.textContent = text
  toastEl.hidden = false
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => (toastEl.hidden = true), ms)
}

/* ---------- progress ---------- */

const tallyFound = document.querySelector<HTMLElement>('[data-tally-found]')!
const tallyTotal = document.querySelector<HTMLElement>('[data-tally-total]')!
const tallyInk = document.querySelector<HTMLElement>('.tally__ink')!

const progress = createProgress(order.length, (found, total) => {
  tallyFound.textContent = String(found)
  tallyTotal.textContent = String(total)
  tallyInk.style.setProperty('--p', String(found / total))
})

/* ---------- highlighter + notes ---------- */

function openStory(id: string) {
  const mark = markFor(id)
  const fresh = progress.add(id)
  if (!mark.classList.contains('is-done')) {
    mark.style.setProperty('--p', '1')
    mark.classList.add('is-done')
  }
  if (!matchMedia('(min-width: 1180px)').matches || !inView(mark)) {
    const wide = matchMedia('(min-width: 1180px)').matches
    // On phones the note is a bottom sheet, so keep the line near the top, above it.
    mark.scrollIntoView({ block: wide ? 'center' : 'start', behavior: 'smooth' })
  }
  if (fresh) sounds.squeak()
  sounds.rustle()
  note.open(id, mark)
  if (fresh && progress.size === order.length) {
    // The reward: a gold highlighter, applied as a token override like any theme.
    const { mode, tokens } = getTheme()
    setTheme({ mode, tokens: { ...tokens, '--marker': '#f2b705', '--marker-ink': '#b07d00' } }, { scan: true })
    toast('That’s every story. Most people stop at three, so here’s a highlighter in souk gold. Say hi: rizel.a@icloud.com', 8000)
  }
}

const inView = (el: HTMLElement) => {
  const r = el.getBoundingClientRect()
  return r.top > 60 && r.bottom < innerHeight - 40
}

const note = createNote({ order, isFound: progress.has, openStory })
setupHighlighter(marks, progress.has, (id) => openStory(id))

/* ---------- skills: where did I use this? ---------- */

const uses = new Map<SkillId, string[]>()
for (const [id, story] of Object.entries(stories)) {
  for (const skill of story.skills) uses.set(skill, [...(uses.get(skill) ?? []), id])
}

const skillButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-skill]')]
skillButtons.forEach((btn) => {
  const ids = uses.get(btn.dataset.skill as SkillId) ?? []
  btn.setAttribute('aria-pressed', 'false')
  if (ids.length) btn.dataset.uses = String(ids.length)

  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true'
    skillButtons.forEach((b) => b.setAttribute('aria-pressed', 'false'))
    marks.forEach((m) => m.classList.remove('is-related'))
    if (!on) return
    btn.setAttribute('aria-pressed', 'true')
    if (!ids.length) return toast(`No story about ${btn.textContent} on this page yet. Ask me about it.`)
    ids.forEach((id) => markFor(id).classList.add('is-related'))
    markFor(ids[0]).scrollIntoView({ block: 'center', behavior: 'smooth' })
    toast(`${btn.textContent}: ${ids.length} ${ids.length === 1 ? 'story' : 'stories'} pulsing on the CV.`)
  })
})

/* ---------- desk tools ---------- */

const digitize = document.querySelector<HTMLButtonElement>('[data-action="digitize"]')!
const syncDigitize = () => {
  const pixels = getTheme().mode === 'pixels'
  digitize.setAttribute('aria-pressed', String(pixels))
  digitize.querySelector('.tool__label')!.textContent = pixels ? 'Back to paper' : 'Digitize'
}
digitize.addEventListener('click', () => {
  const pixels = getTheme().mode === 'pixels'
  setTheme({ mode: pixels ? 'paper' : 'pixels', tokens: {} }, { scan: true })
})
onTheme(() => {
  pen.redraw()
  syncDigitize()
  note.redraw()
})
syncDigitize()

document.querySelector('[data-action="print"]')!.addEventListener('click', () => print())

greetDevelopers(order.length)

/* ---------- the desk ---------- */

const fine = matchMedia('(pointer: fine)').matches
const props = [...document.querySelectorAll<HTMLElement>('.prop[data-prop-for], .prop[data-prop-at]')]
document.querySelectorAll<HTMLElement>('[data-drag]').forEach((el) => {
  const storyId = el.dataset.propFor
  if (!fine && !storyId && !el.dataset.toast) return // let touch visitors scroll past the hero scraps
  const message = el.dataset.toast
  makeDraggable(el, { onTap: storyId ? () => openStory(storyId) : message ? () => toast(message) : undefined })
})
placeProps(props, (id) => marks.find((m) => m.dataset.story === id))

/* ---------- the pencil case ---------- */

const stamps = setupStamp(() => sounds.thunk())
const pen = setupPen(() => sounds.scratch())

setupTray((tool) => {
  if (tool === 'stamp') stamps.clear()
  if (tool === 'pen') pen.clear()
})

const torch = setupTorch((found, total) => {
  if (document.body.dataset.tool === 'torch') {
    document.querySelector('[data-tray-label]')!.textContent = 'UV ' + found + '/' + total
  }
})

playIntro()

/* ---------- sound ---------- */

const soundBtn = document.querySelector<HTMLButtonElement>('[data-action="sound"]')!
const syncSound = () => {
  soundBtn.setAttribute('aria-pressed', String(isSoundOn()))
  soundBtn.textContent = isSoundOn() ? 'Sound on' : 'Sound off'
}
soundBtn.addEventListener('click', () => {
  setSound(!isSoundOn())
  syncSound()
  sounds.tick()
})
onTool(() => sounds.tick())
syncSound()

/* ---------- first-use hints for each tool ---------- */

const toolHints: Partial<Record<string, string>> = {
  torch: 'UV torch: sweep it over the CV. Some notes are written in invisible ink.',
  stamp: 'Stamp: press anywhere on the CV to leave your verdict. LGTM, shabash, mabrook. Only you see them.',
  pen: 'Pen: doodle on my CV, I don’t mind. It stays on your copy.',
}
const hinted = new Set<string>(JSON.parse(localStorage.getItem('annotated:hints') ?? '[]') as string[])
onTool((tool) => {
  const hint = toolHints[tool]
  if (!hint || hinted.has(tool)) return
  hinted.add(tool)
  localStorage.setItem('annotated:hints', JSON.stringify([...hinted]))
  toast(hint, 4500)
})

setupShortcuts({
  nextUnread: () => openStory(order.find((id) => !progress.has(id)) ?? order[0]),
})

setupPostcard(
  (text) => toast(text),
  () => {
    const parts = [`${progress.size} of ${order.length} stories`, `${torch.found()} of ${torch.total} ink notes`]
    const stamped = stamps.count ? `, and you stamped my CV ${stamps.count} time${stamps.count === 1 ? '' : 's'}` : ''
    return `P.S. You found ${parts.join(' and ')}${stamped}.`
  },
)

setupClock()
setupGreeting()
