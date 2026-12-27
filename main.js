import * as T from 'three'
import Peer from 'peerjs'
const $=id=>document.getElementById(id),dlg=document.querySelector('dialog'),scene=new T.Scene(),cam=new T.PerspectiveCamera(59,1,.1,380),r=new T.WebGLRenderer({antialias:true})
document.body.append(r.domElement)
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setPixelRatio(Math.min(devicePixelRatio,1.6));r.setSize(innerWidth,innerHeight)};onresize()
scene.background=new T.Color(0xaeddfc);scene.fog=new T.FogExp2(0xd1e6ee,.0054)

const sky=document.createElement('canvas');sky.width=2;sky.height=512
const skyCtx=sky.getContext('2d'),blue=skyCtx.createLinearGradient(0,0,0,512)
blue.addColorStop(0,'#2777ca');blue.addColorStop(.43,'#90d1fc');blue.addColorStop(.68,'#deeff9');blue.addColorStop(1,'#f3e7ce')
skyCtx.fillStyle=blue;skyCtx.fillRect(0,0,2,512)
scene.background=new T.CanvasTexture(sky);scene.background.colorSpace=T.SRGBColorSpace
scene.add(new T.HemisphereLight(0xfffbff,0xeadcd0,1.57))
const sun=new T.DirectionalLight(0xffedd2,2.15);scene.add(sun,sun.target)
const fill=new T.DirectionalLight(0xffefda,.85);fill.position.set(3,6,4);scene.add(fill)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-64,right:64,top:64,bottom:-64,near:.5,far:310})
sun.shadow.normalBias=.038;sun.shadow.bias=-.00015;r.shadowMap.autoUpdate=false
const cube=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(.54,1),pole=new T.CylinderGeometry(.5,.5,1,12),parts=new Map(),dummy=new T.Object3D(),walls=[],tables=[]
const routes=[];let seed=7180
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const pi=Math.PI,sin=Math.sin,cos=Math.cos,scale=.7,cream=0xffe4b2,white=0xfff9ea,slate=0x98a0ac,rose=0xd38b72,ink=0x223042,glass=0x264661,gold=0xf7b226,green=0x57883c
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
const textures={}
function surface(name){
 if(!textures[name]){
 let m=new T.TextureLoader().load(name+'.jpg')
 m.wrapS=m.wrapT=T.RepeatWrapping;m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;textures[name]=m
 }
 return textures[name]
}
function radial(color){
 let a=document.createElement('canvas');a.width=a.height=128;let c=a.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,color);g.addColorStop(.34,color+'88');g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(0,0,128,128);return new T.CanvasTexture(a)
}
const shade=radial('#000000'),glow=radial('#ffffff')
let env,night=false
new RGBELoader().load('kloofendal_48d_partly_cloudy_puresky.hdr',m=>{
 m.mapping=T.EquirectangularReflectionMapping;env=m;if(!night)scene.background=m;scene.environment=m;scene.backgroundIntensity=.55
})
const canopy=new T.PlaneGeometry(1,1)
const leafCanvas=document.createElement('canvas');leafCanvas.width=leafCanvas.height=512
const branch=leafCanvas.getContext('2d')
for(let i=0;i<2800;i++){
 let a=random()*pi*2,rad=Math.sqrt(random())*(188+25*sin(a*5)+15*cos(a*9))
 let x=256+rad*cos(a),y=256+rad*sin(a)
 let l=31+random()*31+(256-y)*.06
 branch.fillStyle='hsl('+(78+random()*25)+',43%,'+l+'%)';branch.beginPath();branch.ellipse(x,y,5+random()*12,4+random()*5,random()*pi,0,pi*2);branch.fill()
}
const foliage=new T.CanvasTexture(leafCanvas);foliage.colorSpace=T.SRGBColorSpace
function materialFor(type){
 if(type==='leaf')return new T.MeshLambertMaterial({map:foliage,alphaTest:.48,side:T.DoubleSide})
 if(type==='glass')return new T.MeshStandardMaterial({metalness:.56,roughness:.17,envMapIntensity:1.3})
 if(type==='wood')return new T.MeshStandardMaterial({map:surface('wood_floor_deck'),roughness:.65,color:new T.Color(1.12,1.72,2.3)})
 if(type==='road')return new T.MeshStandardMaterial({map:surface('asphalt_02'),roughness:.94,color:new T.Color(4,4,4)})
 if(type==='wall')return new T.MeshLambertMaterial({map:surface('plastered_wall_02'),color:new T.Color(1.6,1.6,1.6)})
 return new T.MeshLambertMaterial()
}
function makeTree(x,z,s){
 post(x,2.16*s,z,.39*s,4.32*s,0x614637)
 for(let n=0;n<10;n++){
 let a=n*2.4,k=n<7?1.75*s:.74*s,h=(4.35+random()*1.6+(n>6?1.3:0))*s
 frame(x,z,a,()=>{
 box(.78*s,3.69*s,0,.17*s,3*s,.17*s,0x5b4333,null,pole,-.7)
 for(let j=0;j<3;j++)frame(k,0,j*1.047,()=>box(0,h,0,4.1*s,3.92*s,1,n<7?0xbac49e:0xe1edbb,null,canopy,random()*.5))
 })
 }
}


let ox=0,oz=0,angle=0
function world(x,z){return [ox+x*cos(angle)+z*sin(angle),oz+z*cos(angle)-x*sin(angle)]}
function frame(x,z,a,build){let saved=[ox,oz,angle];[ox,oz]=world(x,z);angle+=a;build();[ox,oz,angle]=saved}
function at(x,z,a,build){frame(x*scale,z*scale,a,build)}
function solid(x,z,w,d){walls.push([...world(x,z),w/2,d/2,cos(angle),sin(angle)])}
function box(x,y,z,w,h,d,c,g,geo=cube,roll=0){
 if(g){let m=new T.Mesh(cube,new T.MeshLambertMaterial({color:c}));m.scale.set(w,h,d);m.position.set(x,y,z);g.add(m);return m}
 let type=geo===canopy?'leaf':c===glass||c===0x526476||c===0x243648?'glass':c===0x838277?'road':[0x824934,0xd99b5e,0x9e5c30,0xb47040,0xac6738].includes(c)?'wood':geo===cube&&h>1.6&&Math.max(w,d)>1.8?'wall':'plain'
 let [u,v]=world(x,z),k=type+geo.id+':'+Math.floor(u/85)+':'+Math.floor(v/85)
 if(!parts.has(k))parts.set(k,{geo,type,list:[]})
 dummy.position.set(u,y,v);dummy.rotation.set(0,angle,roll,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix()
 parts.get(k).list.push([dummy.matrix.clone(),c])
}
function post(x,y,z,w,h,c){box(x,y,z,w,h,w,c,null,pole)}
function sign(str,x,y,z,w,h,bg='#172f4a',fg='white',font='Arial'){
 let a=document.createElement('canvas');a.width=ox>1050?384:768;a.height=Math.round(a.width*h/w);let c=a.getContext('2d');c.scale(a.width/768,1)
 if(bg){c.fillStyle=bg;c.fillRect(0,0,768,a.height)}
 c.font='bold '+a.height*.77+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;c.fillText(str,384,a.height*.54,720)
 let tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:!bg,alphaTest:.15}))
 let [u,v]=world(x,z);m.position.set(u,y,v);m.rotation.y=angle;scene.add(m)
}
function ground(x,z,w,d,color,y=.01,mode='sand'){
 let a=document.createElement('canvas');a.width=a.height=256;let c=a.getContext('2d')
 c.fillStyle=color;c.fillRect(0,0,256,256)
 for(let i=0;i<4800;i++){c.fillStyle=random()>.5?'#ffffff1c':'#36191012';c.fillRect(random()*256,random()*256,random()*4,random()*3)}
 if(mode==='brick'){c.strokeStyle='#5e4c3935';for(let j=0;j<16;j++)for(let i=-1;i<8;i++)c.strokeRect(i*32+(j%2)*16,j*16,32,16)}
 let t=new T.CanvasTexture(a);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(w/7,d/7);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 let field=['#97b565','#98b96a','#89ac54','#97ae57'].includes(color),hall=ox>1100&&mode!=='cement',pavers=mode==='brick'
 let tile=surface(mode==='walk'?'floor_tiles_06':field?'aerial_grass_rock':hall?'floor_tiles_06':'concrete_floor_02').clone()
 tile.needsUpdate=true;tile.repeat.set(w/(field?18:10),d/(field?18:10));tile.wrapS=tile.wrapT=T.RepeatWrapping
 let m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map:mode==='parquet'?surface('wood_floor_deck'):pavers?t:tile,color:pavers?0xffffff:field?new T.Color(color).multiplyScalar(1.68):hall?0xffe0b4:new T.Color(color).multiplyScalar(1.3),roughness:hall?.48:.9,envMapIntensity:.29}));let [u,v]=world(x,z);m.rotation.order='YXZ';m.rotation.y=angle;m.rotation.x=-pi/2;m.position.set(u,y,v);m.receiveShadow=true;scene.add(m)
}
ground(360,300,1650,1450,'#97b565',-.05)
at(115,157,-2.9,()=>ground(0,0,90,91,'#bfa889',.001))
function tree(x,z,s=1){makeTree(x,z,s)}
function hedge(x,z,w,d,h=.85){
 box(x,h/2,z,w,h,d,0x427339);box(x,h,z,w+.04,.18,d+.03,0x709b35)
}
function garden(x,z,w){
 box(x,.11,z,w,.23,2,0xd3c8ad);hedge(x,z,w-.27,1.7,.68)
 for(let i=0;i<w;i+=.45)box(x-w/2+i+.18,.93,z+random()-.5,.35,.34,.35,random()>.5?0xf98151:0xffbbcc,null,leaf)
}
function road(points,width=8,trees=true){
 routes.push(points);for(let i=1;i<points.length;i++){
 let [a,b]=points[i-1],[x,z]=points[i],len=Math.hypot(x-a,z-b)*scale
 at((a+x)/2,(b+z)/2,Math.atan2(x-a,z-b),()=>{
 box(0,.024,0,width,.052,len+.4,0x838277)
 for(let k of [-1,1]){
 box(k*(width/2+1),.03,0,2,.08,len+.4,0xd7c7ac)
 let n=Math.ceil(len/1.6)
 for(let j=0;j<n;j++)box(k*width/2,.145,(j+.5)*len/n-len/2,.32,.26,len/n,j%2?0xffbf23:0x292d34)
 if(trees&&x!==1086)for(let j=5;j<len-2;j+=10)tree(k*(width/2+3.3),j-len/2,.82+random()*.45)
 }
 for(let j=7;j<len;j+=22){post(width/2+.5,3,j-len/2,.13,6,ink);box(width/2-.22,6,j-len/2,1.6,.18,.38,ink);box(width/2-.6,5.88,j-len/2,.77,.12,.36,white)}
 })
 }
}
road([[43,5],[56,152],[66,228],[81,327],[15,338],[20,571]],8,false)
road([[20,571],[145,594],[244,573],[500,546],[690,561],[865,559],[1086,576]])
road([[500,546],[500,627],[655,629],[715,668],[859,676],[1086,688]],7,false)
road([[865,559],[859,676],[852,789],[1115,805],[1086,576]],6,false)
road([[500,627],[500,787],[652,787],[852,763]],5,false)
road([[81,327],[167,313]],6,false)
road([[72,298],[99,291],[203,265]],6,false)
for(let i=0;i<85;i++){let x=random()*840;tree(x,-10-random()*30,1.6);tree(x,645+random()*25,1.5)}
for(let i=0;i<44;i++)tree(-55-random()*30,i*15,1.6)

function table(x,z){
 tables.push(world(x,z));box(x,.6,z,.32,1.2,.32,ink);box(x,1.2,z,2.8,.18,2.8,0xba642f)
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)box(x+i*.4,1.31,z+j*.4,.4,.05,.4,(i+j)%2?cream:ink)
 for(let k of [-1,1]){box(x,.6,z+k*2,3,.27,.6,0xb3562a);for(let a of [-1,1])box(x+a,.3,z+k*2,.18,.6,.29,ink)}
}

