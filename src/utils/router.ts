import { useEffect, useState } from 'react'
import type { SceneId } from '../config/gift'

/** 基于 hash 的路由：#/town 、#/tennis/letter … 子路径部署、刷新、浏览器返回都正常 */
export const SCENES: SceneId[] = ['town', 'tennis', 'pingpong', 'ride', 'badminton', 'dance', 'swim', 'climb', 'cabin', 'keepsake']
export type Route = { scene: SceneId | 'intro'; letter: boolean }

export function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  const s = parts[0] as SceneId
  if (!s || !SCENES.includes(s)) return { scene: 'intro', letter: false }
  return { scene: s, letter: parts[1] === 'letter' }
}
export function toHash(r: Route) {
  if (r.scene === 'intro') return '#/'
  return `#/${r.scene}${r.letter ? '/letter' : ''}`
}
export function go(r: Route, replace = false, openPaper = false) {
  const h = toHash(r)
  if (location.hash === h) return
  if (replace) history.replaceState(null, '', h)
  else history.pushState(r.letter && parse(location.hash).scene===r.scene ? {letterFrom:r.scene,openPaper}:null, '', h)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}
export function useRoute(): Route {
  const [r, setR] = useState<Route>(() => parse(location.hash))
  useEffect(() => {
    const on = () => setR(parse(location.hash))
    window.addEventListener('hashchange', on)
    window.addEventListener('popstate', on)
    return () => {
      window.removeEventListener('hashchange', on)
      window.removeEventListener('popstate', on)
    }
  }, [])
  return r
}
