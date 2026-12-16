// Positions are in court metres. y is clearance under the ball, not its centre.
type Point = { x:number; y:number; z:number }
type Phase = 'ready' | 'toss' | 'outbound' | 'far-bounce' | 'inbound' | 'near-bounce'
  | 'settle' | 'hop' | 'tip' | 'to-deer' | 'nuzzle' | 'from-deer'
type Event = 'windup' | 'hit' | 'bounce' | 'return' | 'soft' | 'hop' | 'deer' | 'nuzzle'
export type RallyNotice = (event:Event, target:Point) => void
export const REST = { x:1.5, z:.7, y:0 }
export const DEER = { x:8.15, z:9.4 }
const FOREHAND = { ...REST, y:.97 }
const FAR = { x:0, y:1, z:23.8 }
const OUT = 1.09, BACK = 1.13, REBOUND = .36, G = 9.81
const kOut = .82 * REBOUND / OUT, kBack = .82 * REBOUND / BACK
const mix = (a:number, b:number, t:number) => a + (b-a)*t
const ease = (t:number) => {
  t = Math.min(1,Math.max(0,t))
  return t*t*(3-2*t)
}

export class TennisRally {
  phase:Phase = 'ready'
  ball:Point = {...REST}
  rot = 0
  queued:number|null = null
  private time = 0
  private duration = 1
  private catchGrip = 0
  private from = REST
  private to = REST
  private far = FAR
  private aim = 0
  private taps:number[] = []
  private elapsed = 0
  private notify:RallyNotice

  constructor(notify:RallyNotice) { this.notify = notify }

  private start(phase:Phase, target:Point, duration:number) {
    // Let the player start a new toss or a trick before the racket has finished
    // releasing the previous catch, without resetting the racket mid-motion.
    this.catchGrip = this.phase==='settle'
      ? 1-ease(this.time/.26)
      : this.catchGrip*(1-ease(this.time/.15))
    this.from = {...this.ball}
    this.to = target
    this.duration = duration
    this.time = 0
    this.phase = phase
  }

  hit(x:number) {
    const aim = Math.min(3.715, Math.max(-3.715, x))
    this.taps.length = 0
    switch (this.phase) {
      case 'ready': case 'settle': case 'hop': case 'tip':
        this.aim = aim
        this.notify('windup', FOREHAND)
        this.start('toss', FOREHAND, .29)
        break
      default:
        // At most one extra swing, even if a finger taps repeatedly.
        this.queued = aim
    }
  }

  tap() {
    if (!['ready','tip','settle','hop'].includes(this.phase)) return
    this.taps = this.taps.filter(t => this.elapsed - t < 2.2)
    this.taps.push(this.elapsed)
    if (this.taps.length >= 3) {
      this.taps.length = 0
      this.notify('deer',REST)
      this.start('to-deer', {x:DEER.x-.8, y:0, z:DEER.z-.65}, 1.14)
    } else {
      this.notify('hop',REST)
      this.start('tip', REST, .63)
    }
  }

  private strike() {
    const landing = {x:this.aim, z:17.7 + Math.random()*1.55, y:0}
    // Continue along the same heading after the bounce at 82% horizontal speed.
    this.far = {
      x:landing.x + (landing.x - REST.x)*kOut,
      y:(FOREHAND.y/OUT + G*OUT/2) * .68 * REBOUND - G*REBOUND*REBOUND/2,
      z:landing.z + (landing.z - REST.z)*kOut,
    }
    this.notify('hit',landing)
    this.start('outbound',landing,OUT)
  }

  private finish() {
    this.phase = 'ready'
    if (this.queued !== null) {
      const aim = this.queued
      this.queued = null
      this.hit(aim)
    }
  }

  private advance() {
    switch (this.phase) {
      case 'toss': this.strike(); break
      case 'outbound':
        this.notify('bounce',this.to)
        this.start('far-bounce',this.far,REBOUND)
        break
      case 'far-bounce': {
        this.notify('return',this.far)
        // Solve for the bounce so the rising return meets the near racket.
        const target = {
          x:(REST.x + kBack*this.far.x)/(1 + kBack), y:0,
          z:(REST.z + kBack*this.far.z)/(1 + kBack),
        }
        this.start('inbound',target,BACK)
        break
      }
      case 'inbound':
        this.notify('bounce',this.to)
        this.start('near-bounce',FOREHAND,REBOUND)
        break
      case 'near-bounce':
        if (this.queued !== null) {
          this.aim = this.queued
          this.queued = null
          this.strike()
        } else this.start('settle',REST,.53)
        break
      case 'settle': case 'tip':
        this.notify('soft',REST)
        this.start('hop',REST,.21)
        break
      case 'hop': case 'from-deer': this.finish(); break
      case 'to-deer':
        this.notify('nuzzle',this.to)
        this.start('nuzzle',this.to,.64)
        break
      case 'nuzzle': this.start('from-deer',REST,1.08); break
    }
  }

  tick(dt:number) {
    this.elapsed += dt
    while (this.phase !== 'ready' && dt > 0) {
      const step = Math.min(dt,this.duration-this.time)
      dt -= step
      this.time += step
      const t = this.time/this.duration
      const roll = this.phase==='from-deer' || this.phase==='to-deer'
      const u = roll ? ease(t) : t
      const {from:a, to:b, ball:p} = this
      const x = mix(a.x,b.x,u), z = mix(a.z,b.z,u)
      this.rot += Math.hypot(x-p.x,z-p.z)*63 + step*85
      p.x = x
      p.z = z
      p.y = mix(a.y,b.y,t) + (roll || this.phase==='nuzzle' ? 0 : G/2*this.time*(this.duration-this.time))
      // Consume residual frame time across impact events instead of dropping it.
      if (this.time >= this.duration-1e-8) {
        Object.assign(p,b)
        this.advance()
      }
    }
  }

  // The centre of the string bed coincides with the ball at both impacts.
  opponent() {
    const t = this.time/this.duration
    const far = this.far
    switch (this.phase) {
      case 'outbound': {
        const k = ease((t-.14)/.83)
        return {x:(far.x-1)*k,z:mix(FAR.z,far.z,k),y:mix(1,far.y+.28,k),angle:mix(-20,-58,k)}
      }
      case 'far-bounce': {
        const k = ease((t-.22)/.78)
        return {...far,x:far.x-1+k,y:far.y+.28*(1-k),angle:mix(-58,12,k)}
      }
      case 'inbound': {
        const follow = ease(t/.145), k = ease((t-.145)/.7)
        return {
          x:mix(far.x+.82*follow,0,k), y:mix(far.y+.31*follow,1,k),
          z:mix(far.z,FAR.z,k), angle:mix(12+46*follow,-20,k),
        }
      }
      default: return {...FAR,angle:-20}
    }
  }

  player() {
    let swing = 0, reach = 0
    const t = this.time/this.duration
    if (this.phase==='toss' || this.phase==='near-bounce') {
      swing = ease(t/.35)
      reach = ease((t-.35)/.65)
    } else if (this.phase==='outbound') {
      swing = 1-ease((t-.09)/.19)
      reach = (1+.18*ease(t/.09))*swing
    } else if (this.phase==='settle') {
      // Cushion an unplayed return before letting it fall beside the racket.
      swing = reach = 1-ease(this.time/.26)
    }
    const grip = this.catchGrip*(1-ease(this.time/.15))
    swing = mix(swing,1,grip)
    reach = mix(reach,1,grip)
    return {x:3.33+.38*swing-2.21*reach, y:1.08+.24*swing-.35*reach, z:.2+.5*reach, angle:21+25*swing-94*reach}
  }
}