// Academic wings and open reception hall
const facadeColors=[cream,slate,rose,cream,rose,slate]
function wing(w,levels,d=11,style='academic'){
 let H=levels*3.55,hostel=style==='hostel',n=Math.round(w/(hostel?3.6:3.1))
 solid(0,-d/2,w,d)
 box(0,H/2,-d/2,w,H,d,hostel?0xc0c9ce:cream)
 box(0,H,-d/2,w+.55,.35,d+.55,white)
 for(let side of [1,-1])frame(0,side===1?0:-d,side===1?0:pi,()=>{
 for(let j=0;j<levels;j++)for(let i=0;i<n;i++){
 let step=w/n,x=(i+.5)*step-w/2,y=(j+.5)*3.55
 let c=hostel?0xd1d4d6:style==='pixel'?(Math.abs(x)<6||i===0||i===n-1?0x164b9a:(j+Math.floor(i/2)*2)%6<2?0xf4c535:(i+j)%3?0x434954:0xeae7df):style==='stripe'||i<2||i>=n-2?[rose,cream,slate][j%3]:facadeColors[(j*2+i+Math.floor(i/3))%6]
 box(x,y,.08,step,3.55,.18,c)
 let a=hostel?1.33:step*.56
 box(x,y,.185,a,1.72,.09,0x39393a)
 box(x,y-.07,.24,a-.2,1.51,.05,random()>.62?0x526476:0x243648)
 box(x,y,.29,.078,1.56,.06,white)
 box(x,y+.39,.29,a,.066,.06,white)
 for(let k of [-1,1])box(x+k*(a*.47),y,.33,.07,1.71,.11,0x524d4c)
 if(!hostel&&i%3===0){box(x,y-.53,.52,a,.042,.048,ink);for(let f of [-1,0,1])box(x+f*a*.44,y-.69,.52,.035,.36,.04,ink)}
 box(x,y-.87,.33,a+.1,.12,.36,white)
 if(!hostel){box(x,y+.97,.43,a+.36,.2,.6,cream);box(x-a/2,y,.34,.16,1.86,.33,cream)}
 }
 })
 for(let k of [-1,1]){box(k*w/2,H/2,0,.4,H,.6,white);for(let j=0;j<levels;j++)box(k*(w/2+.06),(j+.5)*3.55,-d/2,.18,3.55,d,hostel?0x9aaeba:[rose,cream,slate][j%3])}
}
function reception(){
 ground(0,-5,14,15,'#e1c69c',.08,'pave')
 box(0,3.5,-10,14,7,.55,0x9e5c30);solid(0,-10,14,.5)
 for(let k of [-1,1])for(let i=0;i<6;i++)for(let j=0;j<18;j++)box(k*(3.7+i*.39),j*.38+.4,-9.69,.37,.36,.12,[0xd06531,0xa5351d,0xe8af44,0x604133,0x435860,0xe6c394][Math.floor(random()*6)])
 sign('V I T',.65,4.6,-9.66,3,1.5,null,'#ffefbe','Georgia')
 sign('B H O P A L',.65,3.65,-9.66,3,.5,null,'#ffefbe','Georgia')
 post(-1.77,1,-7,.47,1.8,cream)
 box(0,.73,-6,7,1.4,1.5,0xb79c7e);box(0,1.46,-6,7.5,.28,1.86,white);solid(0,-6,7.4,1.8)
 for(let i=-1;i<=1;i++)box(i*3.7,6.9,-3,1.8,.1,1.1,white)
}
function academic(id){
 let main=id===1,n=main?6:5,H=3.55*n
 for(let k of [-1,1]){
 frame(k*21.5,2.83,-k*.18,()=>{wing(31,n,13)
 for(let j=0;j<n;j++){
 let x=k*12.15
 box(x,j*3.55+1.77,.69,6.72,3.55,.63,[rose,slate,cream][j%3])
 for(let u=-1;u<=1;u++){
 box(x+u*1.96,j*3.55+1.91,1.036,1.15,1.52,.11,0x253141)
 box(x+u*1.96,j*3.55+1.91,1.11,.06,1.52,.06,0xa4a5a0)
 }
}
for(let u of [8.75,15.38])box(k*u,H/2,.67,.86,H+.4,1.18,white)
garden(0,2,28)
 for(let i=-12;i<=12;i+=6){post(i,1.7,2,.18,2.5,0x8b612c);box(i,2.8,2,1.85,2.9,1.85,green,null,leaf)}
 })
 frame(k*31,-21,k*pi/2,()=>wing(32,n,9,'stripe'))
 }
 frame(0,-33,pi,()=>{
 wing(main?60:55,n,9,'stripe')
 if(!main)return
 // Faceted bend in the striped stairwell wall.
 const r=7.4
 for(let i=0;i<=9;i++){
 let a=(i-9)*pi/18
 frame(-22.6+r*sin(a),-5.55+r*cos(a),a,()=>{
 for(let j=0;j<8;j++)box(0,1.34+j*2.69,0,1.36,2.69,.42,[rose,cream,slate,cream][j%4])
 if(i%3===0)box(0,11,.29,.43,22,.51,slate)
 })
 }
 for(let j=0;j<8;j++)box(-14,1.34+j*2.69,1.21,17.6,2.69,1.72,[rose,cream,slate,cream][j%4])
 for(let x=-22.6;x<-4;x+=4.3)box(x,11,2.2,.54,22,.75,0x7c8798)
 solid(-12,1.24,21,2.48);solid(12,.89,28,1.78);box(-3.4,12,1,3.7,24,2.85,slate)
 for(let x=-1;x<=30;x+=3.1)box(x,10.9,.91,.93,21.8,1.66,cream)
 garden(-13,3.7,21);garden(15,3,24)
 for(let i=6;i<29;i+=6)tree(i,4.3,.91)

})
 ground(0,7,79,19,'#c9b89e',.054,'pave')
 if(!main){
 ground(0,9,19,19,'#bfbaa2',.066,'brick')
 for(let k of [-1,1]){
 ground(4.5*k,9,1.14,19,'#ce826f',.074,'brick')
 box(k*2.15,3.5,-4.87,4,7,.5,0xf9ebcb)
 for(let y of [1.58,5.19]){
 box(k*2.15,y,-4.55,2.84,2.39,.24,0x111b22)
 for(let i=-1;i<=1;i++)box(k*2.15+i*.92,y,-4.39,.075,2.39,.095,ink)
 }
 for(let i of [0,4.27])box(k*i,3.45,-3.47,.85,6.9,2.7,white)
 for(let z of [0,4,8]){
 box(k*2.63,6.664,z,.84,.09,.84,slate);box(k*2.63,6.599,z,.67,.08,.67,white)
 post(k*5.73,.55,z,.98,1,white)
 for(let j=0;j<4;j++)box(k*5.73,1.61+j*.85,z,1.23-j*.24,1.86,1.23-j*.24,0x275529,null,leaf)
 }
 }
}
 box(0,(H+8)/2,-5,13,H-6,12,white)
 box(0,(H+7)/2,1.15,10,H-7,.4,0x0d1927)
 for(let j=1;j<=4;j++)box(0,7+j*2.75,1.4,10,.1,.18,0x42596c)
 for(let k of [-1,1]){
 box(k*5.73,H/2,1.55,1.46,H+1.4,1.1,white);solid(k*5.73,1.55,1.46,1)
 box(k*1.63,(H+7)/2,1.53,.44,H-7,.6,white)
 box(k*4.5,3.5,7.8,1.04,7,1.04,white);solid(k*4.5,7.8,.78,.78)
 }
 box(0,7,4,14,.62,10,white);box(0,H+.72,-4,14,.48,13,white)
 
 if(main){
 for(let k of [-1,1]){
 frame(k*33,22,.12*k,()=>{
 for(let i=-4;i<=4;i+=2) {
 box(i,.51,0,.76,.75,1.95,ink);box(i,.91,.24,.8,.23,1.1,0x503e33)
 for(let j of [-1,1]){box(i,.36,j*.86,.33,.68,.69,0x273047,null,leaf);post(i+j*.29,1.18,.68,.07,.52,ink)}
 box(i,1.4,.68,.95,.09,.1,ink)
 }
 })
 for(let j=0;j<5;j++)tree(k*(39+random()*2),j*4+6,.9+random()*.48)
 }
 for(let i=-2;i<=2;i++){
 let color=[0x455270,0xe7e5e2,0xc8d3d4,0xc84232,0xf4f3f2][i+2]
 frame(-47,26+4*i,-1.4,()=>{
 box(0,.87,0,2.5,1.05,5,color);box(0,1.72,-.2,2.3,.85,2.98,0x293846);box(0,2.18,-.2,2.34,.16,3.08,color)
 for(let k of [-1,1]){box(.8*k,1,2.53,.57,.34,.1,white);box(1.14*k,1.72,0,.14,.85,.17,color)
 for(let l of [-1,1])box(k*1.22,.5,1.57*l,.44,1.12,1.15,0x22272e,null,leaf)}
 })
 }
 
 for(let x of [-3,0,3])post(x,H+1.5,1,.11,1.5,ink)
 sign('V I T',0,H+2.48,1.2,10,3.9,null,'#fffdfa','Georgia')
 reception()
 }else{box(0,3.55,-6,13,7,1,glass);solid(0,-6,13,1)}
 sign('ACADEMIC BLOCK '+id,0,7.04,9.03,8,.62,'#fdf3db','#253855')
}
at(139,215,-2.90,()=>academic(1))
at(584,665,pi-.08,()=>academic(2))

for(let i=0;i<9;i++){at(93+i*6,336-i*.86,0,()=>tree(0,0,.83+random()*.38))}
at(66,283,1.39,()=>{
 ground(0,9,34,15,'#c7b094',.093,'pave')
 for(let k of [-1,1]){box(k*8,2,-3,16,4,7,cream);solid(k*8,-3,16,7);box(k*8,2,.6,12,2.4,.25,ink);box(k*8,1,.94,13,1.1,.64,rose)
 sign(k===1?'MAYURI':'UNDER BELLY',k*8,5,6.12,12,1.55,k===1?'#186449':'#992e1e');table(k*6,11)}
 box(0,4.1,2,33,.25,8,0xbd432d)
 for(let x=-15;x<=15;x+=5)post(x,2,5,.18,4,ink)
})
function modern(w,h,d){
 solid(0,0,w,d);box(0,h/2,0,w,h,d,0x99b1c4);box(0,h,0,w+.65,.37,d+.65,white)
 for(let j=0;j<4;j++)frame(0,0,j*pi/2,()=>{
 let a=j%2?d:w,b=j%2?w:d
 box(0,h/2,b/2,a,h,.2,glass)
 for(let i=-a/2;i<=a/2;i+=1.5)box(i,h/2,b/2+.12,.08,h,.11,0x8baab3)
 for(let i=0;i<h;i+=1.8)box(0,i,b/2+.12,a,.1,.1,0x6991a3)
 for(let k of [-1,1])box(k*(a/2-1.2),h/2,b/2+.18,2.45,h,.35,white)
 })
}
at(21,222,1.36,()=>{modern(12,13,28);sign('ARCHITECTURE',0,3,14.49,10,1)})
at(10,154,1.62,()=>{
 ground(0,0,65,63,'#c7c8be',.019,'pave')
 for(let k of [-1,1]){
 frame(k*18,0,0,()=>modern(22,13,15))
 if(k===-1)frame(0,k*17,0,()=>modern(16,13,18))
 box(k*6.85,6.25,0,.3,12.5,13,k===1?0x10763a:0x185ea3)
 for(let z of [-6,5])post(k*5.7,5,z,.5,10,white)
 }
 box(0,10,0,15,.6,14,white);box(0,5.3,0,15,.33,4,white)
 for(let x=-6;x<=6;x+=1.5){post(x,6,2,.08,1.4,ink);box(x,6,2,1.9,.08,.1,ink,null,cube,.7)}
 box(0,6.7,2,14,.1,.12,ink);sign('LAB COMPLEX',0,10,7.36,11,1.6)
})

