import {flowerPetals,flowerStem} from '../utils/flower'

// The pressed flower lies over the edge of the paper stamp and lifts when touched.
export function Flower(){
  return <svg aria-hidden="true" viewBox="-32 -32 64 77" fill="currentColor">
    <path d={flowerStem} fill="currentColor" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round"/>
    {flowerPetals.map((petal,i)=><path key={i} d={petal} transform={'rotate('+60*i+')'}/>)}
    <circle r="6.5" fill="#f2d638"/>
  </svg>
}
