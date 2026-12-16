import {gift} from '../config/gift'

const ink = '#19354b', paper = '#f7f1dc', yellow = '#f2d638', red = '#d8432f'

// One plate for both the full view and the keepsake under glass.
function Cottage({lit}: {lit:boolean}) {
  return <>
    <path fill={red} d="M137 319l-1-51h22l1 51z"/>
    <path fill={paper} d="M132 266q14-4 30 0l1 7h-31z"/>
    <path d="M98 337l85-83 80 85-1 92H98z" fill={red}/>
    <path d="M261 336l58-12-1 93-56 14z" fill={ink}/>
    <path d="M182 253l63-9 95 83-78 19z" fill={ink}/>
    <path d="M80 340l101-94 68-7 94 81-74 19-87-72-96 82z" fill={paper}/>
    <path d="M82 346l100-88 84 76 76-16-1 10-78 18-81-72-95 78z" fill={ink}/>
    <path d="M104 339l78-65 73 66-74-54z" fill={ink}/>
    <path fill={paper} d="M103 336l78-62 74 64-74-59z"/>
    <path d="M97 429h166l-2 6H95z" fill={ink}/>
    <g stroke={ink} strokeWidth="4" fill={lit?paper:yellow}>
      <path d="M115 353h52v43h-52z"/>
      <path d="M140 354v41m-24-20h50"/>
      <circle cx="182" cy="312" r="10"/>
      <path d="M182 303v19m-9-10h18" strokeWidth="2.5"/>
    </g>
    <g fill={yellow}><path d="M281 351l19-4v42l-19 5z"/><path d="M208 355h30v75h-30z"/></g>
    <path d="M290 348v47m-12-21 25-6" stroke={ink} strokeWidth="3"/>
    <path d="M196 346l45-1v85h-45z" fill={ink}/>
    <path d="M199 349h39v79h-39z" stroke={yellow} strokeWidth="1.7" fill="none"/>
    <circle fill={yellow} cx="231" cy="392" r="3.5"/>
    <path d="M187 431h63l8 7h-76z" fill={ink}/>
    <path d="M188 430h61" stroke={paper} strokeWidth="3"/>
    <path d="M102 429l9-29 3 18 8-6-1 13 22-3-10 8z" fill={paper}/>
  </>
}

function Bicycle() {
  return <g transform="translate(267 446) rotate(-5)" fill="none" stroke={ink} strokeWidth="2.7" strokeLinejoin="round" strokeLinecap="round">
    <circle cx="8" cy="8" r="17"/><circle cx="65" cy="8" r="17"/>
    <path d="M8 8L24-16 34 9 8 8M34 9Q53 1 56-14L65 8M56-14l-3-10 12-2m-40 10-3-7m-7 0h14" stroke={red} strokeWidth="3"/>
    <path d="M14-24h14m27-1 11-1M35 9l-3 8h-5"/>
    <circle cx="34" cy="9" r="4"/>
    <path d="M59-19l16-2-3 10-11 1z" fill={yellow} strokeWidth="1.5"/>
  </g>
}

export function NightScene({lit=false, framed=false}: {lit?:boolean;framed?:boolean}) {
  return <>
    <path d="M-2200-120H2600V900H-2200z" fill={ink}/>
    <circle cx="283" cy="201" r="48" fill={yellow}/>
    <g fill="none" stroke={paper} strokeWidth="3">
      <path d="M245 172Q278 171 289 248M311 162Q292 194 328 217" opacity=".86"/>
    </g>
    <g fill={paper}>
      {[[56,227],[205,175],[133,144],[92,304],[362,272],[166,213],[-114,218],[537,296],[482,153],[-205,318],[629,204],[-323,257],[789,251],[428,331],[18,339]].map(([x,y],i)=>
        <circle key={i} cx={x} cy={y} r={i%3?1.7:2.5}/>)}
      <path d="M150 254c-4-35-97-21-100-72 21 41 112 26 100 72z"/>
      <path d="M-2200 429Q-440 235 74 404C180 436 541 352 760 371Q1321 359 2600 438V900H-2200Z"/>
    </g>
    <path d="M-2200 418Q-255 311 96 425L-117 471-2200 500Z" fill={ink}/>
    <path d="M94 429L-175 508l436-77z" fill={ink}/>
    <g fill={yellow}>
      <path d="M117 431h22L-187 637H-359zM143 431h23L43 639h-187z"/>
    </g>
    <path d="M63 480l64-1-7 4-64 1zM132 479l10-1-3 5-11 1z" fill={paper}/>
    <Cottage lit={lit}/>
    <Bicycle/>
    <g stroke={ink} fill="none" strokeWidth="1.7">
      <path d="M344 466q66-4 149-21t242 1M345 470q81-5 158-21t251 6"/>
      <path d="M237 459l12 3m-1 10 14 2m5 15 15 1m1 10 16 4m9 16 16 2m6 13 18 4" strokeWidth="5" strokeLinecap="round"/>
    </g>
    {!framed&&<path d="M-2200 504Q-284 471 116 582C352 649 392 408 1118 498L2600 404V940H-2200Z" fill={ink}/>}
  </>
}

