/** True when a key press is meant for a text field, not for a desk shortcut. */
export function isTyping(target: EventTarget | null) {
  return target instanceof Element && !!target.closest('input, textarea, select, [contenteditable]')
}
