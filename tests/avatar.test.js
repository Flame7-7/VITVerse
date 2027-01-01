import assert from 'node:assert/strict'
import test from 'node:test'
import { Scene, Vector3 } from 'three'
import { createAvatarFactory } from '../src/avatar.js'
import {
  actions,
  catalog,
  currentAction,
  dances,
  defaultLook,
  avatarScale,
  presets,
  features,
  validLook,
} from '../src/appearance.js'
import { decodeMessage, readRoomPacket } from '../src/protocol.js'

const factory = createAvatarFactory({ scene: new Scene(), shade: null })
test('All six characters have unique, valid looks and exactly one visible hairstyle', () => {
  const avatar = factory()
  assert.equal(new Set(presets.map(p => p.look.join(','))).size, 6)
  for (const { look } of presets) {
    assert.ok(validLook(look))
    avatar.pose('idle', 1, look)
    assert.equal(avatar.scale.y, avatarScale)
    catalog.hair.choices.forEach((_, i) => {
      assert.equal(avatar.getObjectByName('hair' + i).visible, i === look[1])
    })
  }
})
const sample = {
  pos: [0, 0, 0, 0],
  action: 'idle',
  look: defaultLook,
  move: 0,
  club: false,
  playing: false,
  sound: 0,
  time: 0,
}
test('appearance uses bounded choices and validates every index in a relayed frame', () => {
  for (let i = 0; i < features.length; i++) {
    const length = catalog[features[i]].choices.length
    for (const value of [length, -1, 0.5, '0', null, {}, [0], Infinity, NaN]) {
      const look = [...defaultLook]
      look[i] = value
      assert.equal(validLook(look), false)
      assert.equal(
        readRoomPacket({
          frame: [
            { id: 0, state: sample },
            { id: 1, state: { ...sample, look } },
          ],
        }),
        null,
      )
    }
  }
  for (const look of [undefined, {}, Array(7), [...defaultLook, 0], '<img src=x>'])
    assert.equal(validLook(look), false)
  const look = [5, 3, 3, 7, 3, 3, 2]
  const state = decodeMessage({ ...sample, look, action: 'dance', move: dances.length - 1 })
  assert.deepEqual(state.look, look)
  look.fill(0)
  assert.equal(state.look[3], 7)
  for (const action of ['dance', 'constructor', '<b>sit</b>', 1, [], {}])
    assert.equal(decodeMessage({ ...sample, action }), null)
})
test('motion overrides gestures, separates run, jump, fall, hover and glide', () => {
  const view = { grounded: true, vx: 0, vz: 0 }
  assert.equal(currentAction(view), 'idle')
  assert.equal(currentAction(view, 8), 'dance')
  view.emote = 'sit'
  assert.equal(currentAction(view, 2), 'sit')
  Object.assign(view, { walking: true, vx: 9 })
  assert.equal(currentAction(view), 'walk')
  view.vx = 15
  assert.equal(currentAction(view), 'run')
  Object.assign(view, { grounded: false, vy: 6 })
  assert.equal(currentAction(view), 'jump')
  view.vy = -2
  assert.equal(currentAction(view), 'fall')
  view.flying = true
  assert.equal(currentAction(view), 'glide')
  view.walking = false
  assert.equal(currentAction(view), 'fly')
})
function material(g, key) {
  let result
  g.traverse((m) => {
    if (m.material?.name === key) result = m.material
  })
  return result
}
test('shared geometry keeps each avatar’s clothing, skin, accessories and fade independent', () => {
  const a = factory(),
    b = factory()
  const look = [4, 2, 1, 3, 2, 3, 2]
  a.dress(look)
  assert.equal(a.getObjectByName('pack').visible, false)
  assert.equal(a.getObjectByName('hair2').visible, true)
  assert.equal(a.getObjectByName('hair0').visible, false)
  assert.equal(a.getObjectByName('lenses').visible, true)
  assert.equal(b.getObjectByName('pack').visible, true)
  assert.equal(b.getObjectByName('hair0').visible, true)
  assert.equal(b.getObjectByName('frames').visible, false)
  assert.equal(
    a.getObjectByName('arm1').children.at(-1).geometry,
    b.getObjectByName('arm1').children.at(-1).geometry,
  )
  assert.equal(material(a, 'skin').color.getHex(), catalog.skin.colors[4])
  assert.equal(material(a, 'top').color.getHex(), catalog.top.colors[3])
  assert.equal(material(b, 'top').color.getHex(), catalog.top.colors[0])
  a.fade(0.5)
  assert.equal(material(b, 'top').opacity, 1)
  b.dress(look)
  assert.equal(material(a, 'skin').color.getHex(), material(b, 'skin').color.getHex())
  b.dress(defaultLook)
  assert.equal(b.getObjectByName('frames').visible, false)
})
test('all poses and dances animate on a finite joint rig without changing player heading', () => {
  const student = factory()
  student.rotation.y = 0.75
  let ticks = 0
  for (const action of actions) {
    const moves = action === 'dance' ? dances.slice(1).map((_, i) => i + 1) : [0]
    for (const move of moves) {
      let first
      for (let i = 0; i < 90; i++) {
        const t = ++ticks / 60
        student.pose(action, t, defaultLook, move, t * 12)
        student.updateMatrixWorld(true)
        if (i === 48) first = student.getObjectByName('arm1').matrixWorld.clone()
      }
      student.traverse((part) => assert.ok(part.matrixWorld.elements.every(Number.isFinite)))
      assert.notDeepEqual(student.getObjectByName('arm1').matrixWorld.elements, first.elements)
      assert.equal(student.rotation.y, 0.75)
    }
  }
})
test('feet clear the floor during transitions and the camera only lowers for sitting', () => {
  const a = factory()
  const foot = new Vector3()
  let tick = 0
  for (const state of ['idle', 'run', 'walk', 'dance', 'sit', 'idle']) {
    for (let i = 0; i < 60; i++) {
      const t = ++tick / 60
      a.pose(state, t, defaultLook, state === 'dance' ? 1 : 0, t * 12)
      if (state !== 'sit' && i === 59) assert.ok(a.seated < 0.001)
      for (const k of [-1, 1]) {
        a.getObjectByName('ankle' + k).getWorldPosition(foot)
        assert.ok(foot.y >= 0.149 * avatarScale, state + ' at ' + foot.y)
      }
    }
  }
})
test('sitting lowers the name tag and returns to standing with level feet', () => {
  const student = factory()
  const ankle = student.getObjectByName('ankle1')
  let t = 0
  for (const state of ['idle', 'sit', 'idle']) {
    for (let i = 0; i < 90; i++) student.pose(state, (t += 1 / 60), defaultLook)
    const y = ankle.getWorldPosition(new Vector3()).y
    assert.ok(Math.abs(y - 0.15 * avatarScale) < 0.024, 'ankle height ' + y)
    assert.equal(student.labelHeight < 2.3, state === 'sit')
  }
})

test('admin wings animate and disappear when an avatar is reused', () => {
  const avatar = factory()
  avatar.admin = true
  avatar.pose('idle', 0, defaultLook)
  const armor = avatar.getObjectByName('adminArmor')
  assert.ok(armor.visible)
  const angle = armor.children[0].rotation.y
  avatar.pose('walk', .5, defaultLook)
  assert.notEqual(armor.children[0].rotation.y, angle)
  avatar.admin = false
  avatar.pose('idle', 1, defaultLook)
  assert.equal(armor.visible, false)
  assert.equal(avatar.getObjectByName('adminCrown').visible, false)
})
