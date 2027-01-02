import * as T from 'three'
import { marketZ, spread, shops, center, summit, start, end, left, north, step, cols, rows, elevation, trail } from './trek.js'

function slopes(scene,rand) {
  const xyz=[], colors=[]
  const color=new T.Color()
  function face(a,b,c) {
    const x=(a[0]+b[0]+c[0])/3, z=(a[2]+b[2]+c[2])/3, h=(a[1]+b[1]+c[1])/3
    if (h===0) return
    const slope=Math.hypot(b[1]-a[1],c[1]-a[1])/step
    const snow = h>43+7*Math.sin(x*.15+z*.11)+rand()*4 && slope<1.15+(h-45)*.018
    const tint = snow ? 0xe7f4ff : slope>.77 || h>43 ? 0x465364 : h>24 ? 0x617461 : 0x57733f
    color.setHex(tint).multiplyScalar(.83+rand()*.23)
    xyz.push(...a,...b,...c)
    for(let i=0;i<3;i++) colors.push(color.r,color.g,color.b)
  }
  const point=(x,z)=>[x,elevation(x,z)-.025,z]
  for(let j=0;j<rows-1;j++) for(let i=0;i<cols-1;i++){
    const x=left+i*step,z=north+j*step
    const a=point(x,z),b=point(x,z+step),c=point(x+step,z),d=point(x+step,z+step)
    if (Math.max(a[1],b[1],c[1],d[1])<=0) continue
    face(a,b,c)
    face(d,c,b)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}))
  mesh.receiveShadow=true
  scene.add(mesh)
}

