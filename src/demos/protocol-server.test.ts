import { describe, expect, it } from 'vitest'
import { createServer } from './protocol-server'

const lines = (r: ReturnType<ReturnType<typeof createServer>>) => r.map((x) => x.line)

describe('chat protocol server', () => {
  it('refuses commands before ENTER', () => {
    const server = createServer()
    expect(lines(server('BROADCAST_REQ hi'))[0]).toMatch(/^FAIL not logged in/)
  })

  it('logs in and announces the user to everyone', () => {
    const server = createServer()
    expect(server('ENTER visitor')).toEqual([
      { to: 'you', line: 'ENTER_RESP OK' },
      { to: 'all', line: 'JOINED visitor' },
    ])
  })

  it('validates usernames and rejects a second login', () => {
    const server = createServer()
    expect(lines(server('ENTER x'))[0]).toMatch(/^FAIL username/)
    server('ENTER visitor')
    expect(lines(server('ENTER again'))[0]).toBe('FAIL already logged in')
  })

  it('broadcasts with the sender name', () => {
    const server = createServer()
    server('ENTER visitor')
    expect(lines(server('BROADCAST_REQ hello all'))).toContain('BROADCAST visitor hello all')
  })

  it('only knows the recruiter for private messages', () => {
    const server = createServer()
    server('ENTER visitor')
    expect(lines(server('PM_REQ bob hi'))[0]).toMatch(/unknown user "bob"/)
    expect(lines(server('PM_REQ recruiter hi'))[0]).toBe('PM_RESP OK')
  })

  it('plays rock-paper-scissors with a valid result', () => {
    const server = createServer()
    server('ENTER visitor')
    const result = lines(server('RPS_REQ paper'))[1]
    expect(result).toMatch(/^RPS_RESULT PAPER vs (ROCK|PAPER|SCISSORS) (DRAW|YOU_WIN|YOU_LOSE)$/)
  })

  it('logs out on LEAVE', () => {
    const server = createServer()
    server('ENTER visitor')
    server('LEAVE')
    expect(lines(server('BROADCAST_REQ hi'))[0]).toMatch(/^FAIL not logged in/)
  })
})
