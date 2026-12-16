import {useLayoutEffect,useRef,useState} from 'react'
import {PrintDialog} from './PrintDialog'

export type PaperPoint={x:number;y:number;read?:boolean}

// Keep the selected spot under the viewer when zooming or rotating the screen.
export function PostcardLoupe({point,src,alt,onClose}:{
 point:PaperPoint;src:string;alt:string;onClose:()=>void
}){
 const pane=useRef<HTMLDivElement>(null)
 const pin=useRef({...point})
 const drag=useRef<{x:number;y:number;sx:number;sy:number}|null>(null)
 const [zoom,setZoom]=useState(point.read?1:2)
 const previous=useRef(zoom)
 const [{size,span},setBounds]=useState({size:240,span:390})
 useLayoutEffect(()=>{
   const el=pane.current!
   const measure=()=>{
     const span=el.offsetWidth
     const size=Math.max(1,Math.min(span-16,(el.offsetHeight-12)*1320/2184))
     setBounds({size,span})
   }
   const observer=new ResizeObserver(measure)
   measure()
   observer.observe(el)
   return ()=>observer.disconnect()
 },[])
 // At the first step, keep the full width of the handwritten lines in view.
 const levels=[size,Math.min(span*1.075,Math.max(515,1.50*size)),Math.max(675,1.95*size),Math.max(940,size*2.7),Math.max(1320,size*3.4)]
 useLayoutEffect(()=>{
   const el=pane.current!
   el.scrollLeft=pin.current.x*el.scrollWidth-el.clientWidth*.5
   el.scrollTop=pin.current.y*el.scrollHeight-el.clientHeight*.5
 },[zoom,size,span])
 function center(){
   const el=pane.current!
   if(!zoom)return
   if(el.scrollWidth>el.clientWidth)pin.current.x=(el.scrollLeft+.5*el.clientWidth)/el.scrollWidth
   if(el.scrollHeight>el.clientHeight)pin.current.y=(el.scrollTop+.5*el.clientHeight)/el.scrollHeight
 }
 function toggleOverview(){
   if(zoom){center();previous.current=zoom;setZoom(0)}
   else setZoom(previous.current)
 }
 function adjust(step:number){
   center()
   setZoom(z=>Math.min(levels.length-1,Math.max(0,z+step)))
 }
 return <PrintDialog kind="postcard-view" name="明信片大图" onClose={onClose}>
   <div className="loupe-controls">
     <button type="button" aria-label="缩小" disabled={!zoom} onClick={()=>adjust(-1)}>−</button>
     <button type="button" aria-label={zoom?'查看全图':'放大看字'} onClick={toggleOverview}>{zoom?'看全图':'放大看'}</button>
     <button type="button" aria-label="放大" disabled={zoom===levels.length-1} onClick={()=>adjust(1)}>+</button>
   </div>
   <div className="loupe-pan" tabIndex={0} ref={pane} onScroll={center}
     onPointerDown={e=>{
       if(e.pointerType!=='mouse'||e.button!==0)return
       const el=e.currentTarget
       el.setPointerCapture(e.pointerId)
       drag.current={x:e.clientX,y:e.clientY,sx:el.scrollLeft,sy:el.scrollTop}
     }}
     onPointerMove={e=>{
       const p=drag.current
       if(!p||e.pointerType!=='mouse')return
       e.currentTarget.scrollLeft=p.sx+p.x-e.clientX
       e.currentTarget.scrollTop=p.sy+p.y-e.clientY
     }}
     onLostPointerCapture={()=>{drag.current=null}}
     onKeyDown={e=>{if(e.key==='+'||e.key==='=')adjust(1);if(e.key==='-')adjust(-1)}}>
     <div className="loupe-print" style={{width:Math.max(1,levels[zoom])}}>
       <img src={src} alt={alt} width={1320} height={2184} draggable={false}/>
     </div>
   </div>
 </PrintDialog>
}
