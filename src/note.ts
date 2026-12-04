import { stories, type DemoId, type Story } from './stories'
import { storiesNl } from './stories-nl'
import { getLang, onLang, tr } from './i18n'

/** A story in the page's language: the Dutch words over the English facts. */
function storyFor(id: string): Story | undefined {
  const en = stories[id]
  const nl = getLang() === 'nl' ? storiesNl[id] : undefined
  if (!en || !nl) return en
  return {
    ...en,
    ...nl,
    facts: nl.facts ?? en.facts,
    links: en.links?.map((l, i) => ({ ...l, label: nl.links?.[i] ?? l.label })),
    demo: en.demo && { ...en.demo, caption: nl.demo ?? en.demo.caption },
  }
}

/** A demo mounts into a container and returns its own teardown. */
export type Demo = (root: HTMLElement) => () => void

// Each demo is its own chunk, fetched the first time its note opens.
const demos: Record<DemoId, () => Promise<{ default: Demo }>> = {
  theming: () => import('./demos/theming'),
  booking: () => import('./demos/booking'),
  cases: () => import('./demos/cases'),
  chatbot: () => import('./demos/chatbot'),
  review: () => import('./demos/review'),
  receipt: () => import('./demos/receipt'),
  defuse: () => import('./demos/defuse'),
  protocol: () => import('./demos/protocol'),
}

const WIDE = matchMedia('(min-width: 1180px)')

interface NoteOptions {
  order: string[]
  isFound: (id: string) => boolean
  openStory: (id: string) => void
}