export function buildMountain(scene,g) {
  const {frame,box,post,solid,sign}=g
  let seed=921
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  slopes(scene,rand)
  const fir=new T.ConeGeometry(.5,1,8), stone=new T.DodecahedronGeometry(.5,0)
  const timber=0x75452e, charcoal=0x253740, cream=0xffe2a6, ice=0xe9f6ff
  for(let i=0;i<560;i++){
    const x=center+(rand()-.5)*210, z=45+rand()*310, y=elevation(x,z)
    if(y<.2 || Math.abs(trail(z)-x)<13 || (z<end+15 && z>end-50 && Math.abs(x-center)<36)) continue
    const h=4+rand()*10
    if(y>62 || rand()<.3) {
      box(x,y-1,z,h*.58,h*.48,h*.6,y>55?ice:0x687684,null,stone,rand())
      continue
    }
    post(x,y+h*.15-1,z,.33,h*.46+2,timber)
    for(let j=0;j<3;j++){
      const w=h*(.4-j*.072)
      box(x,y+h*(.4+j*.18),z,w,h*.49,w,[0x163831,0x1c493e,0x285a4a][j],null,fir)
      if(y>36) box(x,y+h*(.49+j*.18),z,w*.72,h*.34,w*.72,ice,null,fir)
    }
  }
  // Follow the slope with a continuous ribbon of inset stone pavers and dark edging.
  const paving=[], shades=[]
  const strip=(a,b,c,d,tint)=>{
    const color=new T.Color(tint)
    paving.push(...a,...b,...c,...c,...b,...d)
    for(let i=0;i<6;i++) shades.push(color.r,color.g,color.b)
  }
  const vertex=(z,offset,h)=>{
    const x=trail(z)+offset*spread(z)
    return [x,elevation(x,z)+h,z]
  }
  for(let z=end-4;z<start+21;z+=.5){
    const shade=rand()<.5 ? 0x856c59 : 0x927a66
    for(const [a,b,h,tint] of [[-3.1,-2.78,.13,0x6a5244],[-2.78,2.78,.075,shade],[2.78,3.1,.13,0x6a5244]]){
      strip(vertex(z,a,h),vertex(z+.5,a,h),vertex(z,b,h),vertex(z+.5,b,h),tint)
    }
    for(const x of [-3.1,-2.78,2.78,3.1]){
      strip(vertex(z,x,.13),vertex(z+.5,x,.13),vertex(z,x,-.1),vertex(z+.5,x,-.1),0x654d3d)
    }
  }
  const pathGeo=new T.BufferGeometry()
  pathGeo.setAttribute('position',new T.Float32BufferAttribute(paving,3))
  pathGeo.setAttribute('color',new T.Float32BufferAttribute(shades,3))
  pathGeo.computeVertexNormals()
  const walkway=new T.Mesh(pathGeo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))
  walkway.receiveShadow=true
  scene.add(walkway)
  function lamp(x,y,z) {
    post(x,y+.87,z,.18,2.1,charcoal)
    post(x,y+1.96,z,.55,.12,timber)
    box(x,y+2.25,z,.37,.5,.37,cream,null,undefined,0,'daylight')
    box(x,y+2.65,z,.84,.38,.84,charcoal,null,fir)
  }
  for(let z=start;z>end;z-=5)
    for(const k of [-1,1]){
      const x=trail(z)+k*3.85*spread(z)
      lamp(x,elevation(x,z),z)
    }
  frame(center,357,0,()=>{
    for(const k of [-1,1]){
      box(k*3.7,2.55,0,.42,5.1,.5,timber)
      solid(k*3.7,0,.48,.55,5)
      box(k*3.7,.43,0,.88,.86,.84,charcoal)
    }
    box(0,5,0,8.9,.35,1.4,timber)
    box(0,5.23,0,9.3,.16,1.6,charcoal)
    sign('SUMMIT TRAIL',0,4.23,.28,6.82,1.17,'#17453e','#ffe5aa')
    solid(0,0,8.8,1.45,5.4,3.66)
  })
  // A pair of suspended red cabins marks the western ridge.
  const line=[[-16,10,355],[-38,55,299],[-43,82,240],[-45,110,175],[-41,126,119]]
  for(let i=0;i<line.length;i++){
    const [u,y,z]=line[i], x=center+u
    const bottom=elevation(x,z)-1
    post(x,(bottom+y)/2,z,.52,y-bottom,charcoal)
    box(x,y,z,5,.38,.5,charcoal)
    if(!i) continue
    const [v,h,s]=line[i-1]
    for(const side of [-1,1]){
      const a=new T.Vector3(x+side*2,y,z), b=new T.Vector3(center+v+side*2,h,s)
      const cable=new T.Mesh(new T.CylinderGeometry(.046,.046,a.distanceTo(b),5),new T.MeshBasicMaterial({color:0x24303a}))
      cable.position.lerpVectors(a,b,.5)
      cable.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize())
      scene.add(cable)
      if(side!==(i%2?1:-1)) continue
      const p=a.lerp(b,.48)
      frame(p.x,p.z,0,()=>{
        post(0,p.y-.82,0,.16,1.64,charcoal)
        for(const j of [0,1]) box(0,p.y-1.66-j*2.02,0,3,.42+j*.5,3,0xbd2927)
        box(0,p.y-2.52,0,2.86,1.55,2.86,0x224359)
        for(const k of [-1,1]) for(const l of [-1,1]) box(k*1.38,p.y-2.52,l*1.38,.18,1.6,.18,0xb82e25)
      })
    }
  }
  frame(center,marketZ,0,()=>{
    const y=summit
    box(0,y-.15,0,54,.4,33,0xc3b399)
    for(let i=-8;i<=8;i++) box(i*3,y+.062,0,.04,.035,33,0x9f917f)
    for(let i=-5;i<=5;i++) box(0,y+.062,i*3,54,.035,.04,0x9f917f)
    for(const k of [-1,1]){
      for(let i=0;i<5;i++) lamp(k*25,y,14-i*7)
      for(let i=0;i<4;i++) lamp(k*(6+i*5),y,15)
    }
    for(const {x,name,paint,offer} of shops){
      frame(x,-10,0,()=>{
        box(0,y+2.4,-3.6,12,4.8,.35,timber)
        solid(0,-3.6,12,.35,y+4.8)
        for(const k of [-1,1]){
          box(k*5.82,y+2.4,0,.38,4.8,7.5,timber)
          solid(k*5.82,0,.38,7.5,y+4.8)
          box(k*3.23,y+5.36,0,6.97,.46,9.3,paint,null,undefined,-k*.29)
          box(k*3.23,y+5.65,0,6.97,.2,9.3,ice,null,undefined,-k*.29)
          box(k*4.9,y+2.4,3.5,.39,4.8,.39,timber)
          for(let j=0;j<6;j++) box(k*(j+.5)*.97,y+4.43,3.78,.96,Math.max(.24,3.6-j*.56),.16,timber)
        }
        solid(0,0,12,8,y+6.6,y+4.4)
        sign(name,0,y+4.17,4.06,9.5,1.55,'#'+paint.toString(16),'white')
        sign(offer,0,y+2.84,4.06,5.8,1.2,'#382524','#ffe2a2')
        box(0,y+.74,-.67,10,1.48,1.33,timber)
        solid(0,-.67,10,1.33,y+1.48)
        box(0,y+1.51,-.67,10.5,.15,1.58,0xe9bd81)
        for(let i=-3;i<=3;i++) post(i,y+1.82,-.47,.34,.45,i%2?cream:paint)
        for(let k of [-1,1]) box(k*3.3,y+3.14,1,.48,.61,.48,cream,null,undefined,0,'daylight')
      })
    }
    monument(g, y)
  })
}

