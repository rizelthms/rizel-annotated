/**
 * English or Dutch. The page is written in English; in Dutch, every text and
 * label listed in nl.ts is swapped in place, and code that writes its own
 * text picks a language with `tr`.
 */
import { NL } from './nl'

export type Lang = 'en' | 'nl'

const KEY = 'annotated:lang'
const ATTRS = ['aria-label', 'title', 'data-label', 'data-toast'] as const
// Text that code rewrites on its own (and translates with `tr`).
const LIVE = 'script, style, svg, [data-note-body], .toast, [data-greet], [data-clock-note], [data-visit], .lamp__label, .lang__label, [data-tray-label], [data-weather-label]'

const listeners = new Set<(lang: Lang) => void>()
const englishText = new WeakMap<Text, string>()
const englishAttr = new WeakMap<Element, Map<string, string>>()

let lang: Lang = localStorage.getItem(KEY) === 'nl' ? 'nl' : 'en'

export const getLang = () => lang
export const tr = (en: string, nl: string) => (lang === 'nl' ? nl : en)
/** A fixed English phrase, in the current language if nl.ts has it. */
export const say = (en: string) => (lang === 'nl' ? (NL[en] ?? en) : en)

export function onLang(fn: (lang: Lang) => void) {
  listeners.add(fn)
}

export function setLang(next: Lang) {
  lang = next
  try {
    localStorage.setItem(KEY, next)
  } catch {
    /* applied, just not remembered */
  }
  translate(document.body)
  listeners.forEach((fn) => fn(next))
}

const key = (s: string) => s.replace(/\s+/g, ' ').trim()

/** Swap every known text and label under `root` into the current language. */
export function translate(root: Element) {
  document.documentElement.lang = lang
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode: (n) =>
      n instanceof Element && n.matches(LIVE) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  })
  for (let n: Node | null = walker.currentNode; n; n = walker.nextNode()) {
    if (n instanceof Text) swapText(n)
    else if (n instanceof Element) swapAttrs(n)
  }
}

function swapText(node: Text) {
  const en = englishText.get(node) ?? node.data
  const dutch = NL[key(en)]
  if (!dutch) return
  englishText.set(node, en)
  // Keep the spaces around the words, so text either side still lines up.
  node.data = lang === 'nl' ? en.replace(/\S[\s\S]*\S|\S/, () => dutch) : en
}

function swapAttrs(el: Element) {
  for (const name of ATTRS) {
    const saved = englishAttr.get(el)
    const en = saved?.get(name) ?? el.getAttribute(name)
    const dutch = en && NL[key(en)]
    if (!dutch) continue
    if (!saved) englishAttr.set(el, new Map([[name, en]]))
    else saved.set(name, en)
    el.setAttribute(name, lang === 'nl' ? dutch : en)
  }
}
