// Use one small cut-paper design on the letter and its downloadable print.
export const flowerPetals=Array<string>(6).fill('M0-2Q-13-14-8-22C-3-30 8-28 9-20Q10-11 0-2Z')
export const flowerStem='M0 0Q-2 24 -20 37M-10 25Q4 7 18 16Q11 27 -10 25Z'
export function printFlower(ctx:CanvasRenderingContext2D, x:number, y:number){
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(-.27)
  ctx.scale(1.84,1.84)
  ctx.strokeStyle=ctx.fillStyle='#1d584e'
  ctx.lineWidth=2.7
  ctx.lineCap='round'
  ctx.stroke(new Path2D(flowerStem))
  ctx.fill(new Path2D(flowerStem))
  for(const petal of flowerPetals){ctx.fill(new Path2D(petal));ctx.rotate(Math.PI/3)}
  ctx.fillStyle='#e9bd28'
  ctx.beginPath();ctx.arc(0,0,6.5,0,2*Math.PI);ctx.fill()
  ctx.restore()
}
