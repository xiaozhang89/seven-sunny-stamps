import { gift } from '../config/gift'
import { useEffect, useState, useRef } from 'react'
import { audio } from '../audio/engine'
import { useSceneCtl } from '../components/sceneCtl'
import { Stamp, stamps, Cancellation, type StampId } from '../components/Stamp'
import { useTimers } from '../utils/hooks'
import { go } from '../utils/router'
import { prefersReducedMotion } from '../utils/device'
import { newMarks,seenMarks,played } from '../utils/postmark'

export default function Town(){
 const {setSnow,paused}=useSceneCtl()
 const [leaving,setLeaving]=useState<StampId|null>(null)
 const [fresh]=useState(newMarks)
 const allDone=stamps.every(({id})=>played(id))
 const lock=useRef(false)
 useEffect(()=>{seenMarks(fresh)},[fresh])
 const later=useTimers()
 useEffect(()=>{setSnow(0);audio.setBase('town')},[])
 useEffect(()=>{if(paused){lock.current=false;setLeaving(null)}},[paused])
 const visit=({id,sound}:typeof stamps[number])=>{
   if(lock.current)return
   lock.current=true
   audio.play(sound)
   setLeaving(id)
   const here=location.hash
   later(()=>{
     if(here===location.hash&&lock.current)go({scene:id,letter:false})
     lock.current=false
   },prefersReducedMotion()?0:370)
 }
 return <div className="post-office">
   <div className="stamp-album">
    <div className="album-head">
      <h1>{gift.townHeading}</h1>
      <p className={allDone?'week-ready':undefined}>{allDone?<button className="week-done" onClick={()=>{audio.play('paper');go({scene:'keepsake',letter:false})}}>{gift.weekComplete} <span aria-hidden="true">→</span></button>:gift.townSub}</p>
    </div>
    <div className="stamp-row">
     {stamps.map((s,i)=><button key={s.id} aria-label={s.label} aria-description={played(s.id)?'已盖邮戳':undefined} data-sport={s.id}
       className={'stamp-go print-'+i+(leaving===s.id?' flying':'')} onClick={()=>visit(s)}>
       <span className="ticket"><Stamp id={s.id}/>
       <Cancellation id={s.id} fresh={fresh.has(s.id)}/></span>
       <span className="ticket-caption">{s.label}</span>
     </button>)}
    </div>
   </div>
 </div>
}
