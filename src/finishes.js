import * as T from 'three'

// Paint once on first entry. A single plane and texture carry the grout,
// subtle tile variation and soft contact shadows, including on mobile.
export function addTiledFloor(scene, b, mobile) {
  const mess = b.kind === 'mess'
  const aisle = mess ? 3 : 9
  const strip = mess ? [161, 163, 165] : [153, 131, 118]
  const scale = mobile ? 12 : 22
  const canvas = document.createElement('canvas')
  canvas.width = 48 * scale
  canvas.height = 34 * scale
  const c = canvas.getContext('2d')
  c.scale(scale, scale)
  c.translate(24, 17)
  c.fillStyle = '#b5aba2'
  c.fillRect(-24, -17, 48, 34)
  for (let x = -24; x < 24; x += 1.5)
    for (let z = -18; z < 17; z += 1.5) {
      const tone = Math.round(5 * Math.sin(x * 4 + z * 7))
      const rgb = x >= -aisle && x < aisle ? strip : [241, 237, 231]
      c.fillStyle = 'rgb(' + rgb.map((value) => value + tone).join(',') + ')'
      c.fillRect(x, z, 1.487, 1.487)
    }
  const light = c.createLinearGradient(0, -17, 0, 17)
  light.addColorStop(0, '#14213725')
  light.addColorStop(0.48, '#fffdf22a')
  light.addColorStop(1, '#14213730')
  c.fillStyle = light
  c.fillRect(-24, -17, 48, 34)
  c.fillStyle = '#24191337'
  c.shadowColor = '#2a1d19ad'
  c.shadowBlur = scale * 0.66
  for (const [x, z, w, d, cos, sin, base, top] of b.walls) {
    if (base > 0.05 || top < 0.25) continue
    c.save()
    c.translate(x - b.x, z - b.z)
    c.rotate(-Math.atan2(sin, cos))
    c.fillRect(-w, -d, 2 * w, 2 * d)
    c.restore()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const floor = new T.Mesh(
    new T.PlaneGeometry(48, 34),
    new T.MeshStandardMaterial({
      map,
      roughness: mess ? 0.38 : 0.6,
      envMapIntensity: 0.24,
      color: new T.Color(0.79, 0.78, 0.78),
    }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.set(b.x, 0.008, b.z)
  floor.receiveShadow = true
  scene.add(floor)
}

export function liftSteel() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 256
  const c = canvas.getContext('2d')
  const wash = c.createLinearGradient(0, 0, 40, 256)
  ;['#9a9495', '#fffefe', '#eae7ec', '#8b8795', '#bbbaca', '#625f6e'].forEach((tone, i) =>
    wash.addColorStop(i / 5, tone),
  )
  c.fillStyle = wash
  c.fillRect(0, 0, 128, 256)
  for (let i = 0; i < 256; i++) {
    c.fillStyle = i % 3 === 0 ? '#ffffff0d' : '#25263709'
    c.fillRect(0, i, 128, 1)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshStandardMaterial({ map, metalness: 0.76, roughness: 0.38, envMapIntensity: 1.04 })
}
