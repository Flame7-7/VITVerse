// Reference frame shared by the road, exterior, interior door and map.
export const g1Site = { x: 255, z: 542, angle: 0.15 }
export function onG1Frontage(x, z, scale) {
  const dx = x - g1Site.x * scale,
    dz = z - g1Site.z * scale
  const c = Math.cos(g1Site.angle),
    s = Math.sin(g1Site.angle)
  const depth = dx * s + dz * c
  return depth > 10 && depth < 22 && Math.abs(dx * c - dz * s) < 47
}

// The visible front has two grey / white wings beside the peach entrance.
// The existing game depth is retained where there is no view of the back.
export function buildGirlsHostel({ at, frame, box: draw, solid, post, ground, tree, hedge, leaf }) {
  function box(x, y, z, w, h, d, color, g, geo) {
    draw(x, y, z, w, h, d, color, g, geo, 0, geo === leaf ? undefined : 'paint')
  }
  const white = 0xfff9f0,
    grey = 0xb6b7c0,
    peach = 0xf09e7b,
    clay = 0xd87558,
    charcoal = 0x262629
  const floor = 3.55,
    roof = floor * 6 + 0.71,
    band = floor * 5
  const span = 3,
    edge = 37.5,
    wallZ = 14
  const sides = [-1, 1]
  function mass(x, z, w, d, h, color, base = 0) {
    box(x, base + h / 2, z, w, h, d, color)
    solid(x, z, w, d, h + base, base)
  }
  function pane(x, y, z, curtain) {
    // Recessed opening with one sliding, green-tinted sash.
    box(x, y, z, 1.5, 1.61, 0.12, 0x4b4847)
    draw(x, y, z + 0.07, 1.38, 1.48, 0.05, 0x162028, null, undefined, 0, 'room')
    box(x + curtain * 0.34, y, z + 0.103, 0.66, 1.44, 0.04, curtain > 0 ? 0x77c3a1 : 0x5a9d88)
    box(x, y, z + 0.14, 0.045, 1.53, 0.04, 0xd5d4c7)
  }
  function wing(k) {
    for (let i = 0; i < 10; i++) {
      const x = k * (7.5 + span * (i + 0.5))
      const clad = [0, 1, 6, 7].includes(i),
        inset = i === 3 || i === 4 || i === 9
      const tone = clad ? grey : inset ? 0xe5ded6 : white
      const depth = clad ? 0.28 : inset ? 0.14 : 0.62
      for (let j = 0; j < 6; j++) {
        const y = floor * j + 1.83
        const d = j === 5 ? 0.26 : depth
        // Building backing is set behind the individual window reveals.
        pane(x, y, 0.04, (i * 3 + j) % 4 === 0 ? -1 : 1)
        for (const side of sides) {
          box(x + side * 1.14, y, d / 2, 0.72, 1.67, d, tone)
          box(x, y + side * 1.305, d / 2, span, 0.94, d, tone)
        }
        if (clad) {
          for (let t = -3; t <= 3; t++) {
            const h = y + t * 0.49
            if (Math.abs(t) > 1) box(x, h, d + 0.008, span, 0.022, 0.018, 0x9294a0)
            else for (const side of sides) box(x + side * 1.14, h, d + 0.008, 0.72, 0.022, 0.018, 0x9294a0)
          }
        }
        if (i === 9) box(x, y + 1.55, 0.59, 3.1, 0.24, 1.22, 0xe5c7a2)
      }
    }
    for (const j of [0, 2, 4]) {
      box(k * 19.5, j * floor + 3.55, 0.32, 1.24, 7.1, 0.36, peach)
      box(k * 19.5, j * floor + 0.27, 0.47, 6, 0.54, 0.51, white)
    }
    box(k * 34.5, roof / 2, 0.48, 0.42, roof, 1.15, clay)
    box(k * 22.5, band + 0.18, 0.46, 30.1, 0.74, 0.98, white)
    box(k * 22.5, roof - 0.28, 0.26, 30.2, 0.95, 0.62, white)
    solid(k * 22.5, 0.31, 30, 0.62, roof)
  }
  function returnWall() {
    // Right-hand stair return visible beyond the main wall in photo 6.
    frame(edge, 0, Math.PI / 2, () => {
      box(2.6, roof / 2, 0, 5.2, roof, 0.24, grey)
      for (let i = 0; i < 44; i++) box(2.6, i * 0.49 + 0.2, 0.13, 5.18, 0.022, 0.02, 0x93929d)
      for (let j = 0; j < 6; j++) {
        const y = j * floor + 1.8
        pane(4.25, y, 0.16, -1)
        box(8.6, y, 0.15, 6.76, 3.5, 0.3, 0xc6b5a4)
        box(8.6, y + 0.6, 0.33, 6.6, 0.58, 0.12, charcoal)
        for (let i = 0; i < 11; i++) box(5.6 + i * 0.61, y + 0.6, 0.41, 0.045, 0.6, 0.05, 0xd9d5d3)
        box(8.55, y + 1.59, 1.75, 6.85, 0.22, 3.54, 0xe4c7aa)
      }
      for (const x of [5.4, 8.6, 11.8]) mass(x, 3.46, 0.36, 0.43, roof, clay)
      mass(8.6, 3.17, 6.35, 0.3, roof - 0.6, 0xd2b6ae)
      box(8.6, roof - 0.83, 3.3, 6.72, 1.66, 0.39, white)
      box(5.37, roof - 0.83, 1.86, 0.2, 1.66, 3.1, white)
      for (let j = 1; j <= 6; j++) solid(8.55, 1.75, 6.85, 3.54, j * floor - 0.05, j * floor - 0.27)
    })
  }
  function entrance() {
    // Glazed galleries project above the open driveway.
    const first = 5.36,
      pitch = 3.38
    mass(0, 2.25, 13.7, 4.55, pitch * 4, 0x343236, first)
    for (let j = 0; j <= 4; j++) {
      const y = first + j * pitch
      box(0, y, 2.95, 15.2, 0.73, 6.1, peach)
      box(0, y - 0.36, 2.8, 15, 0.06, 5.89, 0xf3deca)
      box(0, y + 0.33, 5.86, 15.24, 0.11, 0.38, 0xfabf9e)
      if (j === 4) break
      for (let i = -1; i <= 1; i++) {
        box(i * 4.32, y + 1.69, 4.55, 3.85, 2.57, 0.09, 0x2c2625)
        for (let m = -1; m <= 1; m++) {
          box(i * 4.32 + m * 1.21, y + 1.69, 4.62, 1.14, 2.47, 0.05, 0x423938)
        }
      }
      for (const k of sides) {
        box(k * 6.96, y + 1.69, 2.34, 0.21, 2.72, 0.38, 0xf5dfcb)
        for (const z of [1.2, 3.51]) box(k * 6.88, y + 1.69, z, 0.13, 2.55, 2.12, 0x34383c)
      }
    }
    solid(0, 2.95, 15.2, 6.1, first + pitch * 4 + 0.38, first - 0.39)
    for (const x of [-6.48, -2.16, 2.16, 6.48]) {
      mass(x, 5.05, 0.56, 0.61, first - 0.37, peach)
      box(x, first + pitch * 2, 4.83, 0.52, pitch * 4, 0.59, 0xffeed9)
    }
    for (let i = -1; i <= 1; i++) {
      const x = i * 4.32
      box(x, 4.1, 0.11, 2.78, 1.19, 0.2, 0x39312f)
      box(x, 1.84, 0.12, 3.14, 3.55, 0.24, 0x674631)
      for (const k of sides) {
        box(x + k * 0.72, 1.91, 0.28, 1.38, 3.17, 0.12, i ? 0x925d3d : 0x232628)
        box(x + k * 0.18, 1.85, 0.39, 0.045, 0.64, 0.1, 0xd2cebe)
      }
    }
    for (let i = 0; i < 3; i++) mass(0, 1.95 - i * 0.35, 11.62, 4 - i * 0.7, 0.18, 0xc6b3a2, i * 0.18)
  }
  function gateLeaf(width) {
    mass(0, 0, width, 0.15, 2.83, 0x1c1b1d)
    for (let i = 0; i < 19; i++) box(0, 0.1 + i * 0.146, 0.1, width - 0.1, 0.063, 0.065, 0x373537)
    for (const side of sides) box(side * (width / 2 - 0.06), 1.46, 0, 0.12, 2.92, 0.26, 0x242326)
  }
  function boundary() {
    for (const k of sides) {
      mass(k * 24.75, wallZ, 39.5, 0.29, 3.58, white)
      box(k * 24.75, 1.98, wallZ + 0.17, 39.5, 0.54, 0.09, 0xe98565)
      for (let i = 0; i <= 8; i++) {
        const x = k * (5 + (i * 39.5) / 8)
        box(x, 1.84, wallZ + 0.1, 0.35, 3.68, 0.33, 0xe6dbd2)
        if (i > 0) {
          const p = x - k * 1.9,
            h = 1.07 + 0.19 * Math.cos(i * 3.71)
          post(p, h / 2, wallZ + 0.7, 0.043, h, 0x665340)
          for (let j = 0; j < 10; j++) {
            const dx = 0.13 * Math.cos(j * 2.5),
              dz = 0.13 * Math.sin(j * 2.5)
            draw(
              p + dx,
              (0.43 + j * 0.063) * h,
              wallZ + 0.7 + dz,
              0.18,
              0.27,
              0.17,
              j % 2 ? 0x6c813f : 0x374824,
              null,
              leaf,
              -dx * 6,
            )
          }
        }
      }
      frame(k * 3.72, wallZ, 0, () => gateLeaf(2.56))
      frame(k * 2.44, wallZ, k * -1.32, () => frame(-k * 1.1, 0, 0, () => gateLeaf(2.2)))
    }
    // Flat-topped booth to the right of the gate.
    mass(7.34, 12.06, 3.67, 3.78, 4.36, 0xf5efe4)
    box(7.34, 4.44, 12.02, 4.74, 0.27, 4.7, 0xd59f82)
    box(5.47, 1.7, 12.2, 0.1, 3.4, 1.72, 0x6b5952)
    box(7.34, 3.73, 14.03, 2.39, 0.62, 0.11, 0x393736)
  }
  function gardens() {
    ground(0, 9.7, 9.96, 11.6, '#cabbaf', 0.066, 'pave')
    for (const k of sides) {
      ground(k * 22.5, 7.4, 34.8, 12.9, '#98b96a', 0.018)
      ground(k * 24.75, 14.92, 39.5, 1.3, '#d9bb92', 0.04)
      for (const z of [2.28, 12.77]) hedge(k * 24.2, z, 28.7, 0.78, 0.64)
      for (const x of [5.38, 9.66]) hedge(k * x, 8.29, 0.78, 8.3, 0.69)
      for (let i = 0; i < 6; i++) {
        const x = k * (11.7 + i * 4.64)
        tree(x, 3.83, 0.43 + 0.04 * (i % 3))
        solid(x, 3.83, 0.22, 0.22, 2.2)
      }
    }
    tree(-12.7, 11.5, 1.25)
    solid(-12.7, 11.5, 0.38, 0.38, 4.2)
  }
  at(g1Site.x, g1Site.z, g1Site.angle, () => {
    mass(0, -6, 2 * edge, 12, roof, white)
    for (const k of sides) wing(k)
    returnWall()
    entrance()
    boundary()
    gardens()
  })
}
