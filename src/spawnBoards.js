import * as T from 'three'

function poster(news) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 576
  const c = canvas.getContext('2d')
  function rect(x,y,w,h,color,r=0) {
    c.fillStyle=color
    c.beginPath()
    c.roundRect(x,y,w,h,r)
    c.fill()
  }
  function text(label,x,y,size,color) {
    c.fillStyle=color
    c.font='900 '+size+'px Arial'
    c.fillText(label,x,y)
  }
  const ink='#102437', accent=news?'#c0ff60':'#ffafca'
  rect(0,0,1024,576,news?'#164641':'#543047')
  rect(0,0,1024,148,ink)
  rect(0,142,1024,7,accent)
  c.textAlign='center'
  text(news?'CAMPUS NEWS':'CONFESSIONS',512,109,98,accent)
  if (news) {
    rect(40,180,944,296,'#fffbeb',8)
    rect(68,211,343,231,'#a7dbec')
    rect(68,398,343,44,'#91b862')
    rect(104,303,269,104,'#ca8062')
    rect(174,267,125,140,'#f2c69b')
    rect(166,258,141,13,ink)
    for(let i=0;i<8;i++) for(let j=0;j<2;j++)
      rect(120+i*31,320+j*36,17,24,ink)
    rect(216,369,42,38,ink)
    text('AB2',235,307,34,ink)
    text('VITVERSE',690,284,86,ink)
    rect(451,309,489,8,'#269078')
    for(let i=0;i<3;i++) rect(451,344+33*i,i===2?283:489,14,'#71858c',6)
  } else {
    for(let i=0;i<4;i++){
      c.save()
      c.translate(153+i*239,329+(i%2)*14)
      c.rotate([-.09,.05,-.04,.085][i])
      rect(-104,-125,216,260,'#361d33',4)
      rect(-108,-130,216,257,['#ffe59e','#b1efdb','#ffc5cd','#e2d4ff'][i],4)
      rect(-10,-119,20,20,'#c64b4e',10)
      text('♥',0,-25,72,'#c63858')
      for(let j=0;j<4;j++) rect(-76,j*27,j===3?88:152,9,'#84666c',4)
      c.restore()
    }
  }
  text(news?'ANNOUNCEMENTS':'ANONYMOUS NOTES',512,550,50,'#fffaf2')
  const map = new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}

export function spawnBoards({scene,frame,box,solid}, [sx,sz]) {
  const boards = []
  for (const side of [1,-1]) {
    const news = side < 0
    const x = sx+side*5.35, z = sz+4.85, angle = Math.PI+side*.62
    boards.push({x,z,id:news?'news':'confessions',title:news?'Campus news':'Confessions'})
    frame(x,z,angle,()=>{
      const steel=0x193145
      for (const k of [-1,1]) {
        box(k*1.83,1.87,0,.16,3.74,.23,steel)
        box(k*1.83,.15,0,.54,.3,.76,0xc5b7a1)
        box(k*1.83,3.64,.21,.13,.48,.72,steel)
      }
      box(0,2.16,0,4.56,2.62,.23,steel)
      box(0,3.87,0,4.97,.16,1.17,steel)
      box(0,3.84,.59,4.97,.1,.06,news?0xbfff67:0xff96b5)
      box(0,3.77,.39,3.4,.05,.1,0xfff4d1,null,undefined,0,'daylight')
      solid(0,0,4.56,.48,3.95)
    })
    const face=new T.Mesh(new T.PlaneGeometry(4.34,2.44),new T.MeshBasicMaterial({map:poster(news),toneMapped:false}))
    face.rotation.y=angle
    face.position.set(x+.13*Math.sin(angle),2.16,z+.13*Math.cos(angle))
    scene.add(face)
  }
  return p => !p || p.y>1.6 ? null : boards.find(b=>Math.hypot(b.x-p.x,b.z-p.z)<4.1)
}
