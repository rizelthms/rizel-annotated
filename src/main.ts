import '@fontsource-variable/bricolage-grotesque'
import '@fontsource/lilex/400.css'
import '@fontsource/lilex/600.css'
import '@fontsource/caveat/500.css'
import './styles/tokens.css'
import './styles/sheet.css'

import { setupHighlighter } from './highlighter'
import { createProgress } from './progress'

const marks = [...document.querySelectorAll<HTMLElement>('.mark[data-story]')]
const tallyFound = document.querySelector<HTMLElement>('[data-tally-found]')!
const tallyTotal = document.querySelector<HTMLElement>('[data-tally-total]')!
const tallyInk = document.querySelector<HTMLElement>('.tally__ink')!

const progress = createProgress(marks.length, (found, total) => {
  tallyFound.textContent = String(found)
  tallyTotal.textContent = String(total)
  tallyInk.style.setProperty('--p', String(found / total))
})

setupHighlighter(marks, progress.has, (id) => {
  progress.add(id)
})
