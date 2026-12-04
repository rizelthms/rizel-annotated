/**
 * The highlighter: drag across a `.mark` to ink it, or click / press Enter
 * to let it sweep by itself. A stroke that covers enough of the line commits
 * and hands the story id to `onCommit`; a half-hearted one retracts.
 * Lines that are already inked just open on click.
 *
 * While the pen is moving, the ink is a strip of its own laid under each line
 * of the mark and stretched with a transform, which the GPU does without the
 * browser repainting the page. Once the stroke lands, the mark's own background
 * takes over and the strip goes away.
 */

const COMMIT_AT = 0.45
const CLICK_SLOP_PX = 6
const SWEEP_MS = 520

type Commit = (id: string, mark: HTMLElement) => void

interface Drag {
  pointerId: number
  startX: number
  left: number
  width: number
  progress: number
  wasDone: boolean
  ink: Ink
}

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function setupHighlighter(marks: HTMLElement[], isDone: (id: string) => boolean, onCommit: Commit) {
  marks.forEach((mark, i) => {
    const id = mark.dataset.story!
    mark.dataset.n = String(i + 1)
    mark.tabIndex = 0
    mark.setAttribute('role', 'button')
    mark.setAttribute('aria-haspopup', 'dialog')
    mark.setAttribute('aria-controls', 'note')
    // Three jobs are all "Software Engineer": a screen reader also hears where and when.
    const meta = mark.closest('.entry')?.querySelector<HTMLElement>('.entry__meta')
    if (meta) {
      meta.id ||= `meta-${id}`
      mark.setAttribute('aria-describedby', meta.id)
    }
    if (isDone(id)) mark.classList.add('is-done')

    let drag: Drag | null = null
    let frame = 0

    mark.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || document.body.dataset.tool !== 'hand') return
      const wasDone = mark.classList.contains('is-done')
      const rect = mark.getBoundingClientRect()
      drag = { pointerId: e.pointerId, startX: e.clientX, left: rect.left, width: rect.width, progress: 0, wasDone, ink: wasDone ? noInk : layInk(mark) }
      mark.setPointerCapture(e.pointerId)
    })

    mark.addEventListener('pointermove', (e) => {
      if (!drag || drag.wasDone || e.pointerId !== drag.pointerId) return
      drag.progress = Math.max(drag.progress, Math.min(1, (e.clientX - drag.left) / drag.width))
      // one update per frame, however fast the pointer reports
      frame ||= requestAnimationFrame(() => {
        frame = 0
        drag?.ink.follow(drag.progress)
      })
    })

    const finish = (e: PointerEvent, cancelled: boolean) => {
      if (!drag || e.pointerId !== drag.pointerId) return
      const { progress, wasDone, startX, ink } = drag
      const wasClick = Math.abs(e.clientX - startX) < CLICK_SLOP_PX
      drag = null

      if (wasDone) {
        if (!cancelled && wasClick) onCommit(id, mark)
        return
      }
      if (cancelled) return ink.remove()
      if (wasClick) return ink.sweep().then(() => onCommit(id, mark))
      // Open the story once the ink is gliding: the GPU carries the glide
      // on while the page makes room for the note.
      if (progress >= COMMIT_AT) return void ink.sweep(() => onCommit(id, mark))
      void ink.retract()
    }
    mark.addEventListener('pointerup', (e) => finish(e, false))
    mark.addEventListener('pointercancel', (e) => finish(e, true))

    mark.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return
      e.preventDefault()
      if (mark.classList.contains('is-done')) onCommit(id, mark)
      else void highlight(mark).then(() => onCommit(id, mark))
    })
  })
}

/** Ink a line that isn't inked yet with one sweep; resolves when it's done. */
export function highlight(mark: HTMLElement): Promise<void> {
  if (mark.classList.contains('is-done')) return Promise.resolve()
  if (!mark.classList.contains('mark')) {
    mark.classList.add('is-done')
    return Promise.resolve()
  }
  return layInk(mark).sweep()
}

interface Ink {
  /** Stretch the strip to this share of the line, straight away. */
  follow(p: number): void
  /** Glide to the end, then leave the ink on the line for good. */
  sweep(onGlide?: () => void): Promise<void>
  /** Glide back to nothing, then tidy up. */
  retract(): Promise<void>
  remove(): void
}

const noInk: Ink = { follow() {}, sweep: async (onGlide) => onGlide?.(), retract: async () => {}, remove() {} }

/** A strip under each line the mark wraps onto, laid on the CV sheet. */
function layInk(mark: HTMLElement): Ink {
  const settle = () => mark.classList.add('is-done')
  const sheet = mark.closest<HTMLElement>('.sheet')
  if (!sheet || reduceMotion())
    return {
      follow() {},
      sweep: async (onGlide) => {
        settle()
        onGlide?.()
      },
      retract: async () => {},
      remove() {},
    }

  const origin = sheet.getBoundingClientRect()
  const fontSize = getComputedStyle(mark).fontSize
  const strips = [...mark.getClientRects()].map((r) => {
    const strip = document.createElement('span')
    strip.className = 'ink'
    strip.setAttribute('aria-hidden', 'true')
    Object.assign(strip.style, {
      left: `${r.left - origin.left - sheet.clientLeft}px`,
      top: `${r.top - origin.top - sheet.clientTop}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
      fontSize,
    })
    sheet.append(strip)
    return strip
  })

  const stretch = (p: number, glide: boolean) => {
    for (const strip of strips) {
      strip.classList.toggle('is-gliding', glide)
      strip.style.scale = `${p} 1`
    }
  }
  const remove = () => strips.forEach((s) => s.remove())
  const glideTo = (p: number, onGlide?: () => void) =>
    new Promise<void>((done) => {
      // let the strip's starting width reach the screen before it glides
      requestAnimationFrame(() => requestAnimationFrame(() => {
        stretch(p, true)
        window.setTimeout(done, SWEEP_MS)
        if (onGlide) requestAnimationFrame(onGlide)
      }))
    })

  return {
    follow: (p) => stretch(p, false),
    sweep: (onGlide) =>
      glideTo(1, onGlide).then(() => {
        settle()
        // the mark's own ink is painted by the next frame; then the strip can go
        requestAnimationFrame(() => requestAnimationFrame(remove))
      }),
    retract: () => glideTo(0).then(remove),
    remove,
  }
}
