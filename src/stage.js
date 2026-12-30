import { buildLounge } from './lounge.js'
import { ab2Site, stageOffset } from './campusLayout.js'
import * as T from 'three'
export const heading = ab2Site.angle
const c = Math.cos(heading),
  s = Math.sin(heading)
export const height = 0.96
export function stageSite(scale) {
  const { right, forward } = stageOffset
  const x = ab2Site.x * scale + right * c + forward * s,
    z = ab2Site.z * scale + forward * c - right * s
  return {
    x,
    z,
    point(u, v) {
      return [x + u * c + v * s, z + v * c - u * s]
    },
    onStage(p) {
      const dx = p.x - x,
        dz = p.z - z
      return (
        p.y >= height - 0.02 &&
        p.y < height + 2.35 &&
        Math.abs(dx * c - dz * s) <= 9.36 &&
        Math.abs(dz * c + dx * s) <= 6.36
      )
    },
  }
}

export function buildStage(world, site) {
  const { frame, box, solid, sign, flushGeometry } = world.geometry
  const dark = 0x19233c,
    trim = 0x293657
  const rig = new T.Group()
  rig.position.set(site.x, 0, site.z)
  rig.rotation.y = heading
  world.scene.add(rig)
  const paint = new T.Color(),
    dummy = new T.Object3D()
  const led = new T.MeshBasicMaterial()
  const panels = new T.InstancedMesh(world.cube, led, 12 * 8)
  const meters = new T.InstancedMesh(world.cube, led, 32)
  const strips = new T.InstancedMesh(world.cube, led, 12)
  rig.add(panels, meters, strips)
  function set(mesh, i, x, y, z, w, h, d) {
    dummy.position.set(x, y, z)
    dummy.scale.set(w, h, d)
    dummy.updateMatrix()
    mesh.setMatrixAt(i, dummy.matrix)
  }
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 12; i++) {
      set(panels, j * 12 + i, (i - 5.5) * 1.47, height - 0.012, (j - 3.5) * 1.47, 1.42, 0.036, 1.42)
    }
  frame(site.x, site.z, heading, () => {
    for (let j = 0; j < 3; j++) {
      const y = height - 0.32 * j,
        w = 18 + j * 1.48,
        d = 12 + j * 1.48
      box(0, y - 0.178, 0, w, 0.31, d, j === 0 ? dark : trim)
      solid(0, 0, w, d, y)
      for (const k of [-1, 1]) {
        let i = j * 4 + (k > 0 ? 2 : 0)
        set(strips, i, 0, y - 0.048, (k * d) / 2, w, 0.072, 0.046)
        set(strips, i + 1, (k * w) / 2, y - 0.048, 0, 0.046, 0.072, d)
      }
    }
    for (const k of [-1, 1]) {
      frame(k * 8.05, -5, 0, () => {
        box(0, 2.65, 0, 1.48, 3.45, 1.35, dark)
        solid(0, 0, 1.48, 1.35, 4.38)
        for (const y of [1.92, 3.38]) {
          for (const [radius, depth, color] of [
            [0.61, 0.687, 0x05091a],
            [0.512, 0.71, k === 1 ? 0x15e2ff : 0xff559a],
            [0.457, 0.732, 0x10102e],
            [0.245, 0.755, 0x292943],
          ]) {
            const disc = new T.Mesh(new T.CircleGeometry(radius, 24), new T.MeshBasicMaterial({ color }))
            disc.position.set(k * 8.05, y, -5 + depth)
            rig.add(disc)
          }
        }
        box(0, 5.12, 0, 0.11, 1.54, 0.11, trim)
        sign('AB2', 0, 5.59, 0.087, 2, 1.02, '#15233a', '#fff5ba')
      })
      box(5.93 * k, 1.21, -5.6, 2.52, 0.43, 0.48, dark)
      solid(5.93 * k, -5.6, 2.52, 0.48, 1.43)
    }
    box(0, 1.46, -5.53, 8.6, 1.04, 0.65, dark)
    solid(0, -5.53, 8.6, 0.65, 1.98)
    sign('VITVERSE   /   AB2 STAGE', 0, 1.48, -5.19, 7.92, 0.72, '#19233c', '#93ffdc')
  })
  world.lounge = buildLounge(world, site)
  flushGeometry()
  const lamps = []
  for (const k of [-1, 1]) {
    const lamp = new T.PointLight(k === 1 ? 0x32ceff : 0xff4389, 0, 9)
    lamp.position.set(k * 5.8, 3.7, -2)
    rig.add(lamp)
    lamps.push(lamp)
  }
  let last = -Infinity
  return (p, beat, playing, now) => {
    const distance = (p.x - site.x) ** 2 + (p.z - site.z) ** 2
    rig.visible = distance < 380 ** 2
    if (!rig.visible) return
    if (now - last < (distance > 60 ** 2 ? 180 : world.mobile ? 41 : 24)) return
    last = now
    world.lounge.animate(distance, now)
    const pulse = playing ? Math.exp(-5 * (beat % 1)) : 0
    for (const lamp of lamps) lamp.intensity = distance < 32 ** 2 ? 20 + pulse * 56 : 0
    for (let i = 0; i < panels.count; i++) {
      const r = Math.hypot((i % 12) - 5.5, Math.floor(i / 12) - 3.5)
      const wave = 0.5 + 0.5 * Math.cos(r * 1.58 - (beat * Math.PI) / 2)
      panels.setColorAt(i, paint.setHSL(0.51 + 0.38 * wave, 0.79, 0.145 + 0.19 * wave + 0.095 * pulse))
    }
    for (let i = 0; i < strips.count; i++)
      strips.setColorAt(i, paint.setHSL(i % 4 < 2 ? 0.51 : 0.93, 0.92, 0.48 + 0.28 * pulse))
    for (let i = 0; i < 32; i++) {
      const h = 0.12 + (0.24 + pulse * 1.22) * (0.56 + 0.44 * Math.cos(beat * 2 + i * 1.35))
      set(meters, i, (i < 16 ? -7.13 : 4.73) + (i % 16) * 0.16, 1.43 + h / 2, -5.6, 0.121, h, 0.19)
      meters.setColorAt(i, paint.setHSL(0.5 + (0.42 * i) / 32, 0.87, 0.58 + 0.16 * pulse))
    }
    meters.instanceMatrix.needsUpdate = true
    for (const mesh of [panels, strips, meters]) mesh.instanceColor.needsUpdate = true
  }
}
