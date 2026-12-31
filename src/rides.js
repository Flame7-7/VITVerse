import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const library = new Map()
const paint = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.57, metalness: 0.18 })
function model(bike) {
  if (library.has(bike)) return library.get(bike)
  const frame = [],
    wheel = [],
    crank = []
  const dark = 0x182235,
    silver = 0xc5d7de,
    color = bike ? 0x14dabc : 0xffad24
  const radius = bike ? 0.49 : 0.205
  const front = bike ? -1.29 : -0.95,
    rear = bike ? 0.81 : 0.82
  function add(parts, geo, c, x = 0, y = 0, z = 0) {
    const rgb = new T.Color(c),
      values = new Float32Array(geo.attributes.position.count * 3)
    for (let i = 0; i < values.length; i += 3) rgb.toArray(values, i)
    geo.setAttribute('color', new T.BufferAttribute(values, 3))
    parts.push(geo.translate(x, y, z))
  }
  function tube(parts, a, b, r, c) {
    const end = new T.Vector3(...b),
      start = new T.Vector3(...a)
    const mid = start.clone().lerp(end, 0.5),
      dir = end.sub(start)
    const geo = new T.CylinderGeometry(r, r, dir.length(), 8)
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize()))
    add(parts, geo, c, ...mid.toArray())
  }
  const block = (x, y, z, w, h, d, c) => add(frame, new T.BoxGeometry(w, h, d), c, x, y, z)
  const ring = (r, t, c) => add(wheel, new T.TorusGeometry(r, t, 7, 28).rotateY(Math.PI / 2), c)
  ring(radius - 0.056, 0.056, dark)
  ring(radius - 0.115, 0.019, bike ? silver : color)
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * i) / 6,
      y = Math.cos(a) * (radius - 0.093),
      z = Math.sin(a) * (radius - 0.093)
    tube(wheel, [0, y, z], [0, -y, -z], bike ? 0.009 : 0.023, silver)
  }
  tube(wheel, [-0.12, 0, 0], [0.12, 0, 0], 0.06, dark)
  const bar = bike ? [0, 1.74, -1.04] : [0, 1.73, -0.93]
  const fork = [0, bike ? 1.21 : 0.45, front + 0.11]
  tube(frame, fork, bar, 0.053, dark)
  tube(frame, [-0.68, bar[1], bar[2]], [0.68, bar[1], bar[2]], 0.038, silver)
  for (const k of [-1, 1]) {
    tube(frame, [0.36 * k, bar[1], bar[2]], [0.69 * k, bar[1], bar[2]], 0.055, dark)
    tube(frame, [k * 0.102, radius, front], fork, 0.038, color)
    tube(frame, [k * 0.102, radius, rear], [0, bike ? 0.55 : 0.225, bike ? -0.21 : 0.46], 0.035, color)
  }
  block(0, bar[1] - 0.12, bar[2] - 0.075, 0.2, 0.13, 0.09, 0xffffcf)
  if (bike) {
    const seat = [0, 1.33, 0.045],
      axis = [0, 0.55, -0.21]
    for (const [a, b] of [
      [axis, seat],
      [axis, fork],
      [seat, fork],
      [seat, [0, radius, rear]],
    ])
      tube(frame, a, b, 0.052, color)
    block(0, 1.365, 0.035, 0.43, 0.13, 0.49, dark)
    block(0, 1.23, 0.17, 0.14, 0.085, 0.08, 0xff4954)
    tube(crank, [-0.14, 0, 0], [0.14, 0, 0], 0.166, dark)
    for (const k of [-1, 1]) {
      tube(crank, [0.14 * k, 0, 0], [0.19 * k, k * 0.225, 0], 0.029, silver)
      tube(crank, [0.19 * k, k * 0.225, 0], [0.4 * k, k * 0.225, 0], 0.05, dark)
    }
  } else {
    block(0, 0.17, 0, 0.46, 0.12, 1.34, color)
    block(0, 0.235, 0, 0.43, 0.03, 1.3, dark)
    tube(frame, [0, 0.18, -0.57], fork, 0.075, color)
    block(0, 0.32, 0.65, 0.18, 0.085, 0.12, 0xff404e)
  }
  const group = new T.Group()
  function part(parts, y, z) {
    const mesh = new T.Mesh(mergeGeometries(parts), paint)
    mesh.position.set(0, y, z)
    group.add(mesh)
    return mesh
  }
  part(frame, 0, 0)
  const second = part(wheel, radius, front).clone()
  second.position.z = rear
  group.add(second)
  if (bike) part(crank, 0.55, -0.21)
  library.set(bike, group)
  return group
}
export function createRides(root) {
  const rigs = new Map()
  let phase = 0,
    last = 0,
    active
  return (action, t, rise) => {
    const bike = action === 'bike' || action === 'pedal'
    if (active) active.visible = false
    if (!bike && action !== 'scooter' && action !== 'scoot') {
      last = 0
      return 0
    }
    if (!rigs.has(bike)) {
      const rig = model(bike).clone()
      root.add(rig)
      rigs.set(bike, rig)
    }
    active = rigs.get(bike)
    active.visible = true
    active.position.y = rise
    if (last && (action === 'pedal' || action === 'scoot')) phase -= Math.min(0.1, t - last) * 7
    last = t
    active.children[1].rotation.x = active.children[2].rotation.x = phase * (bike ? 2.5 : 5)
    if (bike) active.children[3].rotation.x = phase
    return phase
  }
}
