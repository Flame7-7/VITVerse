import { coveredRoutes, paths, shedWidth, shedBay, scale, frontRoadZ, avenueZ } from './campusLayout.js'
export function shelter(
  { ground, box, cube, solid, table, sign },
  run,
  clear = () => false,
  first = false,
  crossing = null,
) {
  const w = shedWidth / 2
  const pitch = 0.245
  const ridge = 4.12 + w * Math.tan(pitch)
  const slope = w / Math.cos(pitch)
  const spacing = shedBay,
    bays = Math.floor(run / spacing)
  if (!ground) box(0, 0.03, 0, w * 2, 0.12, run, 0xc5bba9)
  else {
    const spans =
      crossing === null
        ? [[-run / 2, run / 2]]
        : [
            [-run / 2, crossing - 5.5],
            [crossing + 5.5, run / 2],
          ]
    for (const [start, end] of spans)
      ground(0, (start + end) / 2, w * 2, end - start, '#e1d1b9', 0.09, 'walk')
  }
  for (const side of [-1, 1]) {
    const roll = -side * pitch
    box(side * w, 4.05, 0, 0.18, 0.29, run, 0x8f2221)
    box((side * w) / 2, (ridge + 4.12) / 2, 0, slope + 0.12, 0.13, run + 0.58, 0xc53129, null, cube, roll)
    for (let j = 0; j <= bays; j++) {
      const d = run / 2 - j * spacing
      if (clear(d)) continue
      const p = side * (w - 0.24)
      box(p, 2, d, 0.16, 4, 0.16, 0x443838)
      box(p, 0.29, d, 0.38, 0.58, 0.38, 0xab8772)
      solid(p, d, 0.36, 0.36, 4)
      box(p - side * 0.47, 3.54, d, 0.12, 1.38, 0.12, 0x473636, null, cube, side * 0.8)
      box((side * w) / 2, (ridge + 4.12) / 2 - 0.14, d, slope, 0.16, 0.13, 0x563734, null, cube, roll)
      box((side * w) / 2, (ridge + 4.12) / 2 + 0.09, d, slope, 0.06, 0.07, 0xe04b36, null, cube, roll)
      if (side === 1) {
        box(0, 3.98, d, w * 2, 0.15, 0.15, 0x463537)
        box(0, (ridge + 4) / 2, d, 0.11, ridge - 4, 0.13, 0x463537)
        box(0, 3.86, d, 1.6, 0.09, 0.17, 0xfff5cc)
      }
    }
  }
  box(0, ridge + 0.04, 0, 0.26, 0.14, run + 0.2, 0x9b1e22)
  solid(0, 0, 2 * w, run, ridge + 0.1, 4)
  if (first)
    for (const [bay, label] of [
      [3, 'TIC TAC TOE'],
      [6, 'LUDO'],
    ]) {
      const d = run / 2 - bay * spacing
      table(1, d - spacing / 2)
      box(1, 3.52, d, 3.2, 0.65, 0.1, 0x18354a)
      sign(label, 1, 3.52, d + 0.06, 2.78, 0.34, null)
    }
}
export function redShed(g) {
  for (const route of coveredRoutes)
    for (let i = 1; i < route.length; i++) {
      const [a, b] = route[i - 1],
        [x, z] = route[i]
      const length = Math.hypot(x - a, z - b),
        yaw = Math.atan2(x - a, z - b) - Math.PI
      const mx = (x + a) / 2,
        mz = (z + b) / 2
      g.frame(mx, mz, yaw, () =>
        shelter(
          g,
          length,
          (d) => {
            const u = mx + d * Math.sin(yaw),
              v = mz + d * Math.cos(yaw)
            // Keep road crossings and turns free of columns.
            return (
              (i > 1 && Math.hypot(u - a, v - b) < shedWidth / 2 + 0.6) ||
              Math.abs(u - 500 * scale) < 5.5 ||
              Math.abs(u - 864 * scale) < 5.5 ||
              Math.abs(v - frontRoadZ * scale) < 5.5 ||
              Math.abs(v - avenueZ(u / scale) * scale) < 6 ||
              Object.values(paths).some(([px, pz]) => Math.hypot(u - px, v - pz) < 3.6)
            )
          },
          route[i - 1] === paths.start,
          route[i] === paths.westEnd ? mz - frontRoadZ * scale : null,
        ),
      )
    }
}
