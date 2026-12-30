import * as T from 'three'
import { ponds, scale } from './campusLayout.js'

function depthTexture(points, bounds) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  const span = bounds.getSize(new T.Vector2())
  ctx.fillStyle = '#193942'
  ctx.fillRect(0, 0, 512, 256)
  ctx.beginPath()
  for (const p of points)
    ctx.lineTo(((p.x - bounds.min.x) * 512) / span.x, ((bounds.max.y - p.y) * 256) / span.y)
  ctx.closePath()
  for (const [width, color] of [
    [96, '#275258'],
    [48, '#335650'],
    [16, '#4d5b46'],
  ]) {
    ctx.lineWidth = width
    ctx.filter = 'blur(' + width / 3 + 'px)'
    ctx.strokeStyle = color
    ctx.stroke()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.repeat.set(1 / span.x, 1 / span.y)
  map.offset.set(-bounds.min.x / span.x, -bounds.min.y / span.y)
  return map
}

export function buildPonds(scene, surface) {
  // A small repeating bump map breaks up the sky reflection without a second camera.
  const size = 128,
    data = new Uint8Array(size * size)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const a = (x * Math.PI) / 64,
        b = (y * Math.PI) / 64
      data[y * size + x] =
        128 +
        52 * Math.sin(9 * b + 2 * Math.sin(3 * a + b)) +
        34 * Math.cos(17 * b - 4 * a + Math.cos(5 * a)) +
        26 * Math.sin(28 * b + 7 * a)
    }
  const ripples = new T.DataTexture(data, size, size, T.RedFormat)
  ripples.wrapS = ripples.wrapT = T.RepeatWrapping
  ripples.magFilter = T.LinearFilter
  ripples.generateMipmaps = true
  ripples.minFilter = T.LinearMipmapLinearFilter
  ripples.repeat.set(1 / 14, 1 / 9)
  ripples.needsUpdate = true
  const soil = surface('aerial_grass_rock').clone()
  soil.repeat.set(1 / 8, 1 / 8)
  soil.needsUpdate = true
  const bank = new T.MeshStandardMaterial({ color: 0x988359, map: soil, roughness: 1 })
  for (const outline of ponds) {
    const curve = new T.CatmullRomCurve3(
      outline.map(([x, z]) => new T.Vector3(x * scale, 0, z * scale)),
      true,
    )
    const points = curve
      .getPoints(100)
      .slice(0, -1)
      .map((p) => new T.Vector2(p.x, -p.z))
    const bounds = new T.Box2().setFromPoints(points)
    const center = bounds.getCenter(new T.Vector2())
    const water = new T.MeshStandardMaterial({
      map: depthTexture(points, bounds),
      roughness: 0.27,
      bumpMap: ripples,
      bumpScale: 0.15,
    })
    const edge = points.map((p) => p.clone().sub(center).multiply(new T.Vector2(1.035, 1.09)).add(center))
    for (const material of [bank, water]) {
      const shape = new T.Shape(material === water ? points : edge)
      const mesh = new T.Mesh(new T.ShapeGeometry(shape), material)
      mesh.rotation.x = -Math.PI / 2
      mesh.position.y = material === water ? 0.018 : 0.002
      mesh.receiveShadow = true
      scene.add(mesh)
    }
  }
}
