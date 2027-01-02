import test from 'node:test'
import assert from 'node:assert/strict'
import { geometry, walk } from './geometry.js'
import { buildSatelliteCampus, special, dining, approach } from '../src/satelliteCampus.js'
import { createInteriors } from '../src/createInteriors.js'
import { scale } from '../src/campusLayout.js'
import { walkingStudents } from '../src/students.js'

const g = geometry()
buildSatelliteCampus({...g,road() {}})
const interiors = createInteriors(g)
test('Special Block has six wings, two arcades and an unobstructed route to the lobby',()=>{
  const block=interiors.buildings.find(b=>b.name==='Special Block')
  const wings=g.walls.filter(w=>w[2]===11.6 && w[3]===5)
  assert.equal(wings.length,6)
  assert.equal(wings.filter(w=>w[6]>0).length,2)
  const [x,z,a]=approach(special,35)
  const p={x:x*scale,y:0,z:z*scale}
  walk(g.walls,p,0,-1,333,false,a)
  assert.ok(Math.hypot(p.x-block.door[0],p.z-block.door[1])<3)
  assert.ok(wings.every(w=>Math.abs(w[7]-3*3.55)<.001))
  assert.equal(block.upper.upper.level,2)
  assert.equal(block.upper.upper.lower,block.upper)
  assert.equal(block.upper.upper.upper,undefined)
  assert.ok(!interiors.buildings.some(b=>b.name==='AB Dakshin'))
  for(const b of interiors.buildings) assert.ok(b.x+24<10000)
})
test('Large Dining 2 approach reaches its doors',()=>{
  const hall=interiors.buildings.find(b=>b.name==='Large Dining 2')
  const [x,z,a]=approach(dining,24)
  const p={x:x*scale,y:0,z:z*scale}
  walk(g.walls,p,0,-1,51,false,a)
  assert.ok(Math.hypot(p.x-hall.door[0],p.z-hall.door[1])<2)
})
test('walking student pool is capped and clears indoors',()=>{
  for(const mobile of [false,true]){
    const pool=[]
    const update=walkingStudents({mobile,cam:{position:{x:433,z:465}}},()=>{
      const m={position:{set(){}},rotation:{},pose(){},add(){},dress(){},traverse(){}}
      pool.push(m)
      return m
    })
    const previous=globalThis.document
    globalThis.document={createElement:()=>({getContext:()=>({beginPath(){},roundRect(){},fill(){},stroke(){},fillText(){}})})}
    try {
      update(1,false)
      assert.equal(pool.length,mobile?1:2)
      update(2,true)
      assert.ok(pool.every(m=>!m.visible))
    } finally { globalThis.document=previous }
  }
})
