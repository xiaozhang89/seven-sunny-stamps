import type {GiftConfig} from '../config/gift'
import {printFlower} from './flower'
import {chineseFonts,drawPostmark,symbols} from './postmark'

const hand='Caveat, '+chineseFonts
const oneLine=(value:string)=>value.trim().replace(/[\r\n]+/g,' ')

// Use the loaded font metrics (including system fallback). Avoid splitting emoji or
// beginning a line with closing punctuation, even when a single word is very long.
function wrap(ctx:CanvasRenderingContext2D, text:string, width:number){
  const lines:string[]=[]
  for(const paragraph of text.trim().split(/\r\n?|\n/)){
    const chars=symbols(paragraph.trim())
    if(!chars.length){lines.push('');continue}
    let first=0
    while(first<chars.length){
      let last=first+1, space=0
      while(last<chars.length && ctx.measureText(chars.slice(first,last+1).join('')).width<=width){
        if(/\s/.test(chars[last]))space=last
        last++
      }
      if(last<chars.length){
        if(space>first+(last-first)*.52 && /[a-z0-9]/i.test(chars[last-1]+chars[last]))last=space
        if(last>first+1 && (/^[、，。！？：；）》】」”’…,.!?;:]/.test(chars[last]) || /^[（《【「“‘]/.test(chars[last-1])))last--
      }
      lines.push(chars.slice(first,last).join('').trim())
      first=last
      while(first<chars.length && /\s/.test(chars[first]))first++
    }
  }
  return lines
}

export async function renderPostcard(gift:GiftConfig, artwork:string):Promise<HTMLCanvasElement>{
  const content=gift.cardTo+gift.recipientName+Object.values(gift.postcardText).join('')+'好天气'
  const img=new Image()
  img.src=artwork
  await Promise.all([
    img.decode(),
    document.fonts.load('600 92px Caveat').catch(()=>[]),
    document.fonts.load('400 49px "LXGW WenKai Sub"',content).catch(()=>[]),
    document.fonts.load('600 46px "LXGW WenKai Sub"',content).catch(()=>[]),
  ])
  const card=document.createElement('canvas')
  card.width=1320
  card.height=2184
  const ctx=card.getContext('2d')!
  const {line,title,footer}=gift.postcardText
  const fit=(text:string,x:number,y:number,width:number,cap:number,family:string,weight:number)=>{
    text=oneLine(text)
    if(!text)return
    ctx.font=weight+' '+cap+'px '+family
    const px=Math.min(cap,Math.floor(cap*width/Math.max(1,ctx.measureText(text).width)))
    ctx.font=weight+' '+Math.max(12,px)+'px '+family
    ctx.fillText(text,x,y,width)
  }

  // Keep the footer and title anchored. Take space for extra lines partly from
  // the empty sky and partly from the snow, preserving both wheels of the bike.
  let size=57, rows:string[]=[], step=0
  for(;size>=22;size--){
    ctx.font='400 '+size+'px '+chineseFonts
    rows=wrap(ctx,line,1150)
    step=Math.ceil(size*1.33)
    if((rows.length-1)*step<=154)break
  }
  const extra=Math.max(0,(rows.length-1)*step-8)
  const height=1767-extra
  const sw=Math.min(img.naturalWidth,img.naturalHeight*1224/height)
  const sh=Math.min(img.naturalHeight,sw*(1230/1767)*height/852)
  const sy=Math.min(img.naturalHeight-sh,(250+extra*.4)*img.naturalHeight/1847)
  ctx.fillStyle='#feefd5';ctx.fillRect(0,0,card.width,card.height)
  ctx.drawImage(img,(img.naturalWidth-sw)/2,sy,sw,sh,48,48,1224,height)
  ctx.save()
  ctx.fillStyle='#ffefd8'
  ctx.translate(113,223)
  ctx.rotate(-.08)
  const to=oneLine(gift.cardTo)
  ctx.font='600 52px '+hand
  if(ctx.measureText(to).width<=470) fit(to,0,0,470,92,hand,600)
  else{
    let px=52, parts:string[]=[]
    for(;px>=22;px--){
      ctx.font='600 '+px+'px '+hand
      parts=wrap(ctx,to,470)
      if(parts.length<=2)break
    }
    parts.forEach((s,i)=>fit(s,0,(i-.45)*px*1.32,470,px,hand,600))
  }
  ctx.restore()
  drawPostmark(ctx,1062,232,1.29,'#fff0d5',gift)
  ctx.fillStyle='#13364c';ctx.fillRect(48,2014,1224,2)
  ctx.font='400 '+size+'px '+chineseFonts
  const end=rows.length>1?1880:1875
  rows.forEach((s,i)=>{if(s)ctx.fillText(s,82,end-(rows.length-1-i)*step,1150)})
  ctx.fillStyle='#b43423'
  fit(footer,84,1952,1150,36,chineseFonts,400)
  ctx.fillStyle='#13364c'
  fit(title,78,2120,1045,65,hand,600)
  printFlower(ctx,1189,2088)
  return card
}
