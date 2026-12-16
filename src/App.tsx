import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { gift, type SceneId, type ThemeId } from './config/gift'
import { audio } from './audio/engine'
import { SharedDefs, ThemeCtx, type Theme } from './illustrations/defs'
import { Grain } from './components/Grain'
import { NoteProvider } from './components/Note'
import { BottomBar, MapOverlay, TopBar } from './components/UI'
import { SceneCtx } from './components/sceneCtl'
import { go, useRoute } from './utils/router'
import Intro from './scenes/Intro'

import Town from './scenes/Town'
import Tennis from './scenes/Tennis'
import PingPong from './scenes/PingPong'
import Ride from './scenes/Ride'
import Badminton from './scenes/Badminton'
import Dance from './scenes/Dance'
import Swim from './scenes/Swim'
import Climb from './scenes/Climb'
import Cabin from './scenes/Cabin'
import Keepsake from './scenes/Keepsake'
import Letter from './scenes/Letter'
import {prefersReducedMotion} from './utils/device'

// The offline edition already ships every scene. Render the next print in the
// same frame, including when the user turns the page before a fade ends.
const SCENES: Record<SceneId,React.ComponentType> = {
  town:Town,tennis:Tennis,pingpong:PingPong,ride:Ride,badminton:Badminton,
  dance:Dance,swim:Swim,climb:Climb,cabin:Cabin,keepsake:Keepsake,
}

function resolveTheme(t: ThemeId): Theme {
  if (t !== 'auto') return t
  const h = new Date().getHours()
  if (h >= 5 && h < 10) return 'morning'
  if (h >= 16 && h < 19) return 'dusk'
  return 'night'
}

type Layer = { id: SceneId; key: number; leaving?: boolean }

function SceneHost({ scene, paused }: { scene: SceneId; paused: boolean }) {
  const [layers, setLayers] = useState<Layer[]>([{id:scene,key:1}])
  const active = useRef<HTMLDivElement>(null)
  const ctl = useMemo(()=>({paused,setSnow:ignoreSnow}),[paused])
  const last = layers[layers.length-1]
  if(last.id !== scene){
    const next = {id:scene,key:last.key+1}
    setLayers(prefersReducedMotion() ? [next] : [{...last,leaving:true},next])
  }
  useLayoutEffect(()=>{
    const timer=window.setTimeout(()=>setLayers(ls=>ls.length===1?ls:[ls[ls.length-1]]),820)
    return ()=>clearTimeout(timer)
  },[scene])
  useLayoutEffect(()=>{
    if(!paused && (!document.activeElement || document.activeElement===document.body || document.activeElement.closest('[inert]'))){
      active.current?.focus({preventScroll:true})
    }
  },[scene,paused])

  return <>{layers.map(layer=>{
    const Comp = SCENES[layer.id]
    const stopped=!!layer.leaving||paused
    return <SceneCtx.Provider value={layer.leaving?frozen:ctl} key={layer.key}>
      <div className={'scene'+(layer.leaving?' leaving':'')+(stopped?' paused':'')}
        ref={layer.leaving?undefined:active} tabIndex={-1} inert={stopped}>
        <Comp/>
      </div>
    </SceneCtx.Provider>
  })}</>
}

const ignoreSnow=()=>{}
const frozen={paused:true,setSnow:ignoreSnow}

export default function App() {
  const route = useRoute()
  const [themePref, setThemePref] = useState<ThemeId>(() => {
    try { return (localStorage.getItem('good-weather-theme') as ThemeId) || gift.defaultTheme } catch { return gift.defaultTheme }
  })
  const theme = resolveTheme(themePref)
  const [panel,setPanel]=useState<'map'|'settings'|null>(null)
  const mapOpen=panel==='map',settingsOpen=panel==='settings'
  const paused=!!panel||route.letter
  useLayoutEffect(()=>{setPanel(null)},[route.scene,route.letter])
  const closeMap=()=>{
    setPanel(null)
    requestAnimationFrame(()=>document.querySelector<HTMLButtonElement>('.places button')?.focus({preventScroll:true}))
  }

  useEffect(() => {
    document.title = gift.title
    document.getElementById('boot')?.remove()
    // 第一次有效交互后再启动音频（遵守移动端自动播放限制）
    const unlock = () => audio.unlock()
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
    return () => { window.removeEventListener('pointerdown', unlock); window.removeEventListener('keydown', unlock) }
  }, [])
  useEffect(() => audio.setLetter(route.letter), [route.letter])
  const setTheme = (t: ThemeId) => {
    setThemePref(t)
    try { localStorage.setItem('good-weather-theme', t) } catch {}
  }

  const scene = route.scene

  return (
    <ThemeCtx.Provider value={theme}>
        <NoteProvider>
          <SharedDefs />
          <main className={`stage ${scene} ${theme}`} inert={paused}>
            {scene === 'intro' ? <Intro /> : <SceneHost scene={scene} paused={paused} />}

          </main>
          <Grain />
          {scene !== 'intro' && !route.letter && !mapOpen && (
            <>
              <TopBar scene={scene} theme={themePref} setTheme={setTheme}
                open={settingsOpen} setOpen={v=>setPanel(v?'settings':null)} onMap={()=>setPanel('map')}/>
              {!settingsOpen&&<BottomBar scene={scene} />}
            </>
          )}
          {mapOpen && scene !== 'intro' && <MapOverlay scene={scene} onClose={closeMap} />}
          {route.letter && scene !== 'intro' && (
              <Letter
                onClose={() => (history.state?.letterFrom === scene ? history.back() : go({ scene, letter: false }, true))}
                onKeep={() => go({ scene: 'keepsake', letter: false }, true)}
                />
          )}
        </NoteProvider>
    </ThemeCtx.Provider>
  )
}
