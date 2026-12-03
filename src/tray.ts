import { TOOLS, currentTool, onTool, setTool, type Tool } from './tools'
import { isTyping } from './keys'
import { onLang, say, tr } from './i18n'

const LABELS: Record<Tool, string> = {
  hand: 'Pencil case',
  stamp: 'Stamp',
  pen: 'Pen',
}

interface Tray {
  /** Shows how many stamps are on the CV, on the stamp itself. */
  setStampCount(n: number): void
}

/**
 * The pencil case starts zipped shut. Unzip it to get at the stamp, the pen
 * and the wiper; zip it up again to put everything away. Inside, tap a tool
 * (or press 1–2) to pick it up and again to put it down; 3 wipes the stamps.
 */
export function setupTray({ onClear, onWipe }: { onClear: (tool: Tool) => void; onWipe: () => void }): Tray {
  const tray = document.querySelector<HTMLElement>('.tray')!
  const zip = tray.querySelector<HTMLButtonElement>('.tray__zip')!
  const inside = tray.querySelector<HTMLElement>('.tray__inside')!
  const buttons = [...tray.querySelectorAll<HTMLButtonElement>('[data-tool]')]
  const wipe = tray.querySelector<HTMLButtonElement>('[data-action="wipe"]')!
  const count = tray.querySelector<HTMLElement>('[data-stamp-count]')!
  const label = tray.querySelector<HTMLElement>('[data-tray-label]')!
  const clear = tray.querySelector<HTMLButtonElement>('[data-tray-clear]')!

  const isOpen = () => tray.dataset.open === 'true'

  const syncZip = () => {
    zip.setAttribute('aria-expanded', String(isOpen()))
    zip.setAttribute(
      'aria-label',
      isOpen() ? tr('Zip the pencil case shut', 'Rits het etui dicht') : tr('Unzip the pencil case', 'Rits het etui open'),
    )
  }

  const setOpen = (open: boolean) => {
    if (open === isOpen()) return
    tray.dataset.open = String(open)
    inside.inert = !open
    // Zipping it shut puts whatever you were holding back inside.
    if (!open) setTool('hand')
    syncZip()
  }

  const sync = (tool: Tool) => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === tool)))
    label.textContent = say(LABELS[tool])
    clear.hidden = tool === 'hand'
  }

  const toggle = (tool: Tool) => {
    setOpen(true)
    setTool(currentTool() === tool ? 'hand' : tool)
  }

  zip.addEventListener('click', () => setOpen(!isOpen()))
  buttons.forEach((b) => b.addEventListener('click', () => toggle(b.dataset.tool as Tool)))
  wipe.addEventListener('click', onWipe)
  clear.addEventListener('click', () => onClear(currentTool()))

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
    const index = Number(e.key) - 1
    if (index >= 0 && index < TOOLS.length) toggle(TOOLS[index])
    else if (index === TOOLS.length) {
      setOpen(true)
      onWipe()
    }
  })

  document.body.dataset.tool = 'hand'
  sync('hand')
  syncZip()
  onTool(sync)
  onLang(() => {
    sync(currentTool())
    syncZip()
  })

  return {
    setStampCount(n) {
      count.hidden = n === 0
      count.textContent = String(n)
    },
  }
}
