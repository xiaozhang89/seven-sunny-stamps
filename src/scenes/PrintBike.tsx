import { ik2 } from '../utils/geom'
import { BIKE, pedals } from '../illustrations/sports'

const ink = '#19354b', paper = '#F7F1DC', red = '#d8432f', yellow = '#f2d638'
type Pt = [number, number]
function Leg({ foot: [x, y], near }: { foot: Pt, near?: boolean }) {
  const [kx, ky] = ik2(-18, -75, x - 3, y - 4, 36, 34)
  const d = 'M-18 -75L' + kx + ' ' + ky + 'L' + (x - 3) + ' ' + (y - 4)
  return <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    {near && <path d={d} stroke={paper} strokeWidth="10.5"/>}
    <path d={d} stroke={ink} strokeWidth={near ? 8 : 6.7}/>
    <path d={'M-18 -75L'+kx+' '+ky} stroke={ink} strokeWidth="11"/>
    <path d={'M' + (x-5) + ' ' + (y-6) + 'l10 3v2h-10Z'} fill={ink}/>
    <path d={'M-4 -24L' + x + ' ' + y + 'm-6 0h12'} stroke={ink} strokeWidth="2.5" />
  </g>
}
function Wheel({ x, angle }: { x: number; angle: number }) {
  return <g transform={`translate(${x} -30) rotate(${angle})`}>
    <circle r={28.2} stroke={ink} strokeWidth={3.6} fill={paper} />
    {[0,30,60,90,120,150].map(a=><path key={a} d="M0 -27V27" stroke={ink} strokeWidth=".72" transform={`rotate(${a})`}/>)}
    <circle r="2.8" />
    <path stroke={ink} strokeWidth="1.5" d="M24 0h3"/>
  </g>
}

export function PrintBike({wheel,crank,lookBack,blink,bell}:{
  wheel:number;crank:number;lookBack:boolean;blink:boolean;bell:number
}){
  const feet=pedals(crank)
  const wind = Math.sin(wheel * Math.PI / 225)
  return <g fill={ink}>
    <path d="M51 0L-93 11L-153 9L-49 -1L-56 2L-112 8Z" opacity=".96"/>
    <Wheel x={BIKE.rear[0]} angle={wheel}/>
    <Wheel x={BIKE.front[0]} angle={wheel}/>
    <Leg foot={feet.far}/>
    <g stroke={ink} fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-52 -30L-16 -58L-4 -24L-52 -30ZM-4 -24L34 -62L-16 -58L-21 -70M52 -30Q45 -32 33 -63L28 -86L21 -90L29 -91" strokeWidth="3.7"/>
      <path d="M-51 -33L-5 -31A7 7 0 1 1 -6 -17L-53 -27Z" strokeWidth="1.5"/>
      <path d="M-31 -70Q-23 -68 -11 -70" strokeWidth="5"/>
      <circle cx="-4" cy="-24" r="7.2" strokeWidth="2.6"/>
    </g>
    {/* A note in the front basket. */}
    <g transform="translate(40 -90) rotate(-10)">
      <path d="M0 0H25V17H0Z" fill={paper} stroke={ink} strokeWidth="1.4"/>
      <path d="M0 0L13 10L25 0" stroke={red} strokeWidth="1.7" fill="none"/>
    </g>
    <path d="M32 -80L75 -84L70 -65L38 -64Z"/>
    <path d="M42 -77L44 -68M49 -78L50 -68M56 -78V-68M63 -79L62 -68M70 -79L68 -69" stroke={paper} strokeWidth="1.4"/>
    <path d="M27 -89A5.5 5.5 0 0 1 38 -89Z" fill={yellow} stroke={ink} strokeWidth="1.8"/>
    {bell>0 && <g key={bell} transform="translate(33 -100)"><path className="spark-up" d="M5 1l7 -6M8 5l10 -2M0 -2l3 -8" stroke={red} strokeWidth="2.7"/></g>}
    {/* The red scarf lifts a little as the wheel turns. */}
    <g transform={`rotate(${4*wind} 7 -114)`}>
      <path fill={red} d="M12 -113C-15 -104 -32 -132 -63 -123S-95 -117 -124 -124L-117 -114L-124 -110C-101 -99 -83 -110 -61 -112S-27 -99 8 -103Z"/>
      <path fill={red} d="M6 -110C-28 -102 -44 -112 -72 -98L-88 -94L-85 -88C-64 -87 -64 -101 -37 -100Q-10 -97 6 -103Z"/>
    </g>
    <path d="M-26 -79Q-41 -82 -41 -95Q-28 -93 -26 -79Z" />
    <path d="M-31 -76Q-31 -97 -2 -113L13 -108Q14 -90 0 -81Q-9 -75 -9 -68Q-24 -65 -31 -76Z"/>
    <Leg foot={feet.near} near/>
    <path d="M0 -102Q-13 -80 -17 -80Q-21 -78 -26 -80L-22 -89Q-11 -108 -2 -112Z"/>
    <path d="M-2 -101L7 -87L22 -90" fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round" strokeWidth="7.2"/>
    <path d="M6 -106L11 -124" stroke={ink} strokeWidth="13" />
    <g transform={`translate(12 -127) scale(${lookBack ? -1 : 1} 1)`}>
      {/* Antlers, a large cut-paper ear and swept-back muzzle. */}
      <path d="M-5 -8Q-19 -14 -21 -27L-20 -36M-19 -21Q-31 -24 -31 -32M-14 -15Q-12 -18 -12 -24M6 -10Q1 -19 3 -30L7 -40M3 -25Q-5 -31 -4 -37M4 -17Q12 -23 13 -30" stroke={ink} strokeWidth="3.9" strokeLinecap="round" fill="none"/>
      <path d="M-7 -5Q-24 -23 -39 -14Q-28 3 -8 0Z" />
      <path d="M-12 -5Q-28 -15 -34 -13Q-25 -9 -12 -5Z" fill={paper}/>
      <path d="M-11 3Q-14 -14 0 -16Q12 -18 19 -4Q22 -1 31 -3Q36 -4 35 2Q34 13 10 14Q-7 17 -11 3Z"/>
      <circle cx={32} cy={-1} r="4.1" />
      {blink ? <path d="M8 0h5" stroke={paper} strokeWidth="1.4"/> : <circle cx={11} cy={-2} r="2" fill={paper}/>}
      <path d="M21 6Q25 9 30 6" stroke={paper} fill="none" strokeWidth="1.2"/>
    </g>
    <path d="M-5 -117Q7 -109 19 -113L17 -104Q-2 -100 -9 -108Z" fill={red}/>
  </g>
}
