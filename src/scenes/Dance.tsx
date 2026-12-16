import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { gift } from '../config/gift'
import { useNote } from '../components/Note'
import { useSceneCtl } from '../components/sceneCtl'
import { audio } from '../audio/engine'
import { prefersReducedMotion } from '../utils/device'
import { useRaf } from '../utils/hooks'
import { ik2, f } from '../utils/geom'
import { markActivity } from '../utils/postmark'
import './dance-print.css'

const ink='#11374e', paper='#ffefd4', lemon='#ffda19', red='#e54124'
const moveNames=['滑步','甩手','踢腿'] as const
const rad = Math.PI/180
// Half-beat poses: hips, torso, chin, left and right shoe (x, lift, roll),
// then the two independent shoulder/elbow pairs. Planted shoes stay on the snow.
type Pose=[number,number,number,number,number,number,number,number,number,number,number,number,number,number]
const home:Pose=[-9,-105,6,-10, -45,0,0, 37,0,-8, 127,171, 25,-46]
const phrases:Pose[][]=[
  [home,
   [10,-95,17,-13, -45,0,27, 37,0,0, 137,181, 51,-31],
   [25,-109,9,-16, -11,2,29, 37,0,0, 109,156, 29,-30],
   [26,-114,-4,-1,  1,1,19, 37,0,0, 93,49, 29,-55],
   [ 0,-101,-13,6,  1,0,0, 38,0,-5, 79,14, 17,-20],
   [-20,-96,-9,4, -39,0,0, 39,0,26, 114,126, 40,-45],
   [-33,-114,2,-11, -39,0,0, 2,1,25, 137,191, 57,-24],
   [-26,-111,14,-18,-39,0,0, 9,8,-10, 156,186, 61,2],home],
  [home,
   [-18,-93,-7,6, -45,0,0,37,0,0, 194,248, 65,14],
   [-23,-111,-12,-1, -45,0,0,37,0,21, 208,227, 6,59],
   [ -9,-103,2,-3, -45,0,0,37,0,4, 204,143, -8,11],
   [ 9,-97,10,-3, -45,0,0,37,0,0, 170,159, -17,-67],
   [ 14,-108,12,-22,-45,0,22,37,0,0, 136,175, -38,-49],
   [ 0,-95,7,-9, -45,0,0,37,0,0, 161,237, 30,-60],
   [-8,-114,0,-12,-45,0,23,37,0,22, 196,243, -23,-52],home],
  [home,
   [-17,-85,18,-10, -45,0,0,37,0,0, 141,187, 60,-21],
   [-30,-105,2,-5, -45,0,0, 9,48,13, 125,176, 35,-57],
   [-34,-112,-11,4, -45,0,0,60,68,-29, 150,197, 48,3],
   [-31,-108,0,-3, -45,0,0,14,36,17, 109,146, 40,-55],
   [-9,-87,17,-13, -45,0,0,37,0,0, 134,165, 68,-12],
   [19,-112,9,-9, -67,33,38,37,0,0, 159,211, 10,-54],
   [20,-98,10,-6, -35,23,28,37,0,0, 169,188, 23,6],home],
]
const blend=(a:Pose,b:Pose,t:number)=>a.map((v,i)=>v+(b[i]-v)*t) as Pose
const phrase=(type:number,beat:number)=>{
  const step=Math.min(7,Math.floor(beat*2)), t=beat*2-step
  const amount=t*t*(3-2*t)
  return blend(phrases[type][step],phrases[type][step+1],amount)
}

