import test from 'node:test'
import assert from 'node:assert/strict'
import { geometry } from './geometry.js'
import { buildMountain } from '../src/mountain.js'
import { counterAt, trail, summit, elevation, center } from '../src/trek.js'
import { movePlayer, initialMotion } from '../src/physics.js'

const g=geometry()
buildMountain({add(){}},g)
test('the marked trail can be climbed and descended without flying or jumping',()=>{
  const p={x:center,y:0,z:366}
  const v={...initialMotion(),terrain:elevation,yaw:0}
  for(const goal of [228,366]){
    for(let i=0;i<1600 && Math.abs(p.z-goal)>.3;i++){
      const dz=Math.sign(goal-p.z)
      const dx=trail(p.z+dz*1.5)-p.x
      const length=Math.hypot(dx,1.5)
      movePlayer(p,v,{x:dx/length,z:dz*1.5/length,vertical:0},g.walls,170,1/60)
      assert.ok(v.grounded,JSON.stringify(p))
    }
    assert.ok(Math.abs(p.z-goal)<.4,JSON.stringify(p))
    assert.equal(p.y,goal===228?summit:0)
  }
})
test('all three counters are reachable and stop players at the counter',()=>{
  for(const x of [center-16,center,center+16]){
    const p={x,y:summit,z:211}
    const v={...initialMotion(),terrain:elevation,yaw:0}
    for(let i=0;i<100;i++)movePlayer(p,v,{x:0,z:-1,vertical:0},g.walls,170,1/60)
    assert.ok(counterAt(p))
    assert.ok(p.z>203 && p.z<204 && p.y===summit,JSON.stringify(p))
  }
})
