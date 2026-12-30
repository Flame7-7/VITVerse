import * as T from 'three'
import { football } from './campusLayout.js'
// Thin dry grass and exposed soil, concentrated near the two goalmouths.
export function wornPitch(scene) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  let seed = 812
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  function patch(x, y, w, h, color) {
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    gradient.addColorStop(0, color)
    gradient.addColorStop(1, 'transparent')
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(w, h)
    ctx.fillStyle = gradient
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  for (let i = 0; i < 370; i++)
    patch(
      rand() * 1024,
      rand() * 512,
      12 + rand() * 85,
      6 + rand() * 42,
      rand() < 0.5 ? '#ab855431' : '#7776373c',
    )
  for (const x of [60, 964]) patch(x, 256, 138, 103, '#bd915bba')
  for (let i = 0; i < 24000; i++) {
    ctx.fillStyle = i % 2 ? '#efd69240' : '#66442a38'
    ctx.fillRect(rand() * 1024, rand() * 512, rand() * 4, 1)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const mesh = new T.Mesh(
    new T.PlaneGeometry(football.length + 8, football.width + 4),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  )
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(football.x, 0.029, football.z)
  scene.add(mesh)
}
export function buildFootballGround({ frame, box, solid, ground, post }) {
  const { x, z, length, width, border } = football
  const a = length / 2,
    b = width / 2,
    white = 0xfffef4
  frame(x, z, 0, () => {
    ground(0, 0, length + 2 * border + 4, width + 2 * border, '#c2af75', 0.022)
    const line = (u, v, w, d) => box(u, 0.051, v, w, 0.028, d, 0xc8b995)
    function arc(u, start, span, n) {
      for (let i = 0; i < n; i++)
        frame(u, 0, start + ((i + 0.5) * span) / n, () => line(0, 5, (5 * span) / n + 0.03, 0.14))
    }
    line(0, 0, 0.16, width)
    arc(0, 0, 2 * Math.PI, 60)
    post(0, 0.055, 0, 0.48, 0.035, white)
    for (const k of [-1, 1]) {
      line(k * a, 0, 0.16, width)
      line(0, k * b, length, 0.16)
      post(k * (a - 7), 0.055, 0, 0.39, 0.035, white)
      arc(k * (a - 7), (k < 0 ? 0 : Math.PI) - 0.927, 1.854, 22)
      for (const [depth, span] of [
        [10, 20],
        [4, 10],
      ]) {
        line(k * (a - depth), 0, 0.15, span)
        for (const j of [-1, 1]) line(k * (a - depth / 2), (j * span) / 2, depth, 0.15)
      }
      for (const j of [-1, 1]) {
        for (let i = 0; i < 9; i++)
          post(k * a, ((i + 0.5) * 3.1) / 9, j * 3.25, 0.145, 3.1 / 9, i % 2 ? 0x4c3531 : 0xe7dcc4)
        solid(k * a, j * 3.25, 0.18, 0.18, 3.1)
        for (let i = 0; i <= 8; i++) box(k * (a + i * 0.25), 1.5, j * 3.25, 0.025, 3, 0.025, white)
        solid(k * (a + 1), j * 3.25, 2, 0.05, 3)
      }
      for (let i = 0; i <= 12; i++) {
        box(k * (a + 2), i * 0.25, 0, 0.025, 0.025, 6.5, white)
        for (const j of [-1, 1]) box(k * (a + 1), i * 0.25, j * 3.25, 2, 0.025, 0.025, white)
      }
      for (let i = -13; i <= 13; i++) {
        box(k * (a + 2), 1.5, i * 0.25, 0.025, 3, 0.025, white)
        box(k * (a + 1), 3, i * 0.25, 2, 0.025, 0.025, white)
      }
      for (let i = -8; i <= 8; i++) box(k * a, 3.08, i * 0.39, 0.16, 0.16, 0.39, i % 2 ? 0x252422 : white)
      solid(k * a, 0, 0.18, 6.68, 3.17, 3.0)
      solid(k * (a + 2), 0, 0.06, 6.5, 3)
    }
  })
}
