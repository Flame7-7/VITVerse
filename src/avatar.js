import * as T from 'three'
import { studentTemplate } from './student.js'
import { createAnimator } from './animation.js'
import { createRides } from './rides.js'
import { catalog, features, defaultLook, avatarScale } from './appearance.js'

export function createAvatarFactory({ scene, shade, areas }) {
  const spawn = areas?.AB2
  const template = studentTemplate()
  const plane = new T.PlaneGeometry(1.56, 1.27)
  return function avatar(parent = scene) {
    const g = template.clone()
    const size = parent === scene ? avatarScale : 1
    g.scale.setScalar(size)
    const rig = {},
      materials = new Map()
    g.traverse((node) => {
      if (node.name) rig[node.name] = node
      if (!node.isMesh) return
      const key = node.material.name
      if (!materials.has(key)) materials.set(key, node.material.clone())
      node.material = materials.get(key)
    })
    const shadow = new T.Mesh(
      plane,
      new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false, opacity: 0.62 }),
    )
    shadow.rotation.x = -Math.PI / 2
    shadow.scale.setScalar(size)
    parent.add(shadow, g)
    let opacity = 1
    g.fade = (alpha) => {
      g.visible = alpha > 0
      shadow.visible = g.visible && g.position.y < 2
      if (alpha === opacity) return
      opacity = alpha
      shadow.material.opacity = 0.62 * alpha
      for (const mat of materials.values()) {
        mat.opacity = alpha
        if (mat.transparent !== alpha < 1) {
          mat.transparent = alpha < 1
          mat.needsUpdate = true
        }
      }
    }
    const applied = []
    g.dress = (look) => {
      let changed = false
      for (let i = 0; i < features.length; i++) {
        if (applied[i] === look[i]) continue
        applied[i] = look[i]
        const key = features[i]
        const color = catalog[key].colors?.[look[i]]
        if (color != null) materials.get(key).color.setHex(color)
        if (key === 'hair') {
          for (let j = 0; j < catalog.hair.choices.length; j++) rig['hair' + j].visible = j === look[i]
        }
        if (key === 'bag') rig.pack.visible = color !== null
        if (key === 'glasses') {
          rig.frames.visible = look[i] > 0
          rig.lenses.visible = look[i] === 2
        }
        changed = true
      }
      return changed
    }
    const animate = createAnimator(rig)
    const rides = createRides(g)
    g.pose = (action, t, look, move = 0, beat = 0) => {
      const changed = g.dress(look)
      shadow.visible = g.visible && g.position.y < 2
      shadow.position.set(g.position.x, parent === scene ? 0.148 : 0.003, g.position.z)
      let rise = 0
      // The circular spawn platform is slightly raised above the walkway.
      if (spawn && parent === scene && g.position.y < 0.15) {
        const distance = Math.hypot(g.position.x - spawn[0], g.position.z - spawn[1])
        rise = (Math.max(0, 0.137 - g.position.y) * (1 - T.MathUtils.smoothstep(distance, 3.39, 3.74))) / size
      }
      g.seated = animate(action, t, move, beat, rides(action, t, rise))
      rig.hips.position.y += rise
      g.labelHeight = (rig.hips.position.y + 2.26) * size
      return changed
    }
    g.dress(defaultLook)
    g.seated = 0
    g.labelHeight = 3.59 * size
    return g
  }
}
