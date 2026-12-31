import { checkpoints, hostelBoundary, scale, ab2FrontRoad, avenueZ, shedWidth } from './campusLayout.js'

// Local +Z faces the hostels. The wall runs along local X.
export function buildHostelBoundary({ frame, box, solid, ground, sign, rotor }) {
  const plaster = 0xe5d6bb,
    stone = 0xb39b84,
    steel = 0x303e45
  function fence(start, end) {
    const width = (end - start) * scale
    const spans = Math.ceil(width / 4)
    frame(hostelBoundary * scale, ((start + end) * scale) / 2, Math.PI / 2, () => {
      box(0, 1.5, 0, width, 3, 0.46, plaster)
      box(0, 0.31, 0, width, 0.62, 0.53, stone)
      box(0, 3, 0, width, 0.16, 0.62, stone)
      solid(0, 0, width, 0.65, 4.5)
      for (let i = 0; i <= spans; i++) {
        const x = (i / spans - 0.5) * width
        box(x, 1.55, 0, 0.35, 3.1, 0.65, stone)
        box(x, 3.8, 0, 0.1, 1.5, 0.1, steel)
        if (i < spans) {
          const mid = x + width / (2 * spans)
          for (const y of [0.95, 2.25]) box(mid, y, 0, width / spans - 0.44, 0.66, 0.48, 0x897b71)
        }
        if (i < spans)
          for (let j = 1; j < 14; j++) box(x + (j * width) / spans / 14, 3.8, 0, 0.035, 1.38, 0.035, steel)
      }
      for (const y of [3.2, 4.36]) box(0, y, 0, width, 0.065, 0.095, steel)
    })
  }
  function hut(z) {
    frame(hostelBoundary * scale, z * scale, Math.PI / 2, () => {
      ground(0, 0, 8, 8, '#d3c7ad', 0.1, 'walk')
      // Connect each doorway to the sidewalk on the angled hostel road.
      const roadX =
        z < 676 ? 865 - (6 * (z - avenueZ(865))) / (676 - avenueZ(865)) : 859 - (7 * (z - 676)) / 113
      const approach = (roadX - hostelBoundary) * scale - 9
      ground(0, 4 + approach / 2, 7.2, approach, '#d3c7ad', 0.1, 'walk')
      solid(0, 0, 9.45, 9.45, 5.46, 3.75)
      box(0, 3.91, 0, 9.28, 0.18, 9.28, 0x563833)
      for (let j = 0; j < 22; j++) {
        const span = 9.54 - j * 0.41
        box(0, 4.06 + j * 0.068, 0, span, 0.114, span, j % 2 ? 0xb4553e : 0xad4834)
      }
      for (let j = -4; j <= 4; j++) box(j, 3.74, 0, 0.085, 0.17, 8.68, steel)
      for (const k of [-1, 1]) {
        solid(k * 3.81, 0, 0.44, 7.8, 3.88)
        box(k * 3.81, 0.75, 0, 0.31, 1.5, 7.8, plaster)
        for (const d of [-3.74, 0, 3.74]) box(k * 3.81, 1.95, d, 0.34, 3.9, 0.34, plaster)
        for (let i = 0; i < 10; i++) {
          box(k * 3.81, 1.57 + i * 0.223, 0, 0.086, 0.09, 7.6, 0x9b4634)
          for (let q = 0; q < 27; q++)
            box(k * 3.81, 1.68 + i * 0.223, (q - 13) * 0.27 + (i % 2) * 0.1, 0.083, 0.139, 0.115, 0xb36144)
        }
        frame(k * 3.65, 0, (-k * Math.PI) / 2, () => {
          box(0, 2.43, 0.05, 0.91, 1.43, 0.06, 0xf1eee0)
          sign('HOSTELERS', 0, 2.83, 0.088, 0.79, 0.15, '#9e362a')
          sign('STOP & VERIFY', 0, 2.62, 0.088, 0.84, 0.13, '#f0c84c', '#261c14')
          for (let i = 0; i < 4; i++) box(0, 2.36 - 0.103 * i, 0.089, 0.61, 0.026, 0.012, steel)
        })
      }
      for (const x of [-2.55, 0, 2.55]) {
        const metal = (u, y, v, w, h, d, c = 0xc9d0d3, angle = 0) =>
          box(x + u, y, v, w, h, d, c, null, undefined, angle, 'stainless')
        solid(x, 0, 0.57, 1.23, 1.42)
        metal(0, 0.16, 0, 0.64, 0.115, 1.23)
        metal(0.08, 0.66, 0, 0.4, 1.02, 1.08)
        metal(-0.065, 1.18, 0, 0.7, 0.25, 1.25)
        metal(-0.065, 1.32, 0, 0.71, 0.045, 1.26, 0x4c5157)
        metal(-0.18, 0.98, 0, 0.48, 0.28, 1.06, 0x959fa3, 0.72)
        rotor?.(x - 0.38, 0.995, 0)
        box(x, 1.465, 0, 0.075, 0.27, 0.075, steel)
        box(x, 1.78, 0, 0.29, 0.48, 0.14, 0x141f28)
        for (const dir of [-1, 1]) {
          frame(x, 0, dir === 1 ? 0 : Math.PI, () => {
            box(0, 1.785, 0.078, 0.204, 0.298, 0.022, 0x5ba9ce, null, undefined, 0, 'daylight')
            box(0, 1.99, 0.082, 0.231, 0.036, 0.028, 0xfffdf4, null, undefined, 0, 'daylight')
            box(0, 1.86, 0.094, 0.12, 0.071, 0.015, 0x28455a)
            box(0, 1.72, 0.093, 0.145, 0.018, 0.015, 0xbcfff7)
            sign('TOP', 0, 1.18, 0.639, 0.19, 0.093, '#2c3e72')
          })
        }
      }
    })
  }
  const [north, south] = checkpoints
  const [[x1, z1], [x2, z2]] = ab2FrontRoad.slice(1)
  const road = z1 + ((z2 - z1) * (hostelBoundary - x1)) / (x2 - x1)
  const half = 4 / scale
  fence(avenueZ(hostelBoundary) + (6 + shedWidth + 0.6) / scale, north - half)
  fence(north + half, road - 9)
  fence(road + 9, south - half)
  fence(south + half, 874)
  checkpoints.forEach(hut)
}
