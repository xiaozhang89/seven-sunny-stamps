import { memo, useEffect, useRef, useState, type PointerEvent } from 'react'
import { audio } from '../audio/engine'
import { gift } from '../config/gift'
import { useNote } from '../components/Note'
import { useWindowSize } from '../components/Painting'
import { useSceneCtl } from '../components/sceneCtl'
import { prefersReducedMotion } from '../utils/device'
import { useRaf } from '../utils/hooks'
import { markActivity } from '../utils/postmark'
import './swim-print.css'

const blue='#11374e', cream='#ffefd4', gold='#ffdb20', red='#e74223'

// The bright strips narrow towards the viewer like broken reflections on a lake.
const Lake = memo(function Lake({w,horizon,radius}:{w:number;horizon:number;radius:number}){
  const cx=w*.60, mountain=Math.min(1.25,w/690)
  return <>
    <path fill={blue} d={`M0 0H${w}V1000H0Z`}/>
    <g transform={`translate(${cx} ${horizon-radius*.17}) scale(${radius/100})`}>
      <circle r="100" fill={gold}/>
      <clipPath id="swim-sun"><circle r="100"/></clipPath>
      <g clipPath="url(#swim-sun)">
        <path d="M-109-39C-26 4 -7-104 87-83M-19 95C-5 36 25-3 104-3" fill="none" stroke={cream} strokeWidth="4.2"/>
        <path fill={blue} d="M-37-38Q-30-39-26-35Q-22-40-12-41Q-21-39-26-31Q-29-36-37-38ZM-54-27Q-50-28-46-26Q-42-31-37-30Q-43-27-46-23Z"/>
      </g>
    </g>
    <g transform={`translate(0 ${horizon})`}>
      <path d={`M0-10 L${w*.1}-11 ${w*.16}-8 ${w*.4}-9 ${w*.5}-4 ${w*.84}-8 H${w}V330H0Z`} fill={blue}/>
      <path d={`M0-9L${w*.27}-8L${w*.42}-5L${w*.22}-4L0-6ZM${w*.65}-7L${w}-10v4Z`} fill={cream}/>
      <g transform={`translate(${Math.max(0,w*.24-122*mountain)} -5) scale(${mountain})`}>
        <path fill={cream} d="M-3200-18L-319-46-207-69-124-42 28-102 113-57 168-68 298-12 353-4 282-1 3-4-3200 1Z"/>
        <path fill={blue} d="M-3200-9L-235-37-197-47-108-31-42-54-61-34 21-82-7-54 43-76 105-46 158-59 207-34 35-31-17-9 107-17 44-3-3200-1ZM199-23L281-8 132-8Z"/>
      </g>
      <g transform={`translate(${w+44*mountain} -4) scale(${-mountain} ${mountain})`}>
        <path d="M0-95L97-66 131-72 213-36 242-32 340-5 0 1Z" fill={cream}/>
        <path d="M0-68L134-45 105-53 171-42 244-18 190-20 237-7 60-1H0Z" fill={blue}/>
      </g>
      <g transform={`translate(${cx} 0) scale(${radius/207} 1)`} fill={gold}>
        <g className="sun-path">
          <path d="M-199 2Q-77-1 17 2L193 1 176 7 22 6-124 10ZM-157 15L-47 14 56 17 72 21-120 22ZM89 15L197 12 145 17Z"/>
          <path d="M-128 36L44 29 165 32 132 36-48 38ZM-88 44L138 47 31 54-147 52ZM-124 67L-35 65-42 69-104 72ZM-5 65L103 65 58 72-39 71Z"/>
        </g>
        <g className="sun-path second">
          <path d="M-101 86L26 80 99 83 23 91ZM-49 104L109 100 92 108 13 111ZM-104 112L-48 110-59 115-114 117Z"/>
          <path d="M-77 132L44 128 90 132-53 139ZM-40 154L57 147 54 153 4 157ZM-64 179L25 176 9 184-32 182ZM-19 197L30 201-33 203ZM-40 219L13 222-22 225Z"/>
        </g>
      </g>
      <g fill={cream} transform={`scale(${w/600} 1)`}>
        <path d="M-5 24L109 19 36 26ZM137 23L228 22 189 25ZM21 47L153 44 100 50ZM147 45L215 40 164 46ZM508 28L611 24 557 30ZM510 62L558 60 486 67Z"/>
        <path d="M1 87Q55 89 101 83L35 91ZM155 78L230 77 188 82ZM517 96L605 90 610 96ZM61 117L185 106 99 115ZM423 120L497 111 489 117Z"/>
        <path d="M-3 153L59 151 100 155ZM569 149L595 145 631 149ZM-14 185L51 193 107 188 42 198ZM460 188L571 177 514 187Z"/>
        <path d="M-1 248Q85 222 149 237T273 236Q229 252 153 244T-2 258ZM395 243Q482 215 516 222T641 218Q568 236 508 229T395 243Z"/>
      </g>
      <path d={`M-44 276Q${w*.12} 236 ${w*.36} 276 T${w+45} 248Q${w*.62} 348 ${w*.36} 284Q${w*.15} 245 -44 291Z`} fill={cream}/>
    </g>
  </>
})

