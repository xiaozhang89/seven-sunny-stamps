import { memo, type ReactNode } from 'react'
import { C, INK } from './defs'
import { f } from '../utils/geom'

/** 网球拍：椭圆拍框、真实的横竖网线、V 形拍喉、缠绕手胶 */
export const TennisRacket = memo(function TennisRacket({ color = C.berry, strings = '#f6efdc', grip = '#FFF8EB', sw = 1 }: { color?: string; strings?: string; grip?: string; sw?: number }) {
  const rx = 27, ry = 35
  const lines: string[] = []
  for (let x = -24; x <= 24; x += 6) {
    const h = ry * Math.sqrt(1 - (x / rx) ** 2)
    lines.push(`M${x},${f(-h)}V${f(h)}`)
  }
  for (let y = -30; y <= 30; y += 6) {
    const w = rx * Math.sqrt(1 - (y / ry) ** 2)
    lines.push(`M${f(-w)},${y}H${f(w)}`)
  }
  return (
    <g>
      <path d={lines.join('')} stroke={strings} strokeWidth={0.9 * sw} opacity={0.95} />
      <path d="M-10,36 Q-4,47 -4.5,62 M10,36 Q4,47 4.5,62" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <path d="M-10,36 Q-4,47 -4.5,62 M10,36 Q4,47 4.5,62" fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" />
      <ellipse rx={31} ry={39} fill="none" stroke={INK} strokeWidth={9.4} />
      <ellipse rx={31} ry={39} fill="none" stroke={color} strokeWidth={6} />
      <ellipse rx={31} ry={39} fill="none" stroke="#fff" strokeWidth={1.4} strokeDasharray="20 140" strokeDashoffset={-30} opacity={0.45} />
      <rect x={-6} y={60} width={12} height={54} rx={4} fill={grip} stroke={INK} strokeWidth={2} />
      <path d="M-6,68 L6,63 M-6,76 L6,71 M-6,84 L6,79 M-6,92 L6,87 M-6,100 L6,95 M-6,108 L6,103" stroke="#d8c9ad" strokeWidth={1.6} />
      <rect x={-7} y={110} width={14} height={6} rx={2.5} fill={color} stroke={INK} strokeWidth={1.6} />
    </g>
  )
})

/** 网球：黄绿色，带两道弧形球缝 */
export const TennisBall = memo(function TennisBall({ r = 10, rot = 0 }: { r?: number; rot?: number }) {
  const s = (k: number) => f(k * r)
  return (
    <g>
      <circle r={r} fill="url(#tennis-ball)" stroke={INK} strokeWidth={Math.max(1, r * 0.12)} />
      <g transform={`rotate(${rot})`}>
        <path
          d={`M${s(-0.56)},${s(-0.83)} C${s(-0.05)},${s(-0.4)} ${s(-0.05)},${s(0.4)} ${s(-0.56)},${s(0.83)} M${s(0.56)},${s(-0.83)} C${s(0.05)},${s(-0.4)} ${s(0.05)},${s(0.4)} ${s(0.56)},${s(0.83)}`}
          fill="none" stroke="#fbfbf0" strokeWidth={Math.max(1, r * 0.14)} strokeLinecap="round"
        />
      </g>
    </g>
  )
})

/** 乒乓球拍：红色胶皮正面、黑色胶皮从边缘露出、木质柄 */
export const PingPongPaddle = memo(function PingPongPaddle({ face = 'red' }: { face?: 'red' | 'black' }) {
  const front = face === 'red' ? '#c8443f' : '#2b2526'
  const back = face === 'red' ? '#2b2526' : '#c8443f'
  return (
    <g>
      <path d="M-7,18 L-7.5,50 Q-8.5,62 0,62 Q8.5,62 7.5,50 L7,18Z" fill="#d2a873" stroke={INK} strokeWidth={2} />
      <path d="M-2.5,20 L-3,60 M2.5,20 L3,60" stroke="#a97d4c" strokeWidth={1.4} opacity={0.8} />
      <ellipse cx={2} cy={2} rx={24} ry={26} fill={back} stroke={INK} strokeWidth={2} />
      <ellipse rx={24} ry={26} fill={front} stroke={INK} strokeWidth={2} />
      <path d="M-7,20 Q0,15 7,20 L5,25 Q0,23 -5,25Z" fill="#d2a873" stroke={INK} strokeWidth={1.4} />
      <ellipse cx={-8} cy={-10} rx={8} ry={5} fill="#fff" opacity={0.18} transform="rotate(-30 -8 -10)" />
    </g>
  )
})

export const PingPongBall = memo(function PingPongBall({ r = 6, color }: { r?: number; color?: string }) {
  return <circle r={r} fill={color ?? 'url(#pp-ball)'} stroke={INK} strokeWidth={Math.max(0.8, r * 0.16)} />
})

