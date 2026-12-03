/**
 * Real recorded clicks for the things on the desk, from Josh Comeau's
 * button-sounds. Each press plays a random take, so no two clicks sound the
 * same. Quiet by default, and the speaker in the pencil case mutes it all.
 */
import { load, press, release, setPath } from 'button-sounds'
import { currentTool } from './tools'
import { onLang, tr } from './i18n'

// Only the files below are copied into public/sounds.
export const SOUNDS = {
  lamp: 'led-blacklight',
  tag: 'carson-microflip',
  tool: 'hi75-soft',
  chip: 'uhk-soft',
  card: 'camera-latch',
  envelope: 'lock-open',
  stamp: 'low-thumps',
  on: 'tonal-on',
  off: 'tonal-off',
} as const
type Sound = (typeof SOUNDS)[keyof typeof SOUNDS]

const KEY = 'annotated:muted'
const VOLUME = 0.35

setPath(`${import.meta.env.BASE_URL}sounds`)

let muted = (() => {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
})()

const pitch = () => 0.95 + Math.random() * 0.1

/** One press sound now, its release when the pointer comes back up anywhere. */
function click(name: Sound) {
  if (muted) return
  press(name, { volume: VOLUME, playbackRate: pitch() })
  addEventListener('pointerup', () => release(name, { volume: VOLUME, playbackRate: pitch() }), { once: true })
}

function wire(selector: string, name: Sound) {
  const els = document.querySelectorAll<HTMLElement>(selector)
  if (!els.length) return
  if (!muted) load(name)
  els.forEach((el) =>
    el.addEventListener('pointerdown', (e) => {
      if (e.button === 0) click(name)
    }),
  )
}

export function setupSounds() {
  wire('[data-action="lights"]', SOUNDS.lamp)
  wire('[data-action="lang"]', SOUNDS.tag)
  wire('.tray__tools button, .tray__clear', SOUNDS.tool)
  wire('[data-skill], .tool', SOUNDS.chip)
  wire('[data-postcard]', SOUNDS.card)
  wire('.envelope, .intro__skip', SOUNDS.envelope)

  // A rubber stamp lands with a thump.
  if (!muted) load(SOUNDS.stamp)
  document.querySelector('.sheet')?.addEventListener('pointerdown', (e) => {
    const ev = e as PointerEvent
    if (!muted && currentTool() === 'stamp' && ev.button === 0) press(SOUNDS.stamp, { volume: VOLUME, playbackRate: pitch() })
  })

  // The speaker in the pencil case.
  const toggle = document.querySelector<HTMLButtonElement>('[data-sound]')
  if (!toggle) return
  const sync = () => {
    toggle.setAttribute('aria-pressed', String(!muted))
    toggle.title = muted ? tr('Sound off', 'Geluid uit') : tr('Sound on', 'Geluid aan')
    toggle.setAttribute('aria-label', muted ? tr('Turn sound on', 'Zet geluid aan') : tr('Turn sound off', 'Zet geluid uit'))
  }
  toggle.addEventListener('click', () => {
    // The switch itself clicks on the way off, and on the way back on.
    if (!muted) press(SOUNDS.off, { volume: VOLUME })
    muted = !muted
    try {
      localStorage.setItem(KEY, muted ? '1' : '0')
    } catch {
      /* still toggled for this visit */
    }
    if (!muted) {
      Object.values(SOUNDS).forEach(load)
      press(SOUNDS.on, { volume: VOLUME })
    }
    sync()
  })
  onLang(sync)
  sync()
}
