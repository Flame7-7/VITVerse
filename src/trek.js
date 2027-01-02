// The visible triangles and the walking surface share this elevation grid.
export const center = 456, summit = 62, start = 350, end = 230
export const left = center-128, north = 62, step = 2, cols = 129, rows = 153
const clamp = v => Math.max(0, Math.min(1,v))
function smooth(v) {
  const a = clamp(v)
  return a*a*(3-2*a)
}
export function trail(z) {
  const t = clamp((start-z)/(start-end))
  return center + 13*Math.sin(t*3*Math.PI)*Math.sin(t*Math.PI)
}
function height(x,z) {
  const u = x-center
  const edge = smooth((128-Math.abs(u))/35)*smooth((z-north)/40)*smooth((366-z)/37)
  const ridge = (a,b,h,grade) => h-grade*Math.hypot(u-a,(z-b)*.89)
  const mass = Math.max(0, ridge(-22,135,144,1.14), ridge(47,158,117,1.05),
    ridge(-75,193,99,1.08), ridge(74,235,84,1.13), ridge(0,202,84,.63),
    ridge(-43,267,62,.91),ridge(42,295,46,.86))
  const crags = 5*Math.sin(u*.16+Math.sin(z*.06)*2)+3*Math.cos(z*.22+u*.27)
    + 1.5*Math.sin(z*.54-u*.55)+.87*Math.sin(u*19.1+z*7.3)
  const rock = edge*Math.max(0,mass+crags)
  const flat = smooth((z-177)/17)*smooth((34-Math.abs(u))/5)*smooth((246-z)/16)
  const grade = summit*clamp((start-z)/(start-end))
  const path = 1-smooth((Math.abs(x-trail(z))-6)/14)
  const plateau = rock+(summit-rock)*flat
  return plateau+(grade-plateau)*path*smooth((z-200)/20)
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
  {x:-16,name:'TCS',paint:0xa13133,snack:'masala chai'},
  {x:0,name:'Infosys',paint:0x176097,snack:'coffee'},
  {x:16,name:'Capgemini',paint:0x127974,snack:'Maggi'},
]
export function counterAt(p) {
  if (Math.abs(p.y-summit)>.45 || p.z<203 || p.z>206.6) return
  return shops.find(shop=>Math.abs(p.x-center-shop.x)<5.4)
}
