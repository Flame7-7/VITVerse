import { BufferGeometry, Float32BufferAttribute } from 'three'

export const cafeSite = { x: 35, z: 275, angle: Math.PI / 2 + Math.atan2(15, 99), door: 7 }

// Four fabric panels curve up from the rectangular eaves to one finial.
function tent() {
  const vertices = []
  function edge(i, t) {
    const r = (1 - t) / 2
    return [
      [-r, t * t, r],
      [r, t * t, r],
      [r, t * t, -r],
      [-r, t * t, -r],
    ][i % 4]
  }
  function face(a, b, c) {
    vertices.push(...a, ...b, ...c, ...c, ...b, ...a)
  }
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 12; j++) {
      const a = edge(i, j / 12),
        b = edge(i + 1, j / 12),
        c = edge(i, (j + 1) / 12),
        d = edge(i + 1, (j + 1) / 12)
      face(a, b, c)
      if (j < 11) face(b, d, c)
    }
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geo.computeVertexNormals()
  return geo
}

export function buildCafes({ at, box, post, solid, ground, table, sign, cube }) {
  const { x, z, angle } = cafeSite
  at(x, z, angle, () => {
    const ivory = 0xfff5dd,
      orange = 0xc56b33,
      steel = 0xe9e7dc
    for (const [depth, h] of [
      [11.8, 0.16],
      [11.2, 0.32],
    ]) {
      box(0, h / 2, depth / 2, 33, h, depth, 0xb5ad9e)
      solid(0, depth / 2, 33, depth, h)
    }
    ground(0, 5.6, 33, 11.2, '#ded9cf', 0.325, 'brick')
    for (const k of [-1, 1]) {
      const center = k * 8
      const front = k < 0 ? 1 : 0
      box(center, 2, front - 3.5, 16, 4, 7, 0xdacdbb)
      solid(center, front - 3.5, 16, 7, 4)
      box(center, 2.25, front + 0.06, 14, 2.3, 0.12, 0x312d2b)
      box(center, 0.86, front + 0.46, 14, 1.1, 0.9, k < 0 ? 0xab643c : 0x83746a)
      box(center, 1.43, front + 0.46, 14.2, 0.1, 1.04, 0x524941)
      solid(center, front + 0.46, 14, 0.98, 1.48)
      for (let i = -2; i <= 2; i++)
        box(center + 3.42 * i, 2.2, front + 0.19, 0.24, 2.8, 0.26, k < 0 ? orange : steel)
      table(k * 6, 8.6, 0.32)
      for (const side of [-1, 1]) {
        const px = center + side * 7.2,
          pz = k < 0 ? 10.4 : 5.2
        post(px, 2.04, pz, 0.15, 3.6, ivory)
        solid(px, pz, 0.2, 0.2, 3.85)
      }
      const bin = center + k * 6
      post(bin, 0.86, 3.1, 0.73, 1.08, 0x148e97)
      post(bin, 1.4, 3.1, 0.81, 0.11, 0x175466)
      solid(bin, 3.1, 0.8, 0.8, 1.46)
    }
    box(-8, 3.87, 5.6, 15.6, 2.95, 10.6, ivory, null, tent())
    post(-8, 6.85, 5.6, 0.36, 0.22, ivory)
    for (let i = 0; i < 6; i++) {
      const r = 1 - i / 6
      solid(-8, 5.6, 15.6 * r, 10.6 * r, 3.87 + 2.95 * ((i + 1) / 6) ** 2, 3.7)
    }
    for (const side of [-1, 1]) {
      box(-8 + side * 7.7, 3.78, 5.6, 0.18, 0.23, 10.6, orange)
      box(-8, 3.78, 5.6 + side * 5.2, 15.6, 0.23, 0.2, orange)
    }
    box(-8, 3.28, 1.38, 15.6, 0.75, 0.16, 0x653e29)
    for (let i = 0; i < 38; i++)
      for (const dir of [-1, 1])
        box(-15.4 + i * 0.4, 3.28, 1.49, 0.055, 0.78, 0.06, 0xd39a60, null, cube, dir * 0.54)
    sign('MAYURI CANTEEN', -8, 3.29, 1.56, 5, 0.65, '#77442b')

    for (const side of [-1, 1]) {
      box(8 + 4 * side, 4.49, -0.6, 8.15, 0.18, 12.8, 0xb53729, null, cube, -side * 0.11)
      for (let j = 0; j < 32; j++) {
        const offset = (j + 0.5) / 4
        box(8 + side * offset, 5.025 - offset * 0.11, -0.6, 0.045, 0.05, 12.8, 0x983426)
      }
      box(8 + 4 * side, 4.37, 5.46, 8.1, 0.1, 0.14, steel, null, cube, -side * 0.11)
      solid(8 + 4 * side, -0.6, 8, 12.8, 5, 3.98)
    }
    box(8, 3.64, 5.46, 16, 0.13, 0.14, steel)
    for (let i = 0; i < 16; i++) {
      const px = i + 0.5
      const height = 1.17 - Math.abs(i + (i % 2 ? 0 : 1) - 8) * 0.11
      box(
        px,
        3.64 + height / 2,
        5.46,
        0.088,
        Math.hypot(1, height),
        0.11,
        steel,
        null,
        cube,
        (i % 2 ? 1 : -1) * Math.atan2(1, height),
      )
    }
    sign('UNDER BELLY', 8, 3.29, 5.51, 4, 0.58, '#52332c')
  })
}
