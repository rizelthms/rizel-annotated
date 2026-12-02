import type { Demo } from '../note'
import { tr } from '../i18n'
import { createServer } from './protocol-server'

const presets = ['ENTER visitor', 'BROADCAST_REQ hello everyone', 'PM_REQ rizel hi Rizel!', 'RPS_REQ ROCK', 'LEAVE']

const mount: Demo = (root) => {
  const server = createServer()
  root.innerHTML = `
    <div class="pt">
      <ol class="pt__log" data-log aria-live="polite">
        <li class="pt__sys">${tr('connected to chat.rizel.local:1337 · responses simplified', 'verbonden met chat.rizel.local:1337 · antwoorden vereenvoudigd')}</li>
      </ol>
      <div class="d-row pt__presets">${presets
        .map((p) => `<button type="button" class="d-btn" data-cmd="${p}">${p.split(' ')[0]}</button>`)
        .join('')}</div>
      <form class="pt__form" data-form>
        <span aria-hidden="true">&gt;</span>
        <input class="d-input" name="cmd" autocomplete="off" spellcheck="false" aria-label="${tr('Protocol command', 'Protocolcommando')}" placeholder="${tr('ENTER yourname', 'ENTER jenaam')}" />
      </form>
    </div>`

  const log = root.querySelector<HTMLElement>('[data-log]')!
  const form = root.querySelector<HTMLFormElement>('[data-form]')!
  const input = form.querySelector('input')!

  const write = (cls: string, text: string) => {
    const li = document.createElement('li')
    li.className = cls
    li.textContent = text
    log.append(li)
    log.scrollTop = log.scrollHeight
  }
  const send = (cmd: string) => {
    write('pt__out', cmd)
    for (const r of server(cmd)) write(r.to === 'all' ? 'pt__all' : r.line.startsWith('FAIL') ? 'pt__err' : 'pt__in', r.line)
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    if (input.value.trim()) send(input.value)
    input.value = ''
  })
  root.addEventListener('click', (e) => {
    const cmd = (e.target as HTMLElement).closest<HTMLElement>('[data-cmd]')?.dataset.cmd
    if (cmd) send(cmd)
  })
  return () => {}
}

export default mount