function Sneaker({hip,x,lift,roll,near}:{hip:[number,number];x:number;lift:number;roll:number;near:boolean}){
  const s=Math.sin(roll*rad)
  // Pivot around the toe when the heel lifts, around the heel on a kick.
  const y=-lift-10*Math.cos(roll*rad)-Math.max(-10*s,30*s)
  const [kx,ky]=ik2(hip[0],hip[1],x,y,60,54)
  const path='M'+hip.map(f).join(' ')+'L'+f(kx)+' '+f(ky)+' '+f(x)+' '+f(y)
  return <g strokeLinejoin="round" strokeLinecap="round">
    <g fill="none" stroke={ink}>
      <path d={path} strokeWidth={near?15:13}/>
      <path d={'M'+hip.map(f).join(' ')+'L'+f(kx)+' '+f(ky)} strokeWidth={near?23:20}/>
    </g>
    <g transform={'translate('+f(x)+' '+f(y)+') rotate('+f(roll)+')'}>
      <path d="M-9-14H7L12-6 26-3Q32-2 31 7L29 10H-11Z" stroke={ink} strokeWidth="2.5" fill={red}/>
      <path d="M-9 4Q9 7 30 3L29 8Q7 10-10 8ZM-8-13H6L7-10H-9Z" fill={paper}/>
      <path d="M12-6L7-2M18-5L14-1" stroke={paper} fill="none" strokeWidth="2"/>
    </g>
  </g>
}
function Arm({x,a,b}:{x:number;a:number;b:number}){
  return <g transform={'translate('+x+' -57) rotate('+f(a)+')'}>
    <path d="M-3-10Q12-11 38-7L39 7 0 10Z" fill={ink}/>
    <g transform={'translate(36 0) rotate('+f(b-a)+')'}>
      <path d="M0-7L29-5 34-8 41-3 39 6 30 5 0 7Q-10 0 0-7Z" fill={ink}/>
      <path d="M23-5V5" stroke={paper} strokeWidth="2.6"/>
    </g>
  </g>
}
function Dancer({pose,wind,blink}:{pose:Pose;wind:number;blink:boolean}){
  const [x,y,lean,nod,lx,ly,lr,rx,ry,rr,la,lb,ra,rb]=pose
  return <g fill={ink}>
    <path d={'M'+f(lx+28)+' 1l-121 19h-53L'+f(lx-8)+'-1Z'}/>
    <path d={'M'+f(rx+28)+' 1l-121 19h-38L'+f(rx-10)+'-1Z'}/>
    <Sneaker hip={[x+9,y]} x={rx} lift={ry} roll={rr} near={false}/>
    <Sneaker hip={[x-10,y]} x={lx} lift={ly} roll={lr} near/>
    <g transform={'translate('+f(x)+' '+f(y)+') rotate('+f(lean)+')'}>
      <Arm x={11} a={ra} b={rb}/>
      <path d="M-19-8Q-43-8-40-29Q-27-27-19-8Z"/>
      <path d="M-18 6Q-30-10-19-32Q-14-47-19-64L-5-81 17-78Q20-68 23-57Q28-42 17-27Q21-11 21 3Q-1 18-18 6Z"/>
      <path d="M-15-14l5 1m-1-9 6 1M-3-14l5 1" stroke={paper} strokeWidth="3.6" strokeLinecap="round"/>
      <Arm x={-10} a={la} b={lb}/>
      <path d="M-10-63L-5-100H15L16-67Z"/>
      <g transform={'translate(4 -95) rotate('+f(nod)+')'}>
        <path d="M-6-12Q-36-21-29-49M-28-31Q-43-32-48-43M-16-17Q-24-31-18-39M6-13Q-3-35 11-53M1-32Q-9-37-9-48M4-20Q18-22 21-34" stroke={ink} strokeLinecap="round" strokeWidth="5.5" fill="none"/>
        <path d="M-8-6Q-43-31-57-11Q-37 6-9-1Z"/>
        <path d="M-13-6Q-38-17-48-11Q-28-9-13-6Z" fill={paper}/>
        <path d="M-16 2C-19-30 17-28 27-9L44-7Q54-1 42 10Q29 22 10 17Q-10 17-16 2Z"/>
        <circle cx="45" cy="-5" r="6"/>
        <path d="M29 7Q36 12 41 5" stroke={paper} strokeWidth="1.9" fill="none" strokeLinecap="round"/>
        {blink?<path d="M10-4l7-1" stroke={paper} strokeWidth="2.4"/>:<circle cx="14" cy="-6" r="3" fill={paper}/>}
      </g>
      <g transform={'rotate('+f(wind-lean)+' -10 -72)'}>
        <path fill={red} d="M-5-81C-46-106-65-92-102-89Q-124-87-148-97L-138-83-152-77C-100-49-67-99-11-67Z"/>
        <path fill={red} d="M-7-78C-56-68-71-52-112-57L-104-50-114-45C-66-39-48-66-8-65Z"/>
      </g>
      <path fill={red} d="M-19-84Q-5-78 19-81L22-66Q-1-63-22-72Z"/>
    </g>
  </g>
}