export function createNote({ order, isFound, openStory }: NoteOptions) {
  const note = document.querySelector<HTMLElement>('#note')!
  const body = note.querySelector<HTMLElement>('[data-note-body]')!
  const leader = document.querySelector<HTMLElement>('.leader')!
  const path = leader.querySelector('path')!

  let current: { id: string; mark: HTMLElement; teardown?: () => void } | null = null
  let frame = 0

  function render(id: string, story: Story) {
    const unread = order.filter((o) => o !== id && !isFound(o))
    const next = unread[0] ?? order[(order.indexOf(id) + 1) % order.length]
    body.innerHTML = `
      <p class="note__kicker">${story.kicker}</p>
      <h2 class="note__title" id="note-title" tabindex="-1">${story.title}</h2>
      <p class="note__lede">${story.lede}</p>
      <div class="note__text">${story.body.map((p) => `<p>${p}</p>`).join('')}</div>
      ${
        story.demo
          ? `<figure class="demo" data-demo="${story.demo.id}">
               <figcaption class="demo__caption">${story.demo.caption}</figcaption>
               <div class="demo__stage" data-demo-stage><p class="demo__loading">${tr('Loading…', 'Laden…')}</p></div>
             </figure>`
          : ''
      }
      ${
        story.facts
          ? `<dl class="note__facts">${story.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`
          : ''
      }
      ${
        story.links
          ? `<ul class="note__links">${story.links
              .map((l) => `<li><a href="${l.href}" target="_blank" rel="noopener">${l.label} ↗</a></li>`)
              .join('')}</ul>`
          : ''
      }
      <nav class="note__nav" aria-label="${tr('More stories', 'Meer verhalen')}">
        <button type="button" class="note__next" data-next="${next}">
          ${unread.length
            ? tr(`Next unread story <span>(${unread.length} left)</span>`, `Volgend ongelezen verhaal <span>(nog ${unread.length})</span>`)
            : tr('You’ve read them all. Next story', 'Je hebt ze allemaal gelezen. Volgend verhaal')} →
        </button>
      </nav>`
    body.querySelector<HTMLButtonElement>('[data-next]')!.addEventListener('click', (e) => {
      openStory((e.currentTarget as HTMLElement).dataset.next!)
    })
  }

  async function mountDemo(id: string, demoId: DemoId) {
    const stage = body.querySelector<HTMLElement>('[data-demo-stage]')
    if (!stage) return
    const { default: demo } = await demos[demoId]()
    if (current?.id !== id) return // the visitor moved on while it loaded
    stage.replaceChildren()
    current.teardown = demo(stage)
  }

  function drawLeader() {
    frame = 0
    if (!current || !WIDE.matches) return leader.classList.remove('is-drawn')
    const from = current.mark.getBoundingClientRect()
    const to = note.querySelector('.note__title')?.getBoundingClientRect()
    if (!to || from.bottom < 0 || from.top > innerHeight) {
      path.setAttribute('d', '')
      return
    }
    const x1 = from.right + 6
    const y1 = from.top + from.height / 2
    const box = note.getBoundingClientRect()
    const x2 = box.left - 4
    // Once the title scrolls out of the note, keep pointing at the note's edge.
    const y2 = Math.min(Math.max(to.top + to.height / 2, box.top + 28), box.bottom - 28)
    const dx = (x2 - x1) * 0.5
    // A slight overshoot in the control points reads as a hand-drawn stroke.
    path.setAttribute('d', `M${x1},${y1} C${x1 + dx},${y1 - 18} ${x2 - dx},${y2 + 22} ${x2},${y2}`)
    if (!leader.classList.contains('is-drawn')) {
      const len = path.getTotalLength()
      leader.style.setProperty('--len', String(len))
      requestAnimationFrame(() => leader.classList.add('is-drawn'))
    }
  }
  const scheduleLeader = () => {
    if (current && !frame) frame = requestAnimationFrame(drawLeader) // nothing to point at with no note open
  }

  function open(id: string, mark: HTMLElement) {
    const story = storyFor(id)
    if (!story) return
    if (current?.id === id) return note.querySelector<HTMLElement>('.note__title')?.focus()
    close({ restoreFocus: false })

    current = { id, mark }
    mark.classList.add('is-open')
    render(id, story)
    note.hidden = false
    note.scrollTop = 0
    document.body.classList.add('has-note')
    requestAnimationFrame(() => note.classList.add('is-in'))
    note.querySelector<HTMLElement>('.note__title')!.focus({ preventScroll: true })
    if (story.demo) void mountDemo(id, story.demo.id)

    leader.classList.remove('is-drawn')
    // Wait for the sheet to slide aside before measuring.
    window.setTimeout(drawLeader, 380)
  }

  function close({ restoreFocus = true } = {}) {
    if (!current) return
    const { mark, teardown } = current
    teardown?.()
    mark.classList.remove('is-open')
    current = null
    note.classList.remove('is-in')
    note.hidden = true
    document.body.classList.remove('has-note')
    leader.classList.remove('is-drawn')
    path.setAttribute('d', '')
    if (restoreFocus) mark.focus({ preventScroll: true })
  }

  note.querySelector('[data-action="close-note"]')!.addEventListener('click', () => close())

  // Switching language rewrites an open note in place.
  onLang(() => {
    if (!current) return
    const { id, mark } = current
    close({ restoreFocus: false })
    open(id, mark)
  })

  // On phones the note is a bottom sheet: pull it down from the top to dismiss.
  let pull: { y: number; dy: number } | null = null
  note.addEventListener('touchstart', (e) => {
    if (WIDE.matches || note.scrollTop > 0) return
    pull = { y: e.touches[0].clientY, dy: 0 }
  }, { passive: true })
  note.addEventListener('touchmove', (e) => {
    if (!pull) return
    pull.dy = Math.max(0, e.touches[0].clientY - pull.y)
    note.style.transition = 'none'
    note.style.translate = `0 ${pull.dy}px`
  }, { passive: true })
  note.addEventListener('touchend', () => {
    if (!pull) return
    const { dy } = pull
    pull = null
    note.style.transition = ''
    note.style.translate = ''
    if (dy > 110) close()
  })

  // Clicking the bare desk puts the note away.
  document.addEventListener('pointerdown', (e) => {
    if (!current) return
    const target = e.target as HTMLElement
    if (target.closest('.note, .sheet, .tray, .desk-bar, .toast, [data-drag], .intro')) return
    close()
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close()
  })
  addEventListener('scroll', scheduleLeader, { passive: true })
  note.addEventListener('scroll', scheduleLeader, { passive: true })
  addEventListener('resize', scheduleLeader)
  document.querySelector('.sheet')!.addEventListener('transitionend', scheduleLeader)

  return { open, close, redraw: scheduleLeader }
}
