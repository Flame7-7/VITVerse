export const g2Site = { x: 396, z: 532, angle: 0.1 }
export function buildG2({ at, frame, box, solid, hedge }) {
  const stone = 0xf2e0d9,
    edge = 0xfff6ee,
    rose = 0xcf766c,
    ochre = 0xd89a75,
    grey = 0xc6b9b2
  const floor = 3.45,
    H = 6 * floor + 1.08
  function mass(x, z, w, d, h = H, color = stone) {
    solid(x, z, w, d, h)
    box(x, h / 2, z, w, h, d, color)
  }
  function opening(x, y, z, w, h) {
    box(x, y, z, w + 0.15, h + 0.17, 0.09, grey)
    box(x, y, z + 0.066, w, h, 0.065, 0x434548, null, undefined, 0, 'room')
    box(x, y - h / 2, z + 0.19, w + 0.28, 0.11, 0.42, edge)
  }
  function grid(start, count, z, pitch = 3.85) {
    for (let j = 0; j < 6; j++) {
      const y = 1.97 + floor * j
      for (let i = 0; i < count; i++) {
        const x = start + pitch * (i + 0.5)
        box(x, y, z, pitch - 0.13, 3.09, 0.14, 0xf2ded9)
        opening(x, y + 0.32, z + 0.09, pitch * 0.64, 1.71)
        box(x - pitch * 0.42, y, z + 0.16, 0.37, 3.22, 0.21, (i + j) % 4 ? rose : 0xd79d8f)
        box(x, y + 1.52, z + 0.22, pitch, 0.22, 0.42, edge)
        box(x + pitch * 0.47, y, z + 0.24, 0.24, floor, 0.48, edge)
      }
    }
  }
  function tower(x, w) {
    mass(x, 1.4, w, 9.8, H + 0.87, stone)
    box(x, H * 0.5, 6.37, 2.8, H, 0.17, grey)
    for (let j = 0; j < 6; j++) {
      const y = 1.97 + j * floor
      opening(x, y, 6.5, 1.94, 1.82)
      box(x, y + 1.61, 6.42, w, 0.11, 0.29, grey)
    }
    for (const k of [-1, 1]) {
      box(x + 1.36 * k, H * 0.5, 6.55, 0.16, H, 0.28, edge)
      frame(x + (w / 2) * k, 1.3, (k * Math.PI) / 2, () => grid(-4.83, 4, 0, 2.42))
    }
  }
  function core(x, w) {
    mass(x, -1.08, w, 5.72, H + 0.34, ochre)
    for (const k of [-1, 1]) {
      box(x + k * (w / 2 - 1.49), H / 2, 1.82, 3, H, 0.25, stone)
      for (let j = 0; j < 6; j++) opening(x + k * (w / 2 - 1.49), 2.06 + j * floor, 2, 2, 0.32)
    }
  }
  at(g2Site.x, g2Site.z, g2Site.angle, () => {
    // Keep the existing lobby access in the break between the wings.
    mass(-31, -7, 56, 14)
    mass(31, -7, 56, 14)
    mass(0, -8, 6, 10)
    mass(2, -1.5, 2, 3)
    for (const k of [-1, 1]) box(k * 0.56, 1.48, -2.92, 1.09, 2.96, 0.12, 0x34444c)
    grid(-58, 8, 0)
    core(-23, 8)
    tower(-13.5, 11)
    frame(-8, -1.93, -0.52, () => {
      mass(3, -2.2, 6, 4.4)
      grid(0, 2, 0, 3)
    })
    core(-3.95, 6.3)
    grid(1, 8, 0)
    core(37, 11)
    tower(48, 11)
    grid(53.5, 2, 0, 2.75)
    box(35, H + 1.85, -3, 4.7, 3.7, 4.4, stone)
    box(35, H + 1.19, -0.77, 4.75, 0.27, 0.14, grey)
    for (const x of [-55, -38, -23, 15, 35, 52]) hedge(x, 7.3, 7, 0.85, 0.68)
  })
}
