export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export const isTouch = () => typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0)

/** 粗略估计设备性能，用来决定雪花数量等可有可无的特效 */
export function guessQuality(): 'high' | 'mid' | 'low' {
  if (typeof navigator === 'undefined') return 'mid'
  const cores = navigator.hardwareConcurrency || 4
  const mem = (navigator as any).deviceMemory || 4
  const small = Math.min(window.innerWidth, window.innerHeight) < 500
  if (cores <= 4 || mem <= 2) return 'low'
  if (small || cores <= 6) return 'mid'
  return 'high'
}