function SleepingFawn() {
  return <g transform="translate(102 316) scale(.77)">
    <path stroke={ink} strokeWidth="2" d="M3 43Q-3 24 9 15q0 10 10 12C39 3 93 2 104 45Q77 66 4 54Z" fill={paper}/>
    <path d="M74 34Q89 34 91 7l20 9 19 26q-8 10-30 7z" fill={paper} stroke={ink} strokeWidth="3"/>
    <path d="M97 11Q82-15 70-6q4 19 27 17M106 15q10-21 29-16-11 17-29 16" fill={paper}/>
    <path d="M99 6l-7-29m4 20-13-10m21 18 6-30m-3 16 12-11" fill="none" stroke={paper} strokeWidth="3.5" strokeLinecap="round"/>
    <path d="M100 29q4 7 11 1M28 50q8-19 24-15m-39 9q10-23 34-24" stroke={ink} strokeWidth="2.7" fill="none"/>
    <circle cx="129" cy="41" r="4" fill={ink}/>
    <path d="M87 13q-7 21 15 37l-14 3Q68 35 77 13zm-6 20-23 19h13l16-13Z" fill={red}/>
  </g>
}

// The same four inks used for the cottage. A second fold of peel opens on tap.
function RoastedPair({warm}:{warm:boolean}){
  return <g className={'roasted-pair'+(warm?' is-warm':'')} transform="translate(207 419) rotate(-6)">
    <path fill={ink} d="M-56-1L-109 24l93-1q52 1 70-21Z"/>
    <path fill={paper} stroke={ink} strokeWidth="2.2" d="M-60-3Q-55-22 2-22 56-22 60-3 57 17 6 21-48 23-60-3Z"/>
    <path fill="none" stroke={ink} strokeWidth="1.6" d="M-54-6C-49 18 44 17 53-3"/>
    <g transform="translate(-12 -13) rotate(-15)" stroke={ink} strokeLinejoin="round">
      <path d="M-39 3C-32-1-33-12-19-14-1-17 20-8 31-11L38-14Q35-9 36-5C26 14-8 12-26 8Q-35 5-39 3Z" fill={red} strokeWidth="2.3"/>
      <path d="M-33 2q12 4 23 3L23 2Q8 12-16 9l-13-2z" fill={ink}/>
      <path fill="none" strokeWidth="2" d="M-24-9l7 3m8-6 5 4M7-6l4 3m10-4 4 1M-18 0l3 2"/>
      <path stroke={paper} strokeWidth="1.8" d="M-13-9l4 1m6 2 2 1"/>
    </g>
    <g transform="translate(9 -6) rotate(4)" stroke={ink} strokeWidth="2.2" strokeLinejoin="round">
      <path d="M-38 2Q-28-14-6-13 10-15 24-12L39-11Q35-9 33-3 30 7 7 10-7 13-20 7L-31 4Z" fill={red}/>
      <path d="M-31 4C-16 6 8 12 28 3Q14 12-3 11-19 9-31 4Z" fill={ink}/>
      <g className="golden-centre">
        <path d="M-29 0Q-26-9-12-13l5 2 9-4 4 3 10-2 4 3 10-1Q19-1 11-1L5 2-8 0l-4 3Z" strokeWidth="1.4" fill={yellow}/>
        <path d="M-19-4l5-4m5 2 4-2m7 0 6-1" strokeWidth="1.9" stroke={paper}/>
      </g>
      <path d="M-15 4l3 2M6 6l5-1m11-5 3-2" fill="none" strokeWidth="1.7"/>
    </g>
    <g stroke={ink} fill="none" strokeWidth="2.1" strokeLinecap="round" className="yam-steam">
      <path d="M-15-34q-5-6 1-12t0-11"/>
      <path d="M-1-37q-6-7 1-15t0-13"/>
      <path d="M12-32q-5-6 1-12t0-9"/>
    </g>
  </g>
}

