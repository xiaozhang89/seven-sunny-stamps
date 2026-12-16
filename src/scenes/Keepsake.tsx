import {useEffect,useState} from 'react'
import {PostcardLoupe,type PaperPoint} from '../components/PostcardLoupe'
import {gift} from '../config/gift'
import {audio} from '../audio/engine'
import {useSceneCtl} from '../components/sceneCtl'
import {paint} from '../components/Painting'
import {renderPostcard} from '../utils/renderPostcard'

async function postcard(){
 const card=await renderPostcard(gift,paint('sunrise'))
 return new Promise<Blob>((resolve,reject)=>card.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG')),'image/png'))
}
export default function Keepsake(){
 const {setSnow,paused}=useSceneCtl()
 const [detail,setDetail]=useState<PaperPoint|null>(null)
 const label=[gift.cardTo,gift.postcardText.line,gift.postcardText.footer,gift.postcardText.title].filter(Boolean).join(' ')||'明信片'
 useEffect(()=>{if(paused)setDetail(null)},[paused])
 const [url,setUrl]=useState('')
 const [failed,setFailed]=useState(false)
 const [attempt,retry]=useState(0)
 useEffect(()=>{
   audio.setBase('keepsake');setSnow(.24)
   let active=true, current=''
   setFailed(false)
   postcard().then(blob=>{
     if(!active)return
     current=URL.createObjectURL(blob)
     setUrl(current)
   }).catch(()=>{if(active)setFailed(true)})
   return ()=>{active=false;if(current)URL.revokeObjectURL(current)}
 },[attempt])
 return <div className="souvenir">
   {url?<><img className="finished-print" src={url} alt={label} role="button" tabIndex={0}
     aria-label={'放大明信片。'+label} aria-haspopup="dialog"
     onClick={e=>{
       const box=e.currentTarget.getBoundingClientRect()
       const x=e.detail?(e.clientX-box.x)/box.width:.5,y=e.detail?(e.clientY-box.y)/box.height:.86
       const read=y>.25&&Math.abs(x-.5)<(y>=.7?.38:.2)
       setDetail(read?{x:.5,y:.84,read:true}:{x,y})
     }}
     onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setDetail({x:.5,y:.86,read:true})}}}/>
     {detail&&<PostcardLoupe point={detail} src={url} alt={label} onClose={()=>setDetail(null)}/>}
     <div className="souvenir-actions">
     <a className="ribbon save-card" href={url} download="Good-weather.png" onClick={()=>audio.play('paper')}>保存明信片</a>
     <span className="longpress">点图放大，长按可保存</span></div></>:failed?<button className="ribbon" onClick={()=>retry(n=>n+1)}>重新生成</button>:<span>正在画明信片…</span>}
 </div>
}
