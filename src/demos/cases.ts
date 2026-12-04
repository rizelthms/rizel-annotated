import type { Demo } from '../note'
import { say, tr } from '../i18n'
import { CATEGORIES, NEXT, PROVINCES, can, canSeeName, countByCategory, type Case, type Role } from './cases-rules'

const mount: Demo = (root) => {
  const state = {
    role: 'field' as Role,
    online: true,
    seq: 104,
    cases: [
      { id: 'C-101', category: 'Land dispute', province: 'Ituri', person: 'J. K.', status: 'in mediation', mine: false, synced: true },
      { id: 'C-102', category: 'Threats', province: 'North Kivu', person: 'A. M.', status: 'open', mine: true, synced: true },
      { id: 'C-103', category: 'Detention', province: 'South Kivu', person: 'P. N.', status: 'closed', mine: false, synced: true },
    ] as Case[],
  }
  const timers: number[] = []

  root.innerHTML = `
    <div class="cs">
      <div class="cs__bar">
        <button type="button" class="cs__net" data-net aria-pressed="true"></button>
        <div class="d-row" role="group" aria-label="${tr('Signed in as', 'Ingelogd als')}">
          ${(Object.keys(can) as Role[])
            .map((r) => `<button type="button" class="d-btn" data-role="${r}">${say(can[r].label)}</button>`)
            .join('')}
        </div>
      </div>
      <form class="cs__form" data-form>
        <p class="d-label">${tr('New case', 'Nieuwe zaak')} <span class="cs__sample">${tr('sample data', 'voorbeelddata')}</span></p>
        <div class="cs__fields">
          <select class="d-input" name="category" aria-label="${tr('Category', 'Categorie')}">${CATEGORIES.map((c) => `<option value="${c}">${say(c)}</option>`).join('')}</select>
          <select class="d-input" name="province" aria-label="${tr('Province', 'Provincie')}">${PROVINCES.map((p) => `<option value="${p}">${say(p)}</option>`).join('')}</select>
          <input class="d-input" name="person" placeholder="${tr('Initials', 'Initialen')}" maxlength="6" aria-label="${tr('Initials of the person', 'Initialen van de persoon')}" required />
          <button class="d-btn d-btn--ink" type="submit">${tr('Save', 'Opslaan')}</button>
        </div>
      </form>
      <ul class="cs__list" data-list aria-live="polite"></ul>
      <div data-report></div>
    </div>`

  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!
  const list = $('[data-list]')
  const net = $<HTMLButtonElement>('[data-net]')
  const report = $('[data-report]')
  const form = $<HTMLFormElement>('[data-form]')

  function render() {
    const rights = can[state.role]
    net.setAttribute('aria-pressed', String(state.online))
    net.innerHTML = state.online ? '<i></i> Online' : '<i></i> Offline'
    root.querySelectorAll<HTMLElement>('[data-role]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.role === state.role)),
    )
    const pending = state.cases.filter((c) => !c.synced).length
    list.innerHTML = state.cases
      .map((c) => {
        const visible = canSeeName(state.role, c)
        return `<li class="cs__case ${c.synced ? '' : 'is-pending'}">
          <span class="cs__id">${c.id}</span>
          <span>${say(c.category)}<small>${say(c.province)}</small></span>
          <span class="${visible ? '' : 'cs__redacted'}" ${visible ? '' : `aria-label="${tr('hidden for your role', 'verborgen voor jouw rol')}"`}>${visible ? c.person : '████'}</span>
          ${
            rights.changeStatus && c.synced
              ? `<button type="button" class="cs__status" data-status="${c.id}" title="${tr('Change status', 'Status wijzigen')}">${say(c.status)}</button>`
              : `<span class="cs__status is-static">${c.synced ? say(c.status) : tr('queued', 'in de wachtrij')}</span>`
          }
        </li>`
      })
      .join('')
    report.innerHTML = rights.report
      ? `<pre class="d-code">${reportText()}</pre>`
      : pending
        ? `<p class="cs__hint">${tr(
            `${pending === 1 ? '1 case is' : `${pending} cases are`} saved on this device, waiting to sync when you’re back online.`,
            `${pending === 1 ? '1 zaak staat' : `${pending} zaken staan`} op dit apparaat en ${pending === 1 ? 'wordt' : 'worden'} verstuurd zodra je weer online bent.`,
          )}</p>`
        : ''
  }

  function reportText() {
    const counts = countByCategory(state.cases)
    // pad to the longest name in the current language, so the bars line up in Dutch too
    const width = Math.max(...counts.map(([cat]) => say(cat).length))
    return (
      `<span class="c">// ${tr('report', 'rapport')} · ${state.cases.length} ${tr('cases', 'zaken')}</span>\n` +
      counts.map(([cat, n]) => `${say(cat).padEnd(width)} <span class="k">${'■'.repeat(n)}</span> ${n}`).join('\n')
    )
  }

  function sync() {
    state.cases
      .filter((c) => !c.synced)
      .forEach((c, i) =>
        timers.push(
          window.setTimeout(() => {
            c.synced = true
            render()
          }, 350 * (i + 1)),
        ),
      )
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const data = new FormData(form)
    state.cases.unshift({
      id: `C-${++state.seq}`,
      category: String(data.get('category')),
      province: String(data.get('province')),
      person: String(data.get('person')).toUpperCase(),
      status: 'open',
      mine: true,
      synced: state.online,
    })
    form.reset()
    render()
  })

  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement
    const role = t.closest<HTMLElement>('[data-role]')?.dataset.role as Role | undefined
    if (role) state.role = role
    if (t.closest('[data-net]')) {
      state.online = !state.online
      if (state.online) sync()
    }
    const statusId = t.closest<HTMLElement>('[data-status]')?.dataset.status
    if (statusId) {
      const c = state.cases.find((x) => x.id === statusId)!
      c.status = NEXT[c.status]
    }
    if (role || statusId || t.closest('[data-net]')) render()
  })

  render()
  return () => timers.forEach(clearTimeout)
}

export default mount