/** 自行车几何（单位与驯鹿一致） */
export const BIKE = {
  R: 30,
  rear: [-52, -30] as [number, number],
  front: [52, -30] as [number, number],
  bb: [-4, -24] as [number, number],
  crank: 12,
  saddle: [-20, -70] as [number, number],
  grip: [21, -90] as [number, number],
  bell: [28, -88] as [number, number],
}
export function pedals(crankDeg: number) {
  const a = (crankDeg * Math.PI) / 180
  const [bx, by] = BIKE.bb
  return {
    near: [bx + Math.cos(a) * BIKE.crank, by + Math.sin(a) * BIKE.crank] as [number, number],
    far: [bx - Math.cos(a) * BIKE.crank, by - Math.sin(a) * BIKE.crank] as [number, number],
  }
}

function Wheel({ cx, cy, angle }: { cx: number; cy: number; angle: number }) {
  const R = BIKE.R
  const spokes: string[] = []
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    const a2 = a + (i % 2 ? 0.35 : -0.35)
    spokes.push(`M${f(Math.cos(a) * 3.5)},${f(Math.sin(a) * 3.5)}L${f(Math.cos(a2) * (R - 5))},${f(Math.sin(a2) * (R - 5))}`)
  }
  return (
    <g transform={`translate(${cx},${cy})`}>
      <circle r={R - 2.6} fill="none" stroke="#2d2a2b" strokeWidth={5.2} />
      <circle r={R - 2.6} fill="none" stroke="#4a4446" strokeWidth={1.2} strokeDasharray="2 3" opacity={0.6} />
      <circle r={R - 5.6} fill="none" stroke="#c9ced3" strokeWidth={1.8} />
      <g transform={`rotate(${f(angle)})`}>
        <path d={spokes.join('')} stroke="#c9ced3" strokeWidth={0.85} />
        <circle r={R - 5.6} fill="none" stroke="#e8ecef" strokeWidth={0.8} strokeDasharray="3 12" />
      </g>
      <circle r={4.2} fill="#9aa1a8" stroke={INK} strokeWidth={1.3} />
    </g>
  )
}

const tube = (d: string, color: string, w = 4.6) => (
  <>
    <path d={d} fill="none" stroke={INK} strokeWidth={w + 2.6} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </>
)

/**
 * 侧视自行车：正确的菱形车架、前叉、车把、车座、链轮、曲柄和踏板，16 根辐条。
 * 车轮转动角度和曲柄角度由外部传入（骑行时与前进距离联动）。
 */