function shelter(x,z,n){
 frame(x,z,0,()=>{
 for(let j=0;j<=n;j++)for(let k of [-1,1])post(k*1.8,1.7,j*5,.13,3.4,0x137565)
 for(let k of [-1,1])box(k,3.67,n*2.5,2.28,.15,n*5+.65,0xb2372a,null,cube,-k*.26)
 box(0,.03,n*2.5,4,.24,n*5,0xc5bba9)
 })
}
at(18,413,.04,()=>{shelter(-6,-46,8);shelter(-6,13,10);for(let i=-43;i<54;i+=9)tree(7,i,1.15)})
at(19,521,.04,()=>{
 shelter(-7,-18,8)
 for(let k of [-1,1]){
 box(8,.05,5+k*14,26,.1,3,0x7eabbd)
 box(6,1,5+k*14,.28,.28,24,0xb63a2c)
 for(let i=-5;i<17;i+=3)post(6,.59,5+k*14+i,.12,1,0x963c2d)
 }
 for(let i=0;i<5;i++)tree(12,-14+i*7,1.3)
})
at(-12,419,pi/2,()=>{
 for(let k of [-1,1]){if(k===-1){frame(k*18,-5,0,()=>modern(15,8,33));box(k*18,4,11.9,15,8,.6,0xedeada)}hedge(k*9,0,1,23)}
 frame(0,-18,0,()=>modern(23,8,9))
 box(0,4,-13.16,22,8,.62,white);sign('MULTIPURPOSE HALL',0,5,-12.8,12,1)
 
 frame(18,-3,0,()=>{
 ground(0,0,17,32,'#ceb086',.104,'parquet')
 for(let k of [-1,1]){
 box(k*8.5,5,0,.5,10,32,cream);solid(k*8.5,0,.5,32)
 for(let i=-14;i<=14;i+=4)box(k*8.2,2.2,i,.3,3.6,2.4,glass)
 if(k===1){for(let u of [-1,1]){box(5.5*u,5,16,6,10,.4,white);solid(5.5*u,16,6,.4)}box(0,7.5,16,5,5,.4,white)}else{box(0,5,-16,17,10,.4,white);solid(0,-16,17,.4)}
 box(0,3.4,k*13,.15,1.8,.17,ink)
 box(0,3.6,k*13,2,1.35,.15,white);box(0,3.1,k*12.4,.8,.1,.8,rose);box(0,3.6,k*13.12,2.2,1.55,.1,ink)
 box(0,.126,k*12,13,.02,.1,white);box(k*6.5,.126,0,.1,.02,24,white)
 post(k*6,1.6,0,.2,3.2,0xb23f2a)
 }
 for(let k of [-1,1]){
 box(k*6,.39,0,.97,.59,1.27,ink)
 for(let j of [-1,1])box(k*6,.19,j*.57,.81,.19,.2,slate)
 for(let i=-14;i<15;i+=4)for(let j of [-1,1])box(k*7.97,2.32,i+j*.86,.17,3.89,.97,0x242431)
 for(let j of [3,8.9])box(0,.14,k*j,13,.026,.068,0xffcd44)
 for(let i=-1;i<=1;i++)box(i*.68,6.62,k*13,.08,5.62,.08,0xedb324)
 }
 for(let j=-15;j<=15;j+=3)for(let i=-8;i<=8;i++)box(i,9.01,j,1.48,.066,.088,ink,null,cube,i%2?.82:-.82)
 for(let j=-15;j<=15;j+=3)box(0,8.48,j,17,.12,.13,ink)
 box(0,10,0,18,.3,33,white)
 for(let i=-15;i<=15;i+=3){box(0,9.5,i,17,.22,.22,ink);box(0,9.1,i,4,.14,.34,white)}
 for(let i=0;i<=10;i++)box(0,1.36+.14*i,0,12,.013,.018,ink)
 for(let i=-6;i<=6;i+=.4)box(i,2.05,0,.03,1.4,.04,ink)
 box(0,2.8,0,12,.13,.08,white)
 })
 tree(.1,-3.8,1.64)
 for(let k of [-1,1]){
 box(k*9.43,4.15,-.7,.25,8.3,24,white)
 box(k*9.26,3.98,-.7,.12,.92,23,0x263335)
 for(let i=-11;i<=10;i+=2)box(k*9.17,4,i,.11,1,.08,white)
 }
 ground(0,2,18,26,'#98b96a',.082);hedge(0,-10,18,1)
 for(let k of [-1,1])tree(k*5,-6,1.15)
 // Sculpture on the garden plinth
 frame(0,6,-.32,()=>{
 let brass=0xd99717,light=0xffd34f
 box(0,.85,0,4.25,1.65,2.18,white);box(0,1.69,0,4.75,.28,2.6,white);box(0,1.9,0,4,.22,1.63,gold);solid(0,0,4.4,2.5)
 box(-.17,3.03,0,3.06,1.13,1.04,gold,null,leaf)
 for(let k of [-1,1]){
 for(let i of [-1,1]){box(i*1.03,2.56,k*.36,.32,1.15,.37,gold,null,cube,i*.12);box(i*1.03+.16,2.1,k*.36,.58,.18,.4,light)}
 for(let j=0;j<9;j++)box(-.42,3.34+j*.15,k*(.44+j*.05),2.25+.07*j,.23,.23,j%2?gold:light,null,cube,.18-j*.117)
 }
 box(1.04,3.48,0,1.5,1.58,1.47,brass,null,leaf)
 frame(1.4,.25,-.63,()=>{
 box(0,3.59,0,1.08,1.02,1.1,light,null,leaf)
 for(let i of [-1,1]){box(i*.39,4,0,.26,.33,.18,gold);box(i*.23,3.7,.46,.105,.08,.09,ink)}
 box(0,3.43,.5,.58,.4,.35,gold);box(0,3.57,.7,.22,.11,.1,0x653b14)
 })
 for(let i=0;i<15;i++)box(-1.46-i*.083,3.07+.32*sin(i*.34),0,.2,.14,.16,gold)
 box(-2.68,2.7,0,.26,.42,.24,brass,null,leaf)
 })
})
at(47,52,.09,()=>{
 shelter(7,-18,9)
 for(let i=0;i<8;i++)tree(-16,i*7-21,1.2)
 frame(-8,0,pi,()=>{
 for(let k of [-1,1])post(k*1.7,2.4,0,.099,4.84,ink)
 ;['MULTIPURPOSE HALL','ACADEMIC BLOCK','ARCHITECTURE','LABORATORY BLOCK','FOOD COURT','SITE OFFICE','SURVEILLANCE BLOCK','CHANCELLOR’S RESIDENCE','GIRLS’ HOSTEL','BOYS’ HOSTEL','STAFF QUARTERS'].forEach((s,i)=>{
 box(0,4.68-i*.38,0,5.24,.33,.09,0x363330)
 sign(s+'     ›',0,4.68-i*.38,.06,4.92,.34,'#403c35','#ffefbd','Georgia')
 })
 for(let k of [-1,1])post(5+1.6*k,1.48,0,.075,3,white)
 box(5,2.22,0,3.84,3.26,.13,0x152965)
 sign('VIT BHOPAL UNIVERSITY',5,3.28,.1,3.74,.42,null,'white')
 sign('TECHNOLOGY  &  SCIENCE',5,2.72,.1,3.62,.37,null,'#ffe875')
 for(let i=0;i<6;i++)for(let j=0;j<3;j++)box(3.6+i*.56,1.48+.3*j,.1,.44,.22,.04,white)
 box(3.9,3.66,.1,1.66,.18,.02,0xbd372c,null,cube,-.15)
 box(0,.81,-3,24,.17,.17,0xb33b31)
 })
})

at(584,653,-.08,()=>ground(0,0,55,14,'#caba9d',.075,'pave'))
at(987,692,-.08,()=>{ground(0,0,35,31,'#c8b295',.078,'pave');garden(0,8,26)})
at(1033,791,pi-.05,()=>{
 ground(0,19,39,31,'#89ac54',.034)
 post(-2,.077,19,7.8,.1,0x9e7d72);post(-2,.135,19,6.9,.06,0x577f7e)
 for(let i=0;i<74;i++){
 let a=i*.105,r=5.05+sin(a*2+.2)
 for(let j=0;j<7;j++)box(-2+(r+random())*cos(a),.124,19+(r+random())*sin(a),.33,.24,.29,random()>.52?0xbd7e86:0xe7bfa9,null,leaf)
 }
 ground(14,20,12,22,'#418979',.053)
 for(let j=0;j<=22;j++){
 box(7.96,1.69,9+j,.051,3.33,.051,0x14685b)
 box(7.96,.14+j*.14,20,.024,.021,22,0x14685b)
 }
 for(let k of [-1,1]){
 box(14,.086,20+k*9,10,.026,.08,white);box(14+k*5,.086,20,.08,.026,18,white)
 post(14,1.74,20+k*9,.14,3.46,ink);box(14,3.45,20+k*9,1.75,1.04,.12,white)
 }
 for(let i=0;i<3;i++){
 frame(-18,10+i*6,pi/2,()=>{
 box(0,2,-4,6,4,8,0xa9917c);solid(0,-4,6,8)
 box(0,4.7,-4,6.6,.24,9,0x655751,null,cube,.28)
 box(0,1.82,.1,4.72,3.47,.1,ink)
 })
 }
 garden(-9,13,6);tree(-11,11,.65)
})
function dorm(num,x,z,w,n=7,a=-.05,style='hostel'){
 at(x,z,a,()=>{
 wing(w,n,12,style);box(0,4,2,12,.5,5,0xdfded6)
 for(let k of [-1,1]){post(k*5,2,4,.32,4,slate);garden(k*9,3,5)}
 box(0,1.8,.5,7,3.55,.33,ink)
 sign('BLOCK-'+num,0,4.1,4.53,9,.9,'#d8d9d3','#212536')
 })
}
dorm('G1',255,542,49,6,.15);dorm('G2',388,532,81,6,.1)
dorm(1,1011,551,84,7,-.08,'pixel')
dorm(2,1033,791,40,7,pi-.05);dorm(3,964,724,39,7,pi-.06);dorm(4,895,774,38);dorm(5,896,686,40,8,pi-.04)
dorm(6,1033,870,41);dorm(7,961,788,37);dorm(8,900,869,50)
at(1044,697,pi-.06,()=>{modern(32,8,20);sign('MAYURI MESS',0,5,10.4,14,1.3);table(-6,16);table(6,16)})
at(767,835,-.12,()=>{modern(32,9,27);sign('AB DAKSHIN',0,4,14,12,1.4)})
at(997,619,-.05,()=>{
 ground(0,0,99,66,'#c5a174',.015)
 for(let k of [-1,1]){
 for(let i of [-1,1])post(k*34,1.7,i*3,.19,3.4,white)
 box(k*34,3.38,0,.19,.2,6.2,white);box(k*34,.1,0,.13,.04,38,white)
 box(0,.1,k*19,68,.04,.13,white)}
 box(0,.1,0,.18,.04,38,white)
 for(let i=0;i<52;i++)frame(0,0,i*pi/26,()=>box(0,.1,7,.9,.04,.16,white))
})
at(383,664,.02,()=>{ground(0,0,100,81,'#97ae57',.01);ground(0,0,4,22,'#cfb182',.02)
 for(let k of [-1,1]){for(let i=-1;i<=1;i++)post(i*.22,.54,10*k,.09,1,white);box(0,1.05,k*10,.58,.08,.1,white)}})
at(586,601,-.05,()=>ground(0,0,75,41,'#b69973',.018))
at(109,627,-.2,()=>{for(let i=0;i<6;i++)box(0,i*.34,7+i,28,.46,1.1,0xc58b65);box(0,1,-4,24,2,12,cream);box(0,4,-10,24,8,.6,rose);sign('VIT BHOPAL',0,5,-9.6,14,2,null)})

// Interiors use stable, separated coordinates so peers share positions and voice distance.
const buildings=[],outsideWalls=walls.length
let inside=null,firstPerson=false,nearDoor=null,indoorWallStart=0
const walnut=0x824934,oak=0xd99b5e,teal=0x137576,paper=0xf9efd8,blueSeat=0x315986,metal=0x475667
const roomNames={lecture:'Lecture hall',reading:'Library',lab:'Computer lab',studio:'Design studio',living:'Common room',sleep:'Hostel room',food:'Dining hall',auditorium:'Auditorium',workshop:'Electronics lab'}
function register(name,x,z,a,d,kind,rooms){
 let n=buildings.length
 buildings.push({name,a,kind,rooms,door:[x*scale+d*sin(a),z*scale+d*cos(a)],x:1400+n*450,z:160})
}
register('AB1',139,215,-2.90,4,'reception',['lecture','reading','auditorium','living'])
register('AB2',584,665,pi-.08,4,'academic',['lab','lecture','reading','lecture'])

register('Lab complex',10,154,1.62,11,'atrium',['lab','workshop','workshop','lab'])
register('Architecture',21,222,1.36,17,'studio',['studio','reading','lab','studio'])
register('Underbelly',66,283,1.39,8,'cafe',['food','living','food','living'])
register('Mayuri mess',1044,697,pi-.06,13,'cafe',['food','food','living','food'])
register('AB Dakshin',767,835,-.12,17,'cafe',['food','living','food','living'])
for(let [id,x,z,a] of [['G1',255,542,.15],['G2',388,532,.1],[1,1011,551,-.08],[2,1033,791,pi-.05],[3,964,724,pi-.06],[4,895,774,-.05],[5,896,686,pi-.04],[6,1033,870,-.05],[7,961,788,-.05],[8,900,869,-.05]])
 register('Hostel '+id,x,z,a,5,'court',['sleep','living','reading','sleep'])
