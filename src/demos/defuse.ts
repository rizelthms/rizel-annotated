import type { Demo } from '../note'

const MORSE: Record<string, string> = {
  A: '.-', C: '-.-.', D: '-..', E: '.', H: '....', I: '..', K: '-.-', N: '-.', O: '---', P: '.--.',
  R: '.-.', S: '...', T: '-',
}
const WORDS = ['CODE', 'SHIP', 'PINK', 'HIRE', 'TEST']

// Same idea as the Arduino module: dots high, dashes low. Timings scaled down for the web.
const DOT_MS = 200
const DASH_MS = 600
const TONE_GAP = 200
const CHAR_GAP = 650
const WORD_GAP = 1600
const FREQ = { dot: 4800, dash: 2048 }
const SECONDS = 45

const mount: Demo = (root) => {
  let timers: number[] = []
  let tick = 0
  let audio: AudioContext | null = null
  let sound = false
  let left = SECONDS
  let word = ''
  let over = false

  root.innerHTML = `
    <div class="df" data-df>
      <div class="df__board">
        <span class="df__led" data-led aria-hidden="true"></span>
        <span class="df__clock" data-clock aria-live="off">00:${SECONDS}</span>
        <span class="df__wire df__wire--a"></span><span class="df__wire df__wire--b"></span>
      </div>
      <p class="df__msg" data-msg aria-live="polite">Read the blinks. Short = dot, long = dash.</p>
      <form class="d-row df__form" data-form>
        <input class="d-input" name="guess" maxlength="4" autocomplete="off" aria-label="The four-letter word" placeholder="4 letters" />
        <button class="d-btn d-btn--ink" type="submit">Defuse</button>
        <button class="d-btn" type="button" data-sound aria-pressed="false">Sound off</button>
      </form>
      <details class="df__key"><summary>Cheat sheet</summary><p>${Object.entries(MORSE)
        .map(([k, v]) => `<span><b>${k}</b> ${v.replace(/\./g, '•').replace(/-/g, '—')}</span>`)
        .join('')}</p></details>
    </div>`

  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!
  const led = $('[data-led]')
  const clock = $('[data-clock]')
  const msg = $('[data-msg]')
  const form = $<HTMLFormElement>('[data-form]')
  const box = $('[data-df]')

  const beep = (kind: 'dot' | 'dash', ms: number) => {
    if (!sound || !audio) return
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.frequency.value = FREQ[kind]
    gain.gain.value = 0.03
    osc.connect(gain).connect(audio.destination)
    osc.start()
    osc.stop(audio.currentTime + ms / 1000)
  }

  const blink = () => {
    let t = 0
    for (const ch of word) {
      for (const sym of MORSE[ch]) {
        const kind = sym === '.' ? 'dot' : 'dash'
        const ms = kind === 'dot' ? DOT_MS : DASH_MS
        timers.push(
          window.setTimeout(() => {
            led.classList.add('is-on')
            beep(kind, ms)
          }, t),
          window.setTimeout(() => led.classList.remove('is-on'), t + ms),
        )
        t += ms + TONE_GAP
      }
      t += CHAR_GAP - TONE_GAP
    }
    timers.push(window.setTimeout(blink, t + WORD_GAP))
  }

  const stop = () => {
    timers.forEach(clearTimeout)
    timers = []
    clearInterval(tick)
    led.classList.remove('is-on')
  }

  const end = (won: boolean) => {
    over = true
    stop()
    box.classList.add(won ? 'is-won' : 'is-lost')
    msg.innerHTML = won
      ? `Defused with ${left}s to spare. <button type="button" class="d-btn" data-retry>Again</button>`
      : `Boom. The word was <b>${word}</b>. <button type="button" class="d-btn" data-retry>Retry</button>`
  }

  const start = () => {
    stop()
    over = false
    box.classList.remove('is-won', 'is-lost')
    word = WORDS[Math.floor(Math.random() * WORDS.length)]
    left = SECONDS
    clock.textContent = `00:${left}`
    msg.textContent = 'Read the blinks. Short = dot, long = dash.'
    tick = window.setInterval(() => {
      left -= 1
      clock.textContent = `00:${String(Math.max(0, left)).padStart(2, '0')}`
      if (left <= 0) end(false)
    }, 1000)
    timers.push(window.setTimeout(blink, 500))
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    if (over) return
    const input = form.elements.namedItem('guess') as HTMLInputElement
    const guess = input.value.trim().toUpperCase()
    input.value = ''
    if (guess === word) return end(true)
    left = Math.max(1, left - 5)
    msg.textContent = `“${guess || '…'}” isn’t it. Minus five seconds.`
    box.classList.remove('is-shake')
    void box.offsetWidth
    box.classList.add('is-shake')
  })
  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement
    if (t.matches('[data-retry]')) start()
    if (t.matches('[data-sound]')) {
      sound = !sound
      audio ??= new AudioContext()
      t.setAttribute('aria-pressed', String(sound))
      t.textContent = sound ? 'Sound on' : 'Sound off'
    }
  })

  start()
  return () => {
    stop()
    void audio?.close()
  }
}

export default mount