export const Bicycle = memo(function Bicycle({
  wheelAngle = 0, crankAngle = 30, frame = C.berry, decoration = 'none', basket = false, behind, front, onBell, bellRing = false,
}: {
  wheelAngle?: number; crankAngle?: number; frame?: string; decoration?: 'none' | 'wreath' | 'garland'; basket?: boolean
  behind?: ReactNode; front?: ReactNode; onBell?: () => void; bellRing?: boolean
}) {
  const { rear, front: fr, bb, saddle } = BIKE
  const p = pedals(crankAngle)
  const crankLine = (pt: [number, number], near: boolean) => (
    <g>
      <path d={`M${bb[0]},${bb[1]}L${f(pt[0])},${f(pt[1])}`} stroke={INK} strokeWidth={near ? 5 : 4} strokeLinecap="round" />
      <path d={`M${bb[0]},${bb[1]}L${f(pt[0])},${f(pt[1])}`} stroke={near ? '#b9bfc5' : '#8d949b'} strokeWidth={near ? 2.6 : 2} strokeLinecap="round" />
      <rect x={pt[0] - 6} y={pt[1] - 2} width={12} height={4} rx={1.2} fill={near ? '#3a3536' : '#2a2627'} />
    </g>
  )
  return (
    <g>
      {crankLine(p.far, false)}
      {behind}
      <Wheel cx={rear[0]} cy={rear[1]} angle={wheelAngle} />
      <Wheel cx={fr[0]} cy={fr[1]} angle={wheelAngle} />
      {/* 挡泥板 */}
      <path d={`M${rear[0] - 33},${rear[1] + 4} A34,34 0 0 1 ${rear[0] + 22},${rear[1] - 26}`} fill="none" stroke={C.cream} strokeWidth={3.4} strokeLinecap="round" />
      <path d={`M${fr[0] - 24},${fr[1] - 24} A34,34 0 0 1 ${fr[0] + 33},${fr[1] + 2}`} fill="none" stroke={C.cream} strokeWidth={3.4} strokeLinecap="round" />
      {/* 链条 */}
      <path d={`M${bb[0]},${bb[1] - 8.5}L${rear[0]},${rear[1] - 4.6}M${bb[0]},${bb[1] + 8.5}L${rear[0]},${rear[1] + 4.6}`} stroke="#5c5759" strokeWidth={1.8} strokeDasharray="2 1.4" />
      <circle cx={rear[0]} cy={rear[1]} r={5} fill="none" stroke="#7d7779" strokeWidth={2} />
      {/* 车架 */}
      {tube(`M${rear[0]},${rear[1]}L${bb[0]},${bb[1]}`, frame, 3.6)}
      {tube(`M${rear[0]},${rear[1]}L-17,-58`, frame, 3.6)}
      {tube(`M${bb[0]},${bb[1]}L-18,-64`, frame)}
      {tube(`M${bb[0]},${bb[1]}L33,-56`, frame, 5)}
      {tube(`M-17,-60L30,-66`, frame)}
      {tube(`M34,-55 Q42,-42 ${fr[0]},${fr[1]}`, '#d9dde0', 3.6)}
      {tube(`M30,-71L34,-54`, frame, 6)}
      {/* 车把 */}
      {tube(`M30,-71 L31,-80 Q33,-88 26,-90 L20,-90`, '#c9ced3', 3)}
      <path d="M24,-90 L16,-90" stroke="#3b2f2a" strokeWidth={6} strokeLinecap="round" />
      {/* 车座 */}
      {tube(`M-18,-64 L-20,-68`, '#c9ced3', 3)}
      <path d={`M${saddle[0] - 14},${saddle[1] - 1} Q${saddle[0] - 6},${saddle[1] - 6} ${saddle[0] + 10},${saddle[1] - 2} Q${saddle[0] + 12},${saddle[1] + 2} ${saddle[0] + 4},${saddle[1] + 2} Q${saddle[0] - 8},${saddle[1] + 4} ${saddle[0] - 14},${saddle[1] - 1}Z`} fill="#6b4a35" stroke={INK} strokeWidth={1.8} />
      {/* 链轮 + 曲柄 */}
      <circle cx={bb[0]} cy={bb[1]} r={9.5} fill="#9aa1a8" stroke={INK} strokeWidth={1.6} />
      <circle cx={bb[0]} cy={bb[1]} r={6.5} fill="none" stroke="#6f767c" strokeWidth={1.2} strokeDasharray="2 2" />
      {/* 装饰 */}
      {decoration === 'garland' && (
        <g>
          {Array.from({ length: 7 }, (_, i) => {
            const t = i / 6
            const x = -15 + t * 43, y = -60.5 - t * 5.5
            return (
              <g key={i}>
                <path d={`M${x - 4},${y} q4,-5 8,0 q-4,5 -8,0Z`} fill={C.pine} stroke="#1f3a2f" strokeWidth={0.8} />
                <circle cx={x + 2} cy={y + 3} r={1.8} fill={i % 2 ? C.honey : C.berry} className="twinkle-fast" style={{ animationDelay: `${i * 0.3}s` }} />
              </g>
            )
          })}
        </g>
      )}
      {basket && (
        <g>
          {tube('M33,-62 L60,-62 L58,-48', '#c9ced3', 2.4)}
          <path d="M38,-82 L72,-82 L68,-60 L42,-60Z" fill="#c9965e" stroke={INK} strokeWidth={2} />
          <path d="M40,-75 H70 M41,-68 H69 M46,-82 L47,-60 M54,-82 L54,-60 M62,-82 L61,-60" stroke="#a87742" strokeWidth={1.3} />
          {/* 篮子里的小礼物 */}
          <rect x={46} y={-96} width={16} height={14} rx={1.5} fill={C.berry} stroke={INK} strokeWidth={1.5} />
          <path d="M54,-96 V-82 M46,-89 H62" stroke={C.cream} strokeWidth={2} />
          <path d="M54,-96 q-6,-6 -7,0 q3,2 7,0 q6,-6 7,0 q-3,2 -7,0" fill="none" stroke={C.honey} strokeWidth={1.6} />
          <path d="M64,-92 q4,-10 8,-2 q-4,4 -8,2Z" fill={C.pine} stroke={INK} strokeWidth={1} />
        </g>
      )}
      {decoration === 'wreath' && (
        <g transform="translate(55,-66)">
          <circle r={11} fill="none" stroke="#2a5141" strokeWidth={6.5} />
          <circle r={11} fill="none" stroke="#3f7059" strokeWidth={3.2} strokeDasharray="3 3" />
          <circle cx={-6} cy={8} r={2.2} fill={C.berry} />
          <circle cx={-2} cy={10} r={2.2} fill={C.berry} />
          <path d="M-2,-12 q-7,-6 -8,1 q4,2 8,-1 q7,-6 8,1 q-4,2 -8,-1 l-3,8 M-2,-12 l3,8" fill={C.berry} stroke={INK} strokeWidth={1} />
        </g>
      )}
      {/* 车铃 */}
      <g
        transform={`translate(${BIKE.bell[0]},${BIKE.bell[1]})`}
        className={onBell ? 'tap' : undefined}
        onClick={onBell ? (e) => { e.stopPropagation(); onBell() } : undefined}
        role={onBell ? 'button' : undefined}
        aria-label={onBell ? '车铃' : undefined}
      >
        {onBell && <circle r={22} fill="transparent" />}
        <g className={bellRing ? 'bell-ring' : undefined}>
          <path d="M-5,0 Q-5,-7 0,-7 Q5,-7 5,0Z" fill={C.honey} stroke={INK} strokeWidth={1.3} />
          <circle cx={0} cy={-8} r={1.4} fill={C.honeyDeep} />
        </g>
      </g>
      {crankLine(p.near, true)}
      {front}
    </g>
  )
})
