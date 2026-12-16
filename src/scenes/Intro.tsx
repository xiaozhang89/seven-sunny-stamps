import { useEffect, useRef, useState } from 'react'
import { gift } from '../config/gift'
import { audio } from '../audio/engine'
import { go } from '../utils/router'
import { prefersReducedMotion } from '../utils/device'
import { useTimers } from '../utils/hooks'
import { paint } from '../components/Painting'

export default function Intro(){
 const [opening,setOpening]=useState(false)
 const later=useTimers()
 const done=useRef(false)
 const open=()=>{
   if(done.current)return
   done.current=true
   audio.unlock()
   audio.play('giftOpen')
   setOpening(true)
   const enter=()=>go({scene:gift.defaultScene,letter:false})
   if(prefersReducedMotion())enter()
   else later(enter,660)
 }
 useEffect(()=>{
   audio.setBase('intro')
   for (const sheet of ['postage','outings']){const next=new Image();next.fetchPriority='low';next.src=paint(sheet)}
 },[])
 return <section className={'morning-print'+(opening?' unseal':'')}>
   <picture onClick={open}>
     <source media="(min-aspect-ratio: 4/5)" srcSet={paint('sunrise-wide')}/>
     <img src={paint('sunrise')} alt="红围巾的小鹿骑车上坡。远看是太阳，近看是一颗大网球。" draggable={false} fetchPriority="high"/>
   </picture>
   <h1><span className="custom-dedication">For {gift.recipientName}</span>
     <span className="weather-wish" style={gift.titleZh.length>8?{fontSize:(85/gift.titleZh.length)+"cqw",letterSpacing:".08em"}:undefined}>{gift.titleZh}</span>
   </h1>
   <button className="open-print" onClick={open} disabled={opening} aria-label={gift.openHint}>
     <span>{gift.openHint}</span>
     <svg aria-hidden="true" viewBox="0 0 48 24" stroke="currentColor" strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
       <path d="M2 13Q19 11 44 12M34 3L45 12 34 21"/>
     </svg>
   </button>
   {opening&&<span className="sun-wipe" aria-hidden="true"/>}
 </section>
}
