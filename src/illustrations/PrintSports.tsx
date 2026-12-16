import '../styles/print-sports.css'

export const ink='#0c3851', paper='#ffefd4', red='#e74223', lemon='#ffd610'

export function PrintDefs({prefix}:{prefix:string}) {
 return <defs>
   <pattern id={prefix+'-shade'} width="6.5" height="6.5" patternUnits="userSpaceOnUse" patternTransform="rotate(27)">
    <circle cx="3" cy="3" r="1.38" fill={ink}/>
   </pattern>
   <pattern id={prefix+'-mesh'} width="7" height="7" patternUnits="userSpaceOnUse">
    <path d="M0 7V0H7" stroke={paper} strokeWidth="1.5" fill="none"/>
   </pattern>
 </defs>
}

export function TennisBall({r=10,rot=0}:{r?:number;rot?:number}) {
 return <g transform={`rotate(${rot}) scale(${r/10})`}>
   <circle r="10" fill={lemon} stroke={ink} strokeWidth=".96"/>
   <path d="M-8.5-4.8Q-1.5 0-8.5 4.8M8.5-4.8Q1.5 0 8.5 4.8" fill="none" stroke={paper} strokeWidth="1.4"/>
 </g>
}

export function PrintedRacket() {
 return <g strokeLinejoin="round">
  <path d="M-21 31Q-1 69-2 73H2Q2 64 21 31" stroke={red} strokeWidth="5" fill="none"/>
  <ellipse rx="33" ry="43" fill={ink} stroke={paper} strokeWidth="9"/>
  <ellipse rx="32" ry="42" fill="url(#tn-mesh)"/>
  <ellipse rx="33" ry="43" stroke={red} strokeWidth="6" fill="none"/>
  <path d="M-6 66L6 66L8 112H-8Z" fill={paper} stroke={ink} strokeWidth="1.6"/>
  <path d="M-6 71H6M-7 106H7" stroke={red} strokeWidth="4"/>
  <path d="M-6 81L6 76M-6 90L6 85M-6 99L6 94" stroke={ink} strokeWidth="1.4"/>
 </g>
}

export function Paddle({back=false}:{back?:boolean}) {
 return <g>
  <path d="M-8 19Q-26 12-26-6C-26-40 26-41 26-6Q26 13 8 19L6 28H-6Z" fill={ink} stroke={paper} strokeWidth="2.5"/>
  <ellipse cy="-6" cx="-1" rx="25" ry="26.5" fill={back?lemon:red} stroke={back?ink:paper} strokeWidth={back?2.2:1.2}/>
  <path d="M-8 16L8 16 6 26 8 60H-8L-6 26Z" fill={paper} stroke={ink} strokeWidth="1"/>
  <path d="M-3 20H3L3 56H-3Z" fill={back?ink:red}/>
 </g>
}

export function PrintFawn({look=0,scale=1}:{look?:number;scale?:number}) {
 return <g transform={`scale(${scale})`}>
   <g stroke={paper} strokeWidth="4" strokeLinejoin="round" paintOrder="stroke" fill={ink}>
    <path d="M-24-53L-31-5L-26 0H-33L-36-54 M21-54L24-7L29-1H20L11-54Z"/>
    <path d="M-28-72Q-8-78 13-70L18-99 34-92Q37-55 22-48L12-6 17 0H7L7-44H-14L-15-8-10-2H-20L-22-43Q-42-50-34-66Q-44-70-40-80Z"/>
    <g style={{transform:'rotate('+look+'deg)',transformOrigin:'24px -87px',transition:'transform .3s'}}>
     <path d="M17-90Q10-94 12-108Q-3-110-4-124Q9-125 17-114Q36-124 41-110L54-105Q49-91 36-91L28-85Z"/>
     <path d="M21-113Q13-126 19-137M15-128L9-134M30-116Q39-132 34-140M36-130L44-134" stroke={ink} strokeLinecap="round" strokeWidth="4" fill="none"/>
     <circle cx="32" cy="-105" r="2.4" fill={paper} stroke="none"/>
     <path d="M20-85Q-2-96-21-86T-66-85L-59-79L-64-75Q-27-70-23-76T13-72L34-77L35-89Z" fill={red} strokeWidth="1.5"/>
    </g>
   </g>
   <path d="M-23-61h4m3-5h4m1 7h4" stroke={paper} strokeWidth="3"/>
 </g>
}

export function Cup({hot=false}:{hot?:boolean}) {
 return <g>
   <path d="M13-29Q37-33 26-15Q23-10 12-11" fill="none" stroke={ink} strokeWidth="5"/>
   <path d="M-19-34H18V-12Q18 0 6 0H-8Q-19 0-19-12Z" fill={red} stroke={paper} strokeWidth="2.5"/>
   <ellipse cy="-34" rx="17" ry="3.5" fill={ink} stroke={paper} strokeWidth="2"/>
   <path className={hot?'mug-pop':''} d={hot?'M-9-45C-27-63 14-68-4-87M5-46C-3-54 20-64 9-73':'M-2-44C-14-54 9-59 3-68'} stroke={ink} fill="none" strokeWidth="3"/>
 </g>
}

export function CourtSnowman({x,y,scale,racket,onTap}:{x:number;y:number;scale:number;racket:boolean;onTap:()=>void}){
 return <g transform={`translate(${x} ${y}) scale(${scale})`} className="tap" tabIndex={0} role="button" aria-label="雪人" onClick={onTap} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')onTap()}}>
   <rect x="-40" y="-69" width="80" height="86" fill="transparent"/>
   <path d="M12 0H-84L-8-7Z" fill={ink}/>
   <path d="M-27-38L-11-21M10-20L27-35" strokeWidth="3.5" stroke={ink} fill="none"/>
   <circle cy="-16" r="16" fill={paper} stroke={ink} strokeWidth="2.2"/>
   <circle cy="-41" r="11.8" fill={paper} stroke={ink} strokeWidth="2.2"/>
   <path d="M-13-44L-10-49Q-2-66 11-53L15-48Z" fill={ink}/>
   <circle cx="3" cy="-58" r="4.5" fill={red}/>
   <circle cx="4" cy="-42" r="1.85" fill={ink}/>
   <path d="M9-42L23-39 9-37ZM-11-35L12-32V-26L-10-28L-27-18L-35-20Z" fill={red}/>
   {racket&&<g transform="translate(43,-52) rotate(32) scale(.29)"><PrintedRacket/></g>}
 </g>
}
export function NetSock({scale}:{scale:number}){
 return <g transform={`translate(7 1) rotate(-9) scale(${scale})`}>
   <path d="M-9 -8Q8-24 9-2" strokeWidth="2" stroke={ink} fill="none"/>
   <path d="M1 0H19V19Q43 27 28 36L7 31Q0 28 1 20Z" fill={red}/>
   <path d="M0-3H21V5H0Z" fill={ink}/>
 </g>
}
