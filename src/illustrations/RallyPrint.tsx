import {useRef} from 'react'
import {paint, useWindowSize} from '../components/Painting'
import {Frost} from '../components/Frost'
import {prefersReducedMotion} from '../utils/device'

/** Place the original print on the wall, independently of the perspective camera.
 * The visible height in SVG units changes at xMidYMid meet letterboxing. Keep
 * the bottom of the print behind the far player even on a very tall phone.
 */
export function RallyPrint({hall=false,portrait,onDetail}:{
 hall?:boolean;portrait:boolean;onDetail:()=>void
}){
 const {w,h}=useWindowSize()
 const extent=portrait ? Math.max(hall?1100:1080,720*h/w) : Math.max(1000,1600*h/w)
 const top=(portrait?(hall?670:660):500)-extent*.5
 const y=portrait?(hall?585:565):(hall?528:598)
 const margin=portrait?Math.max(77,extent*62/h):Math.max(42,extent*43/h)
 const unit=Math.min(portrait?612:618,y-top-margin)/809
 const mid=portrait?(hall?810:823):(hall?968:1038)
 const x=mid-971*unit
 const sky=hall?'#0b3a53':'#0c3952'
 const keyboard=(e:React.KeyboardEvent)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onDetail()}}
 return <g className="rally-print" transform={`translate(${x} ${y-809*unit}) scale(${unit})`}>
  <rect x="-12000" y="-9000" width="26000" height="20000" fill={sky}/>
  <path fill={hall?'#fdead0':'#fdebce'} d={hall?'M-12000 683H14000V11000H-12000Z':
    'M-12000 1650Q-480 826 0 730L1942 583Q2410 584 4100 780L14000 1300V11000H-12000Z'}/>
  {hall&&<path fill="#fed10f" d="M-10700 2589L8 808 839 804 -5980 5270H-10700Z"/>}
  <image href={paint(hall?'hall':'court')} width="1942" height="809" pointerEvents="none" />
  {hall ? <>
    <path className="tap" role="button" aria-label="墙上的球拍装饰" tabIndex={0} onClick={onDetail} onKeyDown={keyboard}
      fill="transparent" d="M551 625L753 439 826 557 653 695H550Z"/>
    <foreignObject x="718" y="34" width="610" height="610" className="tap">
      <div className="port-glass"><Frost message="开窗，晴天！"/></div>
    </foreignObject>
  </> : <path className="tap" tabIndex={0} role="button" aria-label="跃过太阳的小鹿" onClick={onDetail} onKeyDown={keyboard}
    d="M582 312H1150V610H582Z" fill="transparent"/>}
 </g>
}

// A brief tapered gesture like the bounce mark on the stamp. Driven by actual
// samples, so its direction always matches the shot, including the rebound.
type Sample = {x:number;y:number;t:number}
export function useInkTrail(){
 const data=useRef<Sample[]>([])
 const trail=useRef<SVGPathElement>(null)
 const time=useRef(0)
 const reduce=useRef(prefersReducedMotion())
 function trace(x:number,y:number,dt:number,moving:boolean){
   const path=trail.current
   if(!path)return
   const points=data.current
   const prev=points[points.length-1]
   if(!moving || reduce.current || (prev&&Math.hypot(x-prev.x,y-prev.y)>150)){
     if(points.length)path.removeAttribute('d')
     points.length=0
     return
   }
   time.current+=dt
   const t=time.current
   points.push({x,y,t})
   while(points.length>1 && t-points[0].t>.165)points.shift()
   if(points.length<2)return
   const a:string[]=[],b:string[]=[]
   for(let i=0;i<points.length;i++){
     const p=points[i],s=points[Math.max(0,i-1)],e=points[Math.min(points.length-1,i+1)]
     const dx=e.x-s.x,dy=e.y-s.y
     const width=3.65*i/(points.length-1)/Math.max(.01,Math.hypot(dx,dy))
     a.push((p.x-dy*width).toFixed(1)+' '+(p.y+dx*width).toFixed(1))
     b.push((p.x+dy*width).toFixed(1)+' '+(p.y-dx*width).toFixed(1))
   }
   path.setAttribute('d','M'+a.join('L')+'L'+b.reverse().join('L')+'Z')
 }
 return {trail,trace}
}
