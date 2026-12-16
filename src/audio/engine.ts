import { gift } from '../config/gift'
import { PLAYLIST, type NoteEv } from './songs'

export type Mood = 'intro' | 'town' | 'tennis' | 'pingpong' | 'ride' | 'cabinOut' | 'cabin' | 'letter' | 'keepsake'
export type Sfx =
  | 'giftOpen' | 'chime' | 'paper' | 'ballBounce' | 'racket' | 'pong' | 'bikeBell' | 'snowStep'
  | 'door' | 'lightOn' | 'sparkle' | 'pop' | 'clink' | 'whoosh' | 'soft' | 'snowPuff' | 'shake'

const MOOD: Record<Mood, { gain: number; cutoff: number; wet: number; wind: number; fire: number }> = {
  intro: { gain: 0.85, cutoff: 6000, wet: 0.5, wind: 0.5, fire: 0 },
  town: { gain: 1, cutoff: 9000, wet: 0.42, wind: 0.35, fire: 0 },
  tennis: { gain: 0.95, cutoff: 8000, wet: 0.42, wind: 0.45, fire: 0 },
  pingpong: { gain: 0.9, cutoff: 5200, wet: 0.36, wind: 0.08, fire: 0 },
  ride: { gain: 0.95, cutoff: 8500, wet: 0.62, wind: 0.6, fire: 0 },
  cabinOut: { gain: 0.78, cutoff: 5200, wet: 0.5, wind: 0.5, fire: 0 },
  cabin: { gain: 0.62, cutoff: 3000, wet: 0.34, wind: 0.05, fire: 1 },
  letter: { gain: 0.4, cutoff: 1900, wet: 0.5, wind: 0.08, fire: 0.5 },
  keepsake: { gain: 0.95, cutoff: 9000, wet: 0.55, wind: 0.3, fire: 0 },
}

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12)

/**
 * 全站唯一的音频引擎：背景音乐连续播放，切换场景只改变音量/音色，不会重头开始。
 * 首次有效交互后才创建 AudioContext（遵守移动端自动播放限制）。
 */
class AudioEngine {
  ctx: AudioContext | null = null
  private master!: GainNode
  private music!: GainNode
  private musicMood!: GainNode
  private musicFilter!: BiquadFilterNode
  private sfx!: GainNode
  private wetSend!: GainNode
  private reverb!: ConvolverNode
  private windGain!: GainNode
  private fireGain!: GainNode
  private noiseBuf!: AudioBuffer
  private timer = 0
  private songIdx = 0
  private evIdx = 0
  private songStart = 0
  private pausedAt = -1
  private mediaEl: HTMLAudioElement | null = null
  private pauseMediaTimer = 0
  private inBackground = false
  private lastPlay: Record<string, number> = {}
  private listeners = new Set<() => void>()
  private fireTimer = 0
  mood: Mood = 'intro'
  musicOn = this.readPref('music', true)
  sfxOn = this.readPref('sfx', gift.soundEffectsEnabled)
  started = false

  private readPref(k: string, d: boolean) {
    try {
      const v = localStorage.getItem('good-weather-' + k)
      return v == null ? d : v === '1'
    } catch {
      return d
    }
  }
  private writePref(k: string, v: boolean) {
    try {
      localStorage.setItem('good-weather-' + k, v ? '1' : '0')
    } catch {}
  }
  subscribe(fn: () => void) {
    this.listeners.add(fn)
    return () => void this.listeners.delete(fn)
  }
  private emit() {
    this.listeners.forEach((f) => f())
  }

