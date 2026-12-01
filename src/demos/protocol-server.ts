export type Reply = { to: 'you' | 'all'; line: string }[]

/** A toy server with the command names from the real protocol. Responses are simplified. */
export function createServer() {
  let user: string | null = null
  const rpsMoves = ['ROCK', 'PAPER', 'SCISSORS']

  return (raw: string): Reply => {
    const [cmd, ...rest] = raw.trim().split(/\s+/)
    const arg = rest.join(' ')
    const command = cmd?.toUpperCase() ?? ''
    if (!command) return []
    if (command !== 'ENTER' && !user) return [{ to: 'you', line: 'FAIL not logged in, send ENTER <name> first' }]

    switch (command) {
      case 'ENTER':
        if (user) return [{ to: 'you', line: 'FAIL already logged in' }]
        if (!/^\w{3,14}$/.test(arg)) return [{ to: 'you', line: 'FAIL username must be 3–14 letters or digits' }]
        user = arg
        return [
          { to: 'you', line: 'ENTER_RESP OK' },
          { to: 'all', line: `JOINED ${arg}` },
        ]
      case 'BROADCAST_REQ':
        return [
          { to: 'you', line: 'BROADCAST_RESP OK' },
          { to: 'all', line: `BROADCAST ${user} ${arg || '(empty)'}` },
        ]
      case 'PM_REQ': {
        const [to, ...msg] = rest
        if (to?.toLowerCase() !== 'recruiter') return [{ to: 'you', line: `FAIL unknown user "${to ?? ''}" (try: recruiter)` }]
        return [
          { to: 'you', line: 'PM_RESP OK' },
          { to: 'you', line: `PM recruiter → ${user}: got your “${msg.join(' ') || '…'}”. Let’s talk.` },
        ]
      }
      case 'RPS_REQ': {
        const move = arg.toUpperCase()
        if (!rpsMoves.includes(move)) return [{ to: 'you', line: 'FAIL RPS_REQ ROCK | PAPER | SCISSORS' }]
        const theirs = rpsMoves[Math.floor(Math.random() * 3)]
        const diff = (rpsMoves.indexOf(move) - rpsMoves.indexOf(theirs) + 3) % 3
        const result = diff === 0 ? 'DRAW' : diff === 1 ? 'YOU_WIN' : 'YOU_LOSE'
        return [
          { to: 'you', line: 'RPS_ACCEPT recruiter' },
          { to: 'you', line: `RPS_RESULT ${move} vs ${theirs} ${result}` },
        ]
      }
      case 'LEAVE':
        user = null
        return [{ to: 'you', line: 'BYE' }]
      default:
        return [{ to: 'you', line: `UNKNOWN_COMMAND ${command}` }]
    }
  }
}
