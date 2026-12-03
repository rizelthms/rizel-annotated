/** Which stories this visitor has uncovered, remembered between visits. */

const KEY = 'annotated:found'

/** What was saved, minus stories that have since left the page. */
function read(ids: string[]): Set<string> {
  try {
    const raw = localStorage.getItem(KEY)
    const saved = new Set(raw ? (JSON.parse(raw) as string[]) : [])
    return new Set(ids.filter((id) => saved.has(id)))
  } catch {
    return new Set()
  }
}

export function createProgress(ids: string[], onChange: (found: number, total: number) => void) {
  const total = ids.length
  const found = read(ids)
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify([...found]))
    } catch {
      /* private mode: progress just won't persist */
    }
  }
  onChange(found.size, total)
  return {
    has: (id: string) => found.has(id),
    /** Returns true the first time an id is added. */
    add(id: string) {
      if (found.has(id)) return false
      found.add(id)
      save()
      onChange(found.size, total)
      return true
    },
    get size() {
      return found.size
    },
  }
}
