/// <reference lib="es2022.intl" />
import type {GiftConfig} from '../config/gift'
import type {StampId} from '../components/Stamp'

// Keep a short trace of each activity in this open page only.
const fresh=new Set<StampId>()
export const newMarks=()=>new Set(fresh)
export const seenMarks=(ids:ReadonlySet<StampId>)=>ids.forEach(id=>fresh.delete(id))

type Shot = {x:number, y:number}
const tennis:Shot[] = [], pingpong:Shot[] = [], ride:number[] = []
const unit = (n:number) => Math.max(0,Math.min(1,Number.isFinite(n) ? n : .5))
export function markShot(kind:'tennis'|'pingpong', x:number, y:number) {
  const trace = kind==='tennis' ? tennis : pingpong
  if(!trace.length)fresh.add(kind)
  trace.push({x:unit(x),y:unit(y)})
  if(trace.length>8) trace.shift()
}
export function markRide(height:number) {
  if(!ride.length)fresh.add('ride')
  ride.push(unit(height))
  if(ride.length>48) ride.shift()
}
type ExtraSport=Exclude<StampId,'tennis'|'pingpong'|'ride'>
const extra = new Set<ExtraSport>()
export function markActivity(id:ExtraSport){
  if(!extra.has(id))fresh.add(id)
  extra.add(id)
}
export const played=(id:StampId)=>id==='tennis'||id==='pingpong'||id==='ride'
  ? ({tennis,pingpong,ride})[id].length>0
  : extra.has(id)
export const chineseFonts = '"LXGW WenKai Sub", "LXGW WenKai", "Kaiti SC", "STKaiti", "KaiTi", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif'
export const symbols = (text:string) => typeof Intl.Segmenter === 'function'
  ? Array.from(new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(text),s=>s.segment)
  : Array.from(text)

export function drawPostmark(c:CanvasRenderingContext2D, x:number, y:number, scale:number, ink:string,
  gift:Pick<GiftConfig,'recipientName'|'postmarkDate'>) {
  c.save()
  c.translate(x,y)
  c.rotate(-.105)
  c.scale(scale,scale)
  c.globalAlpha=.91
  c.lineCap='round';c.lineJoin='round';c.fillStyle=ink;c.strokeStyle=ink
  const circle=(cx:number,cy:number,r:number,fill=false)=>{
    c.beginPath();c.arc(cx,cy,r,0,Math.PI*2)
    if(fill)c.fill();else c.stroke()
  }
  c.lineWidth=4
  circle(0,0,101)
  c.lineWidth=1.8
  circle(0,0,92)
  c.textAlign='center'
  const name=gift.recipientName.trim().replace(/\s+/g,' ')
  const date=gift.postmarkDate.trim().replace(/\s+/g,' ')
  const write=(text:string,baseline:number,cap:number,width:number,family:string)=>{
    if(!text)return
    c.font='600 '+cap+'px '+family
    const size=Math.min(cap,Math.floor(cap*width/Math.max(1,c.measureText(text).width)))
    c.font='600 '+Math.max(9,size)+'px '+family
    c.fillText(text,0,baseline,width)
  }
  const hand='Caveat, '+chineseFonts
  c.font='600 16px '+hand
  if(c.measureText(name).width>120){
    const chars=symbols(name), mid=Math.ceil(chars.length/2)
    write(chars.slice(0,mid).join(''),-54,17,106,hand)
    write(chars.slice(mid).join(''),-32,17,134,hand)
  }else write(name,-36,38,112,hand)
  write(date,8,17,150,'Georgia, '+chineseFonts)
  c.lineWidth=2
  for(const dy of [-17,22]){c.beginPath();c.moveTo(-84,dy);c.lineTo(84,dy);c.stroke()}
  c.lineWidth=3
  // A small rising sun and a baseline.
  c.beginPath();c.arc(0,61,21,Math.PI,2*Math.PI);c.stroke()
  c.beginPath();c.moveTo(-36,61);c.lineTo(36,61);c.stroke()
  c.lineWidth=4
  // Each outing leaves its own little mark on the sun inside the postmark.
  for(const [i,id] of (['tennis','pingpong','ride','badminton','dance','swim','climb'] as const).entries()){
    if(!played(id))continue
    c.save()
    c.translate(0,61)
    c.rotate((i-3)*.432)
    c.lineWidth=3
    c.beginPath();c.moveTo(0,-26);c.lineTo(0,-34);c.stroke()
    c.restore()
  }
  // Cancellation lines. Tennis sets the arcs, table tennis the dots, cycling the contour.
  const hits=tennis.length ? tennis.slice(-4) : [{x:.6,y:.65},{x:.5,y:.25}]
  c.beginPath();c.moveTo(-338,-34)
  hits.forEach((p,i)=>{
    const w=220/hits.length
    c.quadraticCurveTo(-338+(i+.28+.46*p.x)*w,-54-p.y*43,-338+(i+1)*w,-34)
  })
  c.stroke()
  const dots=pingpong.length ? pingpong : [{x:.15,y:.4},{x:.7,y:.2},{x:.5,y:.6},{x:.5,y:.9},{x:.6,y:.4},{x:.2,y:.3}]
  for(let i=0;i<dots.length;i++){
    const p=dots[i]
    circle(-338+220*(i+.45*p.x)/Math.max(1,dots.length-.5),2+(p.y-.5)*25,4+4*p.x,true)
  }
  const track=ride.length>1?ride:[.51,.38,.36,.47,.7,.72,.55,.42,.44,.53]
  c.beginPath()
  for(let i=0;i<track.length;i++){
    const px=-338+220*i/(track.length-1),py=48+(track[i]-.5)*60
    if(!i)c.moveTo(px,py);else c.lineTo(px,py)
  }
  c.stroke()
  c.restore()
}
