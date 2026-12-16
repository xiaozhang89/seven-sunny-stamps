import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { gift } from '../config/gift'
import { audio } from '../audio/engine'
import { useNote } from '../components/Note'
import { useSceneCtl } from '../components/sceneCtl'
import { useWindowSize } from '../components/Painting'
import { BIKE } from '../illustrations/sports'
import { useRaf, useTimers } from '../utils/hooks'
import { go } from '../utils/router'
import { markRide } from '../utils/postmark'
import { f } from '../utils/geom'
import { PrintBike } from './PrintBike'
import './ride-print.css'

const W_ROAD = 5400, VIEW_X = 3800
const ink = '#19354b', red = '#d8432f', sun = '#f2d638', snow = '#F7F1DC'
const roadY = (x: number, base: number) =>
  base - 24 * Math.sin(2 * Math.PI * x / 1350) - 5 * Math.sin(2 * Math.PI * x / 540)
const mod = (a: number, n: number) => ((a % n) + n) % n

function RideMemory({ kind, hitSize = 58 }: { kind: 'leaf' | 'milepost'; hitSize?: number }) {
  const note = useNote()
  const [opened, setOpened] = useState(0)
  const leaf = kind === 'leaf'
  const open = () => {
    audio.unlock()
    audio.play(leaf ? 'sparkle' : 'paper')
    setOpened(n => n + 1)
    note(leaf ? gift.notes.rideLeaf : gift.notes.rideSign)
  }
  return <g className={'tap ride-' + kind} role="button" tabIndex={0}
      aria-label={leaf ? '藏在车筐里的秋叶' : '向阳坡的路牌'}
      onClick={open} onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          e.stopPropagation()
          if (!e.repeat) open()
        }
      }}>
    {leaf ? <>
      <rect x={-hitSize/2} y={-hitSize/2-16} width={hitSize} height={hitSize} fill="transparent"/>
      <g key={opened} className={opened ? 'leaf-found' : 'leaf-sway'}>
        <path d="M-5 1Q3-11 12-24" fill="none" stroke={ink} strokeWidth="1.6"/>
        <path d="M0-6L-3-13l-10-6 5-1-3-10 9 5 2-5 4 8 2-12 3 3 9-10-1 13 5 1-10 9 10-3-2 5 7 3-12 4 2 4Z" fill={red}/>
        <path d="M0-6L14-34M5-16l-10-7m7 12 16-4" fill="none" stroke={sun} strokeWidth="1.4"/>
      </g>
    </> : <>
      <rect x="-77" y="-152" width="155" height="152" fill="transparent"/>
      <path d="M-44 4L0-5l14 3-21 6Z" fill={ink}/>
      <path d="M-5 0l1-141h9L4 0Z" fill={ink} stroke={snow} strokeWidth="1.6"/>
      <path d="M-3-65h6v17h-6zm0 32h6v17h-6z" fill={snow}/>
      <g key={opened} className={opened ? 'milepost-nod' : ''}>
        <path d="M-74-135H51l27 30-26 30H-75Z" fill={snow} stroke={ink} strokeWidth="4"/>
        <text x="-11" y="-95" fontSize="29" textAnchor="middle" fontWeight="600" fontFamily="var(--font-zh)" fill={ink}>向阳坡</text>
        <path d="M48-118l12 13-12 13" fill="none" stroke={red} strokeWidth="4"/>
      </g>
    </>}
  </g>
}

