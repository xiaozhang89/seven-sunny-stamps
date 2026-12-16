import { useState, type KeyboardEvent } from 'react'
import { ink, lemon, paper, red } from './PrintSports'

function activate(e: KeyboardEvent<SVGGElement>, action: () => void) {
  if (e.key !== 'Enter' && e.key !== ' ') return
  e.preventDefault()
  if (!e.repeat) action()
}

// Tap either score page to count a friendly rally for both sides.
function ScorePage({right,points}: {right: boolean; points:number}) {
  return <g transform={right ? 'translate(39 -68)' : 'translate(-39 -68)'}>
    <g className={right ? 'score-page score-right' : 'score-page'}>
      <path d="M-31 0H31L33 59H-33Z" fill={right ? red : ink}/>
      <text x="0" y="46" textAnchor="middle" fill={paper} fontSize="48" fontWeight="bold" fontFamily="Georgia,serif">{points}</text>
    </g>
    <path d="M-20-7V6M20-7V6" stroke={ink} strokeWidth="5" strokeLinecap="round"/>
    <path d="M-20-6V4M20-6V4" stroke={paper} strokeWidth="2" strokeLinecap="round"/>
  </g>
}

export function MatchScore({portrait, onReveal}: {portrait: boolean; onReveal: () => void}) {
  const [flip, setFlip] = useState(0)
  const show = () => {setFlip(n => (n + 1) % 10); onReveal()}
  return <g transform={portrait ? 'translate(1072 636) scale(.9)' : 'translate(1410 568) scale(1.08)'}>
    <path d="M-79 -7L-176 17H-16L81 -2Z" fill="url(#pp-shade)" pointerEvents="none"/>
    <g className="tap match-score" tabIndex={0} role="button" aria-label={'记分牌，'+flip+' 比 '+flip+'，点击记一个来回'}
      onClick={show} onKeyDown={e=>activate(e,show)}>
      <rect x="-87" y="-92" width="174" height="104" fill="transparent"/>
      <path d="M-87-6L-74-71H74L81 0H-81Z" fill={ink}/>
      <path d="M-72-70H72L75-6H-75Z" fill={paper}/>
      <g key={flip} className={flip ? 'score-flip' : undefined}>
        <ScorePage right={false} points={flip}/><ScorePage right points={flip}/>
      </g>
      <circle cx="0" cy="-46" r="3" fill={ink}/><circle cx="0" cy="-30" r="3" fill={ink}/>
    </g>
  </g>
}

function BenchCup({second}: {second: boolean}) {
  return <g transform={second ? 'translate(24 -38)' : 'translate(-24 -38) scale(-1 1)'}>
    <path d="M15-27C35-32 33-12 15-11" fill="none" stroke={ink} strokeWidth="4"/>
    <path d="M-18-32H18L17-9Q16 0 7 0H-7Q-16 0-17-9Z" fill={second ? lemon : red} stroke={paper} strokeWidth="2"/>
    <ellipse cy="-32" rx="17" ry="3.5" fill={ink} stroke={paper} strokeWidth="2"/>
  </g>
}

export function SidelineBench({portrait, onReveal}: {portrait: boolean; onReveal: () => void}) {
  const [steam, setSteam] = useState(0)
  const show = () => {setSteam(n => n + 1); onReveal()}
  return <g transform={portrait ? 'translate(-8 0) scale(.81)' : 'translate(-18 0) scale(1.3)'}>
    <path d="M-60-30L-211 1H0L59-25Z" fill="url(#tn-shade)" pointerEvents="none"/>
    <g className="tap bench-pair" role="button" tabIndex={0} aria-label="场边的长椅"
      onClick={show} onKeyDown={e=>activate(e,show)}>
      <rect x="-71" y="-102" width="142" height="110" fill="transparent"/>
      <path d="M-56-33V0M45-33V0M-71-33H70" stroke={ink} strokeWidth="9"/>
      <BenchCup second={false}/><BenchCup second/>
      <g key={steam} fill="none" strokeLinecap="round" strokeWidth="3">
        <path className={steam ? 'steam-rest' : undefined} d="M-23-81q-6-6 0-13t0-13M23-81q-7-7 0-15t1-10" stroke={ink}/>
        {steam>0 && <path className="steam-heart" stroke={red} d="M-24-81C-33-88-8-92 0-98C-32-117-8-131 0-116C8-131 32-117 0-98C8-92 33-88 24-81"/>}
      </g>
    </g>
  </g>
}
