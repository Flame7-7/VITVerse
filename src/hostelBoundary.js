import { checkpoints, hostelBoundary, scale, ab2FrontRoad, avenueZ, shedWidth } from './campusLayout.js'

// Local +Z faces the hostels. The wall runs along local X.
export function buildHostelBoundary({ frame, box, solid, ground, sign }) {
  const plaster = 0xe5d6bb,
    stone = 0x987a65,
    steel = 0x303e45,
    red = 0xa8352d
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
      box(0, 4.05, 0, 8.86, 0.32, 8.65, red)
      box(0, 3.84, 0, 8.34, 0.12, 8.15, plaster)
      solid(0, 0, 8.86, 8.65, 4.22, 3.78)
      for (const k of [-1, 1]) {
        box(k * 3.8, 0.66, 0, 0.4, 1.32, 7.7, plaster)
        solid(k * 3.8, 0, 0.48, 7.75, 3.8)
        for (const d of [-3.67, 0, 3.67]) box(k * 3.8, 1.93, d, 0.48, 3.86, 0.48, stone)
        frame(0, 0, k === 1 ? 0 : Math.PI, () => {
          box(0, 3.39, 3.72, 7.66, 0.76, 0.2, steel)
          sign('HOSTEL  •  FACE CHECK', 0, 3.39, 3.84, 5.3, 0.44, null, '#ffffff')
          box(0, 3.74, 1.7, 3, 0.07, 0.28, 0xfff6db)
          // Decorative terminal, with a screen and framing marks on each approach.
          box(0, 0.7, 0.92, 0.15, 1.4, 0.16, steel)
          box(0, 1.63, 0.92, 0.65, 0.91, 0.17, steel)
          box(0, 1.6, 1.012, 0.55, 0.68, 0.02, 0x193041)
          for (const a of [-1, 1])
            for (const b of [-1, 1]) {
              box(a * 0.17, 1.6 + b * 0.23, 1.03, 0.11, 0.023, 0.02, 0x72ffcf)
              box(a * 0.215, 1.6 + b * 0.19, 1.03, 0.023, 0.1, 0.02, 0x72ffcf)
            }
          box(0, 2, 1.02, 0.07, 0.07, 0.03, 0x82dcf1)
        })
      }
      box(0, 0.12, 0, 0.95, 0.21, 2.65, stone)
      solid(0, 0, 0.95, 2.65, 2.1)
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
