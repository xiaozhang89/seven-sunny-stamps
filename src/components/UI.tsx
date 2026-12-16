import { useEffect, useRef, useSyncExternalStore } from 'react'
import { audio } from '../audio/engine'
import type { SceneId, ThemeId } from '../config/gift'
import { gift } from '../config/gift'
import { Stamp,stamps, Cancellation } from './Stamp'
import { go } from '../utils/router'
import { IconClose, IconLetter, IconMap, IconMusic, IconNext, IconPrev, IconSnowflake } from './Icons'

export const SCENE_INFO: Record<SceneId, { en: string; zh: string }> = {
  town: { en: 'Post Office', zh: '邮局' },
  tennis: { en: 'A Little Tennis Moment', zh: '雪地网球场' },
  pingpong: { en: 'A Cozy Ping Pong Room', zh: '乒乓球室' },
  ride: { en: 'A Little Winter Ride', zh: '骑车兜风' },
  badminton: { en: 'Feathers in the Snow', zh: '羽毛球场' },
  dance: { en: 'Vinyl & Steps', zh: '跳支舞' },
  swim: { en: 'Sunlit Water', zh: '去游泳' },
  climb: { en: 'Up the Wall', zh: '去攀岩' },
  cabin: { en: 'Somewhere Warm', zh: '森林小木屋' },
  keepsake: { en: 'Keep This Winter', zh: '明信片' },
}
const LOOP: SceneId[] = ['town', ...stamps.map(stamp=>stamp.id), 'cabin']

function useAudioState() {
  return useSyncExternalStore(
    (cb) => audio.subscribe(cb),
    () => `${audio.musicOn}|${audio.sfxOn}`,
  )
}

type BarProps={
  scene:SceneId;theme:ThemeId;setTheme:(t:ThemeId)=>void
  open:boolean;setOpen:(open:boolean)=>void;onMap:()=>void
}
export function TopBar({ scene, theme, setTheme, open, setOpen, onMap }: BarProps) {
  const st = useAudioState()
  const [musicOn, sfxOn] = st.split('|').map((v) => v === 'true')
  const settingsButton = useRef<HTMLButtonElement>(null)
  const pop = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    if(settingsButton.current?.matches(':focus-visible'))pop.current?.querySelector('button')?.focus({preventScroll:true})
    const esc = (e:KeyboardEvent) => {
      if(e.key==='Escape'){
        setOpen(false)
        settingsButton.current?.focus({preventScroll:true})
      }
    }
    window.addEventListener('keydown',esc)
    return ()=>window.removeEventListener('keydown',esc)
  }, [open, setOpen])
  const info = SCENE_INFO[scene]
  return (
    <>
      <div className="top-bar">
        <div className="places">
          <button className="edge" aria-label="打开地图" onClick={onMap} aria-haspopup="dialog"><IconMap />地图</button>
          {scene!=='town'&&<span className="where" aria-live="polite">{info.zh}</span>}
        </div>
        <div className="top-actions">
          <button
            className={`edge icon-btn ${musicOn ? 'music-on' : ''}`}
            style={{ position: 'relative' }}
            onClick={() => audio.setMusic(!musicOn)}
            aria-label={musicOn ? '暂停背景音乐' : '播放背景音乐'}
            aria-pressed={musicOn}
          >
            <IconMusic off={!musicOn} />
            {musicOn && <span className="eq" aria-hidden="true"><i /><i /><i /></span>}
          </button>
          <button ref={settingsButton} className="edge icon-btn settings-btn" onClick={() => setOpen(!open)} aria-label="声音与光线设置" aria-expanded={open}>
            <IconSnowflake />
          </button>
        </div>
      </div>
      {open&&<div className="settings-shade" aria-hidden="true" onClick={()=>setOpen(false)}/>}
      {open && (
        <div className="popover" ref={pop} role="dialog" aria-label="声音和光线">
          <h4>声音</h4>
          <div className="row">
            背景音乐
            <button className={`switch ${musicOn ? 'on' : ''}`} onClick={() => audio.setMusic(!musicOn)} aria-pressed={musicOn} aria-label="背景音乐开关" />
          </div>
          <div className="row">
            小音效
            <button className={`switch ${sfxOn ? 'on' : ''}`} onClick={() => audio.setSfx(!sfxOn)} aria-pressed={sfxOn} aria-label="音效开关" />
          </div>
          <h4 style={{ marginTop: 10 }}>光线</h4>
          <div className="seg" role="radiogroup" aria-label="光线">
            {([['night', '原色'], ['dusk', '黄昏'], ['morning', '清晨'], ['auto', '跟随你']] as [ThemeId, string][]).map(([k, l]) => (
              <button key={k} className={theme === k ? 'on' : ''} onClick={() => setTheme(k)} role="radio" aria-checked={theme === k}>
                {l}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

export function BottomBar({ scene }: { scene: SceneId }) {
 const next = (scene==='town'?'cabin':scene==='keepsake'?'town':scene==='cabin'?'keepsake':LOOP[(LOOP.indexOf(scene)+1)%LOOP.length]) as SceneId
 return <nav className={'bottom-bar for-'+scene} aria-label="翻页">
   {scene!=='town'&&<button className="edge home-link" onClick={()=>go({scene:'town',letter:false})} aria-label="回到邮局"><IconPrev/>邮局</button>}
   <button className="edge read-link" onClick={()=>go({scene,letter:true})} aria-label="打开给你的信"><IconLetter/>{scene==='keepsake'?'再读一次':'给你的信'}</button>
   {scene==='town'&&<button className="edge get-print" onClick={()=>go({scene:'keepsake',letter:false})}>明信片</button>}
   {scene!=='keepsake'&&<button className="edge onward" aria-label={'下一处：'+SCENE_INFO[next].zh} onClick={()=>go({scene:next,letter:false})}>
     {scene==='town'?'去小木屋':scene==='cabin'?'明信片':SCENE_INFO[next].zh}<IconNext/>
   </button>}
 </nav>
}


export function MapOverlay({ scene, onClose }: { scene: SceneId; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  const goto = (s: SceneId, letter = false) => {
    audio.play('paper', { vol: 0.6 })
    if (s===scene&&!letter) onClose()
    else go({ scene: s, letter })
  }
  return <div className="modal-back" role="dialog" aria-modal="true" aria-label="地图" onClick={onClose}>
    <section className="print-map" onClick={e=>e.stopPropagation()}>
      <h2>For {gift.recipientName}</h2>
      <div className="map-stamps">
        {stamps.map(({id,label})=><button key={id} aria-current={scene===id?'location':undefined} onClick={()=>goto(id)}><span className="map-ticket"><Stamp id={id}/><Cancellation id={id} compact/></span>{label}</button>)}
      </div>
      <div className="map-links">
        {(['town','cabin','keepsake'] as const).map(s=><button key={s} aria-current={scene===s?'location':undefined} onClick={()=>goto(s)}>{SCENE_INFO[s].zh}</button>)}
      </div>
      <div className="map-links">
        <button onClick={()=>go({scene:'intro',letter:false})}>回到封面</button>
        <button onClick={()=>goto(scene,true)}>给你的信</button>
      </div>
      <button ref={closeRef} className="icon-btn close-print" onClick={onClose} aria-label="收起地图"><IconClose/></button>
    </section>
  </div>
}
