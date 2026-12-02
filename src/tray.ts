import { TOOLS, currentTool, onTool, setTool, type Tool } from './tools'
import { isTyping } from './keys'
import { onLang, say } from './i18n'

const LABELS: Record<Tool, string> = {
  highlighter: 'Highlighter',
  stamp: 'Stamp',
  pen: 'Pen',
}

/** Wires the pencil case: clicks, arrow keys inside it, and 1–3 anywhere. */
export function setupTray(onClear: (tool: Tool) => void) {
  const tray = document.querySelector<HTMLElement>('.tray')!
  const buttons = [...tray.querySelectorAll<HTMLButtonElement>('[role="radio"]')]
  const label = tray.querySelector<HTMLElement>('[data-tray-label]')!
  const clear = tray.querySelector<HTMLButtonElement>('[data-tray-clear]')!

  const sync = (tool: Tool) => {
    buttons.forEach((b) => {
      const on = b.dataset.tool === tool
      b.setAttribute('aria-checked', String(on))
      b.tabIndex = on ? 0 : -1
    })
    label.textContent = say(LABELS[tool])
    clear.hidden = tool !== 'stamp' && tool !== 'pen'
  }

  buttons.forEach((b) => b.addEventListener('click', () => setTool(b.dataset.tool as Tool)))
  tray.querySelector('[role="radiogroup"]')!.addEventListener('keydown', (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[(e as KeyboardEvent).key]
    if (!step) return
    e.preventDefault()
    const next = TOOLS[(TOOLS.indexOf(currentTool()) + step + TOOLS.length) % TOOLS.length]
    setTool(next)
    buttons.find((b) => b.dataset.tool === next)!.focus()
  })
  clear.addEventListener('click', () => onClear(currentTool()))

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
    const index = Number(e.key) - 1
    if (index >= 0 && index < TOOLS.length) setTool(TOOLS[index])
  })

  document.body.dataset.tool = 'highlighter'
  sync('highlighter')
  onTool(sync)
  onLang(() => sync(currentTool()))
}
