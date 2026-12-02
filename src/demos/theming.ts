import { getTheme, onTheme, readToken, setTheme, type Theme, type TokenName, type Tokens } from '../theme'
import type { Demo } from '../note'
import { say, tr } from '../i18n'

const SERIF = "'Iowan Old Style', 'Palatino Linotype', Georgia, serif"
const GROTESK = "'Bricolage Grotesque Variable', 'Segoe UI', system-ui, sans-serif"
const MONO = "'Lilex', ui-monospace, monospace"

const clients: Record<string, { label: string; theme: Theme }> = {
  paper: { label: 'Paper', theme: { mode: 'paper', tokens: {} } },
  pixels: { label: 'Pixels', theme: { mode: 'pixels', tokens: {} } },
  harbour: {
    label: 'Client: Harbour',
    theme: {
      mode: 'paper',
      tokens: {
        '--desk': '#d9e5e8',
        '--paper': '#f6fafb',
        '--ink': '#0d2a3a',
        '--ink-soft': '#4b6676',
        '--rule': '#c6d6dc',
        '--marker': '#1fc7b6',
        '--marker-ink': '#0b8a7e',
        '--radius': '14px',
        '--font-display': SERIF,
      },
    },
  },
  tulip: {
    label: 'Client: Tulip',
    theme: {
      mode: 'paper',
      tokens: {
        '--desk': '#f1e4d6',
        '--paper': '#fffaf2',
        '--ink': '#3b0d18',
        '--ink-soft': '#7c4a55',
        '--rule': '#ead2c3',
        '--marker': '#ff9f1c',
        '--marker-ink': '#d9480f',
        '--radius': '0px',
        '--font-display': GROTESK,
        '--font-body': SERIF,
      },
    },
  },
}

const SHOWN: TokenName[] = ['--paper', '--ink', '--marker', '--radius', '--font-display']

const mount: Demo = (root) => {
  root.innerHTML = `
    <div class="th">
      <p class="d-label">${tr('Pick a client', 'Kies een klant')}</p>
      <div class="d-row" data-presets>
        ${Object.entries(clients)
          .map(([key, c]) => `<button type="button" class="d-btn" data-preset="${key}">${say(c.label)}</button>`)
          .join('')}
      </div>
      <p class="d-label th__gap">${tr('Or brand it yourself', 'Of kies zelf je stijl')}</p>
      <div class="th__grid">
        <label>${say('Marker')} <input type="color" data-token="--marker" /></label>
        <label>${say('Ink')} <input type="color" data-token="--ink" /></label>
        <label>${say('Paper')} <input type="color" data-token="--paper" /></label>
        <label>${say('Corners')} <input type="range" min="0" max="24" step="1" data-token="--radius" /></label>
        <label class="th__wide">${say('Headings')}
          <select class="d-input" data-token="--font-display">
            <option value="${GROTESK}">Grotesk</option>
            <option value="${SERIF}">Serif</option>
            <option value="${MONO}">Mono (Lilex)</option>
          </select>
        </label>
      </div>
      <pre class="d-code" data-readout aria-live="polite"></pre>
    </div>`

  const presets = root.querySelectorAll<HTMLButtonElement>('[data-preset]')
  const inputs = root.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-token]')
  const readout = root.querySelector<HTMLElement>('[data-readout]')!

  presets.forEach((btn) =>
    btn.addEventListener('click', () => setTheme(clients[btn.dataset.preset!].theme, { scan: true })),
  )

  inputs.forEach((input) =>
    input.addEventListener('input', () => {
      const name = input.dataset.token as TokenName
      const value = name === '--radius' ? `${input.value}px` : input.value
      const current = getTheme()
      const tokens: Tokens = { ...current.tokens, [name]: value }
      // Keep the readable "ink" variants in step with the colour just picked.
      if (name === '--marker') tokens['--marker-ink'] = value
      if (name === '--ink') tokens['--ink-soft'] = `color-mix(in srgb, ${value} 65%, transparent)`
      setTheme({ mode: current.mode, tokens })
    }),
  )

  const sync = (theme: Theme) => {
    const match = Object.entries(clients).find(
      ([, c]) => c.theme.mode === theme.mode && JSON.stringify(c.theme.tokens) === JSON.stringify(theme.tokens),
    )?.[0]
    presets.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.preset === match)))
    inputs.forEach((input) => {
      if (document.activeElement === input) return
      const value = readToken(input.dataset.token as TokenName)
      if (input instanceof HTMLSelectElement) {
        const opt = [...input.options].find((o) => o.value.split(',')[0] === value.split(',')[0])
        if (opt) input.value = opt.value
      } else if (input.type === 'range') {
        input.value = String(parseInt(value, 10) || 0)
      } else if (/^#[0-9a-f]{6}$/i.test(value)) {
        input.value = value
      }
    })
    readout.innerHTML =
      `<span class="c">/* ${match ? say(clients[match].label) : tr('Your brand', 'Jouw merk')} · ${tr('applied at runtime', 'live toegepast')} */</span>\n:root {\n` +
      SHOWN.map((n) => `  <span class="k">${n}</span>: <span class="s">${readToken(n).split(',')[0]}</span>;`).join('\n') +
      '\n}'
  }

  sync(getTheme())
  const off = onTheme(() => requestAnimationFrame(() => sync(getTheme())))
  return () => void off()
}

export default mount
