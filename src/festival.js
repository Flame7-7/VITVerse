import * as T from 'three'
import { gates, stalls } from './lifeRules.js'
import { campusNPC, uniforms } from './students.js'
export const booths = ['Rangoli', 'Paper kites', 'Lanterns']
export function festivalGround({ world, avatar }) {
  const site = new T.Group(),
    course = new T.Group(),
    gold = 0xffbe42,
    navy = 0x202544
  world.scene.add(site, course)
  site.visible = course.visible = false
  const pink = new T.MeshStandardMaterial(),
    teal = new T.MeshStandardMaterial(),
    lit = new T.MeshBasicMaterial({ color: 0xffed99 })
  const mats = new Map()
  const ball = new T.SphereGeometry(0.5, 8, 6)
  function part(parent, x, y, z, w, h, d, color, geo = world.cube) {
    if (typeof color === 'number') {
      if (!mats.has(color)) mats.set(color, new T.MeshLambertMaterial({ color }))
      color = mats.get(color)
    }
    const m = new T.Mesh(geo, color)
    m.scale.set(w, h, d)
    m.position.set(x, y, z)
    parent.add(m)
    return m
  }
  function label(parent, x, y, z, text, w) {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 112
    const g = c.getContext('2d')
    g.fillStyle = '#19203e'
    g.fillRect(0, 0, 512, 112)
    g.fillStyle = '#fff4bc'
    g.font = 'bold 62px system-ui'
    g.textAlign = 'center'
    g.fillText(text, 256, 78, 477)
    const map = new T.CanvasTexture(c)
    map.colorSpace = T.SRGBColorSpace
    const m = new T.Mesh(new T.PlaneGeometry(w, (w * 112) / 512), new T.MeshBasicMaterial({ map }))
    parent.add(m)
    m.position.set(x, y, z)
    return m
  }
  const portals = gates.map(([x, z], i) => {
    const g = new T.Group()
    course.add(g)
    g.position.set(x, 0, z)
    const [nx, nz] = gates[(i + 1) % gates.length]
    g.rotation.y = Math.atan2(x - nx, z - nz)
    for (const k of [-1, 1]) {
      part(g, k * 3, 1.9, 0, 0.19, 3.8, 0.19, lit)
      part(g, k * 3, 0.32, 0, 0.56, 0.64, 0.56, navy)
    }
    part(g, 0, 3.8, 0, 6.3, 0.4, 0.33, gold)
    label(g, 0, 3.79, 0.19, i ? 'GATE ' + i : 'FINISH', 3.7)
    part(g, 0, 0.068, 0, 6, 0.025, 0.37, gold)
    return g
  })
  const booths3 = stalls.map(([x, z], i) => {
    const g = new T.Group()
    g.position.set(x, 0, z)
    site.add(g)
    const color = i === 1 ? teal : pink
    for (const k of [-1, 1]) {
      part(g, k * 2.91, 1.84, 0, 0.16, 3.68, 0.16, navy)
      part(g, k * 2.91, 2.8, 0.25, 0.46, 0.7, 0.46, lit, ball)
    }
    part(g, 0, 1.73, -1.15, 6, 3.46, 0.14, color)
    part(g, 0, 0.63, 0.14, 5.91, 1.26, 1.32, navy)
    part(g, 0, 1.3, 0.14, 6.08, 0.11, 1.52, gold)
    for (let j = -4; j <= 4; j++) {
      part(g, j * 0.72, 3.85, 0, 0.73, 0.18, 3.65, j % 2 ? 0xffdeb2 : color).rotation.x = 0.19
      part(g, j * 0.72, 3.32, 1.78, 0.72, 0.52, 0.12, j % 2 ? 0xffdeb2 : color)
      if (i === 0) part(g, j * 0.55, 1.45, 0.4, 0.55, 0.26, 0.55, [teal, gold, pink][(j + 6) % 3], ball)
    }
    for (const j of [-1, 0, 1]) {
      const prop = part(
        g,
        j * 1.55,
        2.13,
        -0.28,
        1.01,
        1.01,
        0.21,
        [gold, 0xfcf0ba, teal][j + 1],
        i === 2 ? ball : world.cube,
      )
      prop.rotation.z = Math.PI / 4
      if (i === 2) part(g, j * 1.55, 2.92, -0.28, 0.05, 0.66, 0.05, navy)
      if (i === 0) part(g, j * 1.55, 2.13, -0.08, 0.52, 0.52, 0.12, pink).rotation.z = Math.PI / 4
    }
    label(g, 0, 3.39, 1.88, booths[i], 4.36)
    return part(g, 0, 0.071, 3, 2.68, 0.04, 2.68, lit, ball)
  })
  for (let j = 0; j < 3; j++) {
    const z = 437 + j * 8
    for (const k of [-1, 1]) part(site, 258 + k * 16, 3.37, z, 0.15, 6.74, 0.15, navy)
    for (let i = -12; i <= 12; i++) {
      const x = 258 + i * 1.28,
        y = 5.32 + 1.38 * (i / 12) ** 2
      part(site, x, y, z, 1.32, 0.045, 0.046, navy).rotation.z = i * 0.015
      part(site, x, y - 0.36, z, 0.37, 0.56, 0.37, i % 3 === 0 ? lit : i % 3 === 1 ? pink : teal, ball)
    }
  }
  // A radial floor pattern for the performance circle.
  const ring = new T.CylinderGeometry(1, 1, 0.06, 48)
  for (let i = 0; i < 4; i++) {
    const d = 4.6 - i * 0.54
    part(site, 258, 0.06 + i * 0.05, 442, d, 1, d, [navy, gold, pink, navy][i], ring)
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8
    part(
      site,
      258 + 3.3 * Math.sin(a),
      0.235,
      442 + 3.3 * Math.cos(a),
      0.48,
      0.04,
      1.03,
      i % 2 ? lit : teal,
      ball,
    ).rotation.y = a
  }
  const dancers = []
  const sparks = new T.InstancedMesh(world.cube, new T.MeshBasicMaterial(), 95)
  const dummy = new T.Object3D()
  for (let i = 0; i < sparks.count; i++)
    sparks.setColorAt(i, new T.Color([0xffba45, 0xff7189, 0x60eac9, 0xffefca][i % 4]))
  sparks.frustumCulled = false
  site.add(sparks)
  const counters = stalls.map(([x, z]) => [x, z, 3.04, 1.07, 1, 0, 0, 3.7])
  let installed = false
  function frame(t, theme, active, mask, gate) {
    if (active !== installed) {
      for (const wall of counters) {
        if (active) world.walls.push(wall)
        else {
          const i = world.walls.indexOf(wall)
          if (i !== -1) world.walls.splice(i, 1)
        }
      }
      installed = active
    }
    course.visible = !!gate
    if (gate) portals.forEach((g, i) => (g.visible = i === gate % gates.length))
    site.visible = active && world.cam.position.distanceToSquared(siteCenter) < 180 ** 2
    if (site.visible) {
      pink.color.setHex(theme ? 0x955dee : 0xe74964)
      teal.color.setHex(theme ? 0x418fff : 0x109e98)
      booths3.forEach((v, i) => (v.material = mask & (1 << i) ? teal : lit))
      for (let i = 0; i < sparks.count; i++) {
        dummy.position.set(
          258 + 7 * Math.sin(i * 343 + t * 0.55),
          7 - ((t * 2.1 + i * 2.44) % 6.7),
          442 + Math.sin(i * 4.83 + t * 0.4) * 5,
        )
        dummy.rotation.set(i + t * 3, i, t * 4)
        dummy.scale.set(0.15, 0.07, 0.027)
        dummy.updateMatrix()
        sparks.setMatrixAt(i, dummy.matrix)
      }
      sparks.instanceMatrix.needsUpdate = true
      if (!dancers.length)
        for (const i of [-1, 1]) {
          const m = campusNPC(avatar)
          m.position.set(258 + i * 1.9, 0.27, 441.7 - Math.abs(i) * 0.6)
          m.rotation.y = Math.PI
          dancers.push(m)
        }
    }
    dancers.forEach((m, i) => {
      m.visible = site.visible
      if (site.visible)
        m.pose(
          'dance',
          performance.now() / 1000,
          uniforms[i],
          [9, 12, 14, 3][Math.floor(t / 6) % 4],
          t * 12,
        )
    })
  }
  const siteCenter = new T.Vector3(258, 0, 442)
  return frame
}
