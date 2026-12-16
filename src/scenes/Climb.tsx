import {useEffect, useRef, useState} from 'react'
import {gift} from '../config/gift'
import {audio} from '../audio/engine'
import {useNote} from '../components/Note'
import {useWindowSize} from '../components/Painting'
import {useSceneCtl} from '../components/sceneCtl'
import {useRaf} from '../utils/hooks'
import {prefersReducedMotion} from '../utils/device'
import {markActivity} from '../utils/postmark'
import './climb-print.css'

const ink='#103750',red='#e44424',paper='#ffefd4',sun='#ffda19'
type XY=[number,number]
const stops:XY[]=[[91,474],[121,428],[146,375],[173,318],[195,265],[215,209],[245,162],[263,110]]
const summit=stops.length-1
const lerp=(a:number,b:number,k:number)=>a+(b-a)*k
const smooth=(t:number)=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
function limb(a:XY,b:XY,reach:number,bend:number,width:number){
  const dx=b[0]-a[0],dy=b[1]-a[1]
  const gap=Math.max(1,Math.hypot(dx,dy))
  const arch=Math.sqrt(Math.max(0,reach*reach-gap*gap/4))*bend
  const x=a[0]+dx/2-dy/gap*arch,y=a[1]+dy/2+dx/gap*arch
  return <path stroke={ink} fill="none" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"
    d={`M${a.join(' ')} L${x} ${y} ${b.join(' ')}`}/>
}

// The leading hoof reaches before the hips move. The rear hoof stays planted
// until the front one has found its ledge, then follows on a shorter arc.
function Climber({index,t}:{index:number;t:number}){
 const [x0,y0]=stops[index], [x1,y1]=stops[Math.min(index+1,summit)]
 const pull=smooth((t-.12)/.78),swing=Math.sin(Math.PI*pull)
 const done=index===summit
 const stand=done?1:index===summit-1?smooth((t-.60)/.40):0
 const x=lerp(x0,x1,pull)-22-6*swing+22*stand
 const y=lerp(y0,y1,pull)-36-3*swing
 const foot=smooth((t-.26)/.57),back=smooth((t-.52)/.46)
 const fx=lerp(x0,x1,foot)-4-x+8*Math.sin(foot*Math.PI)+14*stand
 const fy=lerp(y0,y1,foot)-4-y-12*Math.sin(foot*Math.PI)
 const bx=lerp(x0,x1,back)-34-x+8*Math.sin(back*Math.PI)+21*stand
 const by=lerp(y0,y1,back)-y+6-14*Math.sin(back*Math.PI)-10*stand
 const grip=smooth(t/.25)*(1-smooth((t-.45)/.48))
 const hx=lerp(38,Math.min(54,x1-x-2),grip),hy=lerp(-32,y1-y-3,grip)
 const wave=done?'summit-wave':''
 return <>
  {!done&&<path d={`M295 118 Q${x+40} ${(y+118)/2+40} ${x+12} ${y}`} stroke={red} strokeWidth="2.8" fill="none"/>}
  <g transform={`translate(${x} ${y})`} fill={ink}>
    <g className={wave}>
      {done?limb([9,-19],[31,-55],22,1,6):limb([10,-19],[hx,hy],20,.85,6)}
      <path transform={done?'translate(31 -55)':`translate(${hx} ${hy})`} d="M-4 1Q-6-7 4-5L5 2 1 5Z"/>
    </g>
    {limb([-6,0],[bx,by],25,-1,7)}
    <path d={`M${bx-4} ${by-3}l13 2 1 5h-14Z`}/>
    <path d="M-9 0Q-25-5-23-18Q-12-17-8-5C-10-20-6-27 3-34L16-29Q22-18 8 4Q-6 12-12 3Z"/>
    <path d="M-12 -12l24 9m-25-2 22 9" stroke={red} strokeWidth="4"/>
    {limb([2,2],[fx,fy],24,-1,8)}
    <path d={`M${fx-5} ${fy-2}l14 1 1 5h-14Z`} stroke={paper} strokeWidth="1.2"/>
    <circle cx="9" cy="-3" r="4" fill={sun} stroke={ink} strokeWidth="1.7"/>
    <g transform={`rotate(${-9+11*swing} 8 -30)`} stroke={paper} strokeWidth="2.4" paintOrder="stroke" strokeLinejoin="round">
      <path d="M1-27L4-44Q-6-57 6-64Q16-68 23-57L36-54Q40-45 24-41L16-39 14-25Z"/>
      <path d="M5-56Q-12-71-20-65Q-11-52 6-53Z"/>
      <g strokeWidth="5" strokeLinecap="round" fill="none">
        {[paper,ink].map((color,i)=><path key={color} stroke={color} strokeWidth={i?3:5.4} d="M8-62Q-2-68-4-81M-1-73Q-9-75-12-81M14-63Q19-73 15-83M17-74L24-80"/>)}
      </g>
      <path d="M0-59Q13-79 26-58l-12 1-14 1z" fill={red} stroke={ink} strokeWidth="2"/>
      <path d="M7-61l4-3" fill="none" stroke={paper} strokeWidth="2.3"/>
      <circle cx="18" cy="-52" r="1.7" fill={paper} stroke="none"/>
      <circle cx="35" cy="-52" r="3" stroke="none"/>
    </g>
    <path fill={red} stroke={paper} strokeWidth="1.6" paintOrder="stroke" d="M0-36q8 5 17 2l-2 8Q2-26-4-32Z"/>
    <g transform={`rotate(${-10*swing})`}>
      <path className="climber-scarf" fill={red} d="M4-35C-24-43-45-21-76-39l6 10-9 3C-41-10-28-33 3-29Z"/>
    </g>
    {done?limb([0,-21],[-17,-2],16,1,6):limb([1,-21],[27,1-7*swing],20,.95,6)}
    <g transform="translate(-14 -13) rotate(-9)">
      <path d="M-4-12H9L7 6H-6Z" fill={sun} stroke={ink} strokeWidth="1.8"/>
      <path d="M-5-8H8M-4-3H7" stroke={ink} strokeWidth="1.7"/>
    </g>
  </g>
 </>
}

