import * as T from 'three'
import { presets } from './appearance.js'
import { scale, track, frontRoadZ, avenueZ } from './campusLayout.js'

// Only locally simulated characters get this badge and uniform.
export const uniforms = presets.map(({look}) => [look[0],look[1],look[2],0,1,0,look[6]])
let badge
export function campusNPC(make) {
  const student = make()
  if (!badge) {
    const canvas = document.createElement('canvas')
    canvas.width = 192
    canvas.height = 72
    const c = canvas.getContext('2d')
    c.beginPath()
    c.roundRect(3,3,186,66,28)
    c.fillStyle = '#103b39'
    c.fill()
    c.strokeStyle = '#82f8d3'
    c.lineWidth = 5
    c.stroke()
    c.fillStyle = '#afffe8'
    c.font = 'bold 45px Arial'
    c.textAlign = 'center'
    c.fillText('NPC',96,52)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    badge = new T.SpriteMaterial({map, depthWrite:false})
  }
  const marker = new T.Sprite(badge)
  marker.position.y = 3.95
  marker.scale.set(1.58,.59,1)
  student.dress(uniforms[0])
  student.add(marker)
  student.traverse(node => {
    if (node.material?.name === 'top') node.material.color.setHex(0x18756c)
  })
  return student
}

export function walkingStudents(world, make) {
  const routes = []
  // Opposite directions use different sides of each path.
  function walk(ax, az, bx, bz, count) {
    count = Math.max(1, Math.round(count / 3))
    const dx = bx - ax,
      dz = bz - az,
      len = Math.hypot(dx, dz),
      a = Math.atan2(-dx, -dz)
    for (let i = 0; i < count; i++) {
      const index = routes.length
      routes.push({
        index,
        locate(t) {
          const f = ((t * 2.55) / len + ((i + 0.14) * 2) / count) % 2
          const progress = f > 1 ? 2 - f : f
          const lane = 0.43 * Math.tanh(Math.sin(f * Math.PI) * 16)
          this.x = ax + progress * dx + (lane * dz) / len
          this.z = az + progress * dz - (lane * dx) / len
          this.angle = f > 1 ? a + Math.PI : a
        },
      })
    }
  }
  const z = frontRoadZ * scale
  walk(369, z - 4.55, 444, z - 4.55, 4)
  walk(409, z - 1.25, 538, z - 1.25, 9)
  walk(433, z + 1.27, 538, z + 1.27, 8)
  walk(539, z - 1.25, 582, z + 4.05, 4)
  walk(220, 419, 313, 513, 6)
  walk(243, 409, 331, 479, 5)
  walk(374, z + 4.48, 444, z + 4.48, 4)
  walk(44.5, 106.4, 50.9, 156.5, 2)
  walk(72, 101, 86, 129, 3)
  for (const [a, b] of [
    [255, 481],
    [510, 817],
    [904, 1060],
  ]) {
    walk(a * scale, avenueZ(a) * scale + 5, b * scale, avenueZ(b) * scale + 5, 6)
  }
  walk(605, 478, 734, 485, 4)
  const { radius, straight, lane } = track
  const r = radius - lane / 2,
    arc = r * Math.PI,
    lap = arc + straight
  for (let i = 0; i < 2; i++)
    routes.push({
      index: routes.length,
      locate(t) {
        const dist = (t * 3.8 + i * lap) % (2 * lap),
          sign = dist < lap ? 1 : -1
        const s = dist % lap,
          theta = Math.max(0, s - straight) / r
        const u = sign * (Math.min(straight, s) - straight / 2 + Math.sin(theta) * r),
          v = -sign * Math.cos(theta) * r
        this.x = track.x * scale + u * Math.cos(track.angle) + v * Math.sin(track.angle)
        this.z = track.z * scale + v * Math.cos(track.angle) - u * Math.sin(track.angle)
        this.angle = track.angle - Math.PI / 2 - theta + (sign === 1 ? 0 : Math.PI)
      },
    })
  const pool = []
  return (t, inside) => {
    const visible = [],
      seconds = Date.now() / 1000
    if (!inside)
      for (const route of routes) {
        route.locate(seconds)
        route.distance = Math.hypot(world.cam.position.x - route.x, world.cam.position.z - route.z)
        if (route.distance < 62) visible.push(route)
      }
    visible.sort((a, b) => a.distance - b.distance)
    const n = Math.min(visible.length, world.mobile ? 1 : 2)
    while (pool.length < n) pool.push(campusNPC(make))
    pool.forEach((student, i) => {
      if (i >= n) {
        student.visible = false
        student.pose('idle', t, uniforms[0])
        return
      }
      const { x, z, angle, index } = visible[i]
      student.visible = Math.hypot(x-world.cam.position.x,z-world.cam.position.z)>1.85
      student.position.set(x, 0, z)
      student.rotation.y = angle
      student.pose('walk', t, uniforms[index % uniforms.length])
    })
  }
}
