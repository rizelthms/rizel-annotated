import type { Demo } from '../note'

const lines: [string, string][] = [
  ['== TWIRLS & CURLS · 2018–19 ==', ''],
  ['Appointments, juggled', '1x'],
  ['First impressions, made', 'daily'],
  ['== CHICKING · 2020 ==', ''],
  ['Rush-hour teamwork', '1x'],
  ['Speed, no shortcuts', '1x'],
  ['== AL MADINA · 2021 ==', ''],
  ['Questions answered', '∞'],
  ['Shelves, kept honest', '1x'],
]

const mount: Demo = (root) => {
  const timers: number[] = []

  root.innerHTML = `
    <div class="rc">
      <div class="rc__slot" aria-hidden="true"></div>
      <div class="rc__paper" data-paper role="list" aria-label="What three front-desk jobs taught me"></div>
      <button type="button" class="d-btn rc__again" data-again>Print again</button>
    </div>`

  const paper = root.querySelector<HTMLElement>('[data-paper]')!
  const print = () => {
    timers.forEach(clearTimeout)
    paper.innerHTML = ''
    const all: [string, string, string?][] = [
      ['RECEIPT · RIZEL T.', '', 'rc__head'],
      ...lines,
      ['-'.repeat(30), '', 'rc__rule'],
      ['TOTAL', 'empathy for users', 'rc__total'],
      ['No refunds. Lessons kept.', '', 'rc__foot'],
    ]
    all.forEach(([item, qty, cls], i) => {
      timers.push(
        window.setTimeout(() => {
          const row = document.createElement('p')
          row.setAttribute('role', 'listitem')
          row.className = `rc__row ${cls ?? (item.startsWith('==') ? 'rc__sec' : '')}`
          row.innerHTML = `<span>${item}</span><span>${qty}</span>`
          paper.append(row)
        }, 140 * i),
      )
    })
  }

  root.querySelector('[data-again]')!.addEventListener('click', print)
  print()
  return () => timers.forEach(clearTimeout)
}

export default mount