function PaperBoat({x,y,scale,onOpen}:{x:number;y:number;scale:number;onOpen:()=>void}){
  const [lift,send]=useState(0)
  const open=()=>{send(n=>n+1);onOpen()}
  return <g className="swim-boat tap" tabIndex={0} role="button" aria-label="接住小纸船上的信"
    transform={`translate(${x} ${y}) scale(${scale})`} onClick={open}
    onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)open()}}}>
    <rect x="-46" y="-54" width="92" height="78" fill="transparent"/>
    <path d="M-48 5L-19 2 37 5-9 7ZM-25 11H18L1 14Z" fill={red}/>
    <g className="swim-skiff">
      <path d="M-34-14L0-26 36-16 16-1H-18Z" fill={blue}/>
      <g key={lift} className={lift?'swim-mail':''}>
        <g transform="rotate(-10 0 -25)">
          <path fill={cream} d="M-16-36H17V-14H-16Z" stroke={blue} strokeWidth="1.4"/>
          <path fill="none" stroke={blue} strokeWidth="1.3" d="M-16-35L0-23 16-35"/>
          <circle cy="-23" r="3.3" fill={red}/>
        </g>
      </g>
      <path d="M-37-19L-8-13 0-26 9-13 38-21 19 0H-19Z" fill={red} stroke={cream} strokeWidth="1.3"/>
      <path d="M-9-12L0-26 7-14 0-10 18-3H-14L-2-10Z" fill={blue}/>
      <path d="M-22-15L18-3M26-17L-13-3" fill="none" stroke={cream} strokeWidth="1.4"/>
    </g>
  </g>
}

