/**
 * Runtime theming. A theme is a base mode (paper or pixels, both defined in
 * tokens.css) plus optional token overrides written inline on <html>.
 * Everything visual reads from these tokens, so swapping them re-skins the page.
 */

export type Mode = 'paper' | 'pixels'
export type Tokens = Partial<Record<TokenName, string>>
export type TokenName =
  | '--desk'
  | '--paper'
  | '--ink'
  | '--ink-soft'
  | '--rule'
  | '--marker'
  | '--marker-ink'
  | '--radius'
  | '--font-display'
  | '--font-body'

export interface Theme {
  mode: Mode
  tokens: Tokens
}

const KEY = 'annotated:theme'
const root = document.documentElement
const listeners = new Set<(t: Theme) => void>()

let theme: Theme = load()
paint(theme)

function load(): Theme {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Theme | null
    if (saved && (saved.mode === 'paper' || saved.mode === 'pixels')) return saved
  } catch {
    /* fall through to default */
  }
  return { mode: 'paper', tokens: {} }
}

function paint({ mode, tokens }: Theme) {
  root.dataset.theme = mode
  root.removeAttribute('style')
  for (const [name, value] of Object.entries(tokens)) root.style.setProperty(name, value)
  const desk = getComputedStyle(root).getPropertyValue('--desk').trim()
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', desk)
}

export function getTheme(): Theme {
  return theme
}

export function onTheme(fn: (t: Theme) => void) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/**
 * Apply a theme. With `scan`, the change sweeps down the screen like a
 * scanner bar, using the View Transitions API where the browser has it.
 */
export function setTheme(next: Theme, { scan = false } = {}) {
  theme = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* not persisted, still applied */
  }
  const apply = () => {
    paint(next)
    listeners.forEach((fn) => fn(next))
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (scan && !reduce && 'startViewTransition' in document) {
    root.classList.add('is-scanning')
    const t = document.startViewTransition(apply)
    t.finished.finally(() => root.classList.remove('is-scanning'))
  } else {
    apply()
  }
}

export const readToken = (name: TokenName) => getComputedStyle(root).getPropertyValue(name).trim()