export function DeskScene({hot,warm}: {hot:boolean;warm:boolean}) {
  return <>
    <path fill={ink} d="M-2200-120H2600V900H-2200Z"/>
    <g fill={paper}>
      <path d="M-2200 379L2600 354V602L-2200 587Z"/>
      <path d="M35 173h125l15 130H17zM9 291h175v12H9z"/>
    </g>
    <path d="M44 161h107l8 12H38zM29 290l11-70h112l9 70z" fill={red}/>
    <path d="M42 291v-41q0-27 53-27 54 0 54 28v40z" fill={ink}/>
    <g style={{transformOrigin:'94px 288px',transform:hot?'scale(1.12,1.42)':'scale(1)',transition:'transform .4s'}}>
      <path fill={red} d="M65 284q-9-9-4-27 4 9 11 8-5-25 15-34-2 14 13 23l15-18q-2 14 9 24t-5 24z"/>
      <path className="flicker" fill={yellow} d="M74 282q-12-8-3-21l8 7q-1-13 13-24-4 16 12 22l9-13q8 23-8 29z"/>
    </g>
    <path d="M55 283h77m-67-9 59 13" stroke={paper} strokeWidth="3"/>
    <path d="M216 152H373V304H216z" fill={paper}/>
    <path d="M221 157h147v140H221z" fill={ink}/>
    <circle cx="320" cy="196" r="20" fill={yellow}/>
    <path fill={paper} d="M220 267q34-20 86-16 11 1 62-16v65H220zM220 225h150v4H220zm70-70h5v144h-5zM203 299h181v10H203z"/>
    <path fill={yellow} d="M215 309h158L128 586l-260-7z"/>
    <path d="M291 309h7L1 580H-9z" fill={paper}/>
    <path fill={red} d="M-2200 498L79 376 605 337 2600 376v279l-4800-20z"/>
    <path d="M-2200 629L-144 575 289 626 2600 462V900H-2200Z" fill={ink}/>
    <path d="M-263 497L121 377l176-12-295 164z" fill={yellow}/>
    <g transform="translate(12 6)"><SleepingFawn/></g>
    <g transform="translate(74,410) rotate(-5)">
      <path fill={ink} d="M-14 29L-94 62h85l40-30Z"/>
      <path d="M20-19C61-31 49 18 20 16" fill="none" stroke={paper} strokeWidth="7"/>
      <path d="M-32-22h61l-6 52h-48Z" fill={paper} stroke={ink} strokeWidth="2"/>
      <ellipse cy="-22" cx="-1" rx="30" ry="7" fill={ink} stroke={paper} strokeWidth="3"/>
      <path d="M-7-27h9v7h-9zm15-1 7 2-2 6-7-1z" fill={paper}/>
      <path d="M-15-39q-7-7 0-15t1-16m16 31q-9-8 0-17t0-18" fill="none" stroke={paper} strokeWidth="2.6" strokeLinecap="round"/>
    </g>
    <RoastedPair warm={warm}/>
    <g transform="translate(320,393)">
      <path fill={ink} d="M-18 32l-48 10h89l11-5-2-13h-57z"/>
      <circle r="36" fill={ink} stroke={paper} strokeWidth="2.4"/>
      <path d="M-33 9q8-1 19 1t46-2Q23 33 0 33T-33 9z" fill={paper}/>
      <path fill={red} d="M-12 11V-1L0-13 12 0v11z"/><path d="M-15 0 0-15 15 1" stroke={paper} strokeWidth="3" fill="none"/>
      <path fill={yellow} d="M-5 1h9v9h-9z"/><circle cx="13" cy="-20" r="5" fill={yellow}/>
      <path d="M-26-12Q-23-20-15-23" stroke={paper} strokeWidth="3" strokeLinecap="round"/>
    </g>
    <g transform="translate(204 524) rotate(-7)">
      <path fill={ink} d="M-114-56h231V65h-240Z"/>
      <path fill={paper} d="M-115-63h230V59h-230Z"/>
      <path d="M-115 55L-25-2M115 55L25-2M-114-59L-5 8q4 3 10 0l109-67" fill="none" stroke={ink} strokeWidth="1.8"/>
      <text textAnchor="middle" fill={ink} y="-27" fontSize={Math.min(25,180/(gift.recipientName.length+2))} fontWeight="600" fontFamily="var(--font-hand)">For {gift.recipientName}</text>
      <circle cy="9" r="18" fill={red}/>
      <path d="M-14-1q14-1 17 26M0-7q4 14 16 14" stroke={paper} strokeWidth="1.9" fill="none"/>
    </g>
  </>
}
