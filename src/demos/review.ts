import type { Demo } from '../note'
import { tr } from '../i18n'

interface Comment {
  mine: boolean
  quote: string
  text: string
}

const mount: Demo = (root) => {
  const timers: number[] = []
  const comments: Comment[] = []
  const you = tr('You', 'Jij')
  const teacher = tr('Teacher', 'Docent')

  root.innerHTML = `
    <div class="rv">
      <div class="rv__presence" aria-live="polite">
        <span class="rv__avatar rv__avatar--you" title="${you}">${you}</span>
        <span class="rv__avatar" data-peer title="${teacher}">${teacher[0]}</span>
        <span class="rv__status" data-status>${tr('Teacher joined', 'Docent is erbij')}</span>
      </div>
      <div class="rv__doc" data-doc>${tr(
        `<p class="rv__h">Practical assignment 3 — reflection</p>
        <p>During the skills lab I practised the full procedure twice. The first attempt took too long because I
        <span data-peer-target>prepared the materials after starting</span>. The second time I laid everything out in
        advance, which made the steps feel calmer and more controlled.</p>
        <p>Next time I want to ask for feedback earlier, instead of waiting until the end of the session.</p>`,
        `<p class="rv__h">Praktijkopdracht 3 — reflectie</p>
        <p>Tijdens het vaardigheidsonderwijs heb ik de hele handeling twee keer geoefend. De eerste poging duurde te lang
        omdat ik <span data-peer-target>de materialen pas na het beginnen klaarlegde</span>. De tweede keer legde ik
        alles van tevoren klaar, waardoor de stappen rustiger en beter onder controle voelden.</p>
        <p>Volgende keer wil ik eerder om feedback vragen, in plaats van te wachten tot het einde van de les.</p>`,
      )}</div>
      <div class="rv__tool" data-tool hidden>
        <input class="d-input" data-input placeholder="${tr('Your feedback…', 'Jouw feedback…')}" maxlength="140" aria-label="${tr('Your feedback', 'Jouw feedback')}" />
        <button type="button" class="d-btn d-btn--ink" data-add>${tr('Comment', 'Reageer')}</button>
      </div>
      <ol class="rv__comments" data-comments></ol>
      <p class="rv__hint" data-hint>${tr('Select a few words to leave a comment.', 'Selecteer een paar woorden om te reageren.')}</p>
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
          `<li class="rv__c ${c.mine ? 'is-you' : ''}"><b>${i + 1}. ${c.mine ? you : teacher}</b> <q>${escape(c.quote)}</q><span>${escape(c.text)}</span></li>`,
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
    comments.push({ mine: true, quote, text: input.value.trim() })
    input.value = ''
    tool.hidden = true
    range = null
    getSelection()?.removeAllRanges()
    $('[data-hint]').textContent = tr(
      'Thanks! In Scorion, a comment sticks to the exact words it’s about.',
      'Dankjewel! In Scorion blijft een opmerking vastzitten aan precies de woorden waar hij over gaat.',
    )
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
    window.setTimeout(() => (status.textContent = tr('Teacher is typing…', 'Docent is aan het typen…')), 1400),
    window.setTimeout(() => {
      const target = $('[data-peer-target]')
      target.classList.add('rv__hl')
      comments.unshift({
        mine: false,
        quote: target.textContent ?? '',
        text: tr(
          'Good catch. Preparation is part of the procedure, so mention it in your plan next time.',
          'Goed gezien. Voorbereiden hoort bij de handeling, dus zet het de volgende keer in je plan.',
        ),
      })
      status.textContent = tr('Teacher left a comment', 'Docent heeft gereageerd')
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
