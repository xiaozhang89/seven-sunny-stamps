import { useEffect, useMemo, useRef, useState } from 'react'
import { gift } from '../config/gift'
import { audio } from '../audio/engine'
import { World } from '../components/World'
import { useNote } from '../components/Note'
import { useSceneCtl } from '../components/sceneCtl'
import { RallyPrint, useInkTrail } from '../illustrations/RallyPrint'
import { MatchScore } from '../illustrations/Courtside'
import { markShot, played } from '../utils/postmark'
import { PrintDefs, PrintFawn, Paddle, Cup, ink, paper, red, lemon } from '../illustrations/PrintSports'
import { makeCamera, f } from '../utils/geom'
import { useOrientation, useRaf, usePulse } from '../utils/hooks'
import { clamp } from '../utils/random'
import { makeRally, type Side, type V3 } from './pingPongRally'

/** 乒乓球桌（米）：长 2.74、宽 1.525、高 0.76 */
const HL = 1.37, HW = 0.7625, TH = 0.76
const activate=(fn:()=>void)=>(e:React.KeyboardEvent<SVGGElement>)=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)fn()}
}

function setup(o: 'portrait' | 'landscape') {
  if (o === 'portrait') {
    const cam = makeCamera(800, 330, 750, 2.6, 2.2)
    return { cam, map: (p: V3) => cam(p.v, HL + p.u, TH + p.h), floor: (p: V3) => cam(p.v, HL + p.u, 0), portrait: true }
  }
  // 相机略微偏左，从侧面一点点看过去，球网才不会变成一条线
  const cam = makeCamera(650, 300, 1005, 2.03, 3.2)
  return { cam, map: (p: V3) => cam(p.u + 0.55, HW + p.v, TH + p.h), floor: (p: V3) => cam(p.u + 0.55, HW + p.v, 0), portrait: false }
}