function obstacle(x,z,w,d,h,c){
 box(x,h/2,z,w,h,d,c);solid(x,z,w,d)
}
function planter(x,z,h=1){
 post(x,.38*h,z,.85*h,.76*h,walnut)
 post(x,.73*h,z,.95*h,.16*h,oak)
 for(let j=0;j<7;j++){
 let a=j*2.4
 box(x+cos(a)*.37*h,(1.3+random()*.48)*h,z+sin(a)*.37*h,.58*h,1.4*h,.56*h,[0x2c7952,0x6eab52,0x468b46][j%3],null,leaf,.4*cos(a))
 }
}
function light(x,z,h=5.7){
 box(x,h,z,2.8,.1,.8,metal);box(x,h-.08,z,2.63,.12,.67,0xffffff)
}
function bench(x,z,w,c=teal){
 box(x,.65,z,w,.33,1.1,c);box(x,1.1,z+.46,w,1.04,.21,c)
 for(let s of [-1,1])box(x+s*(w/2-.2),.29,z,.18,.58,.92,metal)
 solid(x,z,w,1)
}
function desk(x,z,w=3,d=1.34){
 box(x,1.25,z,w,.16,d,oak);box(x,1.13,z,w-.06,.12,d-.04,walnut)
 for(let s of [-1,1])box(x+s*(w/2-.19),.56,z,.15,1.1,d-.17,metal)
 solid(x,z,w,d)
}
function computer(x,z,n){
 box(x,1.48,z,.18,.4,.22,metal);box(x,1.96,z,1.63,.93,.15,ink)
 box(x,1.97,z+.086,1.48,.77,.04,0x19364b)
 for(let i=0;i<6;i++){let w=.31+random()*.75;box(x-.64+w/2,2.25-i*.105,z+.115,w,.048,.02,[0xffb254,0x6ee2c9,0x80b7ff][(n+i)%3])}
 box(x,1.38,z+.53,1.16,.08,.39,metal);box(x+.8,1.39,z+.52,.19,.1,.27,ink)
}
function cabinet(x,z,w=3){
 box(x,1.87,z,w,3.74,.85,walnut);solid(x,z,w,.85)
 for(let row=0;row<5;row++){
 for(let i=0;i<12;i++){
 let h=.37+random()*.25
 box(x-w/2+.21+i*(w-.25)/12,.22+row*.69+h/2,z+.43,.185,h,.29,[rose,teal,cream,blueSeat,gold,0x7c403d,0x8ba6ab][Math.floor(random()*7)])
 }
 box(x,.17+row*.69,z+.4,w,.1,.45,oak)
 }
}
function board(text){
 box(0,2.89,-7.92,9,3.28,.22,walnut)
 box(0,2.89,-7.78,8.79,3.08,.12,0x174c47)
 sign(text,0,3.15,-7.69,7.1,1,null,'#faf3cc','Georgia')
 box(0,1.45,-7.59,8.71,.11,.34,oak)
 for(let i=0;i<3;i++)box(1+i*.28,1.56,-7.52,.23,.07,.12,white)
}
function wallArt(x,z){
 box(x,3,z,2.6,2.86,.1,ink);box(x,3,z+.08,2.37,2.63,.1,paper)
 for(let i=-2;i<=2;i++)box(x+i*.39,2.91+sin(i)*.28,z+.16,.32,1.32+cos(i)*.37,.06,[teal,rose,gold,ink,oak][i+2])
}
function roomDetail(kind){
 for(let i of [-1,1]){
 light(i*3,3);light(i*3,-4)
 }
 if(kind==='lecture'||kind==='lab'||kind==='workshop'){
 board(kind==='lecture'?'f (x)  =  x² + 2x + 1':kind==='lab'?'while (curious) { build(); }':'V = I × R')
 for(let i of [-1,1])for(let j=0;j<3;j++){
 let x=i*3.7,z=j*3.4-3.1
 desk(x,z,4.56,1.55)
 for(let s of [-1,1]){
 bench(x+s*1.12,z+1.34,1.35,kind==='lecture'?blueSeat:teal)
 if(kind==='lab')computer(x+s*1.12,z-.18,j)
 if(kind==='lecture'){box(x+s*1.12,1.36,z,.73,.055,.91,paper);box(x+s*1.12+.29,1.41,z,.044,.04,.56,blueSeat)}
 if(kind==='workshop'){
 box(x+s*1.12,1.75,z,1.55,.82,.84,slate);box(x+s*1.12-.24,1.78,z+.43,.83,.55,.06,ink)
 for(let l=0;l<12;l++)box(x+s*1.12-.57+l*.06,1.78+.14*sin(l),z+.48,.063,.09,.03,0x72f479)
 for(let l=0;l<3;l++)box(x+s*1.12+.46,1.58+l*.2,z+.5,.16,.15,.1,rose)
 }
 }
 }
 desk(-3,-6,2.9);planter(5.8,-6,1.36)
 box(0,5.41,-1,1.42,.41,1.12,white);box(0,5.4,-1.6,.38,.3,.16,glass)
 }else if(kind==='reading'){
 for(let j=-1;j<=1;j++)cabinet(j*3.6,-7.4,3.25)
 for(let s of [-1,1]){
 frame(s*6,0,-s*pi/2,()=>{for(let j=-1;j<=1;j++)cabinet(j*3.15,0)})
 if(s===1)for(let j of [-1,1]){
 desk(0,j*3,4.4,1.6);bench(0,j*3+1.42,3.6)
 for(let k=0;k<3;k++)box(.8,1.4+k*.13,j*3,.93,.12,.76,[rose,teal,cream][k])
 }
 }
 }else if(kind==='studio'){
 wallArt(-4,-7.8);wallArt(4,-7.8)
 for(let j of [-1,1])for(let s of [-1,1]){
 let x=s*3.5,z=j*3.6
 desk(x,z,4.4,2.74);box(x,1.4,z,3.9,.14,2.38,paper)
 for(let i=0;i<5;i++){
 let h=(i%3+1)*.39
 box(x+i*.66-1.35,1.47+h/2,z+sin(i)*.54,.55,h,.89,i%2?cream:white)
 box(x+i*.66-1.35,1.46+h,z+sin(i)*.54,.65,.1,.97,rose)
 }
 }
 }else if(kind==='sleep'){
 for(let s of [-1,1]){
 let x=s*4.63
 for(let y of [1,3.46]){
 box(x,y,-2.5,3,.26,6,walnut);box(x,y+.23,-2.5,2.93,.32,5.91,paper)
 box(x,y+.47,-4.55,2,.26,1.2,white);box(x,y+.42,-1.52,3.02,.19,3.96,s>0?blueSeat:teal)
 }
 for(let a of [-1,1])for(let b of [-1,1])box(x+a*1.44,2.25,-2.5+2.9*b,.16,4.5,.16,walnut)
 for(let i=0;i<6;i++)box(x, .45+i*.55,.56,1.35,.1,.14,oak)
 for(let j of [-1,1])box(x+j*.65,1.8,.56,.12,3.6,.12,oak)
 solid(x,-2.5,3,6);desk(x,4,3.75);computer(x,3.86,2);bench(x,5.22,1.6)
 obstacle(s*1.7,-7.16,2.7,1.44,4.3,oak)
 for(let j of [-1,1]){box(s*1.7+j*.65,2.26,-6.42,1.25,3.84,.15,walnut);box(s*1.7+j*.24,2.24,-6.29,.055,.42,.12,cream)}
 }
 }else if(kind==='food'){
 for(let s of [-1,1])for(let j of [-1,0,1]){
 let x=s*3.8,z=j*5.05
 desk(x,z,4.34,1.75)
 for(let k of [-1,1]){
 frame(x,z+k*1.43,k>0?0:pi,()=>bench(0,0,4.2,teal))
 post(x+k,1.4,z,.86,.08,white);post(x+k,1.48,z,.6,.1,gold)
 }
 }
 }else if(kind==='auditorium'){
 box(0,2.97,-7.88,13.8,5.8,.33,0x772544)
 box(0,3.3,-7.59,8.55,3.9,.21,white)
 sign('VIT  BHOPAL',0,3.35,-7.45,7,1.6,null,'#233a66','Georgia')
 for(let i of [-1,1])for(let j=0;j<4;j++)bench(i*3.7,j*2.67-3.04,4.56,0x992d3c)
 }else{
 table(0,0);solid(0,0,2.75,2.75)
 for(let s of [-1,1])frame(s*5,0,s*pi/2,()=>bench(0,0,6.5,teal))
 cabinet(-4,-7);planter(4,-6);wallArt(0,-7.79)
 }
}


