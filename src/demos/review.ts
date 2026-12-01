import type { Demo } from '../note'

interface Comment {
  who: string
  quote: string
  text: string
}

const mount: Demo = (root) => {
  const timers: number[] = []
  const comments: Comment[] = []

  root.innerHTML = `
    <div class="rv">
      <div class="rv__presence" aria-live="polite">
        <span class="rv__avatar rv__avatar--you" title="You">You</span>
        <span class="rv__avatar" data-peer title="Supervisor">SV</span>
        <span class="rv__status" data-status>Supervisor joined</span>
      </div>
      <div class="rv__doc" data-doc>
        <p class="rv__h">Practical assignment 3 — reflection</p>
        <p>During the skills lab I practised the full procedure twice. The first attempt took too long because I
        <span data-peer-target>prepared the materials after starting</span>. The second time I laid everything out in
        advance, which made the steps feel calmer and more controlled.</p>
        <p>Next time I want to ask for feedback earlier, instead of waiting until the end of the session.</p>
      </div>
      <div class="rv__tool" data-tool hidden>
        <input class="d-input" data-input placeholder="Your feedback…" maxlength="140" aria-label="Your feedback" />
        <button type="button" class="d-btn d-btn--ink" data-add>Comment</button>
      </div>
      <ol class="rv__comments" data-comments></ol>
      <p class="rv__hint" data-hint>Select a few words in the text to leave feedback.</p>
    </div>`

  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!
  const doc = $('[data-doc]')
  const tool = $('[data-tool]')
  const input = $<HTMLInputElement>('[data-input]')
  const list = $('[data-comments]')
  const status = $('[data-status]')
  let range: Range | null = null

  const renderComments = () => {
    list.innerHTML = comments
      .map(
        (c, i) =>
          `<li class="rv__c ${c.who === 'You' ? 'is-you' : ''}"><b>${i + 1}. ${c.who}</b> <q>${escape(c.quote)}</q><span>${escape(c.text)}</span></li>`,
      )
      .join('')
  }

  const onSelect = (focus: boolean) => {
    const sel = getSelection()
    if (!sel || sel.isCollapsed || !doc.contains(sel.anchorNode) || !doc.contains(sel.focusNode)) return
    range = sel.getRangeAt(0).cloneRange()
    tool.hidden = false
    if (focus) input.focus({ preventScroll: true })
  }

  const add = () => {
    if (!range || !input.value.trim()) return
    const quote = range.toString().trim()
    const hl = document.createElement('mark')
    hl.className = 'rv__hl is-you'
    try {
      range.surroundContents(hl)
    } catch {
      // Selection crossed element boundaries; keep the comment, skip the inline mark.
    }
    comments.push({ who: 'You', quote, text: input.value.trim() })
    input.value = ''
    tool.hidden = true
    range = null
    getSelection()?.removeAllRanges()
    $('[data-hint]').textContent = 'Thanks. That’s how feedback lands in Scorion: anchored to the exact words.'
    renderComments()
  }

  const onRelease = () => onSelect(true)
  const onChange = () => onSelect(false)
  doc.addEventListener('mouseup', onRelease)
  doc.addEventListener('keyup', onRelease)
  document.addEventListener('selectionchange', onChange)
  $('[data-add]').addEventListener('click', add)
  input.addEventListener('keydown', (e) => e.key === 'Enter' && add())

  // The simulated supervisor: types, then anchors a comment to a phrase.
  timers.push(
    window.setTimeout(() => (status.textContent = 'Supervisor is typing…'), 1400),
    window.setTimeout(() => {
      const target = $('[data-peer-target]')
      target.classList.add('rv__hl')
      comments.unshift({
        who: 'Supervisor',
        quote: target.textContent ?? '',
        text: 'Good catch. Preparation is part of the procedure, so mention it in your plan next time.',
      })
      status.textContent = 'Supervisor left a comment'
      renderComments()
    }, 3400),
  )

  return () => {
    timers.forEach(clearTimeout)
    document.removeEventListener('selectionchange', onChange)
  }
}

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

export default mount
