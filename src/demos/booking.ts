import type { Demo } from '../note'
import { getLang, say, tr } from '../i18n'

const RESOURCES = ['Meeting room 2.14', 'Podcast studio', 'Padel court'] as const
const HOURS = [9, 10, 11, 13, 14, 15, 16]

/** Deterministic "already booked" slots so the grid looks lived-in but stable. */
const isTaken = (resource: number, day: number, hour: number) => (resource * 7 + day * 3 + hour * 5) % 4 === 0

const pad = (n: number) => String(n).padStart(2, '0')
const fmtDay = (d: Date) =>
  d.toLocaleDateString(getLang() === 'nl' ? 'nl-NL' : 'en-GB', { weekday: 'short', day: 'numeric' })

const mount: Demo = (root) => {
  const today = new Date()
  const days = Array.from({ length: 5 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i + 1))
  const state = { resource: 0, day: 0, hour: -1, booked: new Set<string>() }
  let timer = 0

  root.innerHTML = `
    <div class="bk">
      <label class="d-label" for="bk-res">${tr('Resource', 'Ruimte')}</label>
      <select id="bk-res" class="d-input" data-res>
        ${RESOURCES.map((r, i) => `<option value="${i}">${say(r)}</option>`).join('')}
      </select>
      <div class="d-row bk__days" role="tablist" aria-label="${tr('Day', 'Dag')}" data-days></div>
      <div class="bk__slots" data-slots></div>
      <button type="button" class="d-btn d-btn--ink bk__go" data-go disabled>${tr('Reserve', 'Reserveren')}</button>
      <pre class="d-code" data-code></pre>
    </div>`

  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!
  const daysEl = $('[data-days]')
  const slotsEl = $('[data-slots]')
  const go = $<HTMLButtonElement>('[data-go]')
  const code = $('[data-code]')
  const key = (h: number) => `${state.resource}:${state.day}:${h}`

  function render() {
    daysEl.innerHTML = days
      .map(
        (d, i) =>
          `<button type="button" class="d-btn" role="tab" aria-selected="${i === state.day}" aria-pressed="${i === state.day}" data-day="${i}">${fmtDay(d)}</button>`,
      )
      .join('')
    slotsEl.innerHTML = HOURS.map((h) => {
      const taken = isTaken(state.resource, state.day, h)
      const mine = state.booked.has(key(h))
      const label = `${pad(h)}:00`
      return `<button type="button" class="bk__slot ${mine ? 'is-mine' : ''}" data-hour="${h}"
        ${taken || mine ? 'disabled' : ''} aria-pressed="${state.hour === h}">
        ${label}<small>${mine ? tr('yours', 'van jou') : taken ? tr('taken', 'bezet') : tr('free', 'vrij')}</small></button>`
    }).join('')
    go.disabled = state.hour < 0
    if (!state.booked.size || state.hour >= 0) showRequest()
  }

  function showRequest() {
    const d = days[state.day]
    const h = state.hour < 0 ? 9 : state.hour
    const iso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(h)}:00`
    code.innerHTML =
      `<span class="c">${tr('// illustrative, SDK-style; not the real GoMeddo signature', '// ter illustratie, in SDK-stijl; niet de echte GoMeddo-functie')}</span>\n` +
      `<span class="k">const</span> reservation = <span class="k">await</span> sdk.reservations.create({\n` +
      `  resource: <span class="s">'${say(RESOURCES[state.resource])}'</span>,\n` +
      `  start: <span class="s">'${iso}'</span>,\n` +
      `  durationMinutes: <span class="s">60</span>,\n})`
  }

  root.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-day],[data-hour],[data-go]')
    if (!t) return
    if (t.dataset.day) {
      state.day = Number(t.dataset.day)
      state.hour = -1
    } else if (t.dataset.hour) {
      state.hour = Number(t.dataset.hour)
    } else if (t.dataset.go !== undefined && state.hour >= 0) {
      const hour = state.hour
      go.disabled = true
      go.textContent = tr('Reserving…', 'Bezig met reserveren…')
      code.innerHTML += `\n\n<span class="c">… POST /reservations</span>`
      timer = window.setTimeout(() => {
        state.booked.add(key(hour))
        state.hour = -1
        go.textContent = tr('Reserve', 'Reserveren')
        render()
        code.innerHTML =
          `<span class="c">// 201 Created</span>\n{\n  <span class="k">"id"</span>: <span class="s">"RSV-${1000 + state.booked.size * 37}"</span>,\n` +
          `  <span class="k">"resource"</span>: <span class="s">"${say(RESOURCES[state.resource])}"</span>,\n` +
          `  <span class="k">"status"</span>: <span class="s">"confirmed"</span>\n}`
      }, 650)
      return
    }
    render()
  })
  $<HTMLSelectElement>('[data-res]').addEventListener('change', (e) => {
    state.resource = Number((e.target as HTMLSelectElement).value)
    state.hour = -1
    render()
  })

  render()
  return () => clearTimeout(timer)
}

export default mount
