/**
 * A little bike rides along the bottom of the screen as you scroll, past
 * tulips and a canal, and parks by the windmill at the end of the page.
 */

const WHEEL = 5.5 // wheel radius in the bike's SVG units

const BIKE = `<svg viewBox="0 0 40 26" aria-hidden="true">
  <g class="ride__wheel" style="transform-origin: 8px 19px"><circle cx="8" cy="19" r="${WHEEL}"/><path d="M8 13.5v11M2.5 19h11"/></g>
  <g class="ride__wheel" style="transform-origin: 31px 19px"><circle cx="31" cy="19" r="${WHEEL}"/><path d="M31 13.5v11M25.5 19h11"/></g>
  <path class="ride__frame" d="M8 19l7-9h12l4 9M15 10l5 9h-12M20 19l7-9M27 10l-1-3h3"/>
  <path class="ride__frame" d="M13 8h5"/>
  <path class="ride__basket" d="M30 9h7l-1 5h-5z"/>
  <circle class="ride__tulip" cx="33.5" cy="8" r="1.6"/>
</svg>`

const MILL = `<svg viewBox="0 0 40 52" aria-hidden="true">
  <path class="ride__mill" d="M14 50l3-30h6l3 30z"/>
  <path class="ride__mill-roof" d="M15.5 21l4.5-6 4.5 6z"/>
  <rect class="ride__door" x="18" y="42" width="4" height="8" rx="2"/>
  <g class="ride__sails" style="transform-origin: 20px 17px">
    <path d="M20 17l-2-16h4z M20 17l16-2v4z M20 17l2 16h-4z M20 17l-16 2v-4z"/>
  </g>
  <circle cx="20" cy="17" r="1.6" fill="#1d1b22"/>
</svg>`

export function setupRide() {
  const ride = document.createElement('div')
  ride.className = 'ride'
  ride.setAttribute('aria-hidden', 'true')
  ride.innerHTML = `<span class="ride__canal"></span><span class="ride__windmill">${MILL}</span><span class="ride__bike">${BIKE}</span>`
  document.body.append(ride)

  const bike = ride.querySelector<HTMLElement>('.ride__bike')!
  const wheels = [...ride.querySelectorAll<SVGGElement>('.ride__wheel')]
  let lastY = scrollY
  let frame = 0

  const place = () => {
    frame = 0
    const max = document.documentElement.scrollHeight - innerHeight
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0
    // Stop a bike-length short of the windmill.
    const track = ride.clientWidth - bike.offsetWidth - 64
    const x = p * track
    bike.style.translate = `${x}px 0`
    // Wheels turn by the distance travelled on screen.
    const turn = (x / WHEEL) * (180 / Math.PI) * (40 / bike.offsetWidth)
    wheels.forEach((w) => (w.style.rotate = `${turn}deg`))
    if (scrollY !== lastY) bike.classList.toggle('is-back', scrollY < lastY)
    lastY = scrollY
    ride.classList.toggle('is-parked', p > 0.985)
  }

  const queue = () => (frame ||= requestAnimationFrame(place))
  addEventListener('scroll', queue, { passive: true })
  addEventListener('resize', queue)
  place()
}
