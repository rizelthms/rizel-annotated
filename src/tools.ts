/**
 * The pencil case. One tool is in hand at a time; the choice lives on
 * <body data-tool> so CSS and every interaction can read it.
 */

export const TOOLS = ['highlighter', 'torch', 'stamp', 'pen'] as const
export type Tool = (typeof TOOLS)[number]

const listeners = new Set<(tool: Tool) => void>()

export function currentTool(): Tool {
  return (document.body.dataset.tool as Tool) ?? 'highlighter'
}

export function setTool(tool: Tool) {
  if (currentTool() === tool) return
  document.body.dataset.tool = tool
  listeners.forEach((fn) => fn(tool))
}

export function onTool(fn: (tool: Tool) => void) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
