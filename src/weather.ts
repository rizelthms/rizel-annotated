/**
 * A little window on the desk that shows the weather in the Netherlands
 * right now, from Open-Meteo (free, no key). If the fetch fails, it guesses
 * rain, which is usually right.
 */
import { getLang, onLang, tr } from './i18n'

export type Sky = 'clear' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm'

/** WMO weather codes, folded into what the window can draw. */
export function skyFor(code: number): Sky {
  if (code <= 1) return 'clear'
  if (code <= 3) return 'cloudy'
  if (code <= 48) return 'fog'
  if (code <= 67 || (code >= 80 && code <= 82)) return 'rain'
  if (code <= 77 || code === 85 || code === 86) return 'snow'
  return 'storm'
}

const WORDS: Record<Sky, [en: string, nl: string]> = {
  clear: ['clear skies', 'helder'],
  cloudy: ['cloudy', 'bewolkt'],
  fog: ['foggy', 'mistig'],
  rain: ['raining', 'regen'],
  snow: ['snowing', 'sneeuw'],
  storm: ['stormy', 'onweer'],
}

export function describe(sky: Sky, temp: number | null, lang: 'en' | 'nl') {
  const [en, nl] = WORDS[sky]
  if (temp === null) return lang === 'nl' ? `waarschijnlijk ${nl} in NL` : `probably ${en} in NL`
  const t = `${Math.round(temp)}°`
  return lang === 'nl' ? `${t} en ${nl} in NL` : `${t} and ${en} in NL`
}

// The middle of the country, near Utrecht.
const URL =
  'https://api.open-meteo.com/v1/forecast?latitude=52.09&longitude=5.12&current=temperature_2m,weather_code,is_day&timezone=Europe%2FAmsterdam'

export function setupWeather() {
  const win = document.querySelector<HTMLElement>('[data-weather]')!
  const label = win.querySelector<HTMLElement>('[data-weather-label]')!
  let sky: Sky = 'rain'
  let temp: number | null = null

  const render = () => {
    win.dataset.sky = sky
    label.textContent = describe(sky, temp, getLang())
    // The desk shows this when the window is tapped.
    win.dataset.toast =
      sky === 'rain' || sky === 'storm'
        ? tr('Live from the Netherlands. Yes, it rains a lot. I cycle anyway.', 'Live uit Nederland. Ja, het regent vaak. Ik fiets toch.')
        : tr('Live weather in the Netherlands, right now.', 'Het weer in Nederland, op dit moment.')
  }

  render()
  onLang(render)
  fetch(URL)
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((data: { current: { temperature_2m: number; weather_code: number; is_day: number } }) => {
      sky = skyFor(data.current.weather_code)
      temp = data.current.temperature_2m
      win.classList.toggle('is-night', data.current.is_day === 0)
      render()
    })
    .catch(() => {
      /* offline or blocked: keep the rainy guess */
    })
}
