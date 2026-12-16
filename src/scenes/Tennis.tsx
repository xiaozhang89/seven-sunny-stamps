import { useEffect, useMemo, useRef, useState } from 'react'
import { gift } from '../config/gift'
import { audio } from '../audio/engine'
import { World } from '../components/World'
import { useNote } from '../components/Note'
import { useSceneCtl } from '../components/sceneCtl'
import { TennisRally, DEER, type RallyNotice } from '../utils/tennisRally'
import { markShot, played } from '../utils/postmark'
import { RallyPrint, useInkTrail } from '../illustrations/RallyPrint'
import { PrintDefs, PrintFawn, TennisBall, PrintedRacket, ink, paper } from '../illustrations/PrintSports'
import { SidelineBench } from '../illustrations/Courtside'
import { CourtSnowman, NetSock } from '../illustrations/PrintSports'
import { makeCamera, f } from '../utils/geom'
import { useOrientation, useRaf, useTimers } from '../utils/hooks'
import { clamp, rand } from '../utils/random'

/** 球场尺寸（米） */
const L = 23.77, NET = L / 2, DW = 5.485, SW = 4.115, SV = 6.4
const BALL_R = 0.23
const activate=(fn:()=>void)=>(e:React.KeyboardEvent<SVGGElement>)=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)fn()}
}

function camFor(o: 'portrait' | 'landscape') {
  return o === 'portrait' ? makeCamera(800, 430, 560, 9, 9) : makeCamera(800, 470, 1270, 4.3, 12.7)
}

