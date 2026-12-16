import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { audio } from '../audio/engine'
import { useSceneCtl } from '../components/sceneCtl'
import { useNote } from '../components/Note'
import { useWindowSize } from '../components/Painting'
import { gift } from '../config/gift'
import { markActivity } from '../utils/postmark'
import { useRaf } from '../utils/hooks'
import { prefersReducedMotion } from '../utils/device'
import { ink, lemon, paper, red, PrintDefs } from '../illustrations/PrintSports'
import './badminton-print.css'

type Phase = 'ready' | 'serve' | 'out' | 'back' | 'catch'
const clamp = (v: number) => Math.min(1, Math.max(0,v))
const smooth = (n: number) => clamp(n)**2 * (3 - 2 * clamp(n))
const rad = Math.PI / 180

function activate(e: KeyboardEvent<SVGGElement>, fn: () => void){
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    e.stopPropagation()
    if(!e.repeat)fn()
  }
}

// A swallow carries the little letter. The ribbon is the same vermilion ink as the racket.
function Courier({show}: {show:()=>void}) {
  const [flutter,setFlutter]=useState(0)
  const read=()=>{setFlutter(n=>n+1);show()}
  return <g className="tap badminton-courier" role="button" tabIndex={0}
    aria-label="小燕子捎来的信" onClick={e=>{e.stopPropagation();read()}} onKeyDown={e=>activate(e,read)}>
    <rect x="-146" y="-103" width="299" height="174" fill="transparent"/>
    <g key={flutter} className={flutter?'courier-delivers':''}>
      <g fill={ink}>
        <path d="M-15-8C-26-39-45-72-103-94Q-56-90-19-64 6-48 24-14Z"/>
        <path d="M-31-10C-74-14-104-14-136-48Q-119-13-74 1Q-103 17-144 20C-98 30-67 22-39 15Q13 32 64-4Q77-16 88-18L70-22Q59-50 28-32C15-25 2-14-31-10Z"/>
        <path d="M-7-8C-30-4-50 4-72 40Q-101 87-161 98C-95 101-68 74-54 66L-60 74Q-31 64-14 46L-21 55Q7 46 22 13Z" />
      </g>
      <path d="M-86 66Q-46 12 1 1Q-58 27-86 66Z" fill={lemon}/>
      <circle cx="58" cy="-26" r="3.2" fill={paper}/>
      <path d="M21-28L34-35Q33-5 60-1L48 7Q23-1 21-28ZM31-19C-31-54-81-6-150-38L-132-19-156-13C-70 10-26-47 31-14Z" fill={red}/>
      <g transform="translate(88 -17) rotate(13)">
        <path d="M-2-2L54-4 53 35-3 35Z" fill={paper} stroke={ink} strokeWidth="2.6"/>
        <path d="M-1 0L25 21 53-2M-1 34L17 14M51 33L34 14" fill="none" stroke={ink} strokeWidth="1.8"/>
        <circle cx="25.3" cy="19" r="5.8" fill={red}/>
      </g>
    </g>
  </g>
}

function Racquet({home}: {home:boolean}){
  const rim=home?red:lemon
  return <g fill="none" strokeLinejoin="round">
    <path d="M0 44L0 168" stroke={paper} strokeWidth="10"/>
    <path d="M0 42L0 168" stroke={ink} strokeWidth="5.5"/>
    <path d="M-5 48H5L3 67H-3Z" stroke={ink} strokeWidth="1.7" fill={rim}/>
    <path d="M-7 114H7L10 170H-10Z" fill={ink} stroke={paper} strokeWidth="3"/>
    <path d="M-7 119H7M-9 164H9" stroke={rim} strokeWidth="5"/>
    <path d="M-7 132L7 127M-7 144L7 139M-7 156L7 151" stroke={paper} strokeWidth="2.6"/>
    <path d="M-36-7C-36-66 35-66 36-7C37 21 23 49 0 49S-36 23-36-7Z" stroke={paper} strokeWidth="12" fill={ink}/>
    <path d="M-36-7C-36-66 35-66 36-7C37 21 23 49 0 49S-36 23-36-7Z" stroke={rim} strokeWidth="7" fill="url(#bdm-mesh)"/>
    <path d="M-36-7L-35-14M35 0L36-7" stroke={ink} strokeWidth="7"/>
  </g>
}

// The cork sits at (0,0). All feathers trail behind it, so its flight angle matters.
function Shuttle() {
  return <g stroke={ink} strokeWidth="1.7" strokeLinejoin="round">
    <path fill={paper} d="M-7-7L-41-21Q-49-17-43-12Q-51-7-45-2Q-51 2-45 7Q-50 12-43 15Q-46 20-41 22L-7 7Z"/>
    <path d="M-42-12L-9-4M-44-2L-10-1M-43 7L-10 2M-42 15L-9 5M-20-12V12" fill="none" strokeWidth="1.5"/>
    <path d="M-8-9H0A9 9 0 0 1 0 9H-8Z" fill={paper} strokeWidth="2.5"/>
    <path d="M-12-10H-5V10H-12Z" fill={red} />
  </g>
}

