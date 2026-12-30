import * as T from 'three'
import { track, scale } from './campusLayout.js'

// The hostel photos show an earthen loop with a light inner kerb.
export function buildTrack(scene, surface) {
  const { x, z, angle, straight, radius, lane } = track
  const loop = new T.Group()
  loop.position.set(x * scale, 0, z * scale)
  loop.rotation.y = angle
  scene.add(loop)
  function outline(r) {
    const path = new T.Shape()
    const a = straight / 2
    path.moveTo(-a, -r)
    path.lineTo(a, -r)
    path.absarc(a, 0, r, -Math.PI / 2, Math.PI / 2, false)
    path.lineTo(-a, r)
    path.absarc(-a, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false)
    path.closePath()
    return path
  }
  function band(outer, inner, y, color, texture, size) {
    const shape = outline(outer)
    if (inner > 0) shape.holes.push(outline(inner))
    const geometry = new T.ShapeGeometry(shape, 48)
    const map = surface(texture).clone()
    map.repeat.set(1 / size, 1 / size)
    map.needsUpdate = true
    const material = new T.MeshStandardMaterial({
      map,
      color: new T.Color(color).multiplyScalar(1.75),
      roughness: 0.96,
      envMapIntensity: 0.26,
    })
    const mesh = new T.Mesh(geometry, material)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.y = y
    mesh.receiveShadow = true
    loop.add(mesh)
  }
  const edge = radius - lane
  band(edge, 0, 0.009, 0xb59768, 'aerial_grass_rock', 22)
  band(radius, edge, 0.009, 0x985f48, 'concrete_floor_02', 12)
  band(edge + 0.13, edge - 0.13, 0.026, 0xe3d5b5, 'concrete_floor_02', 6)
  band(radius + 0.07, radius - 0.07, 0.023, 0xbca184, 'concrete_floor_02', 6)
}
