const time = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', hour: '2-digit', minute: '2-digit' })
const hourOf = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', hour: 'numeric', hourCycle: 'h23' })

/** What I'm most likely doing at a given hour in Amsterdam. */
export function guess(hour: number) {
  if (hour >= 7 && hour < 9) return 'probably on my first coffee'
  if (hour >= 9 && hour < 18) return 'probably building something'
  if (hour >= 18 && hour < 23) return 'probably still building something'
  return 'probably asleep (or debugging)'
}

/** A little desk clock on Amsterdam time, so visitors know when I'll reply. */
export function setupClock() {
  const el = document.querySelector<HTMLElement>('[data-clock]')
  const note = document.querySelector<HTMLElement>('[data-clock-note]')
  if (!el || !note) return
  const tick = () => {
    const now = new Date()
    el.textContent = time.format(now)
    note.textContent = guess(Number(hourOf.format(now)))
  }
  tick()
  window.setInterval(tick, 20_000)
}
