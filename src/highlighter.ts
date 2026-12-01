/**
 * The highlighter: drag across a `.mark` to ink it, or click / press Enter
 * to let it sweep by itself. A stroke that covers enough of the line commits
 * and hands the story id to `onCommit`; a half-hearted one retracts.
 * Lines that are already inked just open on click.
 */

const COMMIT_AT = 0.45
const CLICK_SLOP_PX = 6
const AUTO_SWEEP_MS = 520

type Commit = (id: string, mark: HTMLElement) => void

interface Drag {
  pointerId: number
  startX: number
  progress: number
  wasDone: boolean
}

export function setupHighlighter(marks: HTMLElement[], isDone: (id: string) => boolean, onCommit: Commit) {
  marks.forEach((mark, i) => {
    const id = mark.dataset.story!
    mark.dataset.n = String(i + 1)
    mark.tabIndex = 0
    mark.setAttribute('role', 'button')
    mark.setAttribute('aria-haspopup', 'dialog')
    mark.setAttribute('aria-controls', 'note')
    if (isDone(id)) settle(mark)

    let drag: Drag | null = null

    mark.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || document.body.dataset.tool !== 'highlighter') return
      const wasDone = mark.classList.contains('is-done')
      drag = { pointerId: e.pointerId, startX: e.clientX, progress: 0, wasDone }
      mark.setPointerCapture(e.pointerId)
      if (!wasDone) mark.classList.add('is-sweeping')
    })

    mark.addEventListener('pointermove', (e) => {
      if (!drag || drag.wasDone || e.pointerId !== drag.pointerId) return
      const rect = mark.getBoundingClientRect()
      const reach = (e.clientX - rect.left) / rect.width
      drag.progress = Math.max(drag.progress, Math.min(1, reach))
      setProgress(mark, drag.progress)
    })

    const finish = (e: PointerEvent, cancelled: boolean) => {
      if (!drag || e.pointerId !== drag.pointerId) return
      const { progress, wasDone, startX } = drag
      const wasClick = Math.abs(e.clientX - startX) < CLICK_SLOP_PX
      drag = null
      mark.classList.remove('is-sweeping')

      if (wasDone) {
        if (!cancelled && wasClick) onCommit(id, mark)
        return
      }
      if (cancelled) return setProgress(mark, 0)
      if (wasClick) return sweep(mark, id, onCommit)
      if (progress >= COMMIT_AT) {
        setProgress(mark, 1)
        return commit(mark, id, onCommit)
      }
      setProgress(mark, 0)
    }
    mark.addEventListener('pointerup', (e) => finish(e, false))
    mark.addEventListener('pointercancel', (e) => finish(e, true))

    mark.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return
      e.preventDefault()
      if (mark.classList.contains('is-done')) onCommit(id, mark)
      else sweep(mark, id, onCommit)
    })
  })
}

function setProgress(mark: HTMLElement, p: number) {
  mark.style.setProperty('--p', p.toFixed(3))
}

function settle(mark: HTMLElement) {
  setProgress(mark, 1)
  mark.classList.add('is-done')
}

function sweep(mark: HTMLElement, id: string, onCommit: Commit) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  setProgress(mark, 1)
  window.setTimeout(() => commit(mark, id, onCommit), reduce ? 0 : AUTO_SWEEP_MS)
}

function commit(mark: HTMLElement, id: string, onCommit: Commit) {
  settle(mark)
  onCommit(id, mark)
}
