// The visible triangles and the walking surface share this elevation grid.
export const center = 456, summit = 98, start = 350, end = 112
export const marketZ = end-17
export const left = center-128, north = 0, step = 2, cols = 129, rows = 184
const clamp = v => Math.max(0, Math.min(1,v))
function smooth(v) {
  const a = clamp(v)
  return a*a*(3-2*a)
}
export function trail(z) {
  // Round off the hairpins while keeping the crossings nearly straight.
  const t = clamp((start-z)/(start-end))
  const wave = Math.asin(.965*Math.sin(8*Math.PI*t))/Math.asin(.965)
  return center + 31*wave*smooth(t/.12)*smooth((1-t)/.12)
}
export function spread(z) {
  return Math.min(2.25,Math.hypot(1,(trail(z+1)-trail(z-1))*.39))
}
function height(x,z) {
  const u = x-center
  const edge = smooth((128-Math.abs(u))/35)*smooth((z-north)/40)*smooth((366-z)/37)
  const ridge = (a,b,h,grade) => h-grade*Math.hypot(u-a,(z-b)*.89)
  const mass = Math.max(0, ridge(-22,42,143,1.14), ridge(47,75,128,1.05),
    ridge(-75,193,99,1.08), ridge(74,235,84,1.13), ridge(0,137,89,.44),
    ridge(-43,267,62,.91),ridge(42,295,46,.86))
  const crags = 5*Math.sin(u*.16+Math.sin(z*.06)*2)+3*Math.cos(z*.22+u*.27)
    + 1.5*Math.sin(z*.54-u*.55)+.87*Math.sin(u*19.1+z*7.3)
  const rock = edge*Math.max(0,mass+crags)
  const flat = smooth((z-end+53)/17)*smooth((34-Math.abs(u))/5)*smooth((end+16-z)/16)
  const grade = summit*clamp((start-z)/(start-end))
  const path = 1-smooth((Math.abs(x-trail(z))-11)/22)
  const plateau = rock+(summit-rock)*flat
  return plateau+(grade-plateau)*path*smooth((z-end+30)/20)
}
const grid = Float32Array.from({length:cols*rows},(_,i)=>height(left+i%cols*step,north+Math.floor(i/cols)*step))
export function elevation(x,z) {
  const u=(x-left)/step, v=(z-north)/step
  if (u<0 || v<0 || u>=cols-1 || v>=rows-1) return 0
  const i=Math.floor(v)*cols+Math.floor(u), a=u%1, b=v%1
  return a+b<=1 ? grid[i]*(1-a-b)+grid[i+1]*a+grid[i+cols]*b
    : grid[i+cols+1]*(a+b-1)+grid[i+1]*(1-b)+grid[i+cols]*(1-a)
}

export const shops = [
  {x:-16,name:'TCS',paint:0xa13133,offer:'3.5 LPA'},
  {x:0,name:'Infosys',paint:0x176097,offer:'6 LPA'},
  {x:16,name:'Capgemini',paint:0x127974,offer:'9 LPA'},
]
export function counterAt(p) {
  if (Math.abs(p.y-summit)>.45 || p.z<marketZ-10 || p.z>marketZ-6.4) return
  return shops.find(shop=>Math.abs(p.x-center-shop.x)<5.4)
}
