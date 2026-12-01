/** Which stories this visitor has uncovered, remembered between visits. */

const KEY = 'annotated:found'

function read(): Set<string> {
  try {
    const raw = localStorage.getItem(KEY)
    return new Set(raw ? (JSON.parse(raw) as string[]) : [])
  } catch {
    return new Set()
  }
}

export function createProgress(total: number, onChange: (found: number, total: number) => void) {
  const found = read()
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
