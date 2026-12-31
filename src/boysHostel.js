// DCOOP walkthrough 0:28–1:10, 3:32. Dimensions fit the existing street grid.
export const boysSite = { x: 896, z: 698, angle: Math.PI - 0.054, door: -16 }
export const hostelSites = [
  { id: 2, x: 1033, z: 791, angle: Math.PI - 0.05, door: 5 },
  { id: 3, x: 964, z: 724, angle: Math.PI - 0.06, door: 5 },
]
export function buildBoysHostel({ at, frame, box, solid, ground, hedge }, site = boysSite) {
  const { x, z, angle } = site
  const compact = site.id === 2 || site.id === 3
  const chalk = 0xc7deff,
    trim = 0xd9eaff,
    ink = 0x24303a,
    glass = 0x344854
  const floor = 3.25,
    levels = 9,
    H = levels * floor,
    pitch = 40 / 14
  function mass(u, v, w, d, base = 0, top = H, color = chalk) {
    box(u, (top + base) / 2, v, w, top - base, d, color)
    solid(u, v, w, d, top, base)
  }
  function windowBay(u, y, w = 1.28, h = 1.34) {
    box(u, y, 0.033, w, h, 0.09, ink)
    box(u, y, 0.083, w - 0.13, h - 0.14, 0.025, glass, null, undefined, 0, 'room')
    box(u, y, 0.102, 0.05, h, 0.05, ink)
    box(u, y - h / 2, 0.105, w + 0.08, 0.06, 0.19, trim)
  }
  function elevation() {
    for (let j = 0; j < levels; j++) {
      const y = (j + 0.55) * floor
      for (let i = 0; i < 14; i++) {
        const u = (i - 6.5) * pitch
        if (i <= 3 || (j < 2 && i >= 5 && i <= 8)) continue
        if ((i === 4 || i === 5) && (j === 3 || j === 4)) continue
        if ((i === 10 || i === 11) && (j === 6 || j === 7)) continue
        windowBay(u, y, i === 9 ? 0.88 : 1.2, i === 9 ? 1.05 : 1.31)
      }
    }
    for (const [index, j] of [
      [4, 3],
      [10, 6],
    ]) {
      const u = (index - 6) * pitch,
        y = (j + 1) * floor
      box(u, y, 0.04, 4.75, 4.75, 0.1, ink)
      for (let i = -1; i <= 1; i++) {
        box(u + i * 1.54, y - 1, 0.11, 1.45, 2.49, 0.08, glass)
        box(u + i * 1.54, y + 1.21, 0.11, 1.45, 1.72, 0.08, 0x203039)
        box(u + i * 1.54 + 0.75, y - 1, 0.2, 0.084, 2.52, 0.18, trim)
      }
      box(u, y + 0.31, 0.19, 4.75, 0.13, 0.28, trim)
      for (let k = 0; k < 3; k++) box(u, y + 0.55 + k * 0.29, 0.25, 4.68, 0.037, 0.055, ink)
    }
  }
  function gallery(front) {
    for (let j = 0; j < levels; j++) {
      const y = j * floor
      const paint = [0x78c9dc, 0x5db8d6, 0x3589b6][Math.floor(j / 3)]
      if (front && j < 2) {
        for (const k of [-1, 1]) box(k * 9.5, y + 1.62, 0.04, 9, 3.24, 0.12, paint)
      } else box(0, y + 1.62, 0.04, 28, 3.24, 0.12, paint)
      for (let i = -3; i <= 3; i++) {
        if ((!j && i === 0) || (front && j < 2 && Math.abs(i) < 2)) continue
        const u = i * 3.82
        box(u - 0.56, y + 1.28, 0.12, 1.13, 2.56, 0.09, ink)
        box(u - 0.56, y + 1.11, 0.18, 0.99, 2.22, 0.06, 0xd0bb99)
        box(u + 0.51, y + 2.31, 0.12, 1.14, 0.55, 0.09, ink)
      }
      if (!j) continue
      mass(0, 1.04, 28, 2.08, y - 0.22, y, trim)
      for (const h of [0.48, 1.02]) box(0, y + h, 2, 28, 0.058, 0.06, ink)
      for (let i = -7; i <= 7; i++) box(i * 1.94, y + 0.51, 2, 0.055, 1.04, 0.055, ink)
    }
  }
  at(x, z, angle, () => {
    // Two staggered wings and two return walls enclose the open court.
    for (const k of [-1, 1]) {
      mass(k * 12.5, -2.5, 15, 5)
      const depth = compact ? 12 : 23
      frame(k * 20, -depth / 2, (k * Math.PI) / 2, () => {
        for (let j = 0; j < levels; j++)
          for (let i = 0; i < 6; i++)
            windowBay(
              ((i - 2.5) * depth) / 6,
              (j + 0.55) * floor,
              i >= 4 ? depth * 0.103 : 1.21,
              i >= 4 ? 0.49 : 1.35,
            )
      })
      if (compact) {
        mass(k * 16, -6, 4, 4, H, H + 1.57)
        continue
      }
      mass(k * 17, -11.5, 6, 13)
      mass(k * 16, -11.5 + k * 6, 5, 4, H, H + 2.1)
      mass(k * 19.9, -11.5, 0.22, 23, H, H + 0.73)
      mass(0, -11.5 + k * 11.4, 39.6, 0.21, H, H + 0.73)
      mass(k * 17, -11.5, 6, 12.98, H, H + 0.035, 0xb9bec0)
      frame(k * 14, -11.5, (-k * Math.PI) / 2, () => {
        box(0, H / 2, 0.08, 13, H, 0.2, 0x387d95)
        for (let j = 0; j < levels; j++) {
          box(0, (j + 0.55) * floor, 0.21, 7.6, 1.94, 0.1, glass)
          for (let i = -3; i <= 3; i++) box(i, (j + 0.55) * floor, 0.29, 0.06, 2, 0.09, trim)
        }
      })
    }
    // The other two blocks share the corner block's frontage but keep their shallow rear wings.
    if (compact) {
      mass(0, -8.5, 40, 7)
      mass(0, -0.105, 39.6, 0.21, H, H + 0.73)
      frame(0, -12, Math.PI, () => {
        for (let j = 0; j < levels; j++) for (let i = -5; i <= 5; i++) windowBay(i * 3.6, (j + 0.55) * floor)
      })
      box(0, 3.25, -4.94, 9.5, 6.5, 0.1, 0x78c9dc)
      box(0, 1.47, -4.83, 2.45, 2.94, 0.11, ink)
      for (const k of [-1, 1]) {
        box(k * 0.58, 1.42, -4.74, 1.1, 2.74, 0.06, glass)
        box(k * 2.74, 1.11, -4.81, 1, 2.22, 0.06, 0xd0bb99)
        box(k * 2.74, 2.31, -4.8, 1.18, 0.55, 0.09, ink)
      }
      box(0, 5.93, -4.75, 9.5, 0.5, 0.22, 0xd9c9b1)
      for (const h of [4.22, 4.84]) box(0, h, -2.18, 9.5, 0.066, 0.07, ink)
      for (let i = -4; i <= 4; i++) box(i * 1.12, 4.15, -2.18, 0.06, 1.8, 0.07, ink)
    } else mass(0, -20.5, 40, 5)
    mass(0, -2.5, 10, 5, 2 * floor)
    elevation()
    if (!compact)
      frame(0, -23, Math.PI, () => {
        elevation()
        box(0, 3.36, 0.07, 9, 4.9, 0.15, glass)
        for (let i = -3; i <= 3; i++) box(i * 1.25, 3.36, 0.2, 0.08, 5, 0.2, trim)
      })
    // Projecting stair core and deep vertical landing strip.
    for (const k of compact ? [1] : [-1, 1]) {
      frame(0, k > 0 ? 0 : -23, k > 0 ? 0 : Math.PI, () => {
        mass(-15.71, 0.59, 8.56, 1.18)
        frame(-15.71, 1.18, 0, () => {
          for (let j = 0; j < levels; j++)
            for (let i = -1; i <= 1; i++)
              windowBay(i * pitch, (j + 0.55) * floor, i === -1 ? 2.05 : 1.16, i === -1 ? 0.53 : 1.29)
        })
        box(-10, H / 2, 0.06, 2.87, H, 0.14, glass)
        for (let j = 0; j < levels; j++) box(-10, j * floor, 0.21, 2.87, 0.2, 0.43, ink)
      })
    }
    if (compact) ground(0, 0, 10, 11, '#bdc9d4', 0.06, 'cement')
    else {
      ground(0, -6, 28, 24, '#bdc9d4', 0.06, 'cement')
      frame(0, -18, 0, () => gallery(false))
      frame(0, -5, Math.PI, () => gallery(true))
    }
    // Open entrance balcony and the long shaded arcade seen at 0:47.
    mass(0, 1.88, 35, 3.9, 3.01, 3.25, trim)
    mass(0, 3.78, 35, 0.16, 3.25, 4.08)
    for (let i = -3; i <= 3; i++) {
      const u = i * 5
      if (i !== 0) mass(u, 3.54, 0.36, 0.36, 0, 3.02)
    }
    for (const k of [-1, 1]) {
      mass(k * 4.76, -2.5, 0.48, 5, 0, 6.5, 0x28596e)
      hedge(k * 10, 5.08, 9, 0.87)
    }
    mass(0, -2.5, 9.52, 5, 3.02, 3.25)
    if (compact) return
    for (let i = -4; i <= 4; i++) box(i * 1.1, 4.78, -4.88, 0.055, 3.1, 0.06, ink)
    box(0, 1.48, -17.78, 3.6, 2.94, 0.22, ink)
    for (const k of [-1, 1]) box(k * 0.85, 1.46, -17.63, 1.59, 2.72, 0.09, glass)
  })
}