export default function Tennis() {
  const note = useNote()
  const { setSnow,paused } = useSceneCtl()
  const o = useOrientation()
  const cam = useMemo(() => camFor(o), [o])
  const ballG = useRef<SVGGElement>(null)
  const ballInner = useRef<SVGGElement>(null)
  const ballFar = useRef<SVGGElement>(null)
  const ballFarInner = useRef<SVGGElement>(null)
  const shadow = useRef<SVGEllipseElement>(null)
  const {trail,trace}=useInkTrail()
  const court = useRef<SVGGElement>(null)
  const farRacket = useRef<SVGGElement>(null)
  const nearRacket = useRef<SVGGElement>(null)
  const [lookX, setLookX] = useState(-0.6)
  const [deerPose, setDeerPose] = useState<'watch' | 'nuzzle'>('watch')
  const [deerReact, setDeerReact] = useState(0)
  const [snowmanRacket, setSnowmanRacket] = useState(false)
  const [stock, setStock] = useState(0)
  const [miniBalls, setMiniBalls] = useState<number[]>([])
  const miniId = useRef(0)
  const later = useTimers()
  const lastLook = useRef(0)

  useEffect(() => {
    audio.setBase('tennis')
    setSnow(0)
  }, [])

  const handleImpact:RallyNotice = (effect,target) => {
    switch (effect) {
      case 'windup': audio.play('whoosh',{vol:.5}); break
      case 'hit':
        markShot('tennis',(target.x+SW)/(2*SW),target.z/L)
        audio.play('racket')
        break
      case 'return': audio.play('racket',{pitch:.9,vol:.78}); break
      case 'bounce': audio.play('ballBounce',{vol:.75,pitch:rand(.94,1.04)}); break
      case 'soft': audio.play('ballBounce',{vol:.32,pitch:1.16}); break
      case 'hop': audio.play('ballBounce',{vol:.5,pitch:1.2}); break
      case 'deer': setDeerReact(r=>r+1); break
      case 'nuzzle': setDeerPose('nuzzle'); audio.play('pop',{pitch:1.4}); break
    }
  }
  const [rally] = useState(() => new TennisRally(handleImpact))
  const idleCamera = useRef<typeof cam|null>(null)

  useRaf((dt) => {
    // Once the ball settles, leave the SVG untouched until a tap or a rotation.
    if (rally.phase==='ready' && idleCamera.current===cam) return
    rally.tick(dt)
    idleCamera.current = rally.phase==='ready' ? cam : null
    const b = rally.ball
    if (deerPose==='nuzzle' && rally.phase!=='nuzzle') setDeerPose('watch')
    if (court.current) {
      court.current.dataset.phase = rally.phase
      court.current.dataset.queued = String(rally.queued != null)
    }
    const portrait = o==='portrait'
    const radius = (s:number) => Math.max(s*BALL_R*1.15,portrait?8:10)
    const drawRacket = (node:SVGGElement|null, pose:ReturnType<TennisRally['player']>, far:boolean) => {
      if (!node) return
      const q = cam(pose.x,pose.z,pose.y)
      const sc = q.s * (far ? (portrait?3.65:2.9) : (portrait?2.55:2.1)) / 150
      node.setAttribute('transform',`translate(${f(q.x)} ${f(q.y-radius(q.s))}) rotate(${pose.angle}) scale(${sc})`)
    }
    drawRacket(farRacket.current,rally.opponent(),true)
    drawRacket(nearRacket.current,rally.player(),false)
    // 绘制
    const p = cam(b.x, b.z, b.y)
    const gp = cam(b.x, b.z, 0)
    const r = radius(p.s)
    trace(p.x,p.y-r,dt,['outbound','far-bounce','inbound','near-bounce'].includes(rally.phase))
    const far = b.z > NET
    const tr = `translate(${f(p.x)},${f(p.y - r)})`, inner = `scale(${f(r / 10)}) rotate(${f(rally.rot)})`
    ballG.current?.setAttribute('transform', tr)
    ballInner.current?.setAttribute('transform', inner)
    ballFar.current?.setAttribute('transform', tr)
    ballFarInner.current?.setAttribute('transform', inner)
    ballG.current?.setAttribute('visibility', far ? 'hidden' : 'visible')
    ballFar.current?.setAttribute('visibility', far ? 'visible' : 'hidden')
    if (shadow.current) {
      const k = Math.max(0.25, 1 - b.y / 4)
      shadow.current.setAttribute('cx', f(gp.x - 1.6*r))
      shadow.current.setAttribute('cy', f(gp.y))
      shadow.current.setAttribute('rx', f(r * 2.1 * k))
      shadow.current.setAttribute('ry', f(r * 0.4 * k))
      shadow.current.setAttribute('opacity', f(0.62 * k))
    }
    // 小驯鹿的视线跟着球
    const lx = clamp((b.x - DEER.x) / 6, -1, 1)
    if (Math.abs(lx - lastLook.current) > 0.12) {
      lastLook.current = lx
      setLookX(lx)
    }
  },!paused)

  const stamp = () => {
    if (!played('tennis')) markShot('tennis',(rally.ball.x+SW)/(2*SW),rally.ball.z/L)
  }
  const hit = (dir?:number) => { if (!paused) { stamp(); rally.hit(dir ?? rand(-3.6,3.6)) } }
  const tapBall = () => { if (!paused) { stamp(); rally.tap() } }
  const greetFawn = () => {setDeerReact(r=>r+1);audio.play('pop')}
  const shakeSock = () => {
    setStock(s=>s+1)
    audio.play('pop')
    const id=++miniId.current
    setMiniBalls(m=>[...m.slice(-4),id])
    later(()=>setMiniBalls(m=>m.filter(key=>key!==id)),2200)
  }

  // A drag changes the landing point; the first pointer owns the gesture.
  const drag = useRef<{ x:number; id:number } | null>(null)
  useEffect(()=>{
    const cancel=()=>{drag.current=null}
    if(paused)cancel()
    window.addEventListener('blur',cancel)
    document.addEventListener('visibilitychange',cancel)
    return ()=>{
      window.removeEventListener('blur',cancel)
      document.removeEventListener('visibilitychange',cancel)
    }
  },[paused])
  const onRacketDown = (e:React.PointerEvent<SVGGElement>) => {
    if (paused || drag.current || e.button!==0) return
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x:e.clientX, id:e.pointerId }
  }
  const cancelDrag = (e:React.PointerEvent<SVGGElement>) => {
    if (e.pointerId===drag.current?.id) drag.current = null
  }
  const onRacketUp = (e:React.PointerEvent<SVGGElement>) => {
    if (!drag.current || drag.current.id!==e.pointerId) return
    e.stopPropagation()
    const dx = e.clientX - drag.current.x
    drag.current = null
    hit(Math.abs(dx)>14 ? dx/28 : undefined)
  }
  const keyHit = (e:React.KeyboardEvent<SVGGElement>) => {
    if(!['Enter',' ','ArrowLeft','ArrowRight'].includes(e.key)) return
    e.preventDefault()
    if(!e.repeat) hit(e.key==='ArrowLeft'?-3.35:e.key==='ArrowRight'?3.35:undefined)
  }

  const P = o === 'portrait'
  const q = (x: number, z: number, y = 0) => cam(x, z, y)
  const poly = (pts: [number, number][]) => pts.map(([x, z], i) => { const p = q(x, z); return `${i ? 'L' : 'M'}${f(p.x)},${f(p.y)}` }).join('') + 'Z'
  const line = (x1: number, z1: number, x2: number, z2: number) => { const a = q(x1, z1), b = q(x2, z2); return `M${f(a.x)},${f(a.y)}L${f(b.x)},${f(b.y)}` }


  // 球网
  const postL = q(-DW - 0.91, NET), postR = q(DW + 0.91, NET)
  const netH = (x: number) => 0.914 + (Math.abs(x) / (DW + 0.91)) * 0.155
  const netTop = Array.from({ length: 13 }, (_, i) => { const x = -DW - 0.91 + (i / 12) * (2 * DW + 1.82); const p = q(x, NET, netH(x)); return `${i ? 'L' : 'M'}${f(p.x)},${f(p.y)}` }).join('')
  const netBottom = `L${f(postR.x)},${f(postR.y)} L${f(postL.x)},${f(postL.y)}Z`
  const racketP = q(3.15, 0.2, 0.88)
  const benchP = q(-8, 7), deerP = q(DEER.x, DEER.z), snowP = q(-9.45, 17.6), stockP = q(DW + 0.91, NET, 0.75)
  const fenceZ = 27


  return (
    <>
    <World land="0 0 1600 1000" port="440 120 720 1080" label="雪地网球场">
      {() => (
        <g ref={court} data-phase="ready" data-queued="false">
          <PrintDefs prefix="tn"/>
          <RallyPrint portrait={P} onDetail={greetFawn}/>
          <path d={poly([[-6,-5.9],[6,-5.9],[6,fenceZ],[-6,fenceZ]])} fill={ink}/>
          <path d={P?'M-2000 988L800 1170L3200 944V2300H-2000Z':'M-2400 816L800 954L4000 820V2200H-2400Z'} fill={ink}/>
          <g stroke={paper} strokeWidth={P?3:4} fill="none">
            <path d={poly([[-DW, 0], [DW, 0], [DW, L], [-DW, L]])} />
            <path d={line(-SW, 0, -SW, L) + line(SW, 0, SW, L)} />
            <path d={line(-SW, NET - SV, SW, NET - SV) + line(-SW, NET + SV, SW, NET + SV)} />
            <path d={line(0, NET - SV, 0, NET + SV)} />
            <path d={line(0, 0, 0, 0.3) + line(0, L, 0, L - 0.3)} />
          </g>
          {/* 雪人（远侧） */}
          <CourtSnowman x={snowP.x} y={snowP.y} scale={P?.88:1.22} racket={snowmanRacket}
            onTap={() => { setSnowmanRacket((r) => !r); audio.play('snowPuff', { vol: 0.6 }) }} />

          <g ref={farRacket} aria-hidden="true" pointerEvents="none" data-racket="far"><PrintedRacket/></g>
          <ellipse ref={shadow} fill="#042030" />
          <path ref={trail} fill="#ef4a24" pointerEvents="none" />
          {/* 球在网后面的时候画在这一层 */}
          <g ref={ballFar} className="tap" onClick={(e) => { e.stopPropagation(); tapBall() }} role="button" aria-label="网球" visibility="hidden">
            <circle r={38} fill="transparent" />
            <g ref={ballFarInner}><TennisBall r={10} /></g>
          </g>
          {/* 球网 */}
          <g>
            <path d={`M${f(postL.x)},${f(postL.y)}L${f(postL.x)},${f(q(-DW - 0.91, NET, 1.07).y)}M${f(postR.x)},${f(postR.y)}L${f(postR.x)},${f(q(DW + 0.91, NET, 1.07).y)}`} stroke="#d8432f" strokeWidth={P ? 4 : 6} strokeLinecap="round" />
            <path d={netTop + netBottom} fill="url(#tn-mesh)" stroke="none" />
            <path d={netTop + netBottom} fill="#0e1a15" opacity={0.25} />
            <path d={netTop} fill="none" stroke="#f7f1dc" strokeWidth={P ? 3 : 5} />
            {(() => { const a = q(0, NET, 0), b = q(0, NET, 0.914); return <path d={`M${f(a.x)},${f(a.y)}L${f(b.x)},${f(b.y)}`} stroke="#f7f1dc" strokeWidth={P ? 2 : 3} /> })()}
          </g>
          {/* 圣诞袜挂在网柱上 */}
          <g transform={`translate(${f(stockP.x + 4)},${f(stockP.y)})`} className="tap" role="button" tabIndex={0}
            aria-label="网柱上的圣诞袜" onClick={shakeSock} onKeyDown={activate(shakeSock)}>
            <rect x="-22" y="-25" width="96" height="96" fill="transparent" />
            <g key={stock} className={stock ? 'stocking-shake' : undefined} style={{ transformOrigin: '0 0' }}>
              <NetSock scale={P?.85:1.18}/>
            </g>
          </g>
          {miniBalls.map((id, i) => {
            const p = q(DW + 1.6 + i * 0.5, NET - 1.2 - i * 0.4)
            return (
              <g key={id} className="sock-treat" pointerEvents="none" transform={`translate(${f(p.x)},${f(p.y)})`}>
                <g className="mini-ball" style={{ ['--sx' as any]: `${-(p.x - stockP.x - 14)}px`, ['--sy' as any]: `${-(p.y - stockP.y - 30)}px` }}>
                  <TennisBall r={BALL_R * p.s * 1.1} rot={i * 50} />
                </g>
              </g>
            )
          })}

          <g transform={`translate(${benchP.x},${benchP.y})`}>
            <SidelineBench portrait={P} onReveal={()=>{audio.play('soft');note(gift.notes.tennisBench)}}/>
          </g>
          {deerReact>0 && <g transform={`translate(${deerP.x},${deerP.y+17}) scale(-1,1)`} className="tap court-guest" role="button" tabIndex={0} aria-label="场边的小驯鹿" onClick={greetFawn} onKeyDown={activate(greetFawn)}>
            <ellipse rx={P?39:66} ry={8} fill="#10374f" opacity=".22"/>
            <g key={deerReact} className={deerReact?'rd-hop':''}>
              <PrintFawn look={deerPose==='nuzzle'?56:lookX*6} scale={P?.76:1.09}/>
            </g>
          </g>}
          {/* 网球 */}
          <g ref={ballG} className="tap" tabIndex={0} onKeyDown={activate(tapBall)} onClick={(e) => { e.stopPropagation(); tapBall() }} role="button" aria-label="网球">
            <circle r={P?48:53} fill="transparent" />
            <g ref={ballInner}>
              <TennisBall r={10} />
            </g>
          </g>

          {/* 固定触控范围，挥拍动画过程中也能预先输入下一拍。 */}
          <g className="tap" role="button" tabIndex={0}
            aria-label="球拍：点一下挥拍，左右滑动可以改变方向"
            onPointerDown={onRacketDown} onPointerUp={onRacketUp}
            onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag}
            onClick={e=>{if(e.detail===0)hit()}} onKeyDown={keyHit} style={{touchAction:'none'}}>
            <ellipse cx={racketP.x-49} cy={q(2.75,0.2).y+4} rx={racketP.s*1.1} ry={racketP.s*.08} fill="#091d2e" opacity=".55"/>
            <ellipse cx={racketP.x} cy={racketP.y} rx={racketP.s*(P?1.27:1.04)} ry={racketP.s*(P?1.5:1.01)} fill="transparent"/>
            <g ref={nearRacket} data-racket="near"><PrintedRacket/></g>
          </g>

        </g>
      )}
    </World>
    <p className="play-hint">点球拍发球，左右滑动选方向</p>
    </>
  )
}
