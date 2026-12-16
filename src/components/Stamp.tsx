import {gift} from '../config/gift'
import {played} from '../utils/postmark'
import {paint} from './Painting'
export const stamps=[
  {id:'tennis',label:'打网球',sound:'ballBounce',left:15},
  {id:'pingpong',label:'打乒乓球',sound:'pong',left:660},
  {id:'ride',label:'去骑车',sound:'bikeBell',left:1306},
  {id:'badminton',label:'打羽毛球',sound:'whoosh',plate:0},
  {id:'dance',label:'跳舞',sound:'chime',plate:1},
  {id:'swim',label:'游泳',sound:'pop',plate:2},
  {id:'climb',label:'攀岩',sound:'sparkle',plate:3}
] as const
export type StampId = typeof stamps[number]['id']
// Trim the gutters on the two printed sheets, keeping a few pixels outside
// each set of perforations. The lower row has a slightly taller paper margin.
function platePosition(plate: number){
  const left=plate%2===0?20:575, top=plate<2?16:660
  const w=550, h=plate<2?642:686
  return {width:1145/w*100+'%',height:1374/h*100+'%',left:-left/w*100+'%',top:-top/h*100+'%'}
}
export function Stamp({id}:{id:StampId}){
  const item=stamps.find(s=>s.id===id)!
  return <span className="print-stamp" aria-hidden="true">
    {'plate' in item ?
      <img draggable={false} src={paint('outings')} alt="" style={platePosition(item.plate)}/> :
      <img draggable={false} src={paint('postage')} alt="" style={{left:-100*item.left/640+'%'}} />}
  </span>
}
export function Cancellation({id,compact=false,fresh=false}:{id:StampId;compact?:boolean;fresh?:boolean}){
  if(!played(id))return null
  return <span aria-hidden="true" className={(compact?'map-cancel':'canceled')+(fresh?' just-inked':'')}>
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeLinecap="round">
      <circle cx="32" cy="32" r="30" fill="#ffefd4" strokeWidth="2.6"/>
      <circle cx="32" cy="32" r="26" strokeWidth="1.45" strokeDasharray="34 1 46 2 58 2"/>
      <path d="M10 23h44M10 41h44" strokeWidth="1.6"/>
      <path d="M25 18a7 7 0 0 1 14 0m-19 0h24" strokeWidth="2.3"/>
      <path d="M27 49l3.6 3.6 7.5-7.6" strokeWidth="2.8"/>
      <text x="32" y="36.3" textAnchor="middle" fill="currentColor" stroke="none" fontFamily="Georgia,serif" fontSize="12.4" fontWeight="bold">{gift.postmarkDate.slice(0,6)}</text>
    </svg>
  </span>
}
