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

interface Reveal {
  /** Sweep the change down the screen like a scanner bar. */
  scan?: boolean
  /** Spread the change out in a circle from this point, like a light going out. */
  from?: { x: number; y: number }
}

/** Apply a theme, revealed with the View Transitions API where the browser has it. */
export function setTheme(next: Theme, { scan = false, from }: Reveal = {}) {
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
  if (reduce || !('startViewTransition' in document)) return apply()
  if (from) {
    const t = document.startViewTransition(apply)
    const { x, y } = from
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    t.ready.then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(.3,.7,.2,1)', pseudoElement: '::view-transition-new(root)' },
      ),
    )
  } else if (scan) {
    root.classList.add('is-scanning')
    const t = document.startViewTransition(apply)
    t.finished.finally(() => root.classList.remove('is-scanning'))
  } else {
    apply()
  }
}

export const readToken = (name: TokenName) => getComputedStyle(root).getPropertyValue(name).trim()