function activate(e:KeyboardEvent<SVGGElement>,press:()=>void){
  if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)press()}
}
function Vinyl({angle,toggle,auto}:{angle:number;toggle:()=>void;auto:boolean}){
  return <g transform="translate(0 -182)" className="record-face" onClick={toggle}>
    <circle r="181" fill={lemon}/>
    <g fill="none" stroke={ink}>
      {[100,106,118,138,147,166,171].map((r,i)=><circle key={r} r={r} strokeWidth={i===2?2.3:1.6} strokeDasharray={i%2?'155 139 220 650':'100 65 165 125 100 720'} transform={'rotate('+(i%2?74:111)+')'}/>)}
    </g>
    <g transform={'rotate('+f(angle)+')'}>
      <path fill={paper} d="M-151-80A170 170 0 0 1-43-165L-27-106A109 109 0 0 0-93-57Z" opacity=".76"/>
      <path d="M-126-109A164 164 0 0 1-41-161M-113-99A150 150 0 0 1-37-145M-105-90A140 140 0 0 1-35-134" fill="none" stroke={lemon} strokeWidth="3.5"/>
      <path fill={paper} d="M157 57A167 167 0 0 1 88 144L57 97Q86 79 105 40Z"/>
      <circle r="62" fill={paper}/>
      <path d="M-48-6A48 48 0 0 1 11-47M-48 9A50 50 0 0 0 -6 49" fill="none" stroke={red} strokeWidth="2"/>
      <circle r="12" fill={red}/>
      <circle r="6" fill={ink}/>
    </g>
    <g stroke={ink} fill={paper} strokeWidth="3" className="dance-vinyl" role="button" tabIndex={0}
        aria-label={auto?'暂停连跳':'转动唱片，连跳三种舞步'} aria-pressed={auto} onKeyDown={e=>activate(e,toggle)}>
      <path stroke="transparent" strokeWidth="45" fill="none" d="M161-151L149-76 121-57"/>
      <path d="M155-153L143-80 116-65 122-54 154-72 167-151Z"/>
      <circle cx="161" cy="-154" r="18"/>
      <circle cx="161" cy="-154" r="7" fill={red}/>
      <path d="M104-61L135-78 146-59 115-41Z" fill={red}/>
    </g>
  </g>
}
function Radio({pulse,tap}:{pulse:number;tap:()=>void}){
  return <g className="dance-radio" role="button" aria-label="听听收音机里的悄悄话" tabIndex={0}
      onClick={tap} onKeyDown={e=>activate(e,tap)} transform="translate(148 -18) rotate(-4)">
    <rect x="-48" y="-87" width="102" height="101" fill="transparent"/>
    <path d="M-40 0L-112 12H-35L42 0Z" fill={ink}/>
    <path d="M-27-44V-58H26V-44" stroke={ink} fill="none" strokeWidth="5.5"/>
    <path d="M-41-46H42V1H-42Z" fill={red} stroke={ink} strokeWidth="3"/>
    <path d="M-31-44V-50H-14V-44M9-45V-49H23V-45Z" fill={ink}/>
    {[-23,23].map(x=><g key={x} transform={'translate('+x+' -20)'}>
      <circle r="14" fill={ink} stroke={paper} strokeWidth="2.3"/>
      <circle r={4+2.8*pulse} fill={paper}/>
    </g>)}
    <path d="M-7-39H7V-31H-7ZM-6-23H6V-12H-6Z" fill={ink}/>
    <path d="M0-38V-32" stroke={lemon} strokeWidth="1.6"/>
    <g transform={'translate(0 '+f(-3*pulse)+')'} stroke={red} strokeWidth="3" strokeLinecap="round">
      <path d="M-12-66l-6-12M1-66L3-80M13-66l9-10"/>
    </g>
  </g>
}

