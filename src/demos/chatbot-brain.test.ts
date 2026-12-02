import { describe, expect, it } from 'vitest'
import { reply } from './chatbot-brain'

describe('chatbot', () => {
  it('answers questions about work', () => {
    expect(reply('Where did Rizel do an internship?', 'en')).toMatch(/TRIMM/)
  })

  it('sums up what Rizel has built across work, clients and fun', () => {
    const answer = reply('What has Rizel built?', 'en')
    for (const bit of [/TRIMM/, /Congo/, /Arduino/]) expect(answer).toMatch(bit)
  })

  it('answers in the selected language', () => {
    expect(reply('Waar woont Rizel?', 'nl')).toMatch(/woont in Nederland/)
    expect(reply('Where is Rizel based?', 'en')).toMatch(/lives in the Netherlands/)
  })

  it('knows how to get in touch', () => {
    expect(reply('How can I contact her?', 'en')).toContain('rizel.a@icloud.com')
  })

  it('says Rizel is happily employed, not job hunting', () => {
    expect(reply('Is Rizel available for a new job?', 'en')).toMatch(/IACT/)
    expect(reply('Is Rizel available for a new job?', 'en')).toMatch(/isn’t looking for a new role/)
  })

  it('falls back honestly when it does not know', () => {
    expect(reply('What is the airspeed of a swallow?', 'en')).toMatch(/don’t know that one/)
  })

  it('does not use pronouns for Rizel', () => {
    for (const q of ['work', 'skills', 'projects', 'study', 'hire', 'colour']) {
      expect(reply(q, 'en')).not.toMatch(/\b(she|her|he|his)\b/i)
    }
  })
})