// The ears stick out from under a red cap. The forelegs paddle in opposition.
function Swimmer({beat,effort,turn}:{beat:number;effort:number;turn:number}){
  const bob=1.8*Math.sin(beat/2)+effort*3*Math.sin(beat*2)+turn*14
  const stroke=(phase:number)=>10+Math.cos(phase)*(8+effort*42)
  return <>
    <g transform={`translate(0 ${bob})`} strokeLinejoin="round" strokeLinecap="round">
      <clipPath id="swim-waterline"><path d="M-90-62H99V7Q67 2 44 9T-90 6Z"/></clipPath>
      <g clipPath="url(#swim-waterline)" stroke={cream} strokeWidth="2.7" fill={blue} paintOrder="stroke">
        <path transform={`rotate(${stroke(beat+Math.PI)} 24 1)`} d="M22-7Q50-14 69 4L68 10 59 9 60 5Q47-2 24 5Z"/>
        <path d="M-53-10Q-35-20-12-17L9-17 21-46 40-34 37-4 21 11-48 10-65-7Q-68-9-65-18Z"/>
      </g>
      <path fill={blue} d="M-47-2L23-6 31 11-50 10Z"/>
      <g transform={`rotate(${-4+3*Math.sin(beat)-turn*7} 26 -34)`}>
        <g stroke={blue} strokeWidth="6.5" strokeLinecap="round" fill="none">
          {[cream,blue].map((color,i)=><g key={color} stroke={color} strokeWidth={i?3.5:6.4}>
            <path d="M22-56Q15-67 15-80M16-69L8-75M33-56Q40-72 35-83M37-72L45-80"/>
          </g>)}
        </g>
        <path d="M22-18Q12-31 13-43 12-54 25-57 40-63 49-48L66-43 71-38Q66-24 44-25L34-14Z" fill={blue} stroke={cream} strokeWidth="1.8"/>
        <path d="M11-39Q9-65 32-64 46-64 50-48Q33-45 20-32Z" fill={red} stroke={cream} strokeWidth="1.6"/>
        <path d="M20-56Q24-60 32-60" fill="none" stroke={cream} strokeWidth="2"/>
        <path d="M18-41Q2-42 1-55Q19-54 22-42" fill={blue} stroke={cream} strokeWidth="1.8"/>
        <path d="M9-51L16-46" stroke={red} strokeWidth="2"/>
        <path d="M17-38L37-42M45-45L52-45" fill="none" stroke={cream} strokeWidth="2.5"/>
        <ellipse cx="40" cy="-42" rx="9" ry="7.4" fill={gold} stroke={blue} strokeWidth="2" transform="rotate(-9 40 -42)"/>
        <ellipse cx="42" cy="-42" rx="2" ry="3.2" fill={blue}/>
        <path d="M35-42L37-45 M52-33Q56-29 62-33" fill="none" stroke={cream} strokeWidth="1.6"/>
        <ellipse cx="68" cy="-41" rx="4" ry="3.2" fill={blue} stroke={cream} strokeWidth="1.3"/>
        <path d="M15-31Q20-24 33-22L32-14Q21-16 12-24Z" fill={red}/>
      </g>
      <path d="M-42-10l5-1m7 4 4-1m4-4h5" stroke={cream} strokeWidth="2.7"/>
      <path d="M-126 2Q-81 5-59-1T-11 0L3 5 37 4Q64-3 92 0L63 5Q43 13 14 11L-45 15-93 10-49 9Z" fill={cream}/>
      <g clipPath="url(#swim-waterline)">
        <path transform={`rotate(${stroke(beat)} 13 -3)`} d="M9-10C17-7 32-14 42-11Q55-9 63-1L62 4H55L54 0Q43-6 35-3L12 2Q6 1 9-10Z" fill={blue} stroke={cream} strokeWidth="2" paintOrder="stroke"/>
      </g>
      <path d="M-135 18Q-94 18-61 21T-5 22L-58 25ZM8 15Q61 3 87 9L52 12 16 20ZM-74 33Q-37 26 17 29L-39 31Z" fill={cream}/>
    </g>
    <g fill={cream} opacity={Math.min(1,.4+effort+turn)}>
      {[0,1,2,3,4,5].map(i=>{
        const t=(i/6+beat*.25)%1
        const x=(i%3===2?62:-63)+(i%3===2?1:-1)*t*(i*5+21)
        const y=3-Math.sin(Math.PI*t)*(8+(i%3)*4+effort*17+turn*18)
        return <ellipse key={i} cx={x} cy={y} rx={1.7+(i%2)*.7} ry={1.3+Math.abs(t-.5)*2} />
      })}
    </g>
  </>
}

