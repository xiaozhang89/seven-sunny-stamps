import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gift } from '../config/gift'
import { audio } from '../audio/engine'
import { Flower } from '../illustrations/Flower'
import { Stamp } from '../components/Stamp'
import { IconClose, IconNext } from '../components/Icons'
import { prefersReducedMotion } from '../utils/device'

type Phase = 'sealed' | 'opening' | 'paper'

/** 只在本次打开网页期间记住“读过一次”，用来让第二次打开时文字出现得快一些；不存储、不上报 */
let readBefore = false

function Seal() {
  return (
    <svg viewBox="0 0 64 64" className="seal-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#d83e28"/>
      <path d="M7 20Q29 18 35 60M31 4Q36 30 60 32" stroke="#fff1da" strokeWidth="3" fill="none"/>
    </svg>
  )
}

export default function Letter({ onClose, onKeep }: { onClose: () => void; onKeep: () => void }) {
  const reduce = prefersReducedMotion()
  const [found, setFound] = useState(false)
  const [phase, setPhase] = useState<Phase>(history.state?.openPaper?'paper':'sealed')
  const total = gift.letterContent.length + 2 // 问候 + 段落 + 结尾
  const [shown, setShown] = useState(phase==='paper'?total:0)
  const closeRef = useRef<HTMLButtonElement>(null)
  const sealRef = useRef<HTMLButtonElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])
  const [more,setMore] = useState(false)
  const updateMore = () => {
    const el=scroller.current
    setMore(!!el && el.scrollHeight-el.scrollTop-el.clientHeight>24)
  }
  useLayoutEffect(()=>{
    const el=scroller.current
    if(!el)return
    updateMore()
    const resize=new ResizeObserver(updateMore)
    resize.observe(el)
    const end=el.querySelector('.p-end')
    if(end)resize.observe(end)
    let active=true
    document.fonts.ready.then(()=>{if(active)updateMore()})
    return ()=>{active=false;resize.disconnect()}
  },[phase,found])

  const close=useRef(onClose)
  close.current=onClose
  useEffect(() => {
    if(phase==='paper')readBefore=true
    sealRef.current?.focus({ preventScroll: true })
    audio.play('paper', { vol: 0.6 })
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current() }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      timers.current.forEach((t) => clearTimeout(t))
    }
  }, [])

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)) }

  const open = () => {
    if (phase !== 'sealed') return
    audio.play('paper')
    setPhase('opening')
    later(() => {
      setPhase('paper')
      audio.play('paper', { pitch: 1.2, vol: 0.7 })
      if (reduce) { setShown(total); return }
      const step = readBefore ? 40 : 185
      for (let i = 1; i <= total; i++) later(() => setShown((s) => Math.max(s, i)), (i-1) * step)
      readBefore = true
    }, reduce ? 0 : 820)
  }
  const revealAll = () => {
    if (phase === 'paper' && shown < total) {
      timers.current.forEach((t) => clearTimeout(t))
      setShown(total)
    }
  }
  useEffect(() => {
    if (phase === 'paper') {
      closeRef.current?.focus({ preventScroll: true })
    }
  }, [phase])
  const vis = (i: number) => (shown >= i ? 'in' : '')
  const done = shown >= total

  return (
    <div className={`letter-layer phase-${phase}`} role="dialog" aria-modal="true" aria-label={`给 ${gift.recipientName} 的信`}>
      <div className="letter-dim" onClick={phase === 'paper' ? undefined : onClose} />
      <button ref={closeRef} className="paper-btn icon-btn letter-close" onClick={onClose} aria-label="合上信">
        <IconClose />
      </button>

      {phase !== 'paper' && (
        <div className="envelope-wrap">
          <div className="envelope" onClick={e=>{if(!(e.target as Element).closest('button'))open()}}>
            <div className="env-back" />
            <div className="env-paper"><span>{gift.letterGreeting}</span></div>
            <div className="env-front" />
            <div className="env-flap" />
            <div className="env-ribbon" />
            <div className="env-to">
              <span className="hand" style={{fontSize:'min(34px,'+(84/(gift.recipientName.length+2))+'cqw)'}}>For {gift.recipientName}</span>
              <span className="from" style={{fontSize:'min(14px,'+(78/(gift.senderName.length+3))+'cqw)'}}>from {gift.senderName}</span>
            </div>
            <button ref={sealRef} className="env-seal tap" onClick={open} aria-label="拆开信封">
              <Seal />
            </button>
          </div>
          <button className="env-hint" disabled={phase!=='sealed'} onClick={open}>{phase === 'sealed' ? '拆信' : ''}</button>
        </div>
      )}

      {phase === 'paper' && (
        <div className="paper-wrap">
          <div className="paper" ref={scroller} tabIndex={0} onScroll={()=>{revealAll();updateMore()}} onClick={revealAll}>
            <div className="postage" aria-hidden="true"><Stamp id="ride"/></div>
            <button type="button" className="pressed-flower" aria-label="邮票旁的小花" aria-expanded={found} aria-controls="luck"
              onClick={() => {setFound(v=>!v); audio.play(found?'paper':'sparkle',{vol:.45})}}>
              <Flower/>
            </button>
            <h2 className={`p-greet ${vis(1)}`} data-i={1}>{gift.letterGreeting}</h2>
            <aside id="luck" className="flower-ps" hidden={!found}>{gift.notes.flower}</aside>
            {gift.letterContent.map((t, i) => (
              <p key={i} className={`p-line ${vis(i + 2)}`} data-i={i + 2}>{t}</p>
            ))}
            <div className={`p-end ${vis(total)}`} data-i={total}>
              <p className="p-closing">{gift.letterClosing}</p>
              <p className="p-sign">{gift.letterSignature}</p>
            </div>
            
            <div className={`p-actions ${done ? 'in' : ''}`}>
              <button className="paper-btn letter-btn" onClick={(e) => { e.stopPropagation(); onClose() }} tabIndex={done ? 0 : -1}>合上信</button>
              <button className="paper-btn letter-btn primary" onClick={(e) => { e.stopPropagation(); onKeep() }} tabIndex={done ? 0 : -1}>看明信片</button>
            </div>
          </div>
          {more&&<button type="button" className="paper-more" aria-label="往下读" onClick={()=>{
            revealAll()
            const paper=scroller.current!
            paper.scrollBy({top:Math.max(100,paper.clientHeight-82),behavior:reduce?'auto':'smooth'})
          }}><span>往下读</span><IconNext/></button>}
        </div>
      )}
    </div>
  )
}
