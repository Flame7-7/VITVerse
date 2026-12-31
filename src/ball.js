import * as T from 'three'
import { football } from './campusLayout.js'

const half = football.length / 2,
  side = football.width / 2,
  r = 0.27
export function kickoff() {
  return { x: 0, z: 0, vx: 0, vz: 0, scores: [0, 0], pause: 0, cooldown: 0 }
}
export function strike(b, pos, yaw) {
  if (
    !pos ||
    b.pause ||
    b.cooldown ||
    Math.abs(pos[1]) > 0.55 ||
    !Number.isFinite(yaw) ||
    Math.hypot(pos[0] - football.x - b.x, pos[2] - football.z - b.z) > 2.7
  )
    return false
  b.vx = -22 * Math.sin(yaw)
  b.vz = -22 * Math.cos(yaw)
  b.cooldown = 0.32
  return true
}
export function advanceBall(b, dt) {
  b.cooldown = Math.max(0, b.cooldown - dt)
  if (b.pause) {
    b.pause = Math.max(0, b.pause - dt)
    if (!b.pause) Object.assign(b, kickoff(), { scores: b.scores })
    return
  }
  const speed = Math.hypot(b.vx, b.vz)
  if (!speed) return
  const next = Math.max(0, speed - 6 * dt)
  b.x += (b.vx * dt * (1 + next / speed)) / 2
  b.z += (b.vz * dt * (1 + next / speed)) / 2
  b.vx *= next / speed
  b.vz *= next / speed
  if (Math.abs(b.z) > side - r) {
    b.z = Math.sign(b.z) * (side - r)
    b.vz *= -0.66
  }
  if (Math.abs(b.x) >= half - r) {
    if (Math.abs(b.z) < 3.25 - r - 0.075) {
      if (Math.abs(b.x) >= half + r) {
        b.scores[Number(b.x < 0)]++
        b.pause = 1.75
        b.vx = b.vz = 0
      }
    } else {
      b.x = Math.sign(b.x) * (half - r)
      b.vx *= -0.66
    }
  }
}

// Each icosahedron vertex centres a black pentagon on the truncated solid.
function leather() {
  const geo = new T.IcosahedronGeometry(1)
  const vertices = []
  const p = geo.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const v = new T.Vector3().fromBufferAttribute(p, i)
    if (!vertices.some((w) => w.equals(v))) vertices.push(v)
  }
  geo.dispose()
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d'),
    pixels = ctx.createImageData(512, 256)
  const n = new T.Vector3()
  for (let j = 0; j < 256; j++)
    for (let i = 0; i < 512; i++) {
      const u = ((i + 0.5) * Math.PI) / 256,
        v = ((j + 0.5) * Math.PI) / 256
      n.set(-Math.cos(u) * Math.sin(v), Math.cos(v), Math.sin(u) * Math.sin(v))
      let a = -2,
        b = -2,
        c = -2
      for (const vertex of vertices) {
        const d = n.dot(vertex)
        if (d > a) {
          c = b
          b = a
          a = d
        } else if (d > b) {
          c = b
          b = d
        } else if (d > c) c = d
      }
      const value = a > 0.756 * (b + c) ? 29 : b - c < 0.012 ? 141 : 248
      pixels.data.set([value, value, Math.min(255, value + 8), 255], (j * 512 + i) * 4)
    }
  ctx.putImageData(pixels, 0, 0)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

export function createBall(world, me, view, net) {
  const mesh = new T.Mesh(new T.SphereGeometry(r, 32, 20), new T.MeshStandardMaterial({ map: leather() }))
  const shadow = new T.Mesh(
    new T.PlaneGeometry(0.86, 0.86),
    new T.MeshBasicMaterial({ map: world.shade, transparent: true, depthWrite: false, opacity: 0.88 }),
  )
  shadow.rotation.x = -Math.PI / 2
  mesh.castShadow = true
  world.scene.add(mesh, shadow)
  const b = kickoff(),
    axis = new T.Vector3()
  let x = 0,
    z = 0
  function canKick() {
    const p = me.position
    return (
      !view.flying &&
      !view.inside &&
      !b.pause &&
      p.y < 0.55 &&
      Math.hypot(p.x - football.x - x, p.z - football.z - z) < 2.4
    )
  }
  return {
    canKick,
    kick() {
      if (!canKick()) return
      const yaw = view.yaw % (2 * Math.PI)
      if (net.host) {
        if (strike(b, me.position.toArray(), yaw)) world.goalKick(net.self)
      } else net.send({ shot: yaw })
    },
    remote(pos, yaw, id) {
      if (net.host && strike(b, pos, yaw)) world.goalKick(id)
    },
    snapshot: () => [b.x, b.z, ...b.scores, Boolean(b.pause)],
    receive([u, v, left, right, goal]) {
      Object.assign(b, { x: u, z: v, scores: [left, right], pause: goal ? 1 : 0 })
    },
    reset() {
      Object.assign(b, kickoff())
      x = z = 0
    },
    label() {
      const p = me.position
      if (Math.abs(p.x - football.x) > half + 3 || Math.abs(p.z - football.z) > side + 2) return ''
      return (b.pause ? 'Goal! ' : 'Football ') + b.scores.join(' – ')
    },
    step(dt) {
      if (net.host) advanceBall(b, dt)
      const alpha = net.host || Math.hypot(x - b.x, z - b.z) > 5 ? 1 : 1 - Math.exp(-20 * dt)
      const dx = (b.x - x) * alpha,
        dz = (b.z - z) * alpha
      x += dx
      z += dz
      const d = Math.hypot(dx, dz)
      if (d > 0 && d < 4) mesh.rotateOnWorldAxis(axis.set(dz, 0, -dx).normalize(), d / r)
      mesh.position.set(football.x + x, r + 0.064, football.z + z)
      shadow.position.set(mesh.position.x, 0.08, mesh.position.z)
    },
  }
}
