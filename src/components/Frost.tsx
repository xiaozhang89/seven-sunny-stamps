import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {audio} from '../audio/engine'

/** Use an alpha cutout so that the outside view is revealed in the original painting. */
export function Frost({message}:{message:string}){
 const canvas=useRef<HTMLCanvasElement>(null)
 const [open,reveal]=useState(false)
 const last=useRef<[number,number]|null>(null)
 const length=useRef(0)
 useEffect(()=>{
   const c=canvas.current!
   const ctx=c.getContext('2d')!
   const mist=ctx.createRadialGradient(180,100,0,180,100,220)
   mist.addColorStop(0,'rgba(221,235,255,.12)')
   mist.addColorStop(1,'rgba(218,234,247,.52)')
   ctx.globalCompositeOperation='source-over'
   ctx.clearRect(0,0,c.width,c.height)
   ctx.fillStyle=mist
   ctx.fillRect(0,0,c.width,c.height)
   ctx.globalCompositeOperation='destination-out'
   ctx.lineCap='round'
   ctx.lineWidth=44
 },[])
 function finish(){
   if(open)return
   reveal(true)
   audio.play('sparkle',{vol:.45})
 }
 function wipe(e:PointerEvent<HTMLCanvasElement>){
   if(open)return
   const c=e.currentTarget
   const r=c.getBoundingClientRect(), x=(e.clientX-r.x)*360/r.width, y=(e.clientY-r.y)*200/r.height
   const [a,b]=last.current||[x-1,y]
   const ctx=c.getContext('2d')!
   ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);ctx.stroke()
   last.current=[x,y]
   length.current+=Math.hypot(x-a,y-b)
   if(!open&&length.current>120)finish()
 }
 return <div className={'frost '+(open?'clear':'')}>
   <span aria-hidden={!open} aria-live="polite">{open?message:null}</span>
   <canvas ref={canvas} width={360} height={200} role="button" aria-label="擦一擦窗户上的水汽" tabIndex={0}
     aria-pressed={open} onClick={e=>{if(e.detail===0)finish()}}
     onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();finish()}}}
     onPointerDown={e=>{if(open||!e.isPrimary)return;length.current=0;e.currentTarget.setPointerCapture(e.pointerId);wipe(e)}}
     onPointerMove={e=>{if(last.current)wipe(e)}}
     onPointerUp={()=>{if(last.current&&length.current<18)finish();last.current=null}}
     onPointerCancel={()=>last.current=null} onLostPointerCapture={()=>last.current=null}/>
 </div>
}
