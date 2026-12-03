/**
 * The pencil case. At most one tool is in hand; with none ('hand'), the pink
 * lines on the CV sweep open by themselves. The choice lives on
 * <body data-tool> so CSS and every interaction can read it.
 */

export const TOOLS = ['stamp', 'pen'] as const
export type Tool = (typeof TOOLS)[number] | 'hand'

const listeners = new Set<(tool: Tool) => void>()

export function currentTool(): Tool {
  return (document.body.dataset.tool as Tool) ?? 'hand'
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