  /** 在用户手势里调用 */
  unlock() {
    if (document.hidden || this.inBackground || (!this.musicOn && !this.sfxOn)) return
    try {
      if (!this.ctx) this.init()
      if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {})
      if (!this.started && this.musicOn) this.startMusic()
    } catch (e) {
      // 音频失败不影响网页
      console.warn('[audio]', e)
    }
  }

  private init() {
    const AC = window.AudioContext || (window as any).webkitAudioContext
    if (!AC) return
    const ctx: AudioContext = new AC({ latencyHint: 'interactive' })
    this.ctx = ctx
    this.master = ctx.createGain()
    this.master.gain.value = 0.9
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.ratio.value = 3
    this.master.connect(comp).connect(ctx.destination)

    this.reverb = ctx.createConvolver()
    this.reverb.buffer = this.makeImpulse(2.8)
    this.wetSend = ctx.createGain()
    this.wetSend.gain.value = 0.42
    this.wetSend.connect(this.reverb).connect(this.master)

    this.musicFilter = ctx.createBiquadFilter()
    this.musicFilter.type = 'lowpass'
    this.musicFilter.frequency.value = 9000
    this.musicFilter.Q.value = 0.4
    this.musicMood = ctx.createGain()
    this.musicMood.gain.value = MOOD[this.mood].gain
    this.music = ctx.createGain()
    this.music.gain.value = 0
    this.music.connect(this.musicFilter).connect(this.musicMood)
    this.musicMood.connect(this.master)
    this.musicMood.connect(this.wetSend)

    this.sfx = ctx.createGain()
    this.sfx.gain.value = this.sfxOn ? 0.8 : 0
    this.sfx.connect(this.master)
    const sfxWet = ctx.createGain()
    sfxWet.gain.value = 0.25
    this.sfx.connect(sfxWet).connect(this.wetSend)

    // 白噪声缓冲：风声、雪声、纸张声共用
    const len = ctx.sampleRate * 2
    this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = this.noiseBuf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1

    // 冬日风声：极轻的低通噪声，缓慢起伏
    const wind = ctx.createBufferSource()
    wind.buffer = this.noiseBuf
    wind.loop = true
    const wf = ctx.createBiquadFilter()
    wf.type = 'bandpass'
    wf.frequency.value = 420
    wf.Q.value = 0.6
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.07
    const lfoG = ctx.createGain()
    lfoG.gain.value = 220
    lfo.connect(lfoG).connect(wf.frequency)
    this.windGain = ctx.createGain()
    this.windGain.gain.value = 0
    wind.connect(wf).connect(this.windGain).connect(this.sfx)
    wind.start()
    lfo.start()

    this.fireGain = ctx.createGain()
    this.fireGain.gain.value = 0
    this.fireGain.connect(this.sfx)
    this.fireLoop()

    // A suspended AudioContext keeps the synthesizer's place, but the clock
    // of a media element must be paused separately. Also cover bfcache restores.
    const visibility = (hidden: boolean) => {
      if (hidden === this.inBackground) return
      this.inBackground = hidden
      const gain = this.master.gain
      gain.cancelScheduledValues(ctx.currentTime)
      gain.setValueAtTime(0, ctx.currentTime)
      if (hidden) {
        this.mediaEl?.pause()
        ctx.suspend().catch(() => {})
      } else {
        gain.linearRampToValueAtTime(.9, ctx.currentTime + .16)
        ctx.resume().catch(() => {})
        if (this.musicOn && this.mediaEl) this.playMedia(this.mediaEl)
      }
    }
    document.addEventListener('visibilitychange', () => visibility(document.hidden))
    window.addEventListener('pagehide', () => visibility(true))
    window.addEventListener('pageshow', () => visibility(document.hidden))
    this.applyMood(0.01)
  }

  private makeImpulse(sec: number) {
    const ctx = this.ctx!
    const len = Math.floor(ctx.sampleRate * sec)
    const buf = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c)
      for (let i = 0; i < len; i++) {
        const t = i / len
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.6) * (i < 200 ? i / 200 : 1)
      }
    }
    return buf
  }

  // ───────────── 背景音乐 ─────────────
  private startMusic() {
    if (!this.ctx) return
    this.started = true
    const src = gift.musicSource
    if (src && src !== 'synth') {
      try {
        const el = new Audio()
        el.crossOrigin = 'anonymous'
        el.loop = true
        el.preload = 'auto'
        el.src = src
        const node = this.ctx.createMediaElementSource(el)
        node.connect(this.music)
        this.mediaEl = el
        el.onerror = () => this.mediaFailed(el)
        this.playMedia(el)
        this.fadeMusic(true, true)
        return
      } catch {}
    }
    this.startSynth()
  }

  private playMedia(el: HTMLAudioElement) {
    el.play().catch((e) => {
      // pause() may reject a pending play(); this is not a missing track.
      if (e?.name !== 'AbortError') this.mediaFailed(el)
    })
  }
  private mediaFailed(el: HTMLAudioElement) {
    if (this.mediaEl !== el) return
    el.onerror = null
    el.pause()
    this.mediaEl = null
    this.startSynth()
  }

  // The dancer can share the song's clock without creating another audio loop.
  danceBeat(): number | null {
    const song = PLAYLIST[this.songIdx]
    if (!song || !this.musicOn || !this.timer || this.ctx?.state !== 'running' || this.ctx.currentTime < this.songStart) return null
    return (this.ctx.currentTime - this.songStart) * song.bpm / 60
  }
  private startSynth() {
    if (!this.ctx || this.timer) return
    this.songIdx = 0
    this.evIdx = 0
    this.songStart = this.ctx.currentTime + 0.25
    this.timer = window.setInterval(() => this.schedule(), 90)
    if (this.musicOn) this.fadeMusic(true, true)
    else this.pausedAt = this.ctx.currentTime
  }
  private fadeMusic(on: boolean, first = false) {
    if (!this.ctx) return
    const g = this.music.gain
    const now = this.ctx.currentTime
    const level = g.value
    g.cancelScheduledValues(now)
    g.setValueAtTime(level, now)
    g.linearRampToValueAtTime(on ? gift.musicVolume : 0, now + (first ? 2.4 : on ? .35 : .09))
  }

  private schedule() {
    const ctx = this.ctx
    if (!ctx || this.inBackground || !this.musicOn || ctx.state !== 'running') return
    const ahead = ctx.currentTime + 0.35
    // 如果落后太多（比如从后台回来），整体往后挪，不补播
    let song = PLAYLIST[this.songIdx]
    let spb = 60 / song.bpm
    const nextEv = song.events[this.evIdx]
    if (nextEv && this.songStart + nextEv.t * spb < ctx.currentTime - 0.2) {
      this.songStart += ctx.currentTime - (this.songStart + nextEv.t * spb) + 0.05
    }
    for (let guard = 0; guard < 400; guard++) {
      song = PLAYLIST[this.songIdx]
      spb = 60 / song.bpm
      const ev = song.events[this.evIdx]
      if (!ev) {
        // Keep the final beats of a song in its own tempo.
        if (this.songStart + song.length * spb > ahead) break
        this.songStart += song.length * spb
        this.songIdx = (this.songIdx + 1) % PLAYLIST.length
        this.evIdx = 0
        continue
      }
      const when = this.songStart + ev.t * spb
      if (when > ahead) break
      this.playNote(ev, when, spb)
      this.evIdx++
    }
  }

  private playNote(ev: NoteEv, when: number, spb: number) {
    const ctx = this.ctx!
    const f = mtof(ev.m)
    const out = this.music
    const swing = (Math.random() - 0.5) * 0.012
    const t = Math.max(ctx.currentTime, when + swing)
    if (ev.inst === 'box' || ev.inst === 'boxLow') {
      // 八音盒：基音 + 略微失谐的泛音，快起慢衰
      const low = ev.inst === 'boxLow'
      const g = ctx.createGain()
      const peak = (low ? 0.07 : 0.16) * ev.v
      const decay = low ? 1.6 : 2.4
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(peak, t + 0.004)
      g.gain.exponentialRampToValueAtTime(peak * 0.35, t + 0.18)
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay)
      g.connect(out)
      const partials: [number, number, number][] = low
        ? [[1, 1, 0], [2, 0.18, 2], [3, 0.05, -3]]
        : [[1, 1, 0], [2.0, 0.22, 3], [3.0, 0.07, -4], [5.4, 0.03, 0]]
      for (const [mul, amp, det] of partials) {
        const o = ctx.createOscillator()
        o.type = 'sine'
        o.frequency.value = f * mul
        o.detune.value = det
        const pg = ctx.createGain()
        pg.gain.value = amp
        if (mul > 2.5) {
          pg.gain.setValueAtTime(amp, t)
          pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
        }
        o.connect(pg).connect(g)
        o.start(t)
        o.stop(t + decay + 0.05)
      }
    } else if (ev.inst === 'pad') {
      // 柔和弦乐垫：两只失谐三角波 + 低通，慢起慢收
      const dur = ev.d * spb
      const g = ctx.createGain()
      const peak = 0.022 * ev.v
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(peak, t + Math.min(0.9, dur * 0.4))
      g.gain.setValueAtTime(peak, t + dur * 0.8)
      g.gain.linearRampToValueAtTime(0, t + dur + 0.6)
      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 1100
      lp.connect(g).connect(out)
      for (const det of [-7, 6]) {
        const o = ctx.createOscillator()
        o.type = 'triangle'
        o.frequency.value = f
        o.detune.value = det
        o.connect(lp)
        o.start(t)
        o.stop(t + dur + 0.7)
      }
    } else if (ev.inst === 'bass') {
      const g = ctx.createGain()
      const peak = 0.1 * ev.v
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(peak, t + 0.012)
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(2.2, ev.d * spb + 0.4))
      const o = ctx.createOscillator()
      o.type = 'sine'
      o.frequency.value = f
      const o2 = ctx.createOscillator()
      o2.type = 'triangle'
      o2.frequency.value = f * 2
      const g2 = ctx.createGain()
      g2.gain.value = 0.12
      o.connect(g)
      o2.connect(g2).connect(g)
      g.connect(out)
      o.start(t)
      o2.start(t)
      o.stop(t + 2.4)
      o2.stop(t + 2.4)
    } else if (ev.inst === 'bell') {
      // 雪橇铃：高通噪声的短促沙沙
      const src = ctx.createBufferSource()
      src.buffer = this.noiseBuf
      src.playbackRate.value = 1
      const hp = ctx.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = 7000
      const g = ctx.createGain()
      const peak = 0.035 * ev.v
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(peak, t + 0.005)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16)
      src.connect(hp).connect(g).connect(out)
      src.start(t, Math.random() * 1.5, 0.2)
    }
  }

  setMusic(on: boolean) {
    if (this.musicOn === on) {
      if (on) this.unlock()
      return
    }
    this.musicOn = on
    this.writePref('music', on)
    clearTimeout(this.pauseMediaTimer)
    if (on) {
      const resuming = this.started
      this.unlock()
      if (resuming && this.mediaEl && !this.inBackground) this.playMedia(this.mediaEl)
      if (this.ctx && this.pausedAt >= 0) {
        // 从暂停处继续
        this.songStart += this.ctx.currentTime - this.pausedAt
        this.pausedAt = -1
      }
      if (resuming) this.fadeMusic(true)
    } else if (this.ctx) {
      if (this.timer) this.pausedAt = this.ctx.currentTime
      this.fadeMusic(false)
      if (this.mediaEl) this.pauseMediaTimer = window.setTimeout(() => this.mediaEl?.pause(), 110)
    }
    this.emit()
  }
  setSfx(on: boolean) {
    this.sfxOn = on
    this.writePref('sfx', on)
    if (on) this.unlock()
    if (this.ctx) this.sfx.gain.setTargetAtTime(on ? 0.8 : 0, this.ctx.currentTime, on ? .05 : .018)
    this.emit()
  }

  private base: Mood = 'intro'
  private letterOpen = false
  /** 场景基础氛围（小木屋内外、骑行……） */
  setBase(m: Mood) {
    this.base = m
    if (!this.letterOpen) this.setMood(m)
  }
  /** 打开信件时整体变柔和 */
  setLetter(open: boolean) {
    this.letterOpen = open
    this.setMood(open ? 'letter' : this.base)
  }
  setMood(m: Mood) {
    this.mood = m
    this.applyMood(1.6)
  }
  private applyMood(tc: number) {
    if (!this.ctx) return
    const p = MOOD[this.mood]
    const now = this.ctx.currentTime
    this.musicMood.gain.setTargetAtTime(p.gain, now, tc / 3)
    this.musicFilter.frequency.setTargetAtTime(p.cutoff, now, tc / 3)
    this.wetSend.gain.setTargetAtTime(p.wet, now, tc / 3)
    this.windGain.gain.setTargetAtTime(p.wind * 0.05, now, tc / 2)
    this.fireGain.gain.setTargetAtTime(p.fire * 0.5, now, tc / 2)
  }

  /** 壁炉：随机的细碎噼啪声 */
  private fireLoop() {
    const tick = () => {
      if (this.ctx && this.sfxOn && !this.inBackground && this.ctx.state === 'running' && this.fireGain.gain.value > 0.01) {
        const ctx = this.ctx
        const n = 1 + Math.floor(Math.random() * 3)
        for (let i = 0; i < n; i++) {
          const t = ctx.currentTime + Math.random() * 0.25
          const src = ctx.createBufferSource()
          src.buffer = this.noiseBuf
          const bp = ctx.createBiquadFilter()
          bp.type = 'bandpass'
          bp.frequency.value = 1500 + Math.random() * 3000
          bp.Q.value = 2
          const g = ctx.createGain()
          const pk = 0.05 + Math.random() * 0.12
          g.gain.setValueAtTime(pk, t)
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03 + Math.random() * 0.05)
          src.connect(bp).connect(g).connect(this.fireGain)
          src.start(t, Math.random(), 0.1)
        }
      }
      this.fireTimer = window.setTimeout(tick, 160 + Math.random() * 520)
    }
    tick()
  }

  // ───────────── 音效 ─────────────
  play(name: Sfx, opts: { pitch?: number; vol?: number; cooldown?: number } = {}) {
    if (!this.sfxOn || this.inBackground || document.hidden) return
    if (!this.ctx && navigator.userActivation?.isActive) this.unlock()
    const ctx = this.ctx
    if (!ctx) return
    if (ctx.state !== 'running') {
      // On phones the very first tap may arrive before resume() resolves.
      if (ctx.state !== 'closed' && navigator.userActivation?.isActive) {
        const request = performance.now()
        ctx.resume().then(() => {
          if (ctx.state === 'running' && performance.now() - request < 400) this.play(name, opts)
        }).catch(() => {})
      }
      return
    }
    const now = ctx.currentTime
    const cd = opts.cooldown ?? 0.07
    if (now - (this.lastPlay[name] ?? -Infinity) < cd) return
    this.lastPlay[name] = now
    const p = opts.pitch ?? 1
    const v = opts.vol ?? 1
    const out = this.sfx
    const tone = (freq: number, t0: number, dur: number, amp: number, type: OscillatorType = 'sine', slideTo?: number) => {
      const o = ctx.createOscillator()
      o.type = type
      o.frequency.setValueAtTime(freq, now + t0)
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, now + t0 + dur)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0, now + t0)
      g.gain.linearRampToValueAtTime(amp * v, now + t0 + 0.006)
      g.gain.exponentialRampToValueAtTime(0.0001, now + t0 + dur)
      o.connect(g).connect(out)
      o.start(now + t0)
      o.stop(now + t0 + dur + 0.05)
    }
    const noise = (t0: number, dur: number, amp: number, type: BiquadFilterType, freq: number, q = 1, freqTo?: number) => {
      const s = ctx.createBufferSource()
      s.buffer = this.noiseBuf
      const fl = ctx.createBiquadFilter()
      fl.type = type
      fl.frequency.setValueAtTime(freq, now + t0)
      if (freqTo) fl.frequency.exponentialRampToValueAtTime(freqTo, now + t0 + dur)
      fl.Q.value = q
      const g = ctx.createGain()
      g.gain.setValueAtTime(0, now + t0)
      g.gain.linearRampToValueAtTime(amp * v, now + t0 + Math.min(0.02, dur / 4))
      g.gain.exponentialRampToValueAtTime(0.0001, now + t0 + dur)
      s.connect(fl).connect(g).connect(out)
      s.start(now + t0, Math.random() * Math.max(0, this.noiseBuf.duration - dur - .05), dur + .05)
    }
    switch (name) {
      case 'giftOpen':
        noise(0, 0.5, 0.18, 'bandpass', 2400, 0.8, 900)
        noise(0.35, 0.6, 0.12, 'bandpass', 1500, 0.7, 3200)
        ;[0, 4, 7, 12, 16].forEach((s, i) => tone(mtof(76 + s), 0.7 + i * 0.13, 1.6, 0.07, 'sine'))
        break
      case 'chime':
        ;[0, 7, 12].forEach((s, i) => tone(mtof(84 + s) * p, i * 0.07, 1.2, 0.05))
        break
      case 'paper':
        for (let i = 0; i < 4; i++) noise(i * 0.07 + Math.random() * 0.03, 0.09, 0.12, 'bandpass', 2600 + Math.random() * 2000, 1.2)
        break
      case 'ballBounce':
        tone(150 * p, 0, 0.12, 0.35, 'sine', 70 * p)
        noise(0, 0.05, 0.12 * p, 'lowpass', 900)
        break
      case 'racket':
        tone(520 * p, 0, 0.09, 0.18, 'triangle', 260)
        noise(0, 0.06, 0.25, 'bandpass', 1500, 1.5)
        noise(0, 0.25, 0.05, 'highpass', 5000)
        break
      case 'pong':
        tone(1900 * p, 0, 0.05, 0.13, 'sine', 1500 * p)
        noise(0, 0.02, 0.09, 'bandpass', 4200, 3)
        break
      case 'bikeBell':
        ;[0, 0.17].forEach((t0) => {
          tone(2150, t0, 1.1, 0.08)
          tone(2150 * 2.76, t0, 0.5, 0.025)
          tone(3010, t0, 0.8, 0.04)
        })
        break
      case 'snowStep':
        noise(0, 0.13, 0.18, 'lowpass', 1400 + Math.random() * 600, 0.7)
        noise(0.02, 0.08, 0.08, 'bandpass', 3200, 2)
        break
      case 'snowPuff':
        noise(0, 0.5, 0.14, 'lowpass', 1800, 0.5, 400)
        break
      case 'door':
        {
          const o = ctx.createOscillator()
          o.type = 'sawtooth'
          o.frequency.setValueAtTime(95, now)
          o.frequency.linearRampToValueAtTime(130, now + 0.35)
          o.frequency.linearRampToValueAtTime(105, now + 0.8)
          const bp = ctx.createBiquadFilter()
          bp.type = 'bandpass'
          bp.frequency.value = 900
          bp.Q.value = 6
          const g = ctx.createGain()
          g.gain.setValueAtTime(0, now)
          g.gain.linearRampToValueAtTime(0.05 * v, now + 0.15)
          g.gain.linearRampToValueAtTime(0, now + 0.9)
          o.connect(bp).connect(g).connect(out)
          o.start(now)
          o.stop(now + 1)
          tone(80, 0.85, 0.25, 0.25, 'sine', 50)
        }
        break
      case 'lightOn':
        tone(mtof(91) * p, 0, 0.5, 0.04)
        tone(mtof(98) * p, 0.03, 0.4, 0.02)
        break
      case 'sparkle':
        ;[0, 4, 7, 11, 14].forEach((s, i) => tone(mtof(88 + s) * p, i * 0.05, 0.6, 0.03))
        break
      case 'pop':
        tone(600 * p, 0, 0.08, 0.12, 'sine', 900 * p)
        break
      case 'clink':
        tone(1320 * p, 0, 0.35, 0.06)
        tone(1980 * p, 0, 0.25, 0.03)
        break
      case 'whoosh':
        noise(0, 0.35, 0.12, 'bandpass', 600, 0.8, 2400)
        break
      case 'soft':
        tone(mtof(79) * p, 0, 0.4, 0.05)
        break
      case 'shake':
        for (let i = 0; i < 6; i++) noise(i * 0.06, 0.08, 0.06, 'highpass', 4000)
        ;[0, 3, 7].forEach((s, i) => tone(mtof(86 + s), 0.1 + i * 0.09, 0.9, 0.025))
        break
    }
  }
}

export const audio = new AudioEngine()
