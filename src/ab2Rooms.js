// The two rooms use the existing AB2 door positions. Dimensions are in
// room-local units with the screen wall at negative Z.
export function teachingRoom({ box, solid, frame, post, leaf }, tiered) {
  const blue = 0x224482,
    metal = 0x353941,
    aluminium = 0xbbbdba,
    ivory = 0xf3ede2
  function chair(x, y, z, shade) {
    box(x, y + 0.67, z, 1.04, 0.13, 0.89, shade)
    box(x, y + 1.08, z + 0.39, 1.03, 0.79, 0.11, shade)
    box(x, y + 1.48, z + 0.39, 1.03, 0.25, 0.11, shade, null, leaf)
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) post(x + side * 0.4, y + 0.34, z + end * 0.31, 0.046, 0.67, metal)
      box(x + side * 0.4, y + 0.14, z, 0.05, 0.056, 0.68, metal)
    }
    for (const i of [-1, 0, 1]) box(x + i * 0.2, y + 1.31, z + 0.451, 0.064, 0.05, 0.009, 0x162338)
  }
  function table(x, y, z, width) {
    box(x, y + 1.24, z, width, 0.13, 1.02, 0xc69767)
    box(x, y + 1.15, z, width - 0.08, 0.06, 1, 0x604934)
    for (const side of [-1, 1]) {
      for (const end of [-1, 1])
        post(x + side * (width / 2 - 0.22), y + 0.56, z + end * 0.39, 0.055, 1.13, metal)
      box(x + side * (width / 2 - 0.22), y + 0.06, z, 0.06, 0.08, 0.84, metal)
    }
    if (tiered) box(x, y + 0.81, z - 0.45, width - 0.06, 0.74, 0.085, 0x545969)
    solid(x, z, width, 1.04, y + 1.305)
  }
  function seats() {
    for (let j = 0; j < 5; j++) {
      const z = -3.65 + 2.04 * j,
        y = tiered ? 0.26 * j : 0
      if (y) {
        box(0, y / 2, z + 0.28, 12.36, y, 2.04, 0x51494a)
        box(0, y - 0.04, z - 0.72, 12.36, 0.08, 0.06, 0xc9b190)
        solid(0, z + 0.28, 12.36, 2.04, y)
      }
      for (const side of [-1, 1]) {
        const x = side * 3.62
        table(x, y, z, 4.74)
        for (let i = -1; i <= 1; i++) {
          const cx = x + 1.46 * i
          chair(cx, y, z + 0.99, tiered && (i + j + side) % 4 === 0 ? 0x88b965 : blue)
          solid(cx, z + 0.99, 1.02, 0.9, y + 1.54)
        }
      }
    }
  }
  function classroom() {
    box(0, 3, -8.06, 14.55, 6, 0.14, 0x8a292b)
    for (const k of [-1, 1]) {
      box(k * 3.3, 2.89, -7.94, 6.4, 3.08, 0.13, aluminium)
      box(k * 3.3, 2.89, -7.85, 6.27, 2.95, 0.07, ivory)
      box(k * 3.5, 4.97, -7.81, 4.12, 0.085, 0.15, 0xfff7e7)
      for (const z of [-3.55, 3.5]) {
        box(k * 3.4, 5.81, z, 3.1, 0.11, 0.14, ivory)
        post(k * 3.4, 5.46, z, 0.085, 0.86, ivory)
        post(k * 3.4, 5.03, z, 0.44, 0.21, ivory)
        for (let blade = 0; blade < 3; blade++)
          frame(k * 3.4, z, (blade * 2 * Math.PI) / 3, () => box(0.86, 5.02, 0, 1.47, 0.055, 0.22, ivory))
      }
    }
    box(0, 3.07, -7.68, 4.97, 4.11, 0.08, metal)
    box(0, 3.07, -7.62, 4.8, 3.92, 0.055, 0xf7f4eb)
    box(0, 5.19, -7.68, 5.25, 0.19, 0.24, aluminium)
    table(0, 0, -6.36, 3.32)
    // Four tall openings with translucent-looking pleated lower blinds.
    for (let j = 0; j < 4; j++) {
      const z = -6 + j * 4
      box(7.27, 3, z, 0.13, 5.95, 4, ivory)
      box(7.17, 3.27, z, 0.1, 4.43, 1.98, metal)
      box(7.1, 3.29, z, 0.06, 4.26, 1.8, 0xf5f8ff)
      for (let k = 0; k < 12; k++)
        box(7.03, 2.74, z - 0.825 + k * 0.15, 0.065, 3.18, 0.152, k % 2 ? 0xd9bba1 : 0xc6a991)
      box(7, 4.37, z, 0.14, 0.095, 2.04, aluminium)
    }
  }
  function hall() {
    box(0, 3, -8.05, 14.56, 6, 0.15, 0xc3a78a)
    box(0, 2.97, -7.9, 8.3, 4.32, 0.14, metal)
    box(0, 2.97, -7.8, 8.06, 4.1, 0.08, ivory)
    for (let i = -7; i <= 7; i++) box(i, 5.96, 0, 0.022, 0.03, 16.4, aluminium)
    for (let z = -8; z <= 8; z++) box(0, 5.95, z, 14.5, 0.03, 0.022, aluminium)
    for (const z of [-5.5, -1.5, 2.5, 5.5])
      for (const x of [-4.5, 0.5, 4.5]) box(x, 5.92, z, 0.94, 0.055, 0.94, 0xffffff)
    function panels(width) {
      box(0, 3, 0, width, 6, 0.1, 0xc1a38a)
      for (let r = 0; r < 4; r++) {
        const y = 2.03 + r * 1.06
        box(0, y, 0.09, width, 1.06, 0.08, r % 2 ? 0xb5b2ae : 0xedeae3)
        const columns = Math.floor(width / 3)
        for (let i = 0; i < columns; i++)
          box(
            ((i + 0.5) * width) / columns - width / 2,
            y,
            0.17,
            1.24,
            0.74,
            0.055,
            0x5cb3d0,
            null,
            undefined,
            0.44,
          )
      }
      for (const x of [-width / 2 + 0.15, width / 2 - 0.15]) box(x, 3, 0.22, 0.4, 6, 0.25, 0xb49476)
    }
    frame(7.21, 0, -Math.PI / 2, () => panels(16.1))
    frame(0, 8.1, Math.PI, () => panels(14.3))
    for (const z of [-5.6, 5.6]) frame(-7.2, z, Math.PI / 2, () => panels(4.9))
  }
  if (tiered) hall()
  else classroom()
  seats()
}