const initial={x:.25,dir:1,beat:.8,momentum:0,reach:0,dip:0,laps:0}
export default function Swim(){
  const {setSnow,paused}=useSceneCtl(),note=useNote()
  const {w:vw,h:vh}=useWindowSize(),w=1000*vw/Math.max(1,vh)
  const compact=vh<=540, reduced=prefersReducedMotion()
  const horizon=compact?363:416, y=horizon+(compact?131:157)
  const radius=Math.min(w*.427, compact?226:279)
  const scale=Math.min(w/445,compact?1.3:1.62), edge=Math.max(w*.075,scale*83)
  const swim=useRef({...initial}), first=useRef(true)
  const [view,render]=useState(initial), [auto,setAuto]=useState(false)
  const drag=useRef<{id:number;x:number}|null>(null)
  const play=()=>{
    if(first.current){first.current=false;markActivity('swim')}
    audio.play('pop',{pitch:.76,vol:.38,cooldown:.28})
  }
  const paddle=()=>{
    if(paused)return
    play()
    const s=swim.current
    s.reach=Math.min(1.25,s.reach+.28)
    s.momentum=Math.max(.22,s.momentum)
  }
  const boat=()=>{play();audio.play('chime',{vol:.5});note(gift.notes.swim)}
  const toggle=()=>{
    if(!auto)play()
    else {swim.current.reach=0;swim.current.momentum=0}
    setAuto(v=>!v)
  }
  useEffect(()=>{audio.setBase('ride');setSnow(0)},[setSnow])
  useEffect(()=>{
    if(paused)drag.current=null
    const key=(e:KeyboardEvent)=>{
      if(paused||e.repeat||(e.target as Element).closest('button,[role="button"]'))return
      if(e.key===' '||e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault()
        if(e.key!==' ')swim.current.dir=e.key==='ArrowLeft'?-1:1
        paddle()
      }
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  },[paused])
  useRaf((dt)=>{
    const s=swim.current
    const power=s.reach>0
    if(reduced&&!auto&&!power&&s.momentum===0&&s.dip===0)return
    s.dip=Math.max(0,s.dip-dt*2.3)
    if(s.dip<.5){
      const target=power?.36:auto?.185:0
      s.momentum+=(target-s.momentum)*Math.min(1,dt*(power?7:5))
      if(s.momentum<.002&&!target)s.momentum=0
      const d=s.momentum*dt*(1+.11*Math.sin(2*s.beat))
      s.x+=s.dir*d
      s.reach=Math.max(0,s.reach-d)
      if(s.x>=1||s.x<=0){
        s.dir=s.x>=1?-1:1
        s.x=s.dir===1?.001:.999
        s.dip=1
        s.laps++
        markActivity('swim')
        audio.play('snowPuff',{vol:.58})
        if(s.laps===1)note(gift.notes.swim)
      }
    }
    s.beat+=dt*(s.momentum*21+(reduced?0:1.65))
    render({...s})
  },!paused)
  function begin(e:PointerEvent<SVGGElement>){
    if(paused||!e.isPrimary||e.button!==0)return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current={id:e.pointerId,x:e.clientX}
    paddle()
  }
  function move(e:PointerEvent<SVGGElement>){
    const p=drag.current
    if(!p||p.id!==e.pointerId||paused||Math.abs(e.clientX-p.x)<Math.max(32,vw*.1))return
    const s=swim.current
    const dir=e.clientX>p.x?1:-1
    if(dir>0?s.x<.94:s.x>.06)s.dir=dir
    p.x=e.clientX
    paddle()
  }
  const end=()=>{drag.current=null}
  const x=edge+view.x*(w-2*edge)
  const dive=reduced?0:Math.sin(view.dip*Math.PI)
  const facing=view.dip>.5?-view.dir:view.dir
  return <>
    <svg className="world swim-print" role="group" aria-label="在落日下游泳" viewBox={`0 0 ${w} 1000`}>
      <Lake w={w} horizon={horizon} radius={radius}/>
      <g className="swim-water tap" role="button" tabIndex={0} aria-label="轻点或划过水面，帮小鹿游泳"
          onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
          onClick={e=>{if(e.detail===0)paddle()}}
          onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)paddle()}}}>
        <rect x="0" y={horizon-20} width={w} height={286} fill="transparent"/>
        <g className="swim-fawn" data-turns={view.laps} data-direction={facing} transform={`translate(${x} ${y}) scale(${scale*facing} ${scale})`}>
          <Swimmer beat={view.beat} effort={Math.min(1,view.momentum*3.3)} turn={dive}/>
        </g>
      </g>
      <PaperBoat x={w*.796} y={horizon+38} scale={Math.min(w/547,1.31)} onOpen={boat}/>
    </svg>
    <div className="swim-controls">
      {first.current&&<p>划一划水面，陪小鹿游一会儿</p>}
      <button className="swim-step" onClick={paddle}>划一下水</button>
      <button className="swim-auto" onClick={toggle} aria-pressed={auto}>{auto?'歇一会儿':'自动游泳'}</button>
    </div>
  </>
}
