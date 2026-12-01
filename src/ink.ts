/**
 * Invisible ink: notes written in the CV's margins that only show up under
 * the UV torch. Each one sits beside the line it comments on.
 */
export interface Ink {
  /** CSS selector of the element the note sits beside. */
  near: string
  text: string
}

export const inks: Ink[] = [
  { near: '.cv-name', text: 'psst. you found the UV torch.' },
  { near: '[data-story="about"]', text: 'detail-oriented means writing notes nobody is supposed to see' },
  { near: '[data-story="trimm"]', text: 'every colour on this page is a token. go break it.' },
  { near: '[data-story="gomeddo"]', text: 'both examples are still live. go book a room.' },
  { near: '[data-story="retail"]', text: 'front desk → frontend. that’s the whole joke.' },
  { near: '[data-story="codhas"]', text: '8 weeks. two hats. one MVP.' },
  { near: '[data-story="one2many"]', text: 'the bot below speaks Dutch too' },
  { near: '[data-story="defuse"]', text: 'dots at 4800 Hz, dashes at 2048 Hz' },
  { near: '[data-story="chat"]', text: 'try: PM_REQ recruiter hello' },
  { near: '[data-story="saxion"]', text: 'minor grade: 8. not bad.' },
  { near: '.cv-foot', text: 'about 15 kB of JS before any demo loads' },
]