function constructFloor(b){
 let start=walls.length
 frame(b.x,b.z,0,()=>{
 const court=b.kind==='court',atrium=b.kind==='atrium',cafe=b.kind==='cafe',accent=court?0x82baab:atrium?0x226fa3:cafe?0xe88739:0x9b4a34
 ground(0,0,48,34,court?'#cabfa7':atrium?'#9eacad':'#dfc5a1',.008,atrium?'cement':'pave')
 for(let k of [-1,1]){
 obstacle(0,k*17,48,.36,11,court?0xb7d6c2:paper)
 box(0,.27,k*16.77,48,.54,.14,walnut)
 box(k*16.5,6.18,0,15.12,.38,34,white)
 obstacle(k*16.5,0,15,.34,6,white)
 for(let z of [-14.1,0,14.1]){
 let d=z===0?12:5.8
 obstacle(k*9,z,.34,d,6,white);box(k*8.8,1,z,.18,2,d,accent)
 box(k*8.73,2,z,.13,.16,d,oak)
 }
 for(let s of [-1,1]){
 let z=s*8.5,index=(k>0?1:0)+(s>0?2:0),kind=b.rooms[index]
 box(k*9,5.1,z,.38,2.2,5.3,white)
 for(let edge of [-1,1])box(k*9,2.08,z+edge*2.47,.57,4.16,.22,walnut)
 if(kind!=='auditorium')frame(k*8.75,z,-k*pi/2,()=>sign(roomNames[kind].toUpperCase(),0,4.61,.1,5.06,.88))
 frame(k*16.5,z,0,()=>roomDetail(kind))
 }
 solid(k*24,0,.5,34)
 box(k*24,.58,0,.45,1.16,34,white);box(k*24,5.27,0,.45,1.52,34,cream)
 for(let j=-16;j<=16;j+=2)box(k*24,2.85,j,.43,3.55,.13,metal)
 box(k*24,3.82,0,.43,.14,34,metal)
 for(let j=-15;j<16;j+=5)tree(k*(31+random()*5),j,1.13)
 box(k*47,-.14,0,46,.24,89,0x89b755)
 box(k*8.45,5.9,0,1.13,.56,34,white)
 if(atrium||court){
 box(k*9,9,0,.44,6,34,court?0xaad7c1:k>0?0x127453:blueSeat)
 box(k*7,6,0,4,.41,34,white)
 for(let i=-15;i<=15;i+=3){
 post(k*5,6.83,i,.09,1.45,metal)
 box(k*8.7,8.23,i, .25,3.65,1.88,i%2?glass:walnut)
 }
 for(let y of [6.7,7.55])box(k*5,y,0,.15,.13,34,metal)
 }else for(let i=-14;i<=14;i+=7)light(k*4.4,i,7.82)
 for(let z of [-12,0,12]){post(k*7.6,3,z,.68,6,white);solid(k*7.6,z,.66,.66)}
 }
 if(!court){
 box(0,atrium?12.4:8.15,0,18,.34,34,white)
 for(let j=-15;j<=15;j+=5)box(0,atrium?11.8:7.65,j,18,.48,.36,atrium?metal:cream)
 }
 frame(0,16.7,pi,()=>{
 box(0,2,0,5.3,4,.33,glass);box(0,2,.2,.13,4,.15,white)
 for(let k of [-1,1])box(k*.45,1.85,.42,.1,1.2,.12,white)
 sign('EXIT   •   CAMPUS',0,4.61,.15,5.6,.84,'#186341')
 })
 if(court){
 for(let y of [6,10.4,14.8,19.2]){
 for(let k of [-1,1]){
 box(k*9,y+2.22,0,.41,4.45,34,0xb1d6be)
 box(k*7,y,0,4,.4,34,white)
 box(k*5,y+.48,0,.17,.81,34,white);box(k*5,y+1.31,0,.088,.09,34,ink)
 for(let z=-15;z<=15;z+=3){
 box(k*5,y+.97,z,.06,.67,.08,ink)
 if(y>6)box(k*8.7,y+1.56,z,.18,3,1.62,z%2?glass:walnut)
 }
 }
 box(0,y+2.2,-16.9,18,4.4,.35,0xafcfbb)
 box(0,y,-15.42,18,.44,3.5,white);box(0,y+.44,-13.68,18,.88,.17,white)
 box(0,y+1.35,-13.68,18,.08,.08,ink)
 for(let x=-8;x<=8;x+=2){box(x,y+1,-13.68,.065,.89,.065,ink);box(x,y+1.75,-16.67,1.24,2.8,.16,glass)}
 }
 for(let k of [-1,1]){
 for(let z of [-13,-6,0,6,13])box(k*5.16,11.75,z,.49,23.5,.55,0xcccbc4)
 box(k*3.6,.38,5.29,3.22,.71,.46,white);solid(k*3.6,5.29,3.22,.46)
 box(k*3.54,.17,0,3.15,.3,10,0x755c43);solid(k*3.54,0,3.16,10)
 for(let i=-4;i<=4;i+=2)planter(k*3.54,i,.83)
 frame(k*5.8,0,k*pi/2,()=>bench(0,0,5.52,slate))
 tree(k*4,-12,1.42)
 }
 sign(b.name.toUpperCase(),0,5,-16.74,8,1.31)
 box(0,2,-16.73,7.5,4,.18,glass)
 for(let i=-3;i<=3;i++)box(i,2,-16.58,.1,4,.11,white)
 for(let y of [6,7.2])box(0,y,-14,18,.18,.25,metal)
 for(let x=-8;x<=8;x++)post(x,6.62,-14,.07,1.2,metal)
 box(0,5.8,-15.5,18,.45,3.2,white)
 }else if(atrium){
 for(let k of [-1,1]){
 box(k*8.58,3,0,.21,6,11.9,k<0?0x034888:0x0d8640)
 for(let j=-22;j<=22;j++)box(k*8.42,5.89,j*.256,.136,11.78,.056,k>0?0x198557:0x16589c)
 for(let i=-14;i<15;i+=2)for(let s of [-1,1])frame(k*5,i,pi/2,()=>box(0,6.88,0,2.24,.062,.09,ink,null,cube,s*.59))
 box(k*4.79,.25,5,5,.5,6.3,0xb9ae97);solid(k*4.79,5,5,6.3)
 for(let j=0;j<24;j++)box(k*4.79,.53,2+j*.25,4.57,.072,.228,walnut)
 box(k*6.64,.69,5,1.64,.42,6.3,0xe1d4bd)
 for(let i=0;i<8;i++)planter(k*6.64,2.35+i*.76,.86)
 for(let x of [3,7])box(k*x,5.96,0,.42,11.92,.47,white)
 for(let z of [-13,0,13])post(k*5.5,3,z,.5,6,white)
 }
 for(let i=0;i<16;i++){
 let y=.37*(i+1),z=-6.15-i*.48
 box(-5.65,y,z,3.48,.36,.5,slate)
 box(-3.99,y+.68,z,.08,1.37,.08,white)
 for(let j of [.45,.94,1.4])box(-3.99,y+j,z,.1,.07,.56,white)
 }
 solid(-5.65,-9.77,3.48,7.84)
 box(-2.45,5.74,-6,.88,11.48,1,white)
 box(-2.45,5.51,-5.43,2.24,9.33,.14,0x284793)
 sign('VIT BHOPAL',-2.45,7.25,-5.33,2.14,.46,null)
 sign('TECH FEST',-2.45,6.68,-5.33,2,.36,null,'#ffcb3b')
 for(let i=0;i<11;i++)box(-2.45,2+i*.34,-5.32,1.7-random()*.78,.076,.04,white)
 for(let i=0;i<4;i++)frame(6.38,-1.48-i*3,-1.07,()=>{
 box(0,1.71,0,1.89,2.77,.1,i%2?teal:blueSeat)
 for(let k of [-1,1])post(k*.76,.37,0,.065,.74,metal)
 sign(['DESIGN','ROBOTICS','SCIENCE','PROJECTS'][i],0,2.57,.09,1.72,.32,null)
 for(let j=0;j<5;j++)box(0,.83+j*.28,.084,1.44-random()*.5,.081,.05,paper)
 })
 for(let i=-7;i<=7;i++)box(i,6.85,-2.5,1.74,.08,.11,ink,null,cube,-.92)
 box(0,6,-4,18,.49,3,white);box(0,7.55,-2.5,16,.14,.15,ink)
 for(let i=-7;i<=7;i++){post(i,6.8,-2.5,.09,1.55,metal);box(i,6.85,-2.5,1.74,.08,.11,metal,null,cube,.92)}
 box(0,5,-15,6.2,10,.53,0x293f80)
 for(let i=0;i<9;i++)box(0,i*.38+1,-14.69,5.9-i*.47,.18,.1,0x5dbcb1)
 sign('VIT',0,8.35,-14.68,4.2,1.9,null,'white','Georgia')
 sign('LAB COMPLEX',0,5.55,-14.68,5.9,.93)
 solid(0,-15,6.2,.5)
 }else if(cafe){
 box(0,4,-16.68,16,7.85,.22,teal)
 sign(b.name.toUpperCase(),0,6.13,-16.48,11,1.55,'#104446')
 for(let j=-1;j<=1;j++){
 sign(['CHAI','DOSAS','THALI'][j+1],j*4.2,4.18,-16.44,3.6,.99,'#202d39','#ffda84')
 for(let i=-1;i<=1;i++){post(j*4.2+i,1.94,-12,.8,.45,white);post(j*4.2+i,2.15,-12,.6,.1,gold)}
 }
 obstacle(0,-12,14,1.65,1.64,walnut);box(0,1.68,-12,14.25,.14,1.9,cream)
 for(let k of [-1,1]){table(4*k,0);solid(4*k,0,2.8,2.8);planter(k*6,-10,1.4)}
 }else{
 box(0,3.97,-16.57,16,7.8,.41,walnut)
 for(let j=0;j<27;j++)box(0,j*.28+.37,-16.32,9.8,.264,.12,j%2?0xb47040:0xac6738)
 for(let k of [-1,1]){
 let count=b.kind==='reception'?16:7,step=3.12/count
 for(let i=0;i<count;i++)for(let j=0;j<Math.floor(7.74/step);j++)box(k*(4.93+(i+.5)*step),j*step+.32,-16.22,step-.009,step-.009,.18,[0xda7644,0x9f3b33,0xefbd4b,0x754234,0x37606b,0xe2c894,0xc81f28,0x262930][Math.floor(random()*8)])
 planter(k*6.77,-12,1.17);frame(k*6.42,0,k*pi/2,()=>bench(0,0,6.56,teal))
 }
 sign('V I T',.7,4.93,-16.09,3.16,1.27,null,'#ffe0a1','Georgia')
 box(.7,4.38,-16.11,3.12,.042,.06,gold)
 sign(b.kind==='reception'?'B H O P A L':b.name.toUpperCase(),.7,4.03,-16.09,3.14,.53,null,'#ffe0a1','Georgia')
 for(let j=0;j<24;j++)frame(-2.02,0,0,()=>box(.78*sin(j*pi/12),4.53+.78*cos(j*pi/12),-16.06,.21,.073,.11,gold,null,cube,-j*pi/12))
 sign('VIT',-2,4.56,-16.05,1.27,.59,null,'#ffebbf','Georgia')
 obstacle(0,-11.6,8.3,1.65,1.31,0x655c55)
 for(let k of [-1,1])box(k*2.13,.78,-10.72,4.2,1.1,.24,k<0?0xb7ab95:0x685d59)
 box(0,1.52,-11.6,9,.53,2.44,0xf3dfbf)
 if(b.kind==='reception'){
 for(let k of [-1,1]){
 box(k*7.92,5.26,0,1.95,.28,32,white)
 for(let y of [5.54,6.55])box(k*6.99,y,0,.07,.08,32,ink)
 for(let i=-32;i<=32;i++)box(k*6.99,6,i*.5,.035,1.1,.04,ink)
 for(let z of [-12,-5,5,12])box(k*8.54,3.8,z,.49,7.6,.46,walnut)
 for(let z of [-14,-8,-3,3,8,14])frame(k*7.04,z,-k*pi/2,()=>{
 box(0,6.03,0,1.61,1.13,.08,ink);box(0,6.03,.062,1.51,1.02,.07,cream)
 box(0,6.03,.123,.71,.71,.07,0xd56631,null,cube,.785)
 box(0,6.03,.17,.41,.41,.07,gold)
 })
 }
 // The auditorium opens onto the west side of the lobby.
 frame(-9,8.5,pi/2,()=>{
 for(let k of [-1,1]){
 box(k*2.03,2.22,.38,1.46,4.44,.48,0x853621);solid(k*2.03,.38,1.46,.48)
 box(k*1.46,2,.68,.064,.85,.08,cream)
 box(k*3.54,2.11,.38,.98,1.55,.15,paper);sign('NOTICE',k*3.54,2.52,.49,.94,.23,null,'#222222')
 for(let j=0;j<5;j++)box(k*3.54,1.68+j*.14,.48,.67,.031,.031,ink)
 }
 box(0,4.65,.37,5.51,1.27,.5,0x853621)
 sign('AUDITORIUM',0,4.62,.68,4.11,.57,null,'#ffdda0','Georgia')
 frame(-3.94,2.74,.33,()=>{
 solid(0,0,2,3.1)
 box(0,.64,0,1.22,.52,2.95,ink)
 for(let k of [-1,1]){
 for(let s of [-1,1])frame(k*.93,s*1.03,pi/2,()=>{
 box(0,.45,0,.8,.91,.41,0x151824,null,leaf);box(0,.45,.18*k,.41,.43,.06,slate,null,leaf)
 })
 box(k*.57,1.44,-.86,.08,1.52,.08,ink)
 frame(k*.57,0,pi/2,()=>box(0,1.44,0,2.24,.079,.1,ink,null,cube,.69))
 }
 box(0,2.15,-.86,1.22,.09,.1,ink)
 sign('15',0,.7,1.51,.71,.53,'white','#10141a')
 })
 })
 }
 
for(let k of [-1,1])frame(k*8.53,0,-k*pi/2,()=>wallArt(0,.05))
 }
 })
 b.walls=walls.splice(start);b.built=true
 flushGeometry()
}



// The central forecourt stays open between the parked vehicles.
at(136,565,-.1,()=>{
 box(0,5,-4,27,10,12,0xf5eed5);solid(0,-4,27,12)
 for(let j=0;j<3;j++){
 box(0,j*3.34+3.3,-4,28,.33,13.7,white)
 for(let i=-4;i<=4;i++){
 box(i*2.88,j*3.34+1.72,2.04,1.82,1.99,.16,glass)
 box(i*2.88,j*3.34+1.72,2.19,.08,1.99,.1,white)
 }
 }
 ground(0,13,19,10,'#bfafa1',.063,'brick')
 for(let k of [-1,1]){
 box(k*14,1.39,10,20,2.78,.58,white);solid(k*14,10,20,.58)
 box(k*4,1.63,10,.79,3.26,.9,white)
 for(let i=0;i<5;i++)tree(k*(6+i*4),7,1.15+random()*.5)
 }
 for(let j=0;j<19;j++)box(0,.16+j*.135,10,8,.099,.16,0x485561)
 solid(0,10,8,.3)
 box(-7,1.83,11,3,3.66,2.7,white);solid(-7,11,3,2.7)
 box(-7,2.31,12.4,2.6,1.62,.15,glass);box(-7,3.67,11,3.7,.24,3.5,0xdadbd5)
 frame(-24,27,pi/2,()=>shelter(0,0,10))
})
at(19,521,.04,()=>{
 box(6,.93,0,.24,.24,68,0xc83e29)
 for(let i=-31;i<32;i+=4)post(6,.5,i,.14,.99,0xb12813)
 for(let k of [-1,1]){post(-5,.68,2+k*.41,.75,1.32,k===1?0x327cd2:0x3a9147);post(-5,1.36,2+k*.41,.79,.13,ink)}
})

flushGeometry()
function flushGeometry(){
// Static meshes are batched in local squares for view culling.
for(let {geo,type,list} of parts.values()){
 let m=new T.InstancedMesh(geo,materialFor(type),list.length)
 list.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color(c))})
 m.castShadow=m.receiveShadow=true;scene.add(m)
}
parts.clear()
}
let lightX=-500,lightZ=-500
function updateShadows(x,z){
 if(Math.hypot(x-lightX,z-lightZ)<26)return
 sun.intensity=night?.14:inside?1.28:2.15
 lightX=x;lightZ=z;sun.target.position.set(x,0,z);sun.position.set(x+79,96,z-48);r.shadowMap.needsUpdate=true
}
const locations={
 'AB1 forecourt':[103,145,-2.665],'AB1 lobby':[137,208,-2.9],'Architecture':[60,231,1.26],'Lab complex':[51,151,1.57],
 'Underbelly':[94,287,1.67],'Winged lion':[6,416,1.54],'MPH':[-13,394,1.57],
 'Bridge':[19,540,.04],'Girls’ hostels':[302,593,.61],'Open-air theatre':[104,655,-.2],
 'Cricket ground':[380,692,.27],'AB2':[586,635,3.06],'Sports ground':[1004,615,-.08],
 'Boys’ hostels':[926,636,3.65],'Mayuri mess':[1045,659,3.08],'AB Dakshin':[763,878,-.12],'Entrance road':[47,30,pi],'Residence road':[134,596,-.1]
}
const areas=Object.fromEntries(Object.entries(locations).map(([key,[x,z,a]])=>[key,[x*scale,z*scale,a]]))
function clear(x,z){return !(inside?inside.walls:walls).some(([u,v,w,d,c,s])=>Math.abs((x-u)*c-(z-v)*s)<w+.46&&Math.abs((z-v)*c+(x-u)*s)<d+.46)}





