/**
 * Little messages: a torn slip of ruled paper taped to the bottom of the
 * screen, written by hand, with a doodle of whatever the message is about.
 */

/* Each doodle is drawn on a 40 by 40 square in two inks: the pen
   (currentColor) and the highlighter (.t-hi). */
const DOODLES = {
  // the sponge, shrugging: nothing to wipe
  sponge: `<g class="t-shrug"><rect class="t-hi" x="7" y="14" width="26" height="17" rx="5"/>
    <rect x="7" y="14" width="26" height="17" rx="5"/><circle cx="14" cy="20" r="1.4"/><circle cx="22" cy="25" r="1.2"/><circle cx="27" cy="19" r="1"/>
    <path d="M14 26q2 1.6 4 0"/></g><path class="t-float" d="M31 6q3-1 3 2t-3 3v2M31 16v.1"/>`,
  // fresh and shiny: all clean
  sparkles: `<path class="t-hi t-twinkle" d="M20 4l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z"/><path d="M20 4l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z"/>
    <path class="t-twinkle t-late" d="M33 27l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/><path class="t-twinkle t-later" d="M8 28l.8 2.2 2.2.8-2.2.8L8 34l-.8-2.2L5 31l2.2-.8Z"/>`,
  stamp: `<rect x="16" y="5" width="8" height="12" rx="4"/><rect x="9" y="17" width="22" height="7" rx="2"/>
    <path class="t-hi" d="M8 28h24v5H8Z"/><path d="M8 28h24v5H8Z"/><path class="t-dash" d="M4 37h32"/>`,
  pen: `<path d="M9 31l2-7L27 8l5 5-16 16Z"/><path class="t-hi" d="M9 31l2-7 5 5Z"/><path class="t-scribble" d="M4 37c5-3 8 1 12-1s6-3 9-1"/>`,
  karak: `<path class="t-hi" d="M11 18h18l-2 16H13Z"/><path d="M10 14h20l-3 21H13Z"/><path d="M29 19h3a3 3 0 0 1 0 7h-4"/>
    <path class="t-steam" d="M16 10q-2-3 0-5M21 10q-2-3 0-5M26 10q-2-3 0-5"/>`,
  mail: `<rect class="t-hi" x="6" y="11" width="28" height="19" rx="2"/><rect x="6" y="11" width="28" height="19" rx="2"/><path d="M6 13l14 10 14-10"/>
    <path class="t-beat" d="M31 6c1.5-2 4 0 2 2l-2 2-2-2c-2-2 .5-4 2-2Z"/>`,
  star: `<path class="t-hi t-spin" d="M20 4l4.5 9.5L35 15l-7.5 7 2 10.5L20 27.5 10.5 32.5l2-10.5L5 15l10.5-1.5Z"/>
    <path d="M20 4l4.5 9.5L35 15l-7.5 7 2 10.5L20 27.5 10.5 32.5l2-10.5L5 15l10.5-1.5Z"/>`,
  highlighter: `<g transform="rotate(35 20 20)"><rect x="15" y="3" width="10" height="20" rx="2"/><path class="t-hi" d="M15 18h10v5H15Z"/><path d="M16 23h8l-2 7h-4Z"/></g>
    <path class="t-hi t-swipe" d="M4 35h20"/>`,
} as const

export type Doodle = keyof typeof DOODLES
export type Toast = (text: string, options?: { doodle?: Doodle; ms?: number }) => void

export function setupToast(): Toast {
  const slip = document.querySelector<HTMLElement>('.toast')!
  slip.innerHTML = `<span class="toast__paper"><svg class="toast__doodle" viewBox="0 0 40 40" aria-hidden="true"></svg><span class="toast__text"></span></span>
    <span class="tape" aria-hidden="true"></span>`
  const doodle = slip.querySelector('svg')!
  const words = slip.querySelector<HTMLElement>('.toast__text')!
  let timer = 0

  const leave = () => {
    slip.classList.add('is-leaving')
    timer = window.setTimeout(() => {
      slip.hidden = true
      slip.classList.remove('is-leaving')
    }, 320)
  }

  return (text, { doodle: kind = 'highlighter', ms = 3200 } = {}) => {
    clearTimeout(timer)
    words.textContent = text
    doodle.innerHTML = DOODLES[kind]
    slip.dataset.doodle = kind
    slip.classList.remove('is-leaving')
    // a fresh slip each time: restart the drop-in even if one is showing
    slip.hidden = true
    void slip.offsetWidth
    slip.hidden = false
    timer = window.setTimeout(leave, ms)
  }
}
