/** 可复现的伪随机数：同一个种子，每次画出来的树、雪都一样 */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
export const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)]
export const rand = (a: number, b: number) => a + Math.random() * (b - a)