// Articulated student model. Local forward is -Z.
const fabric=new T.TextureLoader().load('plastered_wall_02.jpg')
fabric.wrapS=fabric.wrapT=T.RepeatWrapping;fabric.repeat.set(2,2)
const unitBall=new T.SphereGeometry(1,16,12)
let studentNumber=0
function avatar(){
 const id=studentNumber++,g=new T.Group(),skin=[0xad623c,0xce855d,0x864b32,0xc18159,0xb16545][id%5]
 const group=(base,x,y,z)=>{let m=new T.Group();base.add(m);m.position.set(x,y,z);return m}
 const body=group(g,0,1.4,0),torso=group(body,0,0,0),head=group(torso,0,1.14,-.015)
 let mats=new Map()
 function mesh(parent,geo,c,x,y,z,w,h,d){
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.78,map:c===1?fabric:null}))
 let m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 function oval(parent,c,x,y,z,w,h,d){return mesh(parent,unitBall,c,x,y,z,w,h,d)}
 function form(parent,c,rows){
 let shape=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),20)
 return mesh(parent,shape,c,0,0,0,1,1,.77)
 }
 const hair=id%3===0?0x211817:0x231d20,denim=id%2?0x2c3446:0x202a3c
 form(torso,1,[[0,-.09],[.32,-.08],[.356,.03],[.33,.22],[.4,.63],[.413,.72],[.32,.8],[.17,.85],[0,.85]])
 oval(torso,skin,0,.88,0,.138,.22,.136)
 oval(torso,1,0,.77,.17,.34,.2,.26)
 oval(head,skin,0,.007,0,.216,.284,.226)
 oval(head,skin,0,-.095,-.036,.189,.193,.193)
 oval(head,hair,0,.161,.03,.25,.196,.25)
 oval(head,hair,0,.04,.134,.215,.219,.123)
 if(id%3===1)oval(head,hair,0,-.1,.208,.24,.38,.14)
 for(let j=0;j<14;j++){let a=j*2.4;oval(head,hair,.18*sin(a),.219+.034*cos(j*3),.17*cos(a),.1,.103,.12)}
 oval(head,skin,0,-.051,-.212,.039,.06,.046)
 oval(head,0x713d34,0,-.139,-.216,.067,.01,.009)
 let limbs=[]
 for(let k of [-1,1]){
 oval(head,skin,k*.204,-.035,.009,.045,.074,.042)
 oval(head,hair,k*.201,.085,.02,.043,.135,.12)
 oval(head,0x342222,k*.085,.002,-.209,.027,.019,.016)
 oval(head,hair,k*.088,.063,-.205,.058,.012,.012).rotation.z=.08*k
 oval(torso,0xe8e2cf,k*.091,.64,-.303,.009,.16,.012)
 let arm=group(torso,k*.408,.692,0),elbow=group(arm,0,-.485,0)
 oval(arm,1,0,-.163,0,.154,.31,.167)
 oval(arm,1,0,-.366,0,.132,.226,.144)
 oval(elbow,1,0,-.16,0,.127,.288,.13)
 oval(elbow,skin,0,-.49,0,.088,.146,.094)
 oval(elbow,skin,-k*.065,-.454,-.048,.04,.084,.044)
 let thigh=group(body,k*.174,.003,0),knee=group(thigh,0,-.62,0),ankle=group(knee,0,-.62,0)
 oval(thigh,denim,0,-.22,0,.18,.424,.188)
 oval(thigh,denim,0,-.51,0,.146,.245,.147)
 oval(knee,denim,0,-.234,.01,.137,.361,.147)
 oval(knee,denim,0,-.47,0,.111,.19,.121)
 oval(ankle,0xedeae5,0,-.037,-.065,.132,.119,.242)
 oval(ankle,0xb9bdc6,0,-.1,-.082,.14,.06,.26)
 oval(ankle,0x354053,0,.005,-.111,.117,.058,.115)
 limbs.push({k,arm,elbow,thigh,knee,ankle})
 }
 const bag=group(torso,0,.385,.308)
 mesh(bag,new RoundedBoxGeometry(.6,.68,.26,3,.085),0x27334b,0,0,0,1,1,1)
 mesh(bag,new RoundedBoxGeometry(.49,.28,.112,3,.04),0x40516b,0,-.132,.162,1,1,1)
 mesh(bag,cube,0xc78848,0,.126,.135,.13,.14,.025)
 for(let k of [-1,1])oval(torso,0x20273a,k*.297,.575,.02,.055,.287,.256)
 const shadow=new T.Mesh(new T.PlaneGeometry(1.56,1.27),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity:.62}))
 shadow.rotation.x=-pi/2;scene.add(shadow,g)
 g.pose=(walk,t,color,move=0,beat=0)=>{
 bag.visible=!move;shadow.position.set(g.position.x,.148,g.position.z);shadow.visible=g.visible
 mats.get(1).color.set(color).multiplyScalar(1.55)
 let phase=walk?t*10:beat*.5+id*.48,sw=sin(phase),co=cos(phase),bob=move?(.5+.5*cos(2*phase)):.5
 if(move)g.rotation.y=pi+(move===4?phase*.62:.27*sw)+(id>1?sin(id*4)*.7:0)
 torso.rotation.z=move?.14*co:0;torso.rotation.y=move?.32*sw:walk?.14*sw:0
 torso.rotation.x=move?-.12*bob:walk?-.12:0;head.rotation.x=move?.16*sw:0;head.rotation.y=-torso.rotation.y*.7
 body.position.x=move?.155*sw:0;body.position.y=1.396-(move?.085+.18*bob:walk?.044*Math.abs(sw):0)
 for(let {k,arm,elbow,thigh,knee,ankle} of limbs){
 let step=k*sw
 arm.rotation.z=k*.12;elbow.rotation.z=0;arm.rotation.x=walk?-.57*step:0;elbow.rotation.x=walk?.83:.16
 if(move){
 arm.rotation.z=k*[0,1.31+.69*co,.39+.28*step,2.2+k*.68*sw,1.49+.31*co,1.3+1.14*k*sw][move]
 arm.rotation.x=.36+.44*step;elbow.rotation.x=.65+.41*co;elbow.rotation.z=k*(move===1?.96:.33+.27*sw)
 }
 let reach=move?.11*k-.155*sw:0,lift=move?(move===2?.35:.11)*Math.max(0,k*co):walk?.24*Math.max(0,k*co):0
 let stride=walk?.51*step:move?(move===2?.34:.16)*step:0,down=body.position.y-.16-lift
 let flex=Math.acos(T.MathUtils.clamp(Math.hypot(down,stride,reach)/1.24,0,1))
 thigh.rotation.order='ZXY';thigh.rotation.z=Math.atan2(reach,down)
 thigh.rotation.x=flex+Math.atan2(stride,down);knee.rotation.x=-2*flex;ankle.rotation.x=-thigh.rotation.x+2*flex;ankle.rotation.z=-thigh.rotation.z
 }
 }
 return g
}


let me=avatar(),friend=avatar(),p=me.position,keys={},yaw=0,pitch=.23,zoom=8,vy=0,color=0x365df4,walking=false
function resetView(a=0){
 keys={};vy=0;me.rotation.y=yaw=a;pitch=inside?.075:.028;zoom=inside?5:9
}
function enterBuilding(b,index=-1){
 stopTour()
 if(!b.built)constructFloor(b)
 inside=b;firstPerson=true
 let x=index<0?0:index%2===0?-16.5:16.5
 let z=index<0?11:index<2?-2.16:14.84
 p.set(b.x+x,0,b.z+z);resetView()
 if(dlg.open)dlg.close()
}
function leaveBuilding(){
 stopTour()
 if(!inside)return
 let b=inside
 inside=null;firstPerson=false
 p.set(b.door[0],0,b.door[1]);resetView(b.a+pi)
 if(dlg.open)dlg.close()
}
function explore(){
 panel('Building interiors','<small>Pick a building to enter. Rooms are a playable interpretation of campus.</small><div id="buildings"></div>')
 for(let b of buildings)btn(b.name,()=>enterBuilding(b),$('buildings'))
}
function directory(){
 if(inside===club)return leaveBuilding();if(!inside)return explore()
 let b=inside
 panel(b.name,'<small>Walk through any open doorway or jump to a room.</small><div id="rooms"></div>')
 btn(({court:'Courtyard',atrium:'Atrium',cafe:'Food counter'})[b.kind]||'Reception',()=>enterBuilding(b),$('rooms'))
 b.rooms.forEach((k,i)=>btn(roomNames[k]+' · '+(i+1),()=>enterBuilding(b,i),$('rooms')))
 btn('Exit to campus',leaveBuilding).className='primary'
}
$('indoors').onclick=directory
$('exit').onclick=leaveBuilding
$('viewMode').onclick=()=>firstPerson=!firstPerson
$('enter').onclick=()=>{if(inside)leaveBuilding();else if(nearDoor)enterBuilding(nearDoor)}
function updateDoors(){
 let label=''
 if(!inside){
 let distance=9.5;nearDoor=null
 for(let b of buildings){
 let d=Math.hypot(p.x-b.door[0],p.z-b.door[1])
 if(d<distance){distance=d;nearDoor=b}
 }
 if(nearDoor)label='Enter '+nearDoor.name
 }else if(Math.abs(p.x-inside.x)<3.7&&p.z-inside.z>13)label='Exit to campus'
 $('enter').hidden=!label||tourIndex>=0
 $('enter').textContent=label+'  [E]'
 $('indoors').hidden=inside===club;$('club').hidden=inside===club;$('indoors').textContent=inside?'Rooms':'Interiors'
 $('exit').hidden=!inside
 $('viewMode').textContent=firstPerson?'3rd person':'1st person'
 $('viewMode').hidden=!inside
}
function placeName(){
 let x=p.x-inside.x,z=p.z-inside.z
 if(inside===club||Math.abs(x)<9)return inside.name
 return inside.name+' · '+roomNames[inside.rooms[Number(x>0)+2*Number(z>0)]]
}


function travel(name){
 stopTour()
 inside=null;firstPerson=false;
 let [x,z,a]=areas[name];p.set(x,0,z);me.rotation.y=yaw=a;vy=0;pitch=.028;zoom=name==='AB1 lobby'?7.5:10
}
const labLamps=[]
for(let [x,z] of [[35,122],[39,148],[43,175]]){
 const light=new T.PointLight(0xffefcc,190,27,1.85)
 light.position.set(x,6,z);light.visible=false;scene.add(light)
 labLamps.push(light)
 const head=new T.Mesh(cube,new T.MeshBasicMaterial({color:0xfffddd}))
 head.scale.set(1.5,.18,.65);head.position.set(x,6.6,z)
 const stem=new T.Mesh(pole,new T.MeshLambertMaterial({color:ink}))
 stem.scale.set(.13,6.5,.13);stem.position.set(x-1,3.25,z)
 const arm=new T.Mesh(cube,stem.material);arm.scale.set(1.9,.12,.14);arm.position.set(x-.21,6.67,z)
 scene.add(head,stem,arm)
}
const daylight=scene.background,skyLight=scene.children.find(o=>o.isHemisphereLight)
let tourIndex=-1,chatWasOpen=false
// Outdoor positions share each landmark's rotated coordinate frame.
function outdoor(x,z,a,u,v,turn=0,tilt=-.08){
 return {x:x*scale+u*cos(a)+v*sin(a),z:z*scale+v*cos(a)-u*sin(a),yaw:a+turn,tilt}
}
function indoor(name,x,z,yaw=0,tilt=-.08){
 let b=buildings.find(t=>t.name===name)
 return {b,x:x+b.x,z:z+b.z,yaw,tilt}
}
const stops=[
 ['Main entrance','0-main',outdoor(47,52,.09,-9.45,-7.7,pi,-.024)],
 ['VIT campus','1-vit',outdoor(139,215,-2.90,13,50,.27,-.14)],
 ['Winged lion','2-lion',outdoor(-12,419,pi/2,0,14,0,-.03)],
 ['Chancellor’s residence','3-cr',outdoor(136,565,-.1,-1,20,0,-.1)],
 ['Multipurpose hall','4-mph',outdoor(-12,419,pi/2,11.12,2.8,-.86,-.084)],
 ['AB1 reception','5-ab01',indoor('AB1',-.6,-5.1,0,-.11)],
 ['AB2 portico','6-ab02',outdoor(584,665,pi-.08,-3,12.3,-.21,-.13)],
 ['Academic wing','7-ab03',outdoor(139,215,-2.90,-13,-62,pi+.59,-.237)],
 ['Lab road at night','8-lc01',outdoor(54,158,0,0,0,-2.51,-.052)],
 ['Lab complex','9-lc02',indoor('Lab complex',1.2,3,.11,-.18)],
 ['Lab courtyard','10-lc03',indoor('Lab complex',0,11,0,-.12)],
 ['Auditorium foyer','11-audi',indoor('AB1',.6,8.5,pi/2,-.045)],
 ['Sports ground','12-ground',outdoor(997,619,-.05,-1,7,-.17,-.12)],
 ['Hostel area','13-hostel',outdoor(1033,791,pi-.05,1,28,.03,-.19)],
 ['Bridge','14-bridge',outdoor(19,521,.04,0,-14,pi,-.01)],
 ['Hostel courtyard','15-block',indoor('Hostel 2',1,10,.08,-.19)]
]
function lighting(dark){
 night=dark;for(let light of labLamps)light.visible=dark
 scene.background=dark?new T.Color(0x151834):env||daylight
 scene.fog.color.setHex(dark?0x272342:0xd1e6ee)
 skyLight.intensity=dark?.32:1.57
 lightX=-500
}
function stopTour(){
 if(tourIndex<0)return
 tourIndex=-1;lighting(false);cam.fov=59;cam.updateProjectionMatrix()
 $('tourBar').hidden=true;document.body.classList.remove('touring')
 if(chatWasOpen)toggleTalk(true)
 firstPerson=!!inside
}
function visit(i){
 $('notice').textContent='';if(tourIndex===-1){chatWasOpen=!$('talk').classList.contains('closed');toggleTalk(false)}
 tourIndex=(i+stops.length)%stops.length
 let [title,id,v]=stops[tourIndex]
 inside=v.b||null
 if(inside&&!inside.built)constructFloor(inside)
 resetView(v.yaw);p.set(v.x,0,v.z);pitch=v.tilt;firstPerson=true
 cam.fov=innerWidth<600?85:68;cam.updateProjectionMatrix()
 lighting(id==='8-lc01')
 $('tourBar').hidden=false;document.body.classList.add('touring')
 $('tourChoice').value=tourIndex
 $('tourSource').href='https://vitsta360.techynar.com/explore?scene='+id
}
stops.forEach(([name],i)=>$('tourChoice').add(new Option((i+1)+' / 16   '+name,i)))
$('tourChoice').onchange=e=>{visit(+e.target.value);e.target.blur()}
$('tourChoice').onkeydown=e=>e.stopPropagation()
$('tour').onclick=()=>visit(0)
$('tourBack').onclick=()=>visit(tourIndex-1)
$('tourForward').onclick=()=>visit(tourIndex+1)
$('tourEnd').onclick=stopTour
travel('AB1 forecourt');friend.visible=false