function SnowCourt({width,floor,unit,reach}:{width:number;floor:number;unit:number;reach:number}){
  const span=reach/unit+106
  return <g transform={`translate(0 ${floor}) scale(${unit})`}>
    <path fill={paper} d={`M${-width}-65 Q${-span*.72}-201 24-126 T${width}-217V114L${-width} 80Z`}/>
    <path fill={ink} d={`M${-width}-145 Q${-span*.98}-106 -35-98 Q${span*.65}-94 ${width}-194 V-179 Q${span*.8}-64 20-95 Q${-span*.72}-113 ${-width}-101Z`}/>
    <path fill={paper} d={`M${-width}-109 Q${-span} -119 2 -85 T${width}-220 V65L${-width} 102Z`}/>
    <path fill={ink} d={`M${-width} 67L${width} 33V700H${-width}Z`}/>
    <g fill="none" stroke={ink} strokeWidth="2.6">
      <path d={`M${-span+23} -36H${span+23}l-47 77H${-span-24}Z M${-span} 3H${span}`}/>
      {[-1,1].map(d=><path key={d} d={`M${d*span*.32+23}-36l-47 77M${d*span*.88+23}-36l-47 77`}/>)}
    </g>
    <path fill="url(#bdm-shade)" d="M-41 40L-151 45 -31-34 34-36Z"/>
    <path fill={ink} d="M-38 40h-88l103-5zm67-75h-52l51-6z"/>
    <path d="M34-206L-36-144V-55L34-120Z" fill={ink}/>
    <path d="M34-206L-36-144V-55L34-120Z" fill="url(#bdm-mesh)"/>
    <path d="M34-36V-207L-36-144V40" fill="none" stroke={ink} strokeWidth="7" strokeLinejoin="round"/>
    <path d="M-35-144L35-207" stroke={paper} strokeWidth="5"/>
    <path d="M-36-132V-60M34-194V-122" stroke={red} strokeWidth="7"/>
    <path d="M-43-151h14v13h-14zm70-62h14v13H27z" fill={lemon} stroke={ink} strokeWidth="2"/>
  </g>
}

