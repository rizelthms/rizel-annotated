/**
 * Desk sounds, synthesized with Web Audio so there are no files to load.
 * Off by default; the visitor turns them on, and the choice is remembered.
 */

const KEY = 'annotated:sound'
let ctx: AudioContext | null = null
let enabled = localStorage.getItem(KEY) === 'on'

export const isSoundOn = () => enabled

export function setSound(on: boolean) {
  enabled = on
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    /* not remembered, still applied */
  }
  if (on) audio()
}

function audio() {
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** A burst of filtered white noise: the basis of every paper-ish sound. */
function noise(duration: number, filter: BiquadFilterType, freq: number, gain: number, sweepTo?: number) {
  const a = audio()
  const length = Math.ceil(a.sampleRate * duration)
  const buffer = a.createBuffer(1, length, a.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length)
  const src = a.createBufferSource()
  src.buffer = buffer
  const f = a.createBiquadFilter()
  f.type = filter
  f.frequency.value = freq
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, a.currentTime + duration)
  const g = a.createGain()
  g.gain.value = gain
  src.connect(f).connect(g).connect(a.destination)
  src.start()
}

function tone(from: number, to: number, duration: number, gain: number, type: OscillatorType = 'sine') {
  const a = audio()
  const osc = a.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(from, a.currentTime)
  osc.frequency.exponentialRampToValueAtTime(to, a.currentTime + duration)
  const g = a.createGain()
  g.gain.setValueAtTime(gain, a.currentTime)
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + duration)
  osc.connect(g).connect(a.destination)
  osc.start()
  osc.stop(a.currentTime + duration)
}

const play = (fn: () => void) => () => {
  if (enabled) fn()
}

export const sounds = {
  /** marker dragged across paper */
  squeak: play(() => noise(0.16, 'bandpass', 2600, 0.5, 3600)),
  /** a sheet of paper sliding out */
  rustle: play(() => noise(0.32, 'lowpass', 1800, 0.35, 400)),
  /** rubber stamp hitting the desk */
  thunk: play(() => {
    tone(150, 50, 0.18, 0.5)
    noise(0.05, 'lowpass', 900, 0.4)
  }),
  /** ballpoint on paper */
  scratch: play(() => noise(0.12, 'highpass', 3200, 0.25)),
  /** breaking the wax seal */
  pop: play(() => {
    tone(900, 300, 0.09, 0.25, 'triangle')
    noise(0.08, 'bandpass', 1200, 0.3)
  }),
  /** picking a tool out of the case */
  tick: play(() => tone(1800, 1200, 0.04, 0.08, 'triangle')),
}