const club={name:'After Class',x:9500,z:160,door:[72,459],a:0,walls:[]}
let tiles=[],meters=[],party=[],dance=1,track=0,started=Date.now(),localFile='',syncAt=0
const deck=new Audio(),songs=['Dhol Rush','Midnight Circuit'],moves=['Stop','Bounce','Shuffle','Wave','Spin','Disco']
deck.loop=true;deck.volume=.33

let beams=[],reflector,bulbs=[]
function venue(){
 reflector=new Reflector(new T.PlaneGeometry(35.6,27.55),{textureWidth:640,textureHeight:384,color:0x64647e,clipBias:.004,multisample:0})
 reflector.position.set(club.x,.02,club.z);reflector.rotation.x=-pi/2;scene.add(reflector)
 for(let k of [-1,1]){
 let c=k>0?0x14d9ff:0xf945ab
 let light=new T.PointLight(c,95,24,1.65);light.position.set(club.x+k*6,5,club.z);scene.add(light);bulbs.push(light)
 for(let j=0;j<4;j++){
 let g=new T.Group();g.position.set(club.x+k*(4+j*3.45),11.8,club.z-9+j*4)
 let m=new T.Mesh(new T.CylinderGeometry(.08,1.85,16,28,1,true),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.068,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}))
 m.position.y=-8;g.add(m);scene.add(g)
 let lamp=new T.Sprite(new T.SpriteMaterial({map:glow,color:c,blending:T.AdditiveBlending,depthWrite:false}));lamp.scale.setScalar(3.5);g.add(lamp);beams.push([g,k,j])
 }
 }
}


function makeClub(){
 if(club.built)return
 club.built=true;venue()
 let start=walls.length
 frame(club.x,club.z,0,()=>{
 obstacle(0,-14,36,.4,14,0x110c25);obstacle(0,14,36,.4,14,0x1a1036)
 box(0,-.17,0,36,.3,28,0x0e0c23);box(0,13,0,36,.33,28,0x100925)
 for(let k of [-1,1]){
 obstacle(k*18,0,.42,28,14,0x13112b)
 for(let i=-12;i<=12;i+=3){
 box(k*17.68,5,i,.15,10,.17,i%2?0x1fe4ff:0xf926cb)
 box(0,12.7,i,35,.14,.12,i%2?0x564ce1:0xb633f0)
 }
 for(let j=0;j<4;j++)box(0,2+j*2.8,-13.65,35,.08,.15,0x8b3dec)
 for(let i=0;i<3;i++){
 let z=i*7-6
 frame(15*k,z,k*pi/2,()=>bench(0,0,5.7,0x8137a3))
 }
 obstacle(10*k,-10,3,2,7,0x1c1732)
 for(let y of [1.6,4,6]){
 frame(10*k,-8.94,0,()=>{
 for(let i=0;i<2;i++){
 let m=new T.Mesh(new T.CircleGeometry((y===6?.68:1.08)-.15*i,32),new T.MeshBasicMaterial({color:i?0x13091f:k===1?0x29d8ff:0xff41ad}))
 m.position.set(ox,y,oz+.03*i);scene.add(m)
 }
 })
 }
 }
 obstacle(0,-10,13,3,2.72,0x201736);box(0,2.75,-10,13.4,.25,3.5,0x9849ff)
 sign('A F T E R   C L A S S',0,8,-13.18,16,2.65,'#150c29','#ff69ce')
 sign('V I T V E R S E    /    D A N C E    H A L L',0,6.2,-13.15,14,.75,'#150c29','#6feeff')
 for(let j=-3;j<=3;j++)box(j*2,10.3,-13.48,.8,.15,1,0xe9e4ff)
 })
 club.walls=walls.splice(start);flushGeometry()
 for(let x=-6;x<=6;x++)for(let z=-4;z<=5;z++){
 let m=new T.Mesh(cube,new T.MeshBasicMaterial({transparent:true,opacity:.22,depthWrite:false}));m.scale.set(1.88,.08,1.88);m.position.set(club.x+x*1.92,.035,club.z+z*1.92+.8);scene.add(m);tiles.push([m,x,z])
 }
 for(let i=0;i<36;i++){
 let m=new T.Mesh(cube,new T.MeshBasicMaterial({color:i%2?0x43f8ff:0xff4fc1}));m.position.set(club.x-6+i*.345,1,club.z-8.39);m.scale.set(.23,1,.13);scene.add(m);meters.push(m)
 }
 for(let i=0;i<7;i++){
 let g=avatar();g.position.set(club.x+[0,-7,7,-9,9,-4,4][i],i?0:1.46,club.z+[-11.7,-3,-3,4,4,-5,-5][i]);g.rotation.y=pi+(i%2?-.4:.4);party.push(g)
 }
}
function playSong(i,offset=0){
 track=i;started=Date.now()-offset*1000;deck.src=i===2?localFile:'track'+i+'.wav';deck.currentTime=offset;deck.play().catch(()=>{if(inside===club)note('Tap Play to start the music')})
 $('song').textContent=i===2?'Local song':songs[i]
}
function danceMove(i){dance=i;Array.from($('moves').children).forEach((b,j)=>b.classList.toggle('selected',j===i))}
function clubEnter(){
 stopTour()
 makeClub();inside=club;firstPerson=false;p.set(club.x+(host?-1.6:1.6),0,club.z+2);resetView();me.rotation.y=pi;pitch=.08;zoom=10.4;danceMove(1)
 $('mix').hidden=false;playSong(track,track===2?0:((Date.now()-started)/1000)%32)
 if(dlg.open)dlg.close()
}
function clubFrame(){
 let active=inside===club
 $('mix').hidden=!active;$('club').hidden=active
 document.body.classList.toggle('dancing',active);if(!active){if(!deck.paused)deck.pause();return}
 $('pause').textContent=deck.paused?'Play':'Pause'
 let t=deck.currentTime*2*pi*2
 beams.forEach(([g,k,j])=>{g.rotation.z=-k*(.38+.28*sin(t*.092+j));g.rotation.x=.21*sin(j+t*.076)})
 tiles.forEach(([m,x,z])=>m.material.color.setHSL((.64+.13*sin(x*.5+t*.18)+.13*cos(z*.49+t*.23)+.09*sin(t*.08))%1,.84,.29+.11*sin(x*.84+z*.66+t*.44)))
 meters.forEach((m,i)=>{m.scale.y=.35+1.63*Math.abs(sin(t*.46+i*.71));m.position.y=.29+m.scale.y/2})
 party.forEach((g,i)=>g.pose(false,t,[0xd03d69,0x11d8bb,0xffbe26,0x8638ee,0xf12951,0x338cee,0x21ce83][i],i?1+i%5:3,t))
}
$('club').onclick=clubEnter
moves.forEach((s,i)=>btn(s,()=>danceMove(i),$('moves')))
$('next').onclick=()=>{playSong(track===0?1:0);send({song:track})}
$('pause').onclick=()=>deck.paused?deck.play().catch(()=>note('Select a playable track')):deck.pause()
$('vol').oninput=e=>deck.volume=e.target.value/100
$('pick').onchange=e=>{let f=e.target.files[0];if(f){if(localFile)URL.revokeObjectURL(localFile);localFile=URL.createObjectURL(f);playSong(2);note('Local song • Only you hear this file')}}


let timer
function note(t){$('notice').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('notice').textContent='',4600)}
function panel(title,html=''){keys={};$('content').innerHTML='<h2>'+title+'</h2>'+html;dlg.showModal()}
function btn(label,fn,el=$('content')){let b=document.createElement('button');b.textContent=label;b.onclick=fn;el.append(b);return b}
function openMap(){
 panel('Campus map','<small>Choose a numbered stop to travel. The orange arrow marks your position.</small><canvas id="plan" width="1250" height="936"></canvas><div id="stops"></div>')
 let plan=$('plan'),ctx=plan.getContext('2d'),spots=[],active=-1
 function render(){
 ctx.save();ctx.fillStyle='#b1ce8d';ctx.fillRect(0,0,1250,936);ctx.translate(77,23);ctx.lineCap='round';ctx.lineJoin='round'
 for(let [x,z,w,d] of [[115,160,117,99],[383,662,138,96],[997,616,150,86],[580,601,110,55]]){ctx.fillStyle='#dac09b';ctx.fillRect(x-w/2,z-d/2,w,d)}
 for(let route of routes){ctx.beginPath();for(let [x,z] of route)ctx.lineTo(x,z)
 for(let [w,col] of [[17,'#fff0ce'],[10,'#879089']]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()}}
 for(let [x,z,w,d,c,s] of walls){ctx.save();ctx.translate(x/scale,z/scale);ctx.rotate(-Math.atan2(s,c));ctx.scale(1/scale,1/scale);ctx.fillStyle='#695348';ctx.fillRect(-w,-d+4,2*w,2*d);ctx.fillStyle='#f6e7ca';ctx.fillRect(-w,-d,2*w,2*d);ctx.restore()}
 ctx.font='bold 26px Arial';ctx.textAlign='center';ctx.fillStyle='#183552';ctx.fillText('N ↑',1090,79)
 for(let [i,[x,z]] of spots.entries()){
 ctx.fillStyle=i===active?'#335aa0':'#14243a';ctx.beginPath();ctx.arc(x,z,21,0,pi*2);ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#c2fa60';ctx.fillText(i+1,x,z+9)
 }
 ctx.translate((inside?inside.door[0]:p.x)/scale,(inside?inside.door[1]:p.z)/scale);ctx.rotate(-yaw);ctx.fillStyle='#ff632b';ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(-14,14);ctx.lineTo(0,8);ctx.lineTo(14,14);ctx.closePath();ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke();ctx.restore()
 }
 const names=Object.keys(locations)
 for(let [i,name] of names.entries()){
 let [x,z]=locations[name];if(i===0)x+=57;if(i===1)x+=47;if(i===2)x-=53;if(name==='Winged lion')z+=30;if(name==='MPH')x-=25;if(name==='Mayuri mess')z+=54
 spots.push([x,z]);let b=btn(name,()=>{travel(name);dlg.close()},$('stops'))
 b.insertAdjacentHTML('afterbegin','<span>'+(i+1)+'</span>');b.onmouseenter=b.onfocus=()=>{active=i;render()}
 }
 plan.onclick=e=>{let r=plan.getBoundingClientRect(),x=(e.clientX-r.left)*1250/r.width-77,z=(e.clientY-r.top)*936/r.height-23
 let ds=spots.map(([a,b])=>Math.hypot(x-a,z-b)),min=Math.min(...ds)
 if(min<46){travel(names[ds.indexOf(min)]);dlg.close()}}
 render()
}




