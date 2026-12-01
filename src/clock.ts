const fmt = (timeZone: string) => new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' })
const here = fmt('Europe/Amsterdam')
const home = fmt('Asia/Dubai')
const hourOf = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', hour: 'numeric', hourCycle: 'h23' })

/** What I'm most likely doing at a given hour in the Netherlands. */
export function guess(hour: number) {
  if (hour >= 7 && hour < 9) return 'probably on my first karak'
  if (hour >= 9 && hour < 18) return 'probably building something'
  if (hour >= 18 && hour < 23) return 'probably still building something'
  return 'probably asleep (or debugging)'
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
    note.textContent = guess(Number(hourOf.format(d)))
  }
  tick()
  window.setInterval(tick, 20_000)
}
