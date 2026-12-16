/** 把一串点连成平滑的闭合曲线（Catmull-Rom → 贝塞尔），手绘感的轮廓都靠它 */
export function smoothClosed(pts: [number, number][], tension = 1): string {
  const n = pts.length
  if (n < 3) return ''
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n]
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * tension
    const c1y = p1[1] + ((p2[1] - p0[1]) / 6) * tension
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * tension
    const c2y = p2[1] - ((p3[1] - p1[1]) / 6) * tension
    d += `C${f(c1x)},${f(c1y)} ${f(c2x)},${f(c2y)} ${f(p2[0])},${f(p2[1])}`
  }
  return d + 'Z'
}
export function smoothOpen(pts: [number, number][], tension = 1): string {
  const n = pts.length
  if (n < 2) return ''
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)]
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * tension
    const c1y = p1[1] + ((p2[1] - p0[1]) / 6) * tension
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * tension
    const c2y = p2[1] - ((p3[1] - p1[1]) / 6) * tension
    d += `C${f(c1x)},${f(c1y)} ${f(c2x)},${f(c2y)} ${f(p2[0])},${f(p2[1])}`
  }
  return d
}
export const f = (n: number) => (Math.round(n * 10) / 10).toString()

/** 两段骨骼的反向运动学：给定髋和脚的位置，求膝盖位置（骑车踩踏板用） */
export function ik2(hx: number, hy: number, tx: number, ty: number, l1: number, l2: number, bendDir = 1) {
  const dx = tx - hx, dy = ty - hy
  let d = Math.hypot(dx, dy)
  d = Math.min(d, l1 + l2 - 0.01)
  const a = Math.atan2(dy, dx)
  const cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)
  const ang = a - bendDir * Math.acos(Math.max(-1, Math.min(1, cosA)))
  return [hx + Math.cos(ang) * l1, hy + Math.sin(ang) * l1] as [number, number]
}

/** 简单透视相机：地面坐标 (x 左右, z 纵深, y 高度) → 屏幕坐标 */
export function makeCamera(cx: number, horizon: number, focal: number, camH: number, z0: number) {
  return (x: number, z: number, y = 0) => {
    const s = focal / (z + z0)
    return { x: cx + x * s, y: horizon + (camH - y) * s, s }
  }
}
