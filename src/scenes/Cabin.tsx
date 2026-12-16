import {useEffect,useState,useRef,useCallback} from 'react'
import {PrintDialog} from '../components/PrintDialog'
import {gift} from '../config/gift'
import {audio} from '../audio/engine'
import {useNote} from '../components/Note'
import {useSceneCtl} from '../components/sceneCtl'
import {DeskScene,NightScene} from './CabinPrint'
import {Frost} from '../components/Frost'
import './cabin-print.css'
import {go} from '../utils/router'
import {usePulse} from '../utils/hooks'
import {prefersReducedMotion} from '../utils/device'

function SnowGlobe({ onClose }: { onClose: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const kick = useRef<() => void>(() => {})

  useEffect(() => {
    const cv = canvas.current!
    const ctx = cv.getContext('2d')!
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let W = 0, H = 0
    const size = () => {
      const r = cv.getBoundingClientRect()
      W = r.width; H = r.height
      cv.width = W * dpr; cv.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()
    const cx = () => W * 0.5, cy = () => W * 0.5, R = () => W * 0.4
    const N = 150
    const fl = Array.from({ length: N }, () => {
      const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * 0.9
      return { x: Math.cos(a) * rr, y: Math.sin(a) * rr, vx: 0, vy: 0, r: 0.8 + Math.random() * 1.8 }
    })
    const reduce = prefersReducedMotion()
    kick.current = () => {
      for (const f of fl) {
        f.vx = (Math.random() - 0.5) * 2.4
        f.vy = -0.6 - Math.random() * 1.8
      }
    }
    kick.current()
    let id = 0, last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ctx.clearRect(0, 0, W, H)
      for (const f of fl) {
        f.vy += (reduce ? 0.6 : 0.22) * dt
        f.vx *= 1 - 1.6 * dt
        f.vy *= 1 - 1.6 * dt
        f.vx += Math.sin(now / 900 + f.r * 7) * 0.02 * dt
        f.x += f.vx * dt
        f.y += f.vy * dt
        // 留在玻璃球里；底部是雪地
        const floor = 0.42
        if (f.y > floor) { f.y = floor - Math.random() * 0.03; f.vy = 0; f.vx *= 0.3 }
        const d = Math.hypot(f.x, f.y)
        if (d > 0.93) { f.x *= 0.93 / d; f.y *= 0.93 / d; f.vx *= -0.3; f.vy *= -0.3 }
        ctx.beginPath()
        ctx.fillStyle = 'rgba(255,255,255,0.92)'
        ctx.arc(cx() + f.x * R(), cy() + f.y * R(), f.r * (W / 380), 0, Math.PI * 2)
        ctx.fill()
      }
      id = requestAnimationFrame(loop)
    }
    id = requestAnimationFrame(loop)
    window.addEventListener('resize', size)
    return () => { cancelAnimationFrame(id); window.removeEventListener('resize', size) }
  }, [])
  const shake = () => {
    kick.current()
    const box=wrap.current
    if (box && !prefersReducedMotion()) box.animate([{rotate:'0deg'},{rotate:'-6deg'},{rotate:'5deg'},{rotate:'-2deg'},{rotate:'0deg'}],{duration:560})
    audio.play('shake', { cooldown: 0.35 })
  }
  const lastMove = useRef({ x: 0, t: 0, n: 0 })
  return <PrintDialog name="雪球" kind="globe-view" onClose={onClose}>
      <div
        ref={wrap}
        className="globe-wrap"
        onClick={(e) => { e.stopPropagation(); shake() }}
        onPointerMove={(e) => {
          if (e.buttons === 0 && e.pointerType === 'mouse') return
          const l = lastMove.current
          const now = performance.now()
          if (Math.abs(e.clientX - l.x) > 30 && now - l.t < 200) { l.n++; if (l.n > 2) { l.n = 0; shake() } }
          l.x = e.clientX; l.t = now
        }}
        role="button"
        tabIndex={0}
        aria-label="摇一摇雪球"
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); shake() } }}
      >
        <svg viewBox="0 0 380 425" aria-hidden="true">
          <defs><clipPath id="globe-clip"><circle cx="190" cy="190" r="152"/></clipPath></defs>
          <path fill="#d8432f" d="M82 311h216l14 87H68z"/>
          <text x="190" y="381" textAnchor="middle" fontFamily="var(--font-hand)" fontSize={Math.min(23,202/(gift.recipientName.length+6))} fill="#f7f1dc">For {gift.recipientName}</text>
          <g clipPath="url(#globe-clip)">
            <g transform="translate(48 -47) scale(.69)"><NightScene framed/></g>
          </g>
          <circle cx="190" cy="190" r="152" fill="none" stroke="#f7f1dc" strokeWidth="3"/>
          <path d="M76 111Q96 82 128 69" fill="none" stroke="#f7f1dc" strokeWidth="5" strokeLinecap="round"/>        </svg>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="globe-caption">点一下雪球，让小屋下雪</div>
      </div>
    </PrintDialog>
}


