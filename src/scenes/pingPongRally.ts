/** Animation time lives here so a paused scene freezes the ball, sound cues and both paddles together. */
export type Side = 'A' | 'B'
export type V3 = { u: number; v: number; h: number }
type Phase = 'toss' | 'outbound' | 'return' | 'settle' | 'bounce'
type Cue = 'hit' | 'table' | 'receive' | 'rest' | 'toy'
type Segment = { phase: Phase; from: V3; to: V3; duration: number; time: number; cue: Cue }
type Touch = { side: Side; point: V3; age: number }

const sign = (s: Side) => s === 'A' ? -1 : 1
const random = (lo: number, hi: number) => lo + Math.random() * (hi - lo)
const seat = (s: Side): V3 => ({ u: .98 * sign(s), v: -.24 * sign(s), h: 0 })
const reach = (s: Side, v: number): V3 => ({ u: 1.24 * sign(s), v, h: .16 })
const arc = (phase: Phase, from: V3, to: V3, duration: number, cue: Cue): Segment =>
  ({ phase, from, to, duration, time: 0, cue })

function exchange(phase: 'outbound' | 'return', from: V3, to: V3): Segment[] {
  // Aim along one straight line on the horizontal plane. Even the shortest flight
  // clears the 15.25 cm net with the bottom of the ball more than 10 cm above it.
  const u = Math.sign(to.u) * random(.48, .65)
  const v = from.v + (to.v - from.v) * (u - from.u) / (to.u - from.u)
  const bounce = { u, v, h: 0 }
  return [
    arc(phase, from, bounce, random(.475, .51), 'table'),
    arc(phase, bounce, to, .258 + (.65 - Math.abs(u)) * .26, phase === 'outbound' ? 'hit' : 'receive'),
  ]
}

export function makeRally() {
  let ball = seat('A')
  let origin: Side = 'A'
  let queued: Side | null = null
  let auto = false
  let touch: Touch | undefined
  let path: Segment[] = []
  let completed = 0

  function plan(side: Side, immediate = false) {
    origin = side
    queued = null
    const other = side === 'A' ? 'B' : 'A'
    const first = immediate ? ball : reach(side, random(-.12, .12))
    const reply = reach(other, random(-.34, .34))
    const finish = reach(side, random(-.13, .13))
    // From the other end feed the ball over the net before the first strike.
    const toss = Math.sign(ball.u) === sign(side) ? .26 : .56
    path = [
      ...(immediate ? [] : [arc('toss', ball, first, toss, 'hit')]),
      ...exchange('outbound', first, reply),
      ...exchange('return', reply, finish),
    ]
  }

  function play(side: Side) {
    if (auto) return
    const phase = path[0]?.phase
    if (!phase) plan(side)
    // Like tennis, remember a single early tap even during the toss or serve.
    // Extra taps never restart a ball in flight or create a runaway rally.
    else if (!queued) queued = side
  }

  function toggleAuto() {
    auto = !auto
    queued = null
    // A change of mode never replaces the current trajectory. Decide whether
    // to hit again only when the returning ball has actually reached the bat.
    if (auto && !path.length) plan(origin)
    return auto
  }

  function bounceInPlace() {
    if (path.length || auto) return false
    path = [.24, .115, .055, .018].map(h => arc('bounce', ball, ball, Math.sqrt(8*h/9.8), 'toy'))
    return true
  }

  function advance(dt: number, cue: (event: 'table' | 'hit' | 'toy', p: V3) => void) {
    while (dt > 0 && path.length) {
      const s = path[0]
      const step = Math.min(dt, s.duration - s.time)
      if (touch) touch.age += step
      dt -= step
      s.time += step
      const t = s.time / s.duration
      // The receiver cushions a stopped rally on the paddle and lowers it
      // to a repeatable spot inside the table, without another bounce.
      const k = s.phase === 'settle' ? t*t*(3 - 2*t) : t
      ball = {
        u: s.from.u + (s.to.u - s.from.u) * k,
        v: s.from.v + (s.to.v - s.from.v) * k,
        h: s.phase === 'settle' ? s.from.h * (1-k) :
          s.from.h + (s.to.h - s.from.h) * k + 4.9 * s.time * (s.duration - s.time),
      }
      if (s.time < s.duration - 1e-8) break
      ball = s.to
      path.shift()
      if (s.cue === 'hit' || s.cue === 'receive') {
        touch = { side: ball.u < 0 ? 'A' : 'B', point: ball, age: 0 }
        if (s.cue === 'hit') cue('hit', ball)
        else {
          completed++
          if (auto || queued === origin) {
            cue('hit', ball)
            plan(origin, true)
          } else path.push(arc('settle', ball, seat(origin), .24, 'rest'))
        }
      } else if (s.cue !== 'rest') cue(s.cue, ball)
      if (!path.length) {
        touch = undefined
        if (auto || queued) plan(queued ?? origin)
      }
    }
  }

  // Negative time is the wind-up, zero is contact, positive is follow-through.
  function swing(side: Side) {
    const s = path[0]
    if (s && (s.cue === 'hit' || s.cue === 'receive') && Math.sign(s.to.u) === sign(side)) {
      const t = s.time - s.duration
      if (t > -.25) return { point: s.to, progress: t/.25 }
    }
    if (touch?.side === side && touch.age < .23) return { point: touch.point, progress: touch.age/.23 }
  }

  return {
    play, bounceInPlace, toggleAuto, advance, swing,
    get ball() { return ball },
    get phase(): Phase | 'ready' { return path[0]?.phase ?? 'ready' },
    get origin() { return origin },
    get queued() { return queued },
    get completed() { return completed },
  }
}
