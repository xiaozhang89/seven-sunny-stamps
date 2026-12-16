import type { ReactNode } from 'react'
import { useOrientation, type Orientation } from '../utils/hooks'

/**
 * 场景画布：横屏、竖屏各有一个“安全区”（重要物体一定完整可见），
 * 安全区外的背景继续向四周延伸，所以任何屏幕比例都不会露边、也不会裁掉主角。
 */
export function World({ land, port, children, onClick, label }: { land: string; port: string; children: (o: Orientation) => ReactNode; onClick?: () => void; label: string }) {
  const o = useOrientation()
  return (
    <svg className="world" viewBox={o === 'portrait' ? port : land} preserveAspectRatio="xMidYMid meet" role="img" aria-label={label} onClick={onClick}>
      {children(o)}
    </svg>
  )
}
