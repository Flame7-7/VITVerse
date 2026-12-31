import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const umbrellas = new Map()
export function umbrella(tint) {
  if (umbrellas.has(tint)) return umbrellas.get(tint).clone()
  const panels = [],
    colors = []
  const bright = new T.Color(tint).lerp(new T.Color(0xffffff), 0.19)
  const pale = new T.Color(tint).lerp(new T.Color(0xffffff), 0.8)
  function point(i, r) {
    const a = (i * Math.PI) / 4
    return [
      Math.cos(a) * 1.68 * r,
      0.62 * (1 - r * r) - 0.13 * r * r * Math.abs(Math.cos(a * 4)),
      Math.sin(a) * 1.68 * r,
    ]
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 4; j++) {
      const a = i + j / 4,
        b = a + 0.25
      for (const r of [0, 0.5, 0.94]) {
        const s = r === 0 ? 0.5 : r === 0.5 ? 0.94 : 1
        for (const p of [point(a, r), point(a, s), point(b, s), point(b, s), point(b, r), point(a, r)]) {
          panels.push(...p)
          colors.push(...(r === 0.94 || i % 2 ? pale : bright).toArray())
        }
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(panels, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const shade = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true, roughness: 0.68 }),
  )
  const hardware = [
    new T.CylinderGeometry(0.022, 0.022, 2.98, 8).translate(0, -0.8, 0),
    new T.CylinderGeometry(0.055, 0.055, 0.18, 8).translate(0, 0.66, 0),
    new T.TorusGeometry(0.115, 0.036, 6, 12, Math.PI).rotateZ(Math.PI).translate(-0.115, -2.28, 0),
  ]
  shade.add(new T.Mesh(mergeGeometries(hardware), new T.MeshStandardMaterial({ color: 0x243448 })))
  shade.rotation.z = 0.24
  umbrellas.set(tint, shade)
  return shade.clone()
}
