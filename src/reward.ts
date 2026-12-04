/**
 * The reward for reading every story: the record on the desk plays. The page
 * scrolls up to the sleeve, the record slides out and spins for a few seconds
 * with notes floating off it, and the taped note says thanks for the rest of
 * the visit. Nothing plays out loud; that still takes a tap on the sleeve.
 */
import { onLang, tr } from './i18n'

const SPIN_MS = 6000

const thanks = () => tr('thanks for staying for the whole album', 'bedankt dat je het hele album bleef luisteren')

export function playRecord() {
  const song = document.querySelector<HTMLElement>('[data-song]')
  const tag = song?.querySelector<HTMLElement>('[data-song-note]')
  if (!song || !tag) return

  // song.ts rewrites the tag when the language changes; this listener runs after it
  const thank = () => (tag.textContent = thanks())
  thank()
  onLang(thank)
  song.classList.add('is-thanked')

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  // let the last story open first, then go and look at the record
  setTimeout(() => {
    song.scrollIntoView({ block: matchMedia('(min-width: 1180px)').matches ? 'center' : 'start', behavior: calm ? 'auto' : 'smooth' })
    song.classList.add('is-celebrating')
    if (!calm) floatNotes(song)
    // settles back by itself; if the visitor opened the sleeve meanwhile, is-open keeps it out
    setTimeout(() => song.classList.remove('is-celebrating'), SPIN_MS)
  }, 900)
}

function floatNotes(song: HTMLElement) {
  const notes = document.createElement('span')
  notes.className = 'song__notes'
  notes.setAttribute('aria-hidden', 'true')
  song.append(notes)
  let made = 0
  const timer = setInterval(() => {
    if (++made > 14) {
      clearInterval(timer)
      setTimeout(() => notes.remove(), 1600)
      return
    }
    const note = document.createElement('span')
    note.className = 'song__float'
    note.textContent = Math.random() < 0.5 ? '♪' : '♫'
    note.style.left = `${Math.round(Math.random() * 60)}%`
    note.style.setProperty('--drift', `${Math.round(Math.random() * 36 - 18)}px`)
    note.style.setProperty('--tilt', `${Math.round(Math.random() * 50 - 25)}deg`)
    note.addEventListener('animationend', () => note.remove())
    notes.append(note)
  }, 350)
}
