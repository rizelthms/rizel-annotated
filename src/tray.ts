import { TOOLS, currentTool, onTool, setTool, type Tool } from './tools'
import { isTyping } from './keys'
import { onLang, say } from './i18n'

const LABELS: Record<Tool, string> = {
  hand: 'Pencil case',
  stamp: 'Stamp',
  pen: 'Pen',
}

/** Wires the pencil case: tap a tool (or press 1–2) to pick it up, again to put it down. */
export function setupTray(onClear: (tool: Tool) => void) {
  const tray = document.querySelector<HTMLElement>('.tray')!
  const buttons = [...tray.querySelectorAll<HTMLButtonElement>('[data-tool]')]
  const label = tray.querySelector<HTMLElement>('[data-tray-label]')!
  const clear = tray.querySelector<HTMLButtonElement>('[data-tray-clear]')!

  const sync = (tool: Tool) => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === tool)))
    label.textContent = say(LABELS[tool])
    clear.hidden = tool === 'hand'
  }

  const toggle = (tool: Tool) => setTool(currentTool() === tool ? 'hand' : tool)

  buttons.forEach((b) => b.addEventListener('click', () => toggle(b.dataset.tool as Tool)))
  clear.addEventListener('click', () => onClear(currentTool()))

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
    const index = Number(e.key) - 1
    if (index >= 0 && index < TOOLS.length) toggle(TOOLS[index])
  })

  document.body.dataset.tool = 'hand'
  sync('hand')
  onTool(sync)
  onLang(() => sync(currentTool()))
}