export default function Cabin(){
 const {setSnow,paused}=useSceneCtl()
 const [inside,setInside]=useState(false)
 const [opening,setOpening]=useState(false)
 const [globe,setGlobe]=useState(false)
 useEffect(()=>{if(paused){setGlobe(false);setOpening(false)}},[paused])
 const [hot,boost]=usePulse(2700)
 const [steam,sip]=usePulse(3300)
 const [warm,share]=usePulse(3600)
 const [cozy,wake]=usePulse(3500)
 const closeGlobe=useCallback(()=>setGlobe(false),[])
 const note=useNote()
 const [lit,illuminate]=usePulse(2000)
 useEffect(()=>{setSnow(0);audio.setBase(inside?'cabin':'cabinOut')},[inside])
 useEffect(()=>{
   if(!opening||paused)return
   const timer=window.setTimeout(()=>{setInside(true);setOpening(false)},prefersReducedMotion()?0:610)
   return ()=>clearTimeout(timer)
 },[opening,paused])
 const enter=()=>{
   if(opening)return
   setOpening(true)
   audio.play('door')
 }
 const box=(x:number,y:number,w:number,h:number)=>({
   left:x/4+'%',top:y/8+'%',width:w/4+'%',height:h/8+'%'
 })
 return <div className={'post-cabin'+(opening?' is-opening':'')}>
   <div className="cabin-plate" key={inside?'desk':'house'}>
     <svg className="cabin-screen" viewBox="0 0 400 800" aria-hidden="true">
       {inside?<DeskScene hot={hot} warm={warm}/>:<NightScene lit={lit}/>}
     </svg>
     {inside?<div className="cabin-hotspots">
       <button className="hit" style={box(31,184,130,114)} aria-label="添一把柴" onClick={()=>{boost();audio.play('whoosh',{vol:.4})}}/>
       <div style={{...box(220,157,148,138),position:'absolute'}}><Frost message={gift.notes.cabinWindow}/></div>
       <button className="hit" aria-label="熟睡的小驯鹿" style={box(100,300,119,67)} onClick={()=>{wake();audio.play('soft')}}>{cozy&&<span className="sleeping">z z Z</span>}</button>
       <button className="hit" aria-label="热可可" style={box(29,366,93,81)} onClick={()=>{sip();audio.play('soft');note(gift.notes.cabinMug)}}>
         {steam&&<span className="vapour"><i/><i/><i/></span>}
       </button>
       <button className="hit sweet-potatoes" aria-label="窗边两只烤红薯" style={box(141,378,129,68)} onClick={()=>{share();audio.play('soft');note(gift.notes.cabinPotato)}}/>
       <button className="hit" aria-label="桌上的雪球" style={box(276,348,88,90)} onClick={()=>{note('');audio.play('chime');setGlobe(true)}}/>
       <button className="hit letter-on-table" aria-label={'桌上写着 For '+gift.recipientName+' 的信封'} style={{...box(88,461,231,121),rotate:'-7deg'}} onClick={()=>{audio.play('paper');go({scene:'cabin',letter:true},false,true)}}/>
     </div>:<div className="cabin-hotspots">
       <button className="hit door-knob" aria-label="推开小木屋的门" style={box(182,335,70,110)} onClick={enter}/>
       <button className="hit" aria-label="去骑车" style={box(256,409,104,73)} onClick={()=>{audio.play('bikeBell');go({scene:'ride',letter:false})}}/>
       <button className="hit" aria-label="窗里的灯" style={box(104,340,72,68)} onClick={()=>{illuminate();audio.play('lightOn');note(gift.notes.cabinSign)}}/>
     </div>}
   </div>
   {inside?<button className="step-out" onClick={()=>{setInside(false);audio.play('door',{vol:.5})}}>出门看雪</button>:
     <button className="door-prompt" onClick={enter}>推门进去</button>}
   {globe&&!paused&&<SnowGlobe onClose={closeGlobe}/>}
 </div>
}
