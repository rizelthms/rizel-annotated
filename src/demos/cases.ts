import type { Demo } from '../note'

type Role = 'field' | 'coordinator' | 'admin'
type Status = 'open' | 'in mediation' | 'closed'

interface Case {
  id: string
  category: string
  province: string
  person: string
  status: Status
  mine: boolean
  synced: boolean
}

/** What each role may see or do. The UI only ever asks this table. */
const can: Record<Role, { seeAllNames: boolean; changeStatus: boolean; report: boolean; label: string }> = {
  field: { seeAllNames: false, changeStatus: false, report: false, label: 'Field officer' },
  coordinator: { seeAllNames: true, changeStatus: true, report: false, label: 'Coordinator' },
  admin: { seeAllNames: true, changeStatus: true, report: true, label: 'Admin' },
}

const CATEGORIES = ['Land dispute', 'Detention', 'Threats', 'Mediation request']
const PROVINCES = ['North Kivu', 'South Kivu', 'Ituri', 'Tanganyika']
const NEXT: Record<Status, Status> = { open: 'in mediation', 'in mediation': 'closed', closed: 'open' }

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
        <div class="d-row" role="group" aria-label="Signed in as">
          ${(Object.keys(can) as Role[])
            .map((r) => `<button type="button" class="d-btn" data-role="${r}">${can[r].label}</button>`)
            .join('')}
        </div>
      </div>
      <form class="cs__form" data-form>
        <p class="d-label">New case <span class="cs__sample">sample data</span></p>
        <div class="cs__fields">
          <select class="d-input" name="category" aria-label="Category">${CATEGORIES.map((c) => `<option>${c}</option>`).join('')}</select>
          <select class="d-input" name="province" aria-label="Province">${PROVINCES.map((p) => `<option>${p}</option>`).join('')}</select>
          <input class="d-input" name="person" placeholder="Initials" maxlength="6" aria-label="Initials of the person" required />
          <button class="d-btn d-btn--ink" type="submit">Save</button>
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
        const visible = rights.seeAllNames || c.mine
        return `<li class="cs__case ${c.synced ? '' : 'is-pending'}">
          <span class="cs__id">${c.id}</span>
          <span>${c.category}<small>${c.province}</small></span>
          <span class="${visible ? '' : 'cs__redacted'}" ${visible ? '' : 'aria-label="hidden for your role"'}>${visible ? c.person : '████'}</span>
          ${
            rights.changeStatus && c.synced
              ? `<button type="button" class="cs__status" data-status="${c.id}" title="Change status">${c.status}</button>`
              : `<span class="cs__status is-static">${c.synced ? c.status : 'queued'}</span>`
          }
        </li>`
      })
      .join('')
    report.innerHTML = rights.report
      ? `<pre class="d-code">${reportText()}</pre>`
      : pending
        ? `<p class="cs__hint">${pending === 1 ? '1 case is' : `${pending} cases are`} saved on this device, waiting to sync when you’re back online.</p>`
        : ''
  }

  function reportText() {
    const counts = CATEGORIES.map((cat) => [cat, state.cases.filter((c) => c.category === cat).length] as const)
    return (
      `<span class="c">// report · ${state.cases.length} cases</span>\n` +
      counts.map(([cat, n]) => `${cat.padEnd(18)} <span class="k">${'■'.repeat(n)}</span> ${n}`).join('\n')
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