export default function Badminton(){
  const {w,h}=useWindowSize()
  const {paused,setSnow}=useSceneCtl()
  const note=useNote()
  const reduce=prefersReducedMotion()
  const scale=Math.min(w/620,h/1000), W=w/scale, H=h/scale
  const floor=.683*H, sun=Math.min(.388*W,.277*H)
  const reach=Math.min(.317*W,.534*H), unit=Math.min(1.2,W/745)
  const impactY=floor-154*unit
  const shuttle=useRef<SVGGElement>(null), shade=useRef<SVGEllipseElement>(null)
  const home=useRef<SVGGElement>(null), away=useRef<SVGGElement>(null)
  const trail=useRef<SVGPathElement>(null)
  const match=useRef({phase:'ready' as Phase, time:0, queued:false, rounds:0})
  const [hint,setHint]=useState('点球拍发球，再点一下接着打')
  const [active,setActive]=useState(false)
  useEffect(()=>{setSnow(0);audio.setBase('tennis')},[setSnow])

  const hit=()=>{
    if(paused)return
    const m=match.current
    audio.unlock()
    if(m.phase!=='ready'){
      if(!m.queued){
        m.queued=true
        audio.play('soft',{vol:.65})
        setHint('好呀，接着打！')
      }
      return
    }
    m.phase='serve'
    m.time=0
    if(!m.rounds)markActivity('badminton')
    audio.play('whoosh',{vol:.42})
    setHint('再点一下球拍，接住下一球')
    setActive(true)
  }
  const message=()=>{if(!paused){note(gift.notes.badminton);audio.play('paper')}}
  const pose=(dir:1|-1,angle:number)=>
    `translate(${dir*(reach+16*unit)} ${impactY+7*unit}) rotate(${-dir*19}) scale(${unit}) rotate(${-dir*(angle-19)} 0 157)`
  const idleX=-reach+29*unit,idleY=impactY-32*unit
  // A shuttle loses horizontal speed quickly. Height follows the corresponding
  // drag-limited arc, reaching its apex before mid-flight in time.
  useRaf(dt=>{
    const m=match.current
    m.time+=dt
    const duration={ready:1,serve:.19,out:reduce?.78:1.15,back:reduce?.88:1.29,catch:.23}
    if(m.time>=duration[m.phase]){
      m.time-=duration[m.phase]
      if(m.phase==='serve'){
        m.phase='out'
        audio.play('racket',{pitch:1.32,vol:.76})
      }else if(m.phase==='out'){
        m.phase='back'
        audio.play('racket',{pitch:1.04,vol:.66})
      }else if(m.phase==='back'){
        m.rounds++
        markActivity('badminton')
        m.phase='catch'
        audio.play('soft',{pitch:1.17,vol:.74})
      }else if(m.phase==='catch'){
        if(m.queued){
          m.queued=false
          m.phase='serve'
          audio.play('whoosh',{vol:.42})
          setHint('再点一下球拍，接住下一球')
        }else{
          m.phase='ready'
          m.time=0
          setActive(false)
          setHint('打了 '+m.rounds+' 个来回啦，再来一拍？')
        }
      }
    }
    const t=clamp(m.time/duration[m.phase]),out=m.phase==='out'
    const flying=out||m.phase==='back',dir=out?1:-1
    const wind=(t:number)=>Math.sin(Math.PI*smooth(t))
    let a=19,b=19,x=idleX,y=idleY,angle=65
    let stroke=''
    if(flying){
      const d=1.5,den=1-Math.exp(-d)
      const rise=Math.max(115*unit,impactY-H*(out?.457:.429))*(1+.065*Math.sin(m.rounds*2.4))
      const at=(u:number)=>{
        const travel=(1-Math.exp(-d*u))/den
        return [dir*reach*(2*travel-1),impactY-rise*(travel-u)/.182]
      }
      ;[x,y]=at(t)
      const [aheadX,aheadY]=at(t+.002)
      angle=Math.atan2(aheadY-y,aheadX-x)/rad
      if(t<.085){
        const start=out?65:78
        if(!out && angle<0)angle+=360
        angle=start+(angle-start)*smooth(t/.085)
      }
      const follow=19+21*wind(t/.28),prepare=19-11*wind((t-.72)/.28)
      a=out?follow:prepare
      b=out?prepare:follow
      if(!reduce){
        for(let i=0;i<=8;i++){
          const [x1,y1]=at(Math.max(0,t-.105*(1-i/8)))
          stroke+=(i?'L':'M')+x1+' '+y1
        }
      }
    }else if(m.phase==='serve'||m.phase==='catch'){
      const serve=m.phase==='serve',u=serve?smooth(t):1-smooth(t)
      a=19-(serve?11:8)*wind(t)
      x=idleX-(29*u)*unit
      y=idleY+32*unit*u
      angle=65+(serve?0:82*u)
    }
    if(shuttle.current){
      shuttle.current.dataset.phase=m.phase
      shuttle.current.dataset.rounds=String(m.rounds)
      shuttle.current.setAttribute('transform',`translate(${x} ${y}) rotate(${angle}) scale(${unit})`)
    }
    const lift=clamp((impactY-y)/(.22*H))
    shade.current?.setAttribute('cx',String(x-26*unit))
    shade.current?.setAttribute('rx',String((25-15*lift)*unit))
    home.current?.setAttribute('transform',pose(-1,reduce?19:a))
    away.current?.setAttribute('transform',pose(1,reduce?19:b))
    trail.current?.setAttribute('d',stroke)
  },active&&!paused)

  return <section className="badminton-print" aria-label="雪地羽毛球场">
    <svg viewBox={`${-W/2} 0 ${W} ${H}`} onClick={hit} className="world" aria-label="在雪地里打羽毛球">
      <PrintDefs prefix="bdm"/>
      <rect x={-W/2} width={W} height={H} fill={ink}/>
      <circle cx={sun*.09} cy={H*.365} r={sun} fill={lemon}/>
      <g transform={`translate(${sun*.09} ${H*.308}) scale(${sun/205}) rotate(-7)`}>
        <Courier show={message}/>
      </g>
      <SnowCourt width={W} reach={reach} floor={floor} unit={unit}/>
      {[-1,1].map(d=><path key={d} d={`M${reach*d+5*unit} ${floor+16*unit}h${-130*unit}l${96*unit} -9Z`} fill="url(#bdm-shade)"/>)}
      <ellipse ref={shade} cy={floor-7*unit} cx={idleX-26*unit} rx={24*unit} ry={4*unit} fill={ink}/>
      <g className="tap badminton-serve" tabIndex={0} role="button" aria-label="羽毛球拍，点一下发球，再点一下续拍" onKeyDown={e=>activate(e,hit)}>
        <rect x={-reach-unit*100} y={impactY-89*unit} width={unit*185} height={unit*261} fill="transparent"/>
        <g ref={home} transform={pose(-1,19)}><Racquet home/></g>
      </g>
      <g ref={away} transform={pose(1,19)}><Racquet home={false}/></g>
      <path ref={trail} stroke={red} strokeLinecap="round" strokeWidth="3.8" fill="none"/>
      <g ref={shuttle} className="badminton-shuttle" data-phase="ready" data-rounds="0" transform={`translate(${idleX} ${idleY}) rotate(65) scale(${unit})`}>
        <Shuttle/>
      </g>
    </svg>
    <button className="badminton-hint" type="button" aria-live="polite" onClick={hit}>{hint}</button>
  </section>
}
