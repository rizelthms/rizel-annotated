/**
 * The avatar, the desk props and the postcard loop little animations on parts
 * of their drawings. A browser can't hand those to the GPU, so it redraws the
 * page on the CPU every frame they run, even when they're scrolled out of
 * sight. Each one only plays while it's on screen.
 */
const LOOPING = '.cv-avatar, .prop, .postcard-wrap, .hero__tag, .hero__cue, .song'

export function sleepOffscreen() {
  const watch = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) target.classList.toggle('is-asleep', !isIntersecting)
  })
  document.querySelectorAll(LOOPING).forEach((el) => watch.observe(el))
}
