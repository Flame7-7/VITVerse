// The field elevation runs left to right in local X, relative to the portico.
export function buildAB2Field({ frame, box: draw, solid, sign }) {
  function box(x, y, z, w, h, d, c, g, geo, roll) {
    draw(x, y, z, w, h, d, c, g, geo, roll, 'field')
  }
  const wall = 0xb6a08e,
    reveal = 0xe2cdb9,
    trim = 0xc7a98e,
    dark = 0x0f1014
  const level = 3.55,
    roof = 5 * level + 0.55
  const turn = Math.PI / 2
  function volume(x, z, w, d, bottom = 0, top = roof, color = wall) {
    box(x, (top + bottom) / 2, z, w, top - bottom, d, color)
    solid(x, z, w, d, top, bottom)
  }
  function slit(x, y, z, w = 0.64, h = 1.68) {
    box(x, y, z + 0.045, w + 0.14, h + 0.16, 0.09, trim)
    box(x, y, z + 0.097, w, h, 0.04, dark)
    for (const k of [-1, 1]) box(x + k * (w / 2 + 0.035), y, z + 0.16, 0.055, h + 0.12, 0.11, reveal)
    box(x, y - h / 2, z + 0.16, w + 0.12, 0.08, 0.2, reveal)
  }
  function row(from, to, z, count, first = 3, last = 5) {
    const step = (to - from) / count
    for (let j = first; j < last; j++)
      for (let i = 0; i < count; i++) slit(from + (i + 0.5) * step, j * level + 2, z)
  }
  function framed(from, to, z, count, floors = 5) {
    const pitch = (to - from) / count
    for (let j = 0; j < floors; j++) {
      const y = j * level
      box((from + to) / 2, y + level / 2, z + 0.04, to - from, level - 0.03, 0.1, 0xf2f2ef)
      box((from + to) / 2, y + level - 0.15, z + 0.11, to - from, 0.38, 0.05, 0x795f52)
      for (let i = 0; i < count; i++) {
        const x = from + (i + 0.5) * pitch
        for (const k of [-1, 1]) slit(x + k * pitch * 0.212, y + 1.92, z + 0.075, pitch * 0.204, 1.94)
      }
      box((from + to) / 2, y + 0.22, z + 0.45, to - from, 0.44, 0.96, wall)
    }
    const top = floors === 5 ? roof : floors * level + 0.4
    box(
      (from + to) / 2,
      (top + floors * level - 0.14) / 2,
      z + 0.34,
      to - from,
      top - floors * level + 0.14,
      0.73,
      wall,
    )
    for (let i = 0; i <= count; i++) box(from + i * pitch, top / 2, z + 0.45, 0.35, top, 0.96, wall)
  }
  // Rust-coloured square screens sit just below the parapet on the return.
  function screen(from, to, z) {
    const h = roof - 2.55,
      mid = (from + to) / 2,
      w = to - from
    box(mid, h / 2, z + 0.08, w, h, 0.16, 0x882612)
    for (let j = 0; j <= 10; j++) box(mid, (j * h) / 10, z + 0.2, w, 0.082, 0.12, 0xd59b77)
    for (let i = 0; i <= 6; i++) box(from + (i * w) / 6, h / 2, z + 0.2, 0.086, h, 0.12, 0xd38a65)
    for (let i = 1; i < 24; i++) box(from + (i * w) / 24, h / 2, z + 0.164, 0.035, h, 0.04, 0x592618)
  }
  function corner(from, to, depth) {
    const span = to - from,
      soffit = level * 3 - 0.24
    volume((from + to) / 2, -depth / 2, span, depth, soffit)
    row(from + 0.25, to - 0.25, 0, 6)
    for (const x of [from + 0.53, to - 0.53])
      for (const z of [-0.53, -depth + 0.53]) volume(x, z, 0.94, 0.94, 0, soffit, z < -1 ? 0x79523a : wall)
    box((from + to) / 2, soffit - 0.05, -depth / 2, span, 0.1, depth, 0x573723)
  }
  frame(0, 0, 0, () => {
    // Recessed central wing behind the lower gallery.
    volume(-18.5, -6.5, 17, 13)
    framed(-27, -10, 0, 6)
    volume(-1.5, -9, 17, 12)
    row(-10, 7, -3, 16, 2)
    volume(-1.5, -2.2, 17, 1.6, 0, 2 * level + 0.4)
    framed(-4.3, 1.3, -1.4, 2, 2)
    for (const u of [-7.15, 4.15]) {
      volume(u, -1.85, 5.7, 1.1, 2 * level + 0.4, 3 * level + 0.4)
      framed(u - 2.85, u + 2.85, -1.3, 2, 3)
    }
    volume(16, -6.5, 18, 13)
    framed(7, 25, 0, 6)

    corner(-36, -27, 10)
    corner(25, 36, 11)
    // Return elevation, measured from the corner towards the second screen.
    frame(36, 0, turn, () => {
      row(0.25, 10.75, 0, 6)
      volume(18.5, -6, 15, 12, 0, roof + 1.04)
      // Shade the inner faces underneath the open corner. The recess has
      // its own finish because the sun shadow atlas follows the player.
      box(5.5, 5.18, -11.04, 11, 10.34, 0.1, 0x99816f)
      box(11.01, 5.18, -5.5, 0.06, 10.34, 11, 0x94725f)
      // Dark openings in the shaded inner wall, seen through the piers.
      for (const y of [1.75, 6.45]) box(5.6, y, -10.94, 4.6, 2.55, 0.18, 0x1e1818)
      framed(11, 14.4, 0, 1)
      screen(14.5, 25.9, 0)
      volume(35, -10, 18, 10)
      row(26, 44, -5, 12, 2)
      volume(35, -4, 18, 2, 0, level * 2 + 0.38, reveal)
      for (let j = 0; j <= 6; j++) box(26 + j * 3, 3.74, -2.8, 0.36, 7.48, 0.44, wall)
      for (const y of [3.55, 7.36]) box(35, y, -2.8, 18, 0.28, 0.44, wall)
      volume(49, -6, 10, 12, 0, roof + 1.04)
      screen(44.1, 53.9, 0)
      volume(59, -5.5, 10, 11, 3 * level - 0.24)
      row(54, 64, 0, 6)
      for (const x of [54.55, 63.45])
        for (const z of [-0.55, -10.45]) volume(x, z, 1.1, 1.1, 0, 3 * level - 0.24)
      volume(66.5, -21.5, 5, 21)
      volume(59, -12, 10, 2)
      // Dark, thin raised roof visible behind the return.
      volume(36, -6, 15, 8, roof + 1.38, roof + 1.65, 0x303239)
      for (const x of [29, 43]) for (const z of [-5.1, -9]) box(x, roof + 0.69, z, 0.13, 1.38, 0.13, dark)
    })
    // Broad shallow entrance stair and recessed landing under the right corner.
    for (let j = 0; j < 7; j++) {
      const h = 0.17 * (j + 1),
        d = 0.47
      box(30.5, h / 2, -(j + 0.5) * d, 9, h, d, 0x766858)
      solid(30.5, -(j + 0.5) * d, 9, d, h)
      box(30.5, h - 0.023, -j * d, 9, 0.045, 0.07, 0xcab89f)
    }
    // Side stairs join the covered walk without masking the front opening.
    for (let i = 0; i < 7; i++) {
      const h = (i + 1) * 0.17
      volume(38.05 - i * 0.47, -5.6, 0.47, 4.45, 0, h, 0x766858)
    }
    volume(30.5, -7.145, 9, 7.71, 0, 1.19, 0xb8a58c)
    volume(30.5, -11.18, 10, 0.3, 0, 10.4, 0xb59b85)
    sign('V I T', 31.3, 5.15, -10.91, 4.6, 2.55, null, '#242322')
    for (const y of [2.85, 6.82]) box(25.12, y, -6, 0.15, 2.88, 9, 0x273539)
    box(25.24, 2.88, -8.44, 0.2, 3.36, 2.36, 0x714933)
    // Keep the original far wing and its return behind the field facade.
    volume(-30, -36, 10, 46)
    frame(-35, -24, -turn, () => {
      box(0, 1.65, 0.04, 4.5, 3.3, 0.12, 0x493936)
      for (const k of [-1, 1]) {
        box(k * 1.05, 1.57, 0.12, 2.01, 3.1, 0.06, 0x385361)
        box(k * 0.19, 1.37, 0.19, 0.055, 0.66, 0.07, 0xe2dfcd)
      }
      sign('AB2', 0, 3.64, 0.09, 2.4, 0.54, null, '#30242a')
    })
    volume(-4, -60, 52, 10)
  })
}