$('map').onclick=()=>{openMap();$('content').insertAdjacentHTML('beforeend','<p><small>Unofficial reconstruction with compressed distances and approximate locations. Visual references from <a target="_blank" style="color:white" href="https://vitsta360.techynar.com/">VITsta360</a> and Esri World Imagery. CC0 materials and sky by <a href="https://polyhaven.com/" target="_blank" style="color:white">Poly Haven</a>. Map data © <a style="color:white" href="https://openstreetmap.org/copyright" target="_blank">OpenStreetMap contributors</a>.</small></p>')}
$('styleBtn').onclick=()=>{panel('Choose a hoodie');for(let [name,c] of Object.entries({Blue:0x365df4,Mango:0xffb400,Rose:0xfc426d,Mint:0x12c68a,Black:0x161827}))btn(name,()=>{color=c;dlg.close()}).style.borderBottom='6px solid #'+c.toString(16).padStart(6,'0')}
onkeydown=e=>{if(!dlg.open){if(inside===club&&/^Digit[0-5]$/.test(e.code))danceMove(+e.key);if(e.key==='/'&&!dlg.open){e.preventDefault();$('chat').click();return}if(e.code==='KeyE'&&!e.repeat&&!$('enter').hidden){$('enter').click();return}
if(e.code==='Escape'&&tourIndex>=0)stopTour();if(e.code==='KeyV'&&inside&&!e.repeat)firstPerson=!firstPerson
keys[e.code]=true;if(e.code=='Enter'){$('chat').click();e.preventDefault()}}}
onkeyup=e=>keys[e.code]=false;onblur=()=>keys={}
for(let b of document.querySelectorAll('[data-k]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=true};b.onlostpointercapture=()=>keys[b.dataset.k]=false}
let cv=r.domElement
cv.onpointerdown=e=>cv.setPointerCapture(e.pointerId)
cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId)){yaw-=e.movementX*.006;pitch=T.MathUtils.clamp(pitch+e.movementY*.005,inside||firstPerson?-1.39:-.42,1.1)}}
cv.onwheel=e=>zoom=T.MathUtils.clamp(zoom+e.deltaY*.01,3,16)
let last=performance.now()
function draw(now){
 let dt=T.MathUtils.clamp((now-last)/1000,0,.055);last=now
 let a=+!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft),b=+!!(keys.KeyS||keys.ArrowDown)-!!(keys.KeyW||keys.ArrowUp),s=Math.sin(yaw),c=Math.cos(yaw),dx=a*c+b*s,dz=b*c-a*s
 walking=!!(a||b)

 if(walking){me.rotation.y=Math.atan2(-dx,-dz);let step=dt*(inside?(keys.ShiftLeft?10:5.8):(keys.ShiftLeft?20:9))/Math.hypot(a,b)
 if(clear(p.x+dx*step,p.z))p.x=inside?p.x+dx*step:T.MathUtils.clamp(p.x+dx*step,-58,806)
 if(clear(p.x,p.z+dz*step))p.z=inside?p.z+dz*step:T.MathUtils.clamp(p.z+dz*step,-10,640)}
 if(keys.Space&&!p.y)vy=8
 vy-=21*dt;p.y=Math.max(0,p.y+vy*dt);if(!p.y)vy=0
 updateDoors();me.visible=!firstPerson;clubFrame()
 let beat=deck.currentTime*4*pi
 me.pose(walking,now/1000,color,inside===club&&!walking?dance:0,beat)
 friend.pose(other.walk,now/1000,other.color,inside===club?other.move:0,beat)
 let d=.15
 while(d<zoom&&!firstPerson&&clear(p.x+s*d,p.z+c*d))d+=.14
 if(firstPerson||d<1.3){
 me.visible=false;cam.position.set(p.x,p.y+2.38,p.z)
 cam.lookAt(p.x-s,p.y+2.38-Math.tan(pitch),p.z-c)
 }else{
 cam.position.set(p.x+s*d*Math.cos(pitch),p.y+3.1+d*Math.sin(pitch),p.z+c*d*Math.cos(pitch));cam.lookAt(p.x,p.y+(inside===club?1.52:3.13),p.z)
 if(inside)cam.position.y=Math.min(5.5,cam.position.y)
 }
 let nearest='',min=Infinity
 for(let [name,[x,z]] of Object.entries(areas)){let l=Math.hypot(x-p.x,z-p.z);if(l<min){min=l;nearest=name}}
 $('zone').textContent=(tourIndex>=0?stops[tourIndex][0]:inside?placeName():nearest)+' · '+(friend.visible?'2 players':'Solo')
 $('play').hidden=!tables.some(([x,z])=>Math.hypot(x-p.x,z-p.z)<4)
 audio.volume=Math.max(0,1-p.distanceTo(friend.position)/30)
 fill.visible=!!inside;updateShadows(p.x,p.z)
 if(reflector){reflector.visible=inside===club;for(let l of bulbs)l.visible=inside===club}
 scene.environmentIntensity=night?.04:inside===club?.12:.45
 if(inside===club){sun.intensity=.43;fill.intensity=.69}else fill.intensity=.85
 r.render(scene,cam);requestAnimationFrame(draw)
}
let peer,conn,other={color:0xf04466},stream,call,audio=new Audio(),host=!location.hash,historyLog=[],room=''
const send=data=>{if(conn?.open)conn.send(data)}

const marker=new T.Group()
scene.add(marker);marker.position.set(103*scale,.085,145*scale);marker.rotation.y=-2.665
const spawnBase=new T.Mesh(new T.CylinderGeometry(3.55,3.62,.10,80),new T.MeshStandardMaterial({color:0x26374a,metalness:.33,roughness:.42}))
marker.add(spawnBase)
for(let [rad,width] of [[3.38,.09],[2.85,.044],[1.44,.04]]){
 let ring=new T.Mesh(new T.RingGeometry(rad-width,rad,90),new T.MeshBasicMaterial({color:0x78f8de}));ring.rotation.x=-pi/2;ring.position.y=.065;marker.add(ring)
}
for(let i=0;i<16;i++){
 let a=i*pi/8,notch=new T.Mesh(cube,new T.MeshBasicMaterial({color:i%4===0?0xffffff:0x56bbbd}))
 notch.position.set(3.05*sin(a),.071,3.05*cos(a));notch.rotation.y=a;notch.scale.set(.06,.02,.28);marker.add(notch)
}
let pad=document.createElement('canvas');pad.width=768;pad.height=180
let ctx=pad.getContext('2d');ctx.fillStyle='#effffd';ctx.font='bold 117px Arial';ctx.textAlign='center';ctx.fillText('SPAWN',384,127)
let label=new T.Mesh(new T.PlaneGeometry(3.26,.79),new T.MeshBasicMaterial({map:new T.CanvasTexture(pad),transparent:true}));label.position.set(0,.079,2.02);label.rotation.x=-pi/2;marker.add(label)
const backToSpawn=()=>{travel('AB1 forecourt');if(dlg.open)dlg.close();note('AB1 forecourt • Spawn')}
$('respawn').onclick=backToSpawn
function log(msg){
 historyLog.push(msg);if(historyLog.length>40)historyLog.shift()
 let el=$('history');el.replaceChildren()
 for(let line of historyLog){
 let row=document.createElement('div'),name=document.createElement('strong'),i=line.indexOf(' · ')
 if(i>=0){name.textContent=line.slice(0,i)+'  ';row.append(name);line=line.slice(i+3)}
 row.append(document.createTextNode(line));el.append(row)
 }
 el.scrollTop=el.scrollHeight
 if($('talk').classList.contains('closed'))$('chat').textContent='Chat •'
}
function toggleTalk(show){
 $('talk').classList.toggle('closed',!show);$('chat').textContent='Chat';$('collapse').textContent=show?'−':'+'
 if(!show)$('say').blur()
}
$('collapse').onclick=()=>toggleTalk($('talk').classList.contains('closed'))
$('chat').onclick=()=>{toggleTalk(true);$('say').focus()}
$('say').onfocus=()=>keys={}
$('say').onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')e.target.blur()}
$('chatForm').onsubmit=e=>{
 e.preventDefault();let chat=$('say').value.trim()
 if(chat){if(conn?.open)send({chat});log((conn?.open?'You':'You (solo)')+' · '+chat);$('say').value=''}
 $('say').blur()
}
log('Welcome to VITVerse. Invite a friend to chat.')
toggleTalk(innerWidth>800)
const startStop=Number(new URLSearchParams(location.search).get('tour'))
if(host&&Number.isInteger(startStop)&&startStop>=1&&startStop<=stops.length)visit(startStop-1)


function bind(c){
 c.on('open',()=>{if(conn?.open){c.close();return}conn=c;friend.visible=true;log('Room · Friend joined');reset();note('Friend connected • Press Enter to chat');dlg.close();if(!host&&!inside)p.x+=2;send({voice:!!stream})})
 c.on('data',m=>{if(c!==conn||!m)return
 if(Array.isArray(m.pos)&&m.pos.length===4&&m.pos.every(n=>Number.isFinite(n)&&Math.abs(n)<10000)){friend.position.set(...m.pos);friend.rotation.y=m.pos[3];other={color:Number(m.color)||0xff3344,walk:!!m.walk,move:Number.isInteger(m.move)&&m.move>=0&&m.move<=5?m.move:0}}
 if((m.song===0||m.song===1)&&inside===club&&track!==2)playSong(m.song)
 if(!host&&inside===club&&m.club&&m.playing&&track!==2&&(m.sound===0||m.sound===1)&&Number.isFinite(m.time)&&m.time>=0&&m.time<33&&!deck.paused&&performance.now()>syncAt){
 if(track!==m.sound)playSong(m.sound,m.time)
 else if(Math.abs(deck.currentTime-m.time)>.45)deck.currentTime=m.time
 syncAt=performance.now()+1600
 }
 if(typeof m.chat==='string')log('Friend · '+m.chat.slice(0,150))
 if(typeof m.voice==="boolean")remoteReady=m.voice; if(m.voice&&host&&stream&&!call)link(peer.call(c.peer,stream))
 if(m.voice===false){call?.close();call=null;audio.srcObject=null}
 if(m.move!==undefined&&turn!==mine())move(m.move,false)
 if(m.reset)reset()
 })
 c.on('close',()=>{if(c===conn){remoteReady=false;friend.visible=false;conn=null;mute();reset();note('Friend left the room')}})
 c.on('error',()=>note('Connection failed. Try a new room.'))
}
function connect(){
 peer=new Peer()
 peer.on('open',id=>{if(host){room=location.href.split('#')[0]+'#'+id;invite()}else bind(peer.connect(location.hash.slice(1),{reliable:true}))})
 peer.on('connection',c=>host?bind(c):c.close())
 peer.on('call',c=>{if(stream&&conn?.peer===c.peer){link(c);c.answer(stream)}else c.close()})
 peer.on('error',()=>{note('Could not connect. Check your network or ask for a fresh link.');if(!room)peer=null})
}
function invite(){
 panel('Play with a friend','<p>Two players per room. Keep this tab open and send the link only to someone you trust. Peer-to-peer connections can reveal IP addresses.</p>')
 if(!host){btn('Start my own room',()=>location.replace(location.href.split('#')[0]+'?new='+Date.now()));return}
 if(!room){btn(peer?'Connecting…':'Create room',()=>{if(!peer){connect();invite()}});return}
 let input=document.createElement('input');input.readOnly=true;input.value=room;$('content').append(input)
 btn('Copy room link',async()=>{try{await navigator.clipboard.writeText(room);dlg.close();note('Link copied')}catch{input.select()}})
 btn('End room',()=>location.reload())
}
$('invite').onclick=invite
function link(c){call=c;c.on('stream',s=>{audio.srcObject=s;audio.play().catch(()=>note('Tap to enable audio'))});c.on('close',()=>{if(call===c)call=null})}
addEventListener('click',()=>{if(audio.srcObject)audio.play().catch(()=>{})})
function mute(){stream?.getTracks().forEach(t=>t.stop());stream=null;call?.close();call=null;audio.srcObject=null;send({voice:false});$('mic').textContent='Mic off'}
$('mic').onclick=async()=>{if(stream)return mute();if(!conn?.open)return note('Invite a friend before joining voice.')
 try{stream=await navigator.mediaDevices.getUserMedia({audio:true});if(!conn?.open)return mute();$('mic').textContent='Mic on';send({voice:true});if(host&&remoteReady)link(peer.call(conn.peer,stream));note('Both players need Mic on. Volume fades with distance.')}catch{note('Microphone unavailable. Check browser permissions.')}}
let remoteReady=false

setInterval(()=>send({pos:[p.x,p.y,p.z,me.rotation.y%(2*Math.PI)],walk:walking,color,move:inside===club&&!walking?dance:0,club:inside===club,playing:!deck.paused,sound:track,time:deck.currentTime}),75)
let cells,turn,result,bot
function mine(){return !friend.visible||host?'X':'O'}
function reset(){clearTimeout(bot);cells=Array(9).fill('');turn='X';result='';paint()}
function win(t){return ['012','345','678','036','147','258','048','246'].some(l=>[...l].every(i=>cells[i]===t))}
function move(i,local){
 if(!Number.isInteger(i)||i<0||i>8||cells[i]||result||local&&mine()!==turn)return
 cells[i]=turn;if(local)send({move:i});else if(friend.visible&&(!dlg.open||!$('grid')))note('Friend played a move • Open Games')
 if(win(turn))result=turn===mine()?'You win!':friend.visible?'Friend wins':'Computer wins'
 else if(cells.every(Boolean))result='Draw'
 turn=turn==='X'?'O':'X';paint()
 if(!friend.visible&&turn==='O'&&!result)bot=setTimeout(()=>{let options=[4,0,8,2,6,1,3,5,7].filter(i=>!cells[i]);let find=t=>options.find(i=>{cells[i]=t;let w=win(t);cells[i]='';return w});move(find('O')??find('X')??options[0],false)},380)
}
function paint(){if(!$('grid'))return;$('grid').replaceChildren();$('status').textContent=result||((mine()===turn?'Your':friend.visible?'Friend’s':'Computer’s')+' turn · '+turn);cells.forEach((v,i)=>btn(v,()=>move(i,true),$('grid')).ariaLabel='Square '+(i+1)+' '+v)}
$('play').onclick=$('games').onclick=()=>{panel('Tic-tac-toe','<p id="status"></p><div id="grid"></div>');btn('New game',()=>{reset();send({reset:true})});paint()}
reset();requestAnimationFrame(draw)
if(!host){panel('Join a friend?','<p>Joining connects your browser directly to another player and may reveal your IP address. Only join someone you trust.</p>');btn('Join room',()=>{dlg.close();connect()});btn('Play solo',()=>{history.replaceState(null,'',location.pathname);host=true;dlg.close()})}