// Follow the site music when audible. Continue at the opening tempo in silence.
type Motion={pose:Pose;wind:number;angle:number;pulse:number;blink:boolean}
export default function Dance(){
  const {paused,setSnow}=useSceneCtl(), note=useNote()
  const [motion,paint]=useState<Motion>({pose:home,wind:0,angle:0,pulse:0,blink:false})
  const [current,setCurrent]=useState(-1),[auto,setAuto]=useState(false)
  const lastMove=useRef(-1)
  const action=useRef({type:-1,elapsed:0,automatic:false,prev:home,fade:1})
  const timer=useRef({time:0,beat:0,last:null as number|null,turn:0,slide:0})
  const reduced=prefersReducedMotion()
  useEffect(()=>{audio.setBase('town');setSnow(0)},[])
  useEffect(()=>{timer.current.last=null},[paused])
  const start=(type:number,automatic=false)=>{
    if(paused)return
    audio.unlock()
    markActivity('dance')
    audio.play('snowStep',{vol:.48})
    action.current={type,elapsed:0,automatic,prev:motion.pose,fade:0}
    lastMove.current=type
    setCurrent(type);setAuto(automatic)
  }
  const stop=()=>{
    action.current={type:-1,elapsed:0,automatic:false,prev:motion.pose,fade:0}
    setCurrent(-1);setAuto(false)
  }
  const toggle=()=>auto?stop():start(current<0?0:current,true)
  useRaf(dt=>{
    const t=timer.current, a=action.current
    const beat=audio.danceBeat()
    let advance=dt*104/60
    if(beat!==null&&t.last!==null&&beat>=t.last&&beat-t.last<.25){
      advance=beat-t.last
      // Ease onto the closest musical beat, even when a move was tapped off-beat.
      const drift=beat-(a.type>=0?a.elapsed:t.beat)-advance
      advance*=1+Math.max(-.2,Math.min(.2,(drift-Math.round(drift))*2))
    }
    t.last=beat
    t.time+=dt;t.beat+=advance
    if(a.type>=0){
      const oldStep=Math.floor(a.elapsed)
      a.elapsed+=advance
      if(a.elapsed>=4){
        if(a.automatic){
          a.elapsed-=4;a.type=(a.type+1)%phrases.length
          lastMove.current=a.type;setCurrent(a.type);markActivity('dance')
        }else{a.type=-1;setCurrent(-1)}
      }
      if(a.type>=0&&oldStep!==Math.floor(a.elapsed))audio.play('snowStep',{vol:.23})
    }
    t.slide+=(Number(a.type>=0)-t.slide)*(1-Math.exp(-dt*5))
    t.turn+=advance*t.slide*29
    a.fade=Math.min(1,a.fade+dt*6)
    const moving=a.type>=0
    const pos=moving?a.elapsed:t.beat
    const pulse=Math.pow((1+Math.cos(pos*2*Math.PI))/2,2)
    if(reduced){
      const target=moving?phrases[a.type][[2,5,3][a.type]]:home
      if(motion.pose!==target)paint({pose:target,angle:0,wind:0,pulse:0,blink:false})
      return
    }
    const pose=moving?phrase(a.type,a.elapsed):[...home] as Pose
    if(!moving){pose[1]+=3*pulse;pose[3]+=3*Math.cos(2*Math.PI*pos)}
    paint({pose:blend(a.prev,pose,a.fade),angle:t.turn,blink:t.time%4.3>4.16,
      wind:3*Math.sin(t.time*2.2)+t.slide*9*Math.sin(pos*Math.PI-.6),pulse})
  },!paused&&(!reduced||current>=0||motion.pose!==home))
  const radio=()=>{
    audio.play('sparkle',{vol:.46});markActivity('dance');note(gift.notes.dance)
  }
  const next=()=>start((lastMove.current+1)%moveNames.length)
  return <section className="dance-print" aria-label="小鹿跳街舞">
    <svg className="dance-plate" viewBox="-211 -395 422 470" role="group" aria-label="黄唱片落在雪地上，小鹿穿着红球鞋跳街舞">
      <Vinyl angle={motion.angle} auto={auto} toggle={toggle}/>
      <path d="M-3000 17C-580 15-218-50 70-74S520-121 3000-133V14C780 13 202 44-197 59S-900 69-3000 67Z" fill={paper}/>
      <g className="dance-deer" tabIndex={0} role="button" aria-label="点小鹿换个舞步" onClick={next} onKeyDown={e=>activate(e,next)}>
        <rect x="-90" y="-268" width="178" height="284" fill="transparent"/>
        <Dancer {...motion}/>
      </g>
      <Radio pulse={motion.pulse} tap={radio}/>
    </svg>
    <div className="dance-panel">
      <p>点个舞步，陪小鹿跳一段呀</p>
      <div className="dance-steps" role="group" aria-label="选择舞步">
        {moveNames.map((label,i)=><button type="button" key={label} className="dance-step" aria-pressed={current===i} onClick={()=>start(i)}>{label}</button>)}
        <button type="button" className="dance-auto" aria-pressed={auto} onClick={toggle}>{auto?'停一下':'连跳'}</button>
      </div>
    </div>
  </section>
}