function Surprise({kind,x,y,alert,onCabin}:{
 kind:'pine'|'rabbit'|'snowman'|'gift'|'cabin';x:number;y:number;alert:number;onCabin:()=>void
}) {
  const [count,tap] = useState(0)
  const labels={pine:'路边的松树',rabbit:'藏在树后的小兔子',snowman:'戴着帽子的雪人',gift:'路边的小礼物盒',cabin:'去小木屋'}
  const hit = ()=>{
    if (kind==='cabin') return onCabin()
    tap(c=>c+1)
    if (kind==='rabbit') audio.play('pop',{pitch:1.6})
    else if (kind==='gift') audio.play('chime',{pitch:1+Math.random()*.2})
    else audio.play('snowPuff')
  }
  return <g className="tap" transform={`translate(${x},${f(y)})`} role="button" aria-label={labels[kind]} onClick={hit}>
    <rect x="-42" y="-89" width="84" height="90" fill="transparent"/>
    {kind==='pine' && <>
      <g key={count} className={count?'branch-shake':''} fill={ink} stroke={snow} strokeWidth="2.6">
        <path d="M-4 0v-23h-30l24 -45h-14l17 -36h-9l19 -54l16 54h-9l14 36h-11l20 45H4V0Z"/>
        <path d="M-23 -68l16 -34M-34 -24l23 -42" fill="none" strokeWidth="5"/>
      </g>
      {count>0 && <g key={'s'+count}>{[-21,9,-14,23].map((x,i)=><circle key={i} cx={x} cy={-68-i*13} r="5" fill={snow} className="snow-clump" style={{animationDelay:i*.07+'s'}}/>)}</g>}
    </>}
    {kind==='rabbit' && <g key={count} className={count?'rabbit-hop':''} fill={snow} stroke={ink} strokeWidth="2.2">
      <path d="M-23 0Q-21 -29 3 -22 Q10 -42 23 -30Q32 -20 16 -16Q12 2 -23 0Z"/>
      <path key={alert} className={alert?'ears-up':''} d="M7 -30C-10 -62 2 -63 13 -34C8 -64 19 -64 18 -32"/>
      <circle cx="19" cy="-26" r="1.4" fill={ink}/><circle cx="-20" cy="-11" r="5"/>
    </g>}
    {kind==='snowman' && <g fill={snow} stroke={ink} strokeWidth="2.5">
      <circle cy="-24" r="24"/><circle cy="-64" r="18"/><circle cx="8" cy="-67" r="1.8" fill={ink}/>
      <path d="M11 -60L34 -64L12 -66" stroke="none" fill={red}/>
      <path d="M-21 -78h42M-13 -78v-19h26v19" fill={ink} key={count} className={count?'hat-fix':''}/>
      <path d="M-15 -49h29" stroke={red} strokeWidth="6"/>
    </g>}
    {kind==='gift' && <g key={count} className={count?'rd-hop':''}>
      <path d="M-25 0v-39h50v39Z" fill={red}/>
      <path d="M-25 -28h50M0 -39V0M0 -39C-32 -51 -13 -70 0 -39C34 -49 15 -70 0 -39" fill="none" stroke={snow} strokeWidth="4" />
    </g>}
    {kind==='cabin' && <g stroke={snow} strokeWidth="3">
      <path fill={red} d="M-68 0v-67L0 -119L68 -67V0Z" />
      <path fill={ink} d="M30 -91v-26h14v36L82 -58L78 -51L0 -103L-78 -51L-82 -58L0 -121Z M-16 0V-50h32V0Z"/>
      <path fill={sun} d="M-52 -46h22v22h-22ZM30 -46h22v22h-22Z"/>
    </g>}
  </g>
}
const WaySide=memo(function WaySide({base,alert,onCabin}:{
  base:number;alert:number;onCabin:()=>void
}){
  const ground=Array.from({length:361},(_,i)=>`${i*15},${f(roadY(i*15,base))}`).join(' L')
  const items = [[1080,'pine'],[1560,'snowman'],[1780,'pine'],[1830,'rabbit'],[3150,'gift'],[3240,'gift'],[4190,'pine'],[4610,'cabin']] as const
  return <g>
    <path d={`M${ground} V1200 H0Z`} fill={snow} stroke={snow} strokeWidth="2"/>
    {items.map(([x,kind])=><Surprise key={x} x={x} y={roadY(x,base)+2} kind={kind} alert={alert} onCabin={onCabin}/>)}
    {([1230,VIEW_X-250]).map(x=><g key={x} transform={`translate(${x},${roadY(x,base)})`}>
      <path d="M0 0v-70" stroke={red} strokeWidth="5"/>
      <path d="M-88 -92H70L91 -69L70 -46H-88Z" fill={snow} stroke={ink} strokeWidth="3"/>
      <text fontSize="21" x="-4" y="-62" textAnchor="middle" fill={ink}>{x===1230?'前面有座小桥':'观景台'}</text>
    </g>)}
    {[2500,VIEW_X].map(x=><g key={x} transform={`translate(${x},${roadY(x,base)}) rotate(${Math.atan((roadY(x+170,base)-roadY(x-170,base))/340)*180/Math.PI})`}>
      {x===2500 && <path d="M-190 0Q-80 142 190 0Z" fill={ink}/>}
      <path stroke={red} d="M-180 -48H180M-180 0H180" strokeWidth="6"/>
      {Array.from({length:9},(_,i)=><path key={i} d={`M${i*45-180} -53v53`} stroke={red} strokeWidth="4"/>)}
      {x===2500&&<path d="M-90 30H90M-60 44H60" stroke={snow} strokeDasharray="15 9" strokeWidth="3" className="stream-shimmer"/>}
    </g>)}
  </g>
})
export default function Ride() {
  const note = useNote()
  const { setSnow,paused } = useSceneCtl()
  const later = useTimers()
  const {w,h}=useWindowSize()
  const width = w*1000/Math.max(h,1)
  const base = h<540 ? 540 : 630
  const BX = Math.min(.395*width,920)
  const BS = Math.min(h<540?1.33:1.65,width/475)
  const phase = -BX
  const milepost = useRef<SVGGElement>(null)
  // The first sign sits just ahead of the rider, even on a narrow phone.
  const mileX = Math.min(width * .405, 710)
  const postScale = Math.min(width / 555, h < 540 ? 1.55 : 1.12)
  const radius = Math.min(width*.55, h<540 ? 358 : 421)
  const cx = BX + radius*.59
  const cy = base - radius*.225
  const scroll = useRef(0)
  const v = useRef(0)
  const [auto, setAuto] = useState(false)
  const [hold, setHold] = useState(false)
  // The first pointer/key owns the push. A second touch must not cancel it.
  const owner = useRef<number | string | null>(null)
  const hasStamp = useRef(false)
  const viewStop = useRef(0)
  const lastViewLap = useRef(-1)
  const [bike, setBike] = useState({ wheel: 0, crank: 30, y: base, ang: 0 })
  const [lookBack, setLookBack] = useState(false)
  const [bellRing, setBellRing] = useState(0)
  const [rabbitAlert, setRabbitAlert] = useState(0)
  const [started, setStarted] = useState(false)
  const [blink, setBlink] = useState(false)
  const [trails, setTrails] = useState<{ id: number; x: number; y: number }[]>([])
  const layers = {road:useRef<SVGGElement>(null),track:useRef<SVGGElement>(null)}
  const trackPath = useRef<SVGPathElement>(null)
  const lastTrack = useRef(-999)
  const trackStart = useRef<number | null>(null)
  const lastMark = useRef(0)
  const idleView = useRef<{width:number;base:number}|null>(null)

  useEffect(() => {
    audio.setBase('ride')
    setSnow(0)
  }, [])
  useEffect(() => {
    if (paused) return
    let t: number, end: number
    const loop = () => {
      setBlink(true)
      end=window.setTimeout(() => setBlink(false), 140)
      t=window.setTimeout(loop, 2500 + Math.random() * 4000)
    }
    setBlink(false)
    t=window.setTimeout(loop, 2000)
    return () => { clearTimeout(t); clearTimeout(end) }
  }, [paused])

  useRaf((dt) => {
    // 速度：按住加速、自动骑行匀速、松开慢慢滑行停下
    let target = 0
    if (hold) target = 250
    else if (auto) target = 135
    if (hold) viewStop.current = 0
    if (viewStop.current > 0) {
      viewStop.current -= dt
      target = 0
      if (viewStop.current <= 0) viewStop.current = 0
    }
    // A deliberate stop should feel like braking, while the overlook still
    // allows a smooth 140-unit coast onto the bridge.
    if(target===0) v.current = Math.max(0, v.current - dt * (auto ? 65 : 320))
    else v.current += (target - v.current) * Math.min(1, dt * 1.4)
    if(v.current===0 && idleView.current?.width===width && idleView.current.base===base)return
    idleView.current = v.current===0 ? {width,base} : null
    scroll.current += v.current * dt
    const s = scroll.current
    const bx = s + BX + phase
    // 观景台：自动骑行时在这里停一会儿
    const lap = Math.round((bx - VIEW_X) / W_ROAD)
    const rel = mod(bx - VIEW_X, W_ROAD)
    if (auto && !hold && (rel < 20 || rel > W_ROAD - 190) && lastViewLap.current !== lap && v.current > 20) {
      lastViewLap.current = lap
      viewStop.current = 7
      note(gift.notes.rideView, undefined, 6000)
    }
    // Make one whole lap match the print at the seam.
    layers.road.current?.setAttribute('transform', `translate(${f(-mod(s + phase, W_ROAD))},0)`)
    if (milepost.current) {
      const x = mod(BX + mileX - s + 140, W_ROAD) - 140
      milepost.current.setAttribute('transform', `translate(${f(x)},${f(roadY(mileX,base))})`)
      milepost.current.style.visibility = x < -80 * postScale || x > width + 80 * postScale ? 'hidden' : 'visible'
    }
    layers.track.current?.setAttribute('transform', `translate(${f(-s-phase)},0)`)
    // 车身：前后轮各自贴着路面
    const half = 52 * BS
    const yR = roadY(bx - half, base), yF = roadY(bx + half, base)
    const ang = (Math.atan2(yF - yR, half * 2) * 180) / Math.PI
    const dWheel = ((v.current * dt) / (BIKE.R * BS)) * (180 / Math.PI)
    // 轮胎痕迹
    if (v.current > 1) {
      if (trackStart.current == null) trackStart.current = bx - half
      if (bx - lastTrack.current > 12) {
        lastTrack.current = bx
        const from = Math.max(trackStart.current, bx - half - 1600)
        const pts: string[] = []
        for (let x = from; x <= bx - half; x += 16) pts.push(`${f(x)},${f(roadY(x, base) + 3)}`)
        trackPath.current?.setAttribute('d', pts.length > 1 ? 'M' + pts.join(' L') : '')
      }
    }
    if (s - lastMark.current >= 36) {
      markRide(.5 - (yR - base) / 60)
      lastMark.current = s
    }
    if (dWheel > 0.01 || bike.y !== (yR + yF) / 2 || bike.ang !== ang) {
      setBike((b) => ({ wheel: b.wheel + dWheel, crank: b.crank + dWheel * 0.48, y: (yR + yF) / 2, ang }))
    }
  },!paused)

  const beginRide = useCallback(() => {
    audio.unlock()
    setStarted(true)
    if (!hasStamp.current) {
      hasStamp.current = true
      markRide(.5)
    }
  }, [])
  const start = () => {
    beginRide()
    if (!auto) {
      setAuto(true)
      audio.play('bikeBell', { cooldown: 0.5 })
    }
  }
  const ringBell = () => {
    audio.play('bikeBell', { cooldown: 0.4 })
    setBellRing((b) => b + 1)
    setLookBack(true)
    setRabbitAlert((a) => a + 1)
    later(() => setLookBack(false), 1100)
  }
  const starTap = (x: number, y: number) => {
    audio.play('sparkle', { pitch: 1.3 })
    const id = Date.now()
    setTrails((t) => [...t.slice(-3), { id, x, y }])
    later(() => setTrails((t) => t.filter((k) => k.id !== id)), 1700)
  }

  const onCabin = useCallback(() => { audio.play('door', { vol: 0.5 }); go({ scene: 'cabin', letter: false }) }, [])
  const push = useCallback((id:number|string) => {
    if (paused || owner.current!==null) return
    owner.current=id
    beginRide()
    viewStop.current=0
    // Even a quick tap, released before a frame can paint, turns the pedals.
    v.current=Math.max(v.current,164)
    setHold(true)
  },[beginRide,paused])
  const release = useCallback((id?:number|string) => {
    if (id!==undefined && owner.current!==id) return
    owner.current=null
    setHold(false)
  },[])
  const holdOn = (e:React.PointerEvent<HTMLButtonElement>) => {
    if (e.button!==0 || paused || owner.current!==null) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    push(e.pointerId)
  }
  const holdOff = (e:React.PointerEvent<HTMLButtonElement>) => release(e.pointerId)
  useEffect(() => {
    if (paused) { release(); return }
    const cancel=()=>release()
    const kd = (e:KeyboardEvent) => {
      if(e.defaultPrevented || e.repeat || e.altKey || e.metaKey || e.ctrlKey)return
      if(e.key!=='ArrowRight' && e.key!==' ')return
      if(e.target instanceof Element && e.target.closest('button,[role=button],input,textarea,a'))return
      e.preventDefault()
      push(e.key)
    }
    const ku = (e:KeyboardEvent) => release(e.key)
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)
    window.addEventListener('blur',cancel)
    document.addEventListener('visibilitychange',cancel)
    return () => {
      window.removeEventListener('keydown', kd)
      window.removeEventListener('keyup', ku)
      window.removeEventListener('blur',cancel)
      document.removeEventListener('visibilitychange',cancel)
    }
  }, [paused,push,release])

  return (
    <>
      <svg className="world ride-print" viewBox={`0 0 ${width} 1000`} role="group" aria-label="骑进好天气">
        <rect width={width} height="1000" fill={ink}/>
        <g transform={`translate(${cx},${cy}) scale(${radius/100})`} role="button" tabIndex={0} aria-label="网球太阳" className="tap" onClick={()=>starTap(cx,cy - radius*.5)}
          onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)starTap(cx,cy-radius*.5)}}}>
          <circle r="100" fill={sun} />
          <clipPath id="sun-seams"><circle r="100"/></clipPath>
          <path clipPath="url(#sun-seams)" d="M-105 -31C-8 6 -16 -87 76 -75M-40 100C-2 62 4 -12 107 -7" fill="none" stroke={snow} strokeWidth="4.6"/>
        </g>
        {trails.map(t=><path key={t.id} d={`M${t.x} ${t.y}q-120 40 -260 60`} stroke={snow} strokeWidth="4" fill="none" strokeLinecap="round" strokeDasharray="260 400" className="star-trail"/>)}
        <g ref={layers.road} transform={`translate(${-mod(phase,W_ROAD)},0)`}>
          {[0,W_ROAD].map(x=><g key={x} transform={`translate(${x},0)`}><WaySide base={base} alert={rabbitAlert} onCabin={onCabin}/></g>)}
        </g>
        <g ref={layers.track}>
          <path ref={trackPath} fill="none" stroke={ink} strokeWidth="2.5" strokeDasharray="5 4"/>
        </g>
        <g ref={milepost} transform={`translate(${BX + mileX},${roadY(mileX,base)})`}>
          <g transform={`scale(${postScale})`}><RideMemory kind="milepost"/></g>
        </g>
        <g transform={`translate(${BX},${f(bike.y)}) rotate(${f(bike.ang)}) scale(${BS})`}>
          <g className="tap printed-rider" tabIndex={0} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)started?ringBell():start()}}} onClick={(e)=>{e.stopPropagation(); if(started)ringBell(); else start()}} role="button" aria-label={started?'小驯鹿和车铃':'骑上自行车出发'}>
            <rect x="-90" y="-175" width="183" height="186" fill="transparent" />
            <PrintBike wheel={bike.wheel} crank={bike.crank} lookBack={lookBack} blink={blink} bell={bellRing}/>
          </g>
          <g transform="translate(66 -83)"><RideMemory kind="leaf" hitSize={Math.max(46,44000 / (BS * h))}/></g>
        </g>
      </svg>
      {!started && <div className="play-hint">点一下小鹿就出发</div>}
      <div className="ride-controls">
        <button
          className={`paper-btn hold-btn ${hold ? 'holding' : ''}`}
          onKeyDown={e=>{if(e.key==='Enter'||e.key===' '||e.key==='ArrowRight'){e.preventDefault();if(!e.repeat)push(e.key)}}}
          onBlur={()=>release()} onPointerDown={holdOn} onPointerUp={holdOff}
          onPointerCancel={holdOff} onLostPointerCapture={holdOff}
          onClick={e=>{if(e.detail===0){push('tap');release('tap')}}}
          onContextMenu={(e) => e.preventDefault()}
          aria-label={auto?'按住加速':'按住向前骑'}
        >
          {auto?'按住加速':'按住骑车'}
        </button>
        <button className={`paper-btn ${auto ? 'on' : ''}`} onClick={() => { release(); beginRide(); setAuto((a) => !a); viewStop.current = 0 }} aria-pressed={auto}>
          {auto ? '停下来' : '自动骑行'}
        </button>
      </div>
    </>
  )
}