export default function Climb(){
 const {paused,setSnow}=useSceneCtl(),note=useNote()
 const {w,h}=useWindowSize(),short=h<540&&w>h*1.18
 const vh=short?675:Math.max(720,394*h/w),vw=vh*w/h
 const midX=short?100:196, midY=short?265:276
 const [index,setIndex]=useState(0), [target,setTarget]=useState(0),[t,position]=useState(0)
 const progress=useRef(0)
 const reduce=prefersReducedMotion()
 const done=index===summit
 useEffect(()=>{setSnow(0);audio.setBase('ride')},[])
 function next(i:number){
   if(paused)return
   if(done){setIndex(0);setTarget(0);position(0);progress.current=0;audio.play('paper');note('');return}
   markActivity('climb')
   audio.play('snowStep',{vol:.54,pitch:1+index*.07,cooldown:.2})
   setTarget(n=>Math.min(summit,Math.max(n,i)))
 }
 useRaf(dt=>{
   progress.current+=dt/(reduce?.14:.63)
   if(progress.current<1){if(!reduce)position(progress.current);return}
   progress.current=0
   position(0);setIndex(index+1)
   if(index+1===summit){audio.play('chime');note(gift.notes.climb,undefined,6500)}
   else audio.play('clink',{pitch:.84+index*.11,vol:.58})
 },!paused&&target>index)
 const light=smooth((index+t)/summit)
 const step=()=>next(target+1)
 const keys=(e:React.KeyboardEvent,i:number)=>{
   if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)next(i)}
 }
 return <div className={'climb-page'+(short?' wide-climb':'')} data-height={index}>
  <svg viewBox={`${midX-vw/2} ${midY-vh/2} ${vw} ${vh}`} className="ascent" aria-label="一只戴红头盔的小鹿沿着岩壁爬向山顶的红旗">
   <defs>
     <pattern id="rock-grain" width="4.4" height="4.4" patternTransform="rotate(23)" patternUnits="userSpaceOnUse">
       <circle cx="2" cy="2" r=".85" fill={ink}/>
     </pattern>
   </defs>
   <circle cx={72+164*light} cy={210-115*light} r={148-41*light} fill={sun}/>
   <path d="M13 174q11-5 20 3 6-11 20-10m-10 22q7-2 11 3 2-6 12-6" transform={`translate(${136*light} ${-94*light})`} stroke={ink} strokeWidth="2.4" fill="none"/>
   <path d="M-700 423L-236 247-130 339-15 278 54 361 120 337 267 423 1600 245V549H-800Z" fill={paper}/>
   <path d="M-480 395L-236 247-278 300-256 296-294 365-125 339-15 278-70 354-13 332-18 376 59 342 120 337 0 518H-480Z" fill="url(#rock-grain)"/>
   <path d="M-156 402L-15 278 54 361 100 349 66 493-291 525Z" fill={ink}/>
   <path d="M-80 347L-15 278 14 314-13 302-21 317-23 307Z" fill={paper}/>
   <path d="M-1000 538L-42 518 51 435 88 331 128 285 140 207 193 143 228 110 318 104 451 199 572 333 965 459 1700 550Z" fill={paper}/>
   <path d="M-160 538L39 455 52 429 87 332 128 285 140 207 193 143 228 110 187 209 169 266 173 276 116 345 101 403 73 490Z" fill={red}/>
   <path d="M-68 518L74 466 87 387 131 313 144 220 197 140 170 232 173 245 120 367 135 433Z" fill="url(#rock-grain)"/>
   <path d="M318 104L451 199 572 333 940 438 1324 529 275 518 356 330 327 292 365 208Z" fill={red}/>
   <path d="M318 104L445 199 590 306 430 247 456 279 413 253 374 272Z" fill={paper}/>
   <path d="M361 243L386 282 370 346 416 398 360 386 309 486 305 427 258 477 331 318Z" fill="url(#rock-grain)"/>
   <path d="M-2100 442Q-595 371-58 505L66 486 257 497 476 453 990 364 2110 511V1550H-2100Z" fill={ink}/>
   <path d="M84 502l120-57-22 32 85-28-18 27 147-20-142 44Z" fill={paper}/>
   <g fill="none" stroke={ink} strokeLinecap="round" strokeWidth="2.4">
     <path d="M303 214l-28 34 6 21-25 36m-22 61-14 18 6 8-12 25M172 201l-7 14m104 95 8-9"/>
   </g>
   <path d="M296 114l-2-72" stroke={paper} strokeWidth="4"/>
   <path className="flag-cloth" d="M294 45q22-13 49 2t38 1l-10 12 8 14Q351 82 332 70T294 72Z" fill={red}/>
   <path d="M309 53h19v12h-19z" fill={paper}/>
   <path d="M309 53l10 7 9-7" stroke={red} strokeWidth="1.4" fill="none"/>
   <circle cx="295" cy="117" r="6" fill={red} stroke={ink} strokeWidth="2"/>
   {stops.slice(0,-1).map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}>
     <path d="M-42 11l13-5 9 3-2 6h-18z" fill={ink}/>
     <path d="M-8 4Q-7-3 5 0L9 6-5 8Z" fill={ink}/>
   </g>)}
   <Climber index={index} t={t}/>
   {stops.map(([x,y],i)=>{
      const active=i===index+1, reached=i<=index
      if(!i||reached)return null
      return <g transform={`translate(${x} ${y})`} key={i} onClick={()=>next(i)}
        role="button" aria-label={'第'+i+'个岩点'} className={'rock-step'+(active?' next-rock':'')}
        tabIndex={active?0:-1} onKeyDown={e=>keys(e,i)}>
        {active&&<circle r="23" className="hold-light" fill="none" stroke={red} strokeWidth="2.4" strokeDasharray="4 5"/>}
        <path fill={ink} d="M-18 10l12-12 19-2 4 8-6 5Z"/>
        <path stroke={ink} strokeWidth="2" fill={active?sun:red} d={i%2?'M-13 2Q-9-12 4-10L16-4 10 4-9 7Z':'M-12-5L0-9Q13-10 15 2L8 6-10 5Z'}/>
        <path d="M-6-3l8-2" stroke={paper} strokeWidth="2.3" strokeLinecap="round"/>
        <circle fill="transparent" r="26"/>
      </g>
   })}
   {!done&&<g className="flag-hit" role="button" aria-label="一口气爬到山顶" tabIndex={0} onKeyDown={e=>keys(e,summit)} onClick={()=>next(summit)}><rect x="285" y="31" width="101" height="62" fill="transparent"/></g>}
   {done&&<g className="peak-rays" fill={red}><path d="M201 19l18 15-3 3-20-12zM220 2l12 22-5 2-14-19zm85 5-8 16-4-1 4-19Z"/></g>}
  </svg>
  <div className="climb-prompt">
    <button type="button" className="climb-next" onClick={step}>{done?'再爬一次':target>index?'继续向上':index===0?'点黄色岩点，往上爬':'再往上爬一点'}</button>
    <span aria-live="polite">{done?'到山顶啦！':index+' / '+summit}</span>
  </div>
 </div>
}
