import { onLang, say } from './i18n'

const fmt = (timeZone: string) => new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' })
const here = fmt('Europe/Amsterdam')
const home = fmt('Asia/Dubai')
const hourOf = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', hour: 'numeric', hourCycle: 'h23' })
const dayOf = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', weekday: 'short' })

/** What I'm most likely doing on a given day and hour in the Netherlands. */
export function guess(day: string, hour: number) {
  if (hour < 7 || hour >= 23) return 'asleep (dreaming in code)'
  if (day === 'Sat' || day === 'Sun') return 'weekend: no laptop, promise'
  if (hour < 9) return 'first karak of the day'
  if (hour < 17) return 'in the zone at IACT'
  return 'off duty: crochet hook in hand'
}

/** Two clocks on the desk: where I live now, and where I grew up. */
export function setupClock() {
  const now = document.querySelector<HTMLElement>('[data-clock]')
  const away = document.querySelector<HTMLElement>('[data-clock-home]')
  const note = document.querySelector<HTMLElement>('[data-clock-note]')
  if (!now || !note) return
  const tick = () => {
    const d = new Date()
    now.textContent = here.format(d)
    if (away) away.textContent = home.format(d)
    note.textContent = say(guess(dayOf.format(d), Number(hourOf.format(d))))
  }
  tick()
  onLang(tick)
  window.setInterval(tick, 20_000)
}
