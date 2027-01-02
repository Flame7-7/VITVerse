import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { createCampusHub } from '../campusHub.js'
import { defaultLook } from '../src/appearance.js'
import { initialMotion, movePlayer } from '../src/physics.js'
import { decodeMessage } from '../src/protocol.js'

test('hand hits the nearest player in front, respects cooldown and rejects forged targets', async t => {
  const hub = createCampusHub()
  t.after(hub.stop)
  const swings = []
  function player(z) {
    const ws = new EventEmitter()
    ws.readyState = 1
    ws.send = raw => {
      const msg = JSON.parse(raw)
      if (msg.swing === 0) swings.push(msg)
    }
    ws.close = () => ws.emit('close')
    const send = data => ws.emit('message', JSON.stringify(data))
    hub.connect(ws)
    send({hello:'Student'+Math.abs(z),target:0})
    const pose = {pos:[0,0,z,0],look:defaultLook,action:'idle',club:false,move:0,sound:0,time:0,playing:false}
    send(pose)
    return {send,pose}
  }
  const a=player(0)
  player(1)
  player(-3)
  player(-2)
  a.send({slap:true})
  assert.equal(swings.length,0)
  assert.equal(decodeMessage({...a.pose,item:'invalid'}),null)
  await new Promise(resolve => setTimeout(resolve,35))
  a.send({...a.pose,item:'hand'})
  a.send({slap:true,target:1})
  assert.equal(swings.length,0)
  a.send({slap:true})
  a.send({slap:true})
  assert.equal(swings.length,4)
  assert.deepEqual(swings[0].hit,[3,0,-1])
})
test('a slap launches and lands in four units of open space and stops at walls',()=>{
  for(const blocked of [true,false]){
    const p={x:0,y:0,z:0}
    const v={...initialMotion(),yaw:0,knock:.46,vx:14,vy:7,grounded:false,grace:0}
    const walls=blocked?[[2,0,.1,5,1,0,0,6]]:[]
    for(let i=0;i<90;i++){
      movePlayer(p,v,{x:0,z:0,vertical:0},walls,72,1/60)
      if(i===18) assert.ok(p.y>1)
    }
    assert.ok(v.grounded)
    assert.ok(blocked ? p.x<1.5 : p.x>4 && p.x<5)
  }
})
