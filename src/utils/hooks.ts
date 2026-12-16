import { useEffect, useRef, useState } from 'react'

/** requestAnimationFrame 循环；页面切到后台自动停，dt 会被限制，避免回来时“瞬移” */
export function useRaf(cb: (dt: number, t: number) => void, active = true) {
  const cbRef = useRef(cb)
  cbRef.current = cb
  useEffect(() => {
    if (!active) return
    let id = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      cbRef.current(dt, now / 1000)
      id = requestAnimationFrame(loop)
    }
    id = requestAnimationFrame(loop)
    const vis = () => {
      cancelAnimationFrame(id)
      if (!document.hidden) {
        last = performance.now()
        id = requestAnimationFrame(loop)
      }
    }
    document.addEventListener('visibilitychange', vis)
    return () => {
      cancelAnimationFrame(id)
      document.removeEventListener('visibilitychange', vis)
    }
  }, [active])
}

export type Orientation = 'portrait' | 'landscape'
export function useOrientation(): Orientation {
  const get = (): Orientation => (window.innerWidth / window.innerHeight < 0.9 ? 'portrait' : 'landscape')
  const [o, setO] = useState<Orientation>(get)
  useEffect(() => {
    const on = () => setO(get())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return o
}

/** 一次性的计时器集合，组件卸载时全部清掉，避免动画队列失控 */
export function useTimers() {
  const ids = useRef<number[]>([])
  useEffect(() => () => ids.current.forEach((i) => clearTimeout(i)), [])
  return (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      ids.current = ids.current.filter((x) => x !== id)
      fn()
    }, ms)
    ids.current.push(id)
    return id
  }
}

/** 短暂状态：设为 true，ms 之后自动回到 false；重复触发会重新计时而不是叠加 */
export function usePulse(ms: number): [boolean, () => void] {
  const [on, setOn] = useState(false)
  const t = useRef(0)
  useEffect(() => () => clearTimeout(t.current), [])
  return [
    on,
    () => {
      clearTimeout(t.current)
      setOn(false)
      requestAnimationFrame(() => {
        setOn(true)
        t.current = window.setTimeout(() => setOn(false), ms)
      })
    },
  ]
}
