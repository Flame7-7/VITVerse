import { scale, block1Site } from './campusLayout.js'
import { g1Site } from './girlsHostel.js'

// Map anchors use campus units. Building dimensions and door offsets use world units.
export const special = { x: 767, z: 835, angle: -.12, door: -12 }
export const dining = { x: 976, z: 858, angle: -.05 }
export function approach(site, distance) {
  const a = site.angle
  return [site.x + distance*Math.sin(a)/scale, site.z + distance*Math.cos(a)/scale, a]
}

export function buildSatelliteCampus({ at, frame, box, post, sign, solid, ground, tree, hedge, road }) {
  const ivory = 0xeee9da, trim = 0xfff8e8, ink = 0x263d4a, terracotta = 0xad5539
  const half = Math.PI/2
  // Repeated bays on both sides of a wing, with a continuous roof parapet.
  function wing(x,z,a,w,d,floors,paint=ivory,arcade=false) {
    frame(x,z,a,()=>{
      const h = floors*3.55, base = arcade ? 3.55 : 0
      box(0,(base+h)/2,0,w,h-base,d,paint)
      solid(0,0,w,d,h,base)
      box(0,h+.08,0,w+.25,.2,d+.25,0xd6d2c4)
      const bays = Math.max(2,Math.round(w/3.4))
      for (const side of [-1,1]) {
        box(0,h+.35,side*(d/2-.08),w,.43,.18,trim)
        box(side*(w/2-.08),h+.35,0,.18,.43,d,trim)
        for(let j=arcade?1:0;j<floors;j++) {
          const y=3.55*j
          box(0,y+.18,side*d/2,w,.36,.46,trim)
          for(let i=0;i<bays;i++) {
            const u=w*((i+.5)/bays-.5)
            box(u,y+1.92,side*(d/2+.04),1.64,1.75,.14,ink,null,undefined,0,'room')
            box(u,y+2.87,side*(d/2+.19),1.94,.12,.55,trim)
          }
        }
      }
    })
  }

  // Six faces around an open court. The south and north passages stay clear.
  at(special.x,special.z,special.angle,()=>{
    const floors = 3, tower = floors*3.55+.87
    ground(0,0,56,56,'#ceb999',.014,'pave')
    ground(0,0,5.4,67,'#e0cbae',.058,'walk')
    for (let i=0;i<6;i++) frame(0,0,i*Math.PI/3,()=>{
      const gate = i===0 || i===3
      wing(0,20,0,23.2,10,floors,ivory,gate)
      // Corner stair towers fill the joint between the two angled wings.
      frame(11.55,20,Math.PI/6,()=>{
        box(0,tower/2,0,5.8,tower,11.6,i%3===0?0xe0aa36:0xcabda9)
        solid(0,0,5.8,11.6,tower)
        box(0,tower+.14,0,6.12,.28,11.93,trim)
        for (let f=0;f<floors;f++) box(0,1.94+f*3.55,5.85,3.54,1.48,.14,ink)
      })
      if(gate) for(const k of [-1,1]) {
        box(k*7.34,1.78,20,8.5,3.56,10,terracotta)
        solid(k*7.34,20,8.5,10,3.56)
        for (const z of [15,25]) box(k*3.29,1.86,z,.53,3.72,.54,trim)
      }
      for(let f=1;f<=floors;f++) {
        const y=f*3.55
        box(0,y,14.25,17.36,.18,1.64,trim)
        box(0,y+.49,13.47,16,.88,.16,0xd6b99a)
        box(0,y+1.03,13.47,16,.09,.1,ink)
      }
      if(!gate) {
        hedge(0,10.8,9,1.16,.67)
        tree(0,9.4,.9)
        box(0,.56,7.6,4.4,.19,.78,0x92532e)
        for (const k of [-1,1]) box(k*1.7,.25,7.6,.23,.5,.62,ink)
        solid(0,7.6,4.4,.78,.65)
      }
    })
    sign('SPECIAL BLOCK',0,4.62,25.48,11.4,1.44,'#21413f','#ffe7ad')
    sign('RESIDENCE',0,4.69,-13.24,8,1.14,'#21413f','#ffe7ad')
    for(const k of [-1,1]) {
      ground(k*5.5,0,5.4,10,'#89ac54',.045)
      for (const z of [-3,3]) post(k*4.6,.34,z,.63,.68,terracotta)
    }
  })

  // Older aerial view: paired quadrangles, staggered wings, U and H plans.
  at(g1Site.x,g1Site.z,g1Site.angle,()=>{
    wing(0,-34,0,75,9,6)
    for(const x of [-33,0,33]) wing(x,-20.75,half,17.5,9,6,0xe2c8b3)
  })
  // The angled and L-shaped wings stand behind the existing G2 frontage.
  at(421,479,.08,()=>{
    wing(0,0,0,24,8,6)
    wing(-8,-10,half,13,8,6)
    wing(7,11,half,14,8,6)
  })
  at(366,476,.12,()=>{
    wing(-7,0,-.73,22,9,6)
    wing(9,-1,.73,27,9,6)
  })
  at(block1Site.x,block1Site.z,block1Site.angle,()=>{
    wing(0,-40,0,84,10,7)
    for(const x of [-37,37]) wing(x,-23.5,half,23,10,7)
  })
  for(const [x,z] of [[895,774],[961,788]]) at(x,z,-.05,()=>{
    wing(-14,-18,half,12,9,7)
    wing(2,-28,0,41,8,7)
    wing(17,-20,half,8,7,7)
  })
  at(900,869,-.05,()=>{
    for (const k of [-1,1]) wing(k*20,10,half,20,10,7,0xc28063)
  })
  at(1033,870,-.05,()=>{
    for(const k of [-1,1]) {
      wing(k*15,-20,half,16,11,7)
      wing(k*15,10,half,20,11,7)
    }
  })
  at(dining.x,dining.z,dining.angle,()=>{
    wing(0,0,half,32,18,2,0xd9be86)
    for(const k of [-1,1]) {
      box(k*3,7.3,0,3,.31,19,0x98b6c0)
      post(k*5,1.8,11,.29,3.6,ink)
    }
    box(0,3.69,10,12,.36,5,trim)
    sign('LARGE DINING 2',0,3.7,12.56,10,1.04,'#8d3925')
  })
  at(139,215,-2.9,()=>wing(0,-17,half,26,8,6,ivory,true))
  at(10,154,1.62,()=>{
    wing(0,13.4,0,16,11,4,ivory,true)
    for(const k of [-1,1]) {
      box(k*6,1.77,17,.55,3.54,.55,trim)
      solid(k*6,17,.55,.55,3.54)
    }
    sign('LAB COMPLEX',0,4.65,19.16,10,1.25,'#284793')
  })
  road([[852,789],[850,912],[944,912],[1103,912],[1115,805]],5,false)
  road([[850,912],[765,897],[688,882],[655,845]],4,false)
  road([[951,796],[946,912]],4,false)
  // Short paths connect the southern row to the perimeter road.
  for(const site of [special,dining]) at(site.x,site.z,site.angle,()=>{
    const start = site === special ? 32 : 16
    const end = site === special ? 39 : 34
    ground(0,(start+end)/2,4,end-start,'#d0bea2',.072,'walk')
    for(const k of [-1,1]) {
      hedge(k*3,(start+end)/2,1,end-start,.64)
      tree(k*5,start+2,.82)
    }
  })
  for (const [x,z,w,a] of [[492,456,62,.08],[535,491,36,half],[244,471,86,.14],
    [95,536,68,.32],[132,329,91,.16],[912,815,39,-.06],[1084,864,44,half],
    [708,815,35,.1],[112,465,88,half],[297,439,64,.15]]) {
    at(x,z,a,()=>{
      for(let i=0;i<w;i+=5) tree(i-w/2,Math.sin(i)*1.3,.82+.3*Math.cos(i*.75))
    })
  }
  // Fields and windbreaks between the building clusters.
  for(const [x,z,w,d,a] of [[266,158,57,146,.08],[361,172,63,138,.08],
    [207,388,134,86,.12],[383,383,82,71,.09],[116,62,43,58,.1]]) {
    at(x,z,a,()=>{
      ground(0,0,w,d,'#98b96a',.002,'earth')
      for(let k=0;k<8;k++) {
        const u=w*((k+.5)/8-.5)
        box(u,.012,0,.21,.017,d-2,0x907749)
        tree(u,d/2+1,.68+.12*(k%3))
      }
    })
  }
}