/** 窗外的小雪景 + 可以擦开的水汽 */
export default function PingPong() {
  const note = useNote()
  const { setSnow,paused } = useSceneCtl()
  const o = useOrientation()
  const S = useMemo(() => setup(o), [o])
  const P = S.portrait

  const {trail,trace}=useInkTrail()
  const ballRef = useRef<SVGGElement>(null)
  const shadowRef = useRef<SVGEllipseElement>(null)
  const padA = useRef<SVGGElement>(null)
  const padB = useRef<SVGGElement>(null)
  const [rally] = useState(makeRally)
  const [auto, setAuto] = useState(false)
  const [hat, putHat] = usePulse(6500)
  const [mugHot, warmMug] = usePulse(3500)
  const [lookX, setLookX] = useState(0)
  const lastLook = useRef(0)

  useEffect(() => {
    audio.setBase('pingpong')
    setSnow(0)
  }, [])

  function contact(event: 'table' | 'hit' | 'toy', b: V3) {
    if (event === 'table') {
      markShot('pingpong', (b.v + HW) / (2 * HW), (b.u + HL) / (2 * HL))
      audio.play('pong', { pitch: 1 + Math.random() * .15, vol: .8, cooldown: .04 })
    } else if (event === 'hit') audio.play('pong', { pitch: b.u < 0 ? .76 : .88 })
    else audio.play('pong', { pitch: 1.16, vol: .57, cooldown: .04 })
  }

  const stamp = () => {
    const b=rally.ball
    if (!played('pingpong')) markShot('pingpong',(b.v+HW)/(2*HW),(b.u+HL)/(2*HL))
  }
  const shoot = (side: Side) => {
    if (!paused) { stamp(); rally.play(side) }
  }
  const bounceInPlace = () => {
    if (!paused && rally.bounceInPlace()) { stamp(); audio.play('pong', { pitch: 1.1 }) }
  }

  function positionPaddle(side: Side, node: SVGGElement | null) {
    if (!node) return
    const dir = side === 'A' ? -1 : 1
    const idle = S.map({ u: dir*(HL + .18), v: 0, h: .17 })
    const swing = rally.swing(side)
    const scale = idle.s / (P && side === 'B' ? 146 : 199)
    let x = idle.x, y = idle.y
    let angle = P ? (side === 'A' ? 16 : 192) : -dir*65
    if (swing) {
      const p = S.map(swing.point)
      const radius = Math.max(11, p.s*.062)
      const offset = dir*(radius + 21*scale)
      const progress = swing.progress
      const t = 1 - Math.abs(progress)
      const blend = t*t*(3 - 2*t)
      const sweep = Math.sin(progress * Math.PI)
      // Keep the face tangent to the ball at impact in both projections.
      // The wrist twists around that point instead of swinging away from it.
      x += (p.x + (P ? 0 : offset) - idle.x) * blend - (P ? 14 : dir*10)*scale*sweep
      y += (p.y - radius - (P ? offset : 0) - idle.y) * blend + (P ? dir*8 : -12)*scale*sweep
      angle += dir * (22*blend - 17*sweep)
    }
    node.setAttribute('transform', `translate(${f(x)},${f(y)}) scale(${scale}) rotate(${f(angle)}) translate(1,6)`)
  }

  const idleCamera = useRef<typeof S|null>(null)
  useRaf((dt) => {
    if (rally.phase==='ready' && idleCamera.current===S) return
    rally.advance(dt, contact)
    idleCamera.current = rally.phase==='ready' ? S : null
    const b = rally.ball
    const p = S.map(b)
    const fl = S.map({ ...b, h: 0 })
    const r = Math.max(11, p.s*.062)
    trace(p.x,p.y-r,dt,rally.phase==='outbound'||rally.phase==='return')
    const node = ballRef.current
    if (node) {
      node.setAttribute('transform', `translate(${f(p.x)},${f(p.y - r)}) scale(${r/6})`)
      if(node.dataset.phase !== rally.phase) {
        node.dataset.phase = rally.phase
        node.style.pointerEvents = rally.phase === 'ready' ? 'all' : 'none'
        node.dataset.side = rally.origin
        node.dataset.rounds = String(rally.completed)
      }
      const q = rally.queued ?? ''
      if (node.dataset.queued !== q) node.dataset.queued = q
    }
    if (shadowRef.current) {
      const k = Math.max(.3, 1 - b.h/.6)
      const sh = shadowRef.current
      sh.setAttribute('cx', f(fl.x - r*(.3+b.h*3)))
      sh.setAttribute('cy', f(fl.y))
      sh.setAttribute('rx', f(r*1.55*k))
      sh.setAttribute('ry', f(r*.36*k))
      sh.setAttribute('opacity', f(.76*k))
    }
    positionPaddle('A',padA.current)
    positionPaddle('B',padB.current)
    const lx = clamp((p.x - (P ? 560 : 470)) / 300, -1, 1)
    if (Math.abs(lx - lastLook.current) > .15) { lastLook.current = lx; setLookX(lx) }
  }, !paused)

  // ───── 绘制球桌 ─────
  const M = S.map
  const pt = (u: number, v: number, h = 0) => { const p = M({ u, v, h }); return `${f(p.x)},${f(p.y)}` }
  const top = `M${pt(-HL, -HW)} L${pt(HL, -HW)} L${pt(HL, HW)} L${pt(-HL, HW)}Z`
  const nearEdge = P ? [[-HL, -HW], [-HL, HW]] : [[-HL, -HW], [HL, -HW]]
  const apron = P
    ? `M${pt(-HL, -HW)} L${pt(-HL, HW)} L${pt(-HL, HW, -0.035)} L${pt(-HL, -HW, -0.035)}Z`
    : `M${pt(-HL, -HW)} L${pt(HL, -HW)} L${pt(HL, -HW, -0.035)} L${pt(-HL, -HW, -0.035)}Z`
  const sideApron = P
    ? [`M${pt(-HL, -HW)} L${pt(HL, -HW)} L${pt(HL, -HW, -0.035)} L${pt(-HL, -HW, -0.035)}Z`, `M${pt(-HL, HW)} L${pt(HL, HW)} L${pt(HL, HW, -0.035)} L${pt(-HL, HW, -0.035)}Z`]
    : [`M${pt(-HL, -HW)} L${pt(-HL, HW)} L${pt(-HL, HW, -0.035)} L${pt(-HL, -HW, -0.035)}Z`, `M${pt(HL, -HW)} L${pt(HL, HW)} L${pt(HL, HW, -0.035)} L${pt(HL, -HW, -0.035)}Z`]
  const leg = (u: number, v: number) => { const a = M({ u, v, h: -0.035 }), b = S.floor({ u, v, h: 0 }); return `M${f(a.x)},${f(a.y)}L${f(b.x)},${f(b.y)}` }
  const legW = (u: number, v: number) => Math.max(3, M({ u, v, h: 0 }).s * 0.04)
  const netPts = (h: number) => `M${pt(0, -HW - 0.15, h)} L${pt(0, HW + 0.15, h)}`
  const net = `M${pt(0, -HW - 0.15, 0)} L${pt(0, HW + 0.15, 0)} L${pt(0, HW + 0.15, 0.1525)} L${pt(0, -HW - 0.15, 0.1525)}Z`

  const surprise=()=>{putHat();audio.play('sparkle')}
  const sip=()=>{warmMug();note(gift.notes.pingpongMug);audio.play('soft')}
  return (
    <>
    <World land="0 0 1600 1000" port="440 120 720 1100" label="温暖的乒乓球室">
      {() => (
        <g>
          <PrintDefs prefix="pp"/>
          <RallyPrint hall portrait={P} onDetail={surprise}/>
          <MatchScore portrait={P} onReveal={()=>{audio.play('soft');note(gift.notes.pingpongScore)}}/>
          <path d={P?'M566 972 L1045 970 645 1172 240 1161Z':'M361 742L1260 726 772 860 6 914Z'} fill="url(#pp-shade)" opacity=".72"/>
          <g stroke="#19354b" strokeLinecap="round">
            {[[-HL + 0.15, -HW + 0.1], [HL - 0.15, -HW + 0.1], [-HL + 0.15, HW - 0.1], [HL - 0.15, HW - 0.1]].map(([u, v], i) => (
              <path key={i} d={leg(u, v)} strokeWidth={legW(u, v)} />
            ))}
            <path d={`M${pt(-HL + 0.15, -HW + 0.1, -0.5)} L${pt(HL - 0.15, -HW + 0.1, -0.5)}`} strokeWidth={4} opacity={0.8} />
          </g>
          {sideApron.map((d, i) => <path key={i} d={d} fill="#122638" stroke={ink} strokeWidth={1.2} />)}
          <path d={top} fill={ink} stroke={ink} strokeWidth={2} strokeLinejoin="round" />
          <path d={top} fill="none" stroke="#f7f1dc" strokeWidth={P ? 3 : 4} transform="" />
          <path d={`M${pt(-HL, 0)} L${pt(HL, 0)}`} stroke="#f7f1dc" strokeWidth={P ? 1.4 : 2} />
          <path d={apron} fill="#122638" stroke={ink} strokeWidth={1.4} />
          <path d={`M${pt(-HL + 0.02, -HW + 0.02)} L${pt(-HL + 0.5, -HW + 0.02)}`} stroke="#fff" strokeWidth={2} opacity={0.25} />
          {/* 影子 */}
          <ellipse ref={shadowRef} fill="#0f1c28" />
          {/* 球在网前还是网后都用同一层：网很矮，视觉上足够 */}
          <g>
            <path d={net} fill="url(#pp-mesh)" stroke="none" />
            <path d={net} fill={lemon} opacity={0.21} />
            <path d={netPts(0.1525)} stroke="#f7f1dc" strokeWidth={P ? 2.4 : 3.4} />
            <path d={`M${pt(0, -HW - 0.15, -0.03)} L${pt(0, -HW - 0.15, 0.1525)} M${pt(0, HW + 0.15, -0.03)} L${pt(0, HW + 0.15, 0.1525)}`} stroke="#19354b" strokeWidth={P ? 3 : 4} strokeLinecap="round" />
          </g>
          {/* 拍子 */}
          {(['B','A'] as const).map(side => (
            <g key={side} ref={side === 'A' ? padA : padB} data-paddle={side}>
              <g className="tap" role="button" tabIndex={0}
                aria-label={side === 'A' ? '你的球拍' : '对面的球拍'}
                onKeyDown={e=>{
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    if (!e.repeat) shoot(side)
                  }
                }}
                onClick={e=>{e.stopPropagation(); shoot(side)}}>
                <circle r={side==='B'?60:50} fill="transparent" />
                <Paddle back={side==='B'}/>
              </g>
            </g>
          ))}
          <path ref={trail} fill={red} pointerEvents="none"/>
          <g ref={ballRef} data-phase="ready" data-side="A" data-rounds="0" className="tap" role="button" tabIndex={0}
            aria-label="乒乓球" onKeyDown={activate(bounceInPlace)} onClick={(e) => { e.stopPropagation(); bounceInPlace() }}>
            <circle r={19} fill="transparent" />
            <circle r="6" fill={paper} stroke={ink} strokeWidth=".86"/>
            {hat && (
              <g transform="translate(0,-5)" className="mug-pop">
                <path d="M-6,0 Q-4,-10 4,-12 Q8,-10 7,-4 L6,0Z" fill={red} stroke={ink} strokeWidth={0.8} />
                <circle cx={6.5} cy={-3.5} r={1.8} fill="#fff" />
                <rect x={-7} y={-1} width={14} height={3} rx={1.5} fill="#fff" />
              </g>
            )}
          </g>

          <g transform={P?'translate(519,1144)':'translate(264,859)'}>
            <path d="M-57-3L-224 23H-128L33 0Z" fill="url(#pp-shade)" pointerEvents="none"/>
            <g role="button" tabIndex={0} aria-label="小驯鹿的圣诞帽" className="tap" onClick={surprise} onKeyDown={activate(surprise)}>
              <rect x={P?-55:-88} y={P?-132:-190} width={P?110:176} height={P?137:196} fill="transparent"/>
              <PrintFawn look={lookX*14} scale={P?1:1.6}/>
            </g>
          </g>
          <g transform={P?'translate(1095 1134) scale(1.36)':'translate(1390 784) scale(1.83)'}>
            <path d="M-11-5L-86 17H-50L13-1Z" fill="url(#pp-shade)" pointerEvents="none"/>
            <g className="tap" role="button" tabIndex={0} aria-label="热可可" onClick={sip} onKeyDown={activate(sip)}>
              <rect x="-33" y="-67" width="72" height="83" fill="transparent"/>
              <Cup hot={mugHot}/>
            </g>
          </g>
        </g>
      )}
    </World>
    {!auto && <p className="play-hint pp-howto">点一下球拍，打个来回</p>}
    <div className="ride-controls">
      <button className={`paper-btn ${auto ? 'on' : ''}`} onClick={() => { stamp(); audio.play('soft'); setAuto(rally.toggleAuto()) }} aria-pressed={auto}>
        {auto ? '停一会儿' : '自动对打'}
      </button>
    </div>
    </>
  )
}