function monument({box,frame,post,solid,sign},y) {
  const bronze=0xac7041, gold=0xe6b36b, shadow=0x603e2b, patina=0x694432
  const ball=new T.SphereGeometry(.5,20,14)
  const ring=new T.TorusGeometry(.42,.055,7,24)
  frame(0,6,0,()=>{
    for (const [h,w,d,c] of [[.28,7,.56,0x35404b],[.72,6,.35,0x737678],[1.81,5,1.9,0x333e47],[2.84,5.5,.22,gold]]) {
      box(0,y+h,0,w,d,w,c)
    }
    sign('NARENDRA MODI',0,y+1.86,2.52,4.56,.78,'#251e19','#ffd482')
    solid(0,0,6.6,6.6,y+12.7)
    function oval(x,h,z,w,d,b,c,angle=0) {
      box(x,y+h,z,w,d,b,c,null,ball,angle)
    }
    for(const k of [-1,1]) {
      oval(k*.64,3.21,.3,.99,.61,1.83,shadow)
      oval(k*.64,4.81,0,.96,3.48,1.13,bronze)
    }
    box(0,y+6.55,0,3.29,2.82,1.91,bronze,null,new T.CylinderGeometry(.41,.54,1,24))
    oval(0,8,0,3.61,3.39,2.14,patina)
    post(0,y+9.43,0,1.74,.58,bronze)
    for(let j=0;j<5;j++) oval(0,9-j*.51,1.06,.13,.13,.13,gold)
    for(const k of [-1,1]) {
      oval(k*1.75,8,.06,1.04,2.92,1.32,bronze,k*.34)
      oval(k*1.23,7.45,1.07,1,2.72,1.06,bronze,k*.94)
      oval(k*.24,8.57,1.65,.5,1.72,.92,gold,k*.16)
      for(let j=0;j<4;j++) oval(k*.17,9.14,1.48+j*.19,.27,1.17-j*.07,.22,gold,-k*.08)
    }
    oval(0,10.93,0,2.42,2.79,2.36,bronze)
    oval(0,11.66,-.22,2.57,1.86,2.25,0xeac88e)
    oval(0,10.18,.51,2.1,2.02,1.58,gold)
    for(const k of [-1,1]){
      oval(k*1.19,10.83,.02,.37,.74,.44,bronze)
      oval(k*1.04,11.47,.16,.42,1.18,.99,gold)
      oval(k*.5,11.37,1.03,.78,.15,.19,shadow,k*.13)
      oval(k*.49,11.12,1.09,.24,.13,.12,0x331e16)
      box(k*.52,y+11.1,1.18,1.04,.85,.86,shadow,null,ring)
      oval(k*.36,10.47,1.29,.91,.33,.32,0xd69658,-k*.24)
      for(let i=0;i<4;i++) oval(k*(.1+i*.22),9.72+i*.09,1.02-i*.045,.3,1.03,.42,gold,-k*.11)
    }
    box(0,y+11.12,1.21,.22,.075,.09,shadow)
    oval(0,10.83,1.15,.39,.67,.53,bronze)
    oval(0,10.27,1.31,.76,.1,.09,shadow)
  })
}
