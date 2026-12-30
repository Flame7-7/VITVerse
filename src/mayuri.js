const halfTurn = Math.PI
const side = halfTurn / 2
const fieldAngle = halfTurn - 0.06
const angle = fieldAngle + side
const x = 1044,
  z = 712
const facade = 17

// Coordinates on the campus map precede the world's scale conversion.
// The map, door and portico all use the same sightline from the hostel side.
export const messSite = {
  x,
  z,
  angle,
  door: facade + 2.5,
  approach: [x + 45 * Math.sin(angle), z + 45 * Math.cos(angle), angle],
}
const porcelain = 0xf0f0e9,
  iron = 0x30363a,
  concrete = 0xb7bfc0
const wood = 0x824934,
  darkGlass = 0x172335

function entrance({ box, solid, frame, sign }, outside) {
  // Open timber leaves and a glazed fanlight. Both faces line up with the E trigger.
  const base = outside ? 0.26 : 0
  box(0, base + 2.25, 0.06, 4.9, 4.5, 0.12, outside ? 0x263539 : 0x59727f)
  box(0, base + 4, 0.14, 4.7, 0.85, 0.08, darkGlass)
  for (let i = -2; i <= 2; i++) box(i * 1.17, base + 4, 0.2, 0.075, 0.92, 0.07, iron)
  for (const y of [3.54, 4.47]) box(0, base + y, 0.2, 4.96, 0.11, 0.12, iron)
  for (const k of [-1, 1]) {
    box(k * 2.4, base + 1.77, 0.17, 0.14, 3.55, 0.22, iron)
    frame(k * 2.31, 0.23, outside ? -k * 0.28 : k * 1.24, () => {
      box(0, base + 1.74, 1.1, 0.15, 3.47, 2.21, wood)
      box(-k * 0.1, base + 1.69, 1.92, 0.13, 0.62, 0.07, 0xc9cbc4)
      solid(0, 1.1, 0.15, 2.2, base + 3.49)
    })
  }
  if (!outside) {
    // Keep only the legible heading from the meal notice, without invented hours.
    box(6, 2.47, 0.09, 2.18, 1.63, 0.11, porcelain)
    sign('MAYURI CATERERS', 6, 3.04, 0.154, 2.16, 0.42, '#24603c')
    for (let i = 0; i < 4; i++) box(6, 2.61 - i * 0.24, 0.155, 1.86, 0.13, 0.024, i % 2 ? 0xe6b461 : 0x528a65)
  }
}

// Compensate for the warm lighting on the painted concrete; keep the
// glazing, wood and steel on their own instanced materials.
const paint = [
  porcelain,
  concrete,
  0x99a7b0,
  0x95a3ad,
  0x727b81,
  0xb3b6b6,
  0x92999b,
  0x8d9ba1,
  0x8d9aa6,
  0xe0dbce,
]
function painted(g) {
  function box(x, y, z, w, h, d, color, group, geo, roll, type) {
    const surface = !type && paint.includes(color) ? 'paint' : type
    g.box(x, y, z, w, h, d, color, group, geo, roll, surface)
  }
  return { ...g, box }
}

function arcade(g) {
  const { frame, solid, box, post, table, cube, leaf } = g
  box(6, 0.13, 2.9, 30.6, 0.26, 5.8, 0xc5bfb0)
  solid(6, 2.9, 30.6, 5.8, 0.26)
  box(6, 9.34, 2.9, 30.65, 0.68, 5.95, concrete)
  solid(6, 2.9, 30.65, 5.95, 9.68, 9)
  box(6, 8.98, 2.9, 30.1, 0.08, 5.45, 0x948270)
  box(6, 4.47, 0.014, 30, 8.93, 0.12, 0x727b81)
  box(0, 2.57, 0.085, 5.9, 4.46, 0.09, 0xe0dbce)
  frame(0, 0.14, 0, () => entrance(g, true))
  for (let i = 0; i <= 5; i++) {
    const u = -9 + i * 6
    box(u, 4.6, 5.48, 0.54, 9.2, 0.58, concrete)
    solid(u, 5.48, 0.54, 0.58, 9)
    box(u, 8.86, 2.75, 0.48, 0.48, 5.5, concrete)
    box(u, 4.69, 1, 0.4, 0.36, 2.02, concrete)
  }
  // Upper gallery. Leave the end of the railing open onto the stair landing.
  box(6, 4.68, 1.12, 30.5, 0.3, 2.3, concrete)
  solid(6, 1.12, 30.5, 2.3, 4.83, 4.53)
  box(-8.56, 4.68, 3.58, 1.36, 0.3, 2.7, concrete)
  solid(-8.56, 3.58, 1.36, 2.7, 4.83, 4.53)
  for (let i = 0; i < 5; i++) {
    const u = -6 + i * 6
    box(u, 6.8, 0.096, 5.55, 3.9, 0.09, 0xa39f96)
    box(u, 6.48, 0.18, 4.14, 3.28, 0.1, darkGlass)
    for (let j = -1; j <= 1; j++) box(u + j, 6.48, 0.26, 0.064, 3.28, 0.08, iron)
  }
  const rail = (u, w, v) => {
    box(u, 5.94, v, w, 0.09, 0.09, iron)
    solid(u, v, w, 0.1, 5.98, 4.82)
    const n = Math.ceil(w / 0.42)
    for (let i = 0; i <= n; i++) post(u - w / 2 + (i * w) / n, 5.37, v, 0.046, 1.1, iron)
  }
  rail(6.6, 28.8, 2.21)
  rail(-8.55, 1.37, 4.87)
  frame(-9.18, 2.5, side, () => rail(0, 4.84, 0))
  frame(21.13, 1.18, side, () => rail(0, 2.24, 0))
  const run = 5.94,
    rise = 4.57,
    steps = 17
  for (let j = 0; j < steps; j++) {
    const u = -2 - ((j + 0.5) * run) / steps,
      h = 0.26 + ((j + 1) * rise) / steps
    box(u, h / 2, 3.54, run / steps, h, 2.6, 0x92999b)
    box(u, h - 0.04, 3.54, run / steps + 0.027, 0.08, 2.64, 0xdfdacc)
    solid(u, 3.54, run / steps, 2.6, h)
    post(u, h + 0.53, 4.8, 0.054, 1.07, iron)
  }
  box(
    -2 - run / 2,
    1.46 + rise / 2,
    4.8,
    Math.hypot(run, rise),
    0.095,
    0.1,
    iron,
    null,
    cube,
    -Math.atan2(rise, run),
  )
  // Low planters and palms border the path. No planting across the entry axis.
  box(6, 0.045, 8.4, 30.6, 0.088, 5.2, 0xd9c6ac)
  for (const u of [-6.7, 6.3, 13.1, 19.6]) {
    box(u, 0.19, 9.6, 3.84, 0.34, 1.37, 0xbcb29a)
    box(u, 0.37, 9.6, 3.6, 0.08, 1.2, 0x54452d)
    post(u, 1.84, 9.6, 0.12, 3.02, 0x8e8052)
    solid(u, 9.6, 0.22, 0.22, 3.2)
    for (let j = 0; j < 11; j++) {
      const a = j * 2.4
      box(
        u + 1.6 * Math.sin(a),
        0.55,
        9.6 + 0.38 * Math.cos(a),
        0.62,
        0.4,
        0.57,
        j % 3 ? 0x87ab40 : 0x496e30,
        null,
        leaf,
      )
      frame(u, 9.6, a, () => {
        box(0.42, 3.39, 0, 1.24, 0.16, 0.49, 0x789b34, null, leaf, 0.54 - j * 0.034)
        box(1.2, 3.23 - j * 0.027, 0, 1.19, 0.16, 0.53, 0x60892d, null, leaf, -0.63)
      })
    }
  }
  // Relocate both existing game tables off the road and under the far end of the arcade.
  for (const u of [12, 18]) {
    table(u, 3, 0.26)
    solid(u, 3, 2.8, 2.8, 1.61)
  }
}

export function buildMayuri(geometry) {
  const g = painted(geometry)
  const { at, frame, solid, box, hedge, cube } = g
  at(x, z, fieldAngle, () => {
    // The two lanterns are viewed end-on from Block 1. The lower block at
    // the left stops short of the dining-room roof.
    box(1.5, 4.18, -6, 31, 8.36, 30, 0x99a7b0)
    solid(1.5, -6, 31, 30, 8.36)
    box(-17.8, 3.76, -5, 7.6, 7.52, 27.6, 0x95a3ad)
    solid(-17.8, -5, 7.6, 27.6, 7.52)
    box(-17.8, 7.54, -5, 7.78, 0.15, 27.8, 0xb4bdc2)
    box(1.5, 0.27, 9.04, 31, 0.54, 0.18, 0x918e84)
    // The short parapet between the window banks is visible from Block 1.
    box(1.5, 4.48, 9.12, 4.55, 8.96, 0.44, 0x95a3ad)
    box(1.5, 8.99, 9.12, 4.7, 0.12, 0.62, 0x8d9ba1)
    solid(1.5, 9.12, 4.55, 0.44, 9.05)
    const bays = 9
    const spacing = 13.2 / bays
    for (const u of [-7.25, 10.25]) {
      box(u, 6.03, 9.06, 13.38, 1.93, 0.16, darkGlass, null, cube, 0, 'field')
      for (let i = -6; i <= 6; i++) box(u + i, 6, 9.19, 0.058, 1.85, 0.08, 0x637179)
      box(u, 5.04, 9.18, 13.52, 0.16, 0.44, 0xbfc5c4)
      // Corrugated shades pitch out from the wall, below the high glazing.
      frame(u, 9.88, side, () => {
        box(0, 7, 0, 1.99, 0.16, 13.62, 0xc1b9aa, null, cube, 0.28)
        for (let i = -21; i <= 21; i++) box(0, 7.085, i * 0.32, 2, 0.056, 0.05, 0xaca491, null, cube, 0.28)
      })
      box(u, 10.32, -5.75, 13.26, 3.96, 27, 0x7f8d96, null, cube, 0, 'plain')
      box(u, 10.32, 7.8, 13.22, 3.96, 0.18, 0x253c54, null, cube, 0, 'field')
      for (let j = 0; j <= bays; j++) {
        const q = u + (j - bays / 2) * spacing
        box(q, 10.32, 8.15, 0.18, 3.96, 0.88, 0x728397)
        if (j < bays) box(q + spacing / 2, 10.45, 7.96, spacing, 0.056, 0.09, 0x576771)
      }
      box(u, 12.36, -5.25, 13.58, 0.19, 27.94, 0x8d9ba1)
      box(u, 8.38, 8.12, 13.54, 0.17, 1, 0x8d9aa6)
      solid(u, -5.25, 13.58, 27.94, 12.455, 8.33)
    }
    for (const [u, y] of [
      [-19.4, 5.86],
      [-16.9, 5.86],
      [-19.4, 2.1],
      [-4, 1.97],
      [6.3, 1.97],
      [10.6, 1.97],
      [15, 1.97],
    ]) {
      const v = u < -14 ? 8.84 : 9.11
      box(u, y, v, 1.36, 1.23, 0.14, 0xafb4b5)
      box(u, y, v + 0.075, 1.14, 1.06, 0.08, 0x354150)
      for (let j = -2; j <= 2; j++) box(u, y + 0.19 * j, v + 0.14, 1.15, 0.052, 0.085, 0x65747b)
    }
    for (let i = 0; i < 8; i++) {
      const u = -18.8 + 4.74 * i
      hedge(u, 11.64, 4.06, 0.98, 0.61)
      for (let j = 0; j < 14; j++) {
        const q = u - 1.87 + j * 0.29
        box(
          q,
          0.68,
          11.64 + 0.32 * Math.cos(j * 4),
          0.72,
          0.44 + 0.24 * Math.sin(u + j),
          0.81,
          j % 3 ? 0x5f8a38 : 0x88a648,
          null,
          g.leaf,
        )
      }
    }
    frame(facade, 0, side, () => arcade(g))
  })
}

function diningSet(g, steel) {
  const { frame, box, post, solid, cube } = g
  const top = steel ? 0xdbe1e4 : 0xd99b5e
  const finish = steel ? 'stainless' : 'wood'
  solid(0, 0, 7.2, 2, 1.52)
  box(0, 1.43, 0, 7.24, 0.15, 2.04, top, null, cube, 0, finish)
  for (const k of [-1, 1]) {
    box(0, 1.29, k * 0.87, 6.85, 0.14, 0.11, iron)
    for (const j of [-1, 1]) box(j * 3.1, 0.67, k * 0.82, 0.11, 1.34, 0.11, iron)
    for (let j = 0; j < 4; j++) {
      const u = (j - 1.5) * 1.75
      frame(u, k * 1.69, k === 1 ? 0 : halfTurn, () => {
        if (steel) {
          post(0, 0.82, 0, 0.93, 0.13, 0xc6cfd4, 'stainless')
          post(0, 0.74, 0, 0.8, 0.07, iron)
          post(0, 0.55, 0, 0.11, 0.42, iron)
          frame(0, 0, side, () => {
            box(0.45, 0.33, 0, 0.98, 0.1, 0.115, iron)
            box(0.91, 0.77, 0, 0.1, 1.05, 0.11, iron)
            box(0.12, 0.44, 0, 0.39, 0.11, 0.11, iron, null, cube, -0.8)
          })
        } else {
          const red = 0xcc231d
          box(0, 0.82, 0, 1.14, 0.14, 1.03, red)
          box(0, 1.75, 0.48, 1.15, 0.34, 0.12, red)
          for (let j = -2; j <= 2; j++) box(j * 0.258, 1.26, 0.48, 0.107, 0.88, 0.112, red)
          for (const i of [-1, 1])
            for (const l of [-1, 1]) box(i * 0.45, 0.4, l * 0.39, 0.101, 0.8, 0.12, red, null, cube, 0.1 * i)
        }
      })
    }
    solid(0, k * 1.68, 6.42, 1.12, steel ? 0.89 : 1.92)
  }
}

function serviceLine({ box, post, solid, cube }) {
  const metal = (x, y, z, w, h, d, c = 0xcbd1d2) => box(x, y, z, w, h, d, c, null, cube, 0, 'stainless')
  // Recessed trays, inset sinks and the rack for steel tumblers.
  for (const x of [-8, 0, 8]) {
    solid(x, -13.9, 7.8, 2.45, 1.78)
    metal(x, 0.8, -13.9, 7.5, 1.56, 2.15, 0x9da7af)
    metal(x, 1.61, -13.9, 7.8, 0.18, 2.44)
    for (let i = -2; i <= 2; i++) {
      const u = x + i * 1.46
      metal(u, 1.71, -13.95, 1.21, 0.02, 1.45, 0x687982)
      for (const k of [-1, 1]) {
        metal(u + k * 0.636, 1.76, -13.95, 0.08, 0.12, 1.61)
        metal(u, 1.76, -13.95 + k * 0.764, 1.2, 0.12, 0.08)
      }
      metal(u, 1.25, -12.81, 0.56, 0.06, 0.1)
    }
    metal(x, 1.44, -12.5, 7.8, 0.12, 0.45)
  }
  for (const k of [-1, 1]) {
    post(k * 10.7, 2.16, -14.33, 1.12, 0.92, 0xd3d9de, 'stainless')
    post(k * 10.7, 2.65, -14.33, 1.21, 0.09, iron)
    post(k * 10.7, 2.75, -14.33, 0.26, 0.12, iron)
  }
  solid(17.45, -14.52, 6.85, 2.08, 1.76)
  metal(17.45, 0.85, -14.52, 6.85, 1.68, 2.08)
  box(17.45, 0.022, -12.4, 6.82, 0.022, 1.8, 0x262932)
  for (let i = 0; i < 3; i++) {
    const x = 15.23 + i * 2.22
    box(x, 1.7, -14.42, 1.9, 0.04, 1.43, 0x4a5257)
    post(x, 2, -15.38, 0.08, 0.72, 0xd8e0df)
    metal(x, 2.37, -15.08, 0.08, 0.08, 0.64)
    post(x, 2.28, -14.76, 0.08, 0.23, 0xd8e0df)
  }
  solid(-17.65, -14.66, 6.6, 1.81, 3.2)
  for (const k of [-1, 1])
    for (const j of [-1, 1]) post(-17.65 + k * 3.19, 1.62, -14.66 + j * 0.81, 0.085, 3.23, iron)
  for (const y of [0.45, 1.26, 2.07, 2.88]) {
    metal(-17.65, y, -14.66, 6.6, 0.095, 1.81)
    for (let j = 0; j < 12; j++) {
      const x = -20.42 + j * 0.5
      post(x, y + 0.29, -14.32, 0.36, 0.51, 0xb8c5cb, 'stainless')
      post(x, y + 0.54, -14.32, 0.39, 0.046, 0xe1e3db, 'stainless')
    }
  }
}

export function buildMayuriHall(geometry) {
  const g = painted(geometry)
  const { box, post, frame, solid, cube, table } = g
  // One open dining room with a clear cross aisle at every directory destination.
  box(0, 9.22, 0, 48, 0.28, 34, 0xb3b6b6)
  for (const k of [-1, 1]) {
    box(0, 4.6, k * 17, 48, 9.2, 0.37, porcelain)
    solid(0, k * 17, 48, 0.37, 9.2)
    box(0, 0.18, k * 16.77, 48, 0.36, 0.12, 0x585650)
    frame(k * 24, 0, -k * side, () => {
      solid(0, 0, 34, 0.36, 9.2)
      box(0, 4.57, 0, 34, 9.14, 0.36, porcelain)
      box(0, 0.18, 0.21, 34, 0.36, 0.12, 0x585650)
      for (let i = -2; i <= 2; i++) {
        const x = i * 6.64
        for (const [y, h] of [
          [3.09, 3.26],
          [7.49, 1.64],
        ]) {
          box(x, y, 0.22, 6.19, h, 0.16, iron)
          for (let j = -2; j <= 2; j++)
            box(x + j * 1.2, y, 0.33, 1.12, h - 0.19, 0.12, 0xd1e5ed, null, cube, 0, 'daylight')
          box(x, y - h / 2, 0.36, 6.44, 0.12, 0.42, porcelain)
          if (y < 5) box(x, y + 0.52, 0.41, 6.12, 0.064, 0.046, iron)
        }
      }
    })
    for (const x of [3.61, 12.48, 21.6]) {
      box(k * x, 8.45, 0, 0.66, 1.32, 34, porcelain)
      for (const [j, z] of [-10.7, -0.9, 6.17, 13.5].entries()) {
        post(k * x, 3.84, z, 0.83, 7.68, [0x83c6a9, 0xf9bdcb, 0xffd635, 0x83c6a9][j])
        post(k * x, 0.18, z, 0.89, 0.36, 0x61635e)
        post(k * x, 7.7, z, 0.94, 0.42, porcelain)
        solid(k * x, z, 0.82, 0.82, 7.91)
      }
    }
    for (const u of [8.04, 17.02])
      for (const z of [-6.64, 2.56, 10.35]) {
        frame(u * k, z, 0, () => {
          // Preserve both foyer shortcuts on the aisle ends of the dining tables.
          if (u === 8.04 && z === 2.56) g.registerTable(-k * 3, 0)
          if (k < 0 && u > 10 && z > 8) {
            table(0, 0)
            solid(0, 0, 2.8, 2.8, 1.35)
          } else diningSet(g, k > 0)
        })
      }
  }
  for (let i = 0; i < 9; i++) box(0, 8.71, -16 + 4 * i, 48, 0.84, 0.35, porcelain)
  for (const z of [-10, -2, 6, 14])
    for (const u of [-17, -8, 0, 8, 17]) {
      post(u, 7.65, z, 0.064, 2.86, 0x82898a)
      post(u, 6.22, z, 0.53, 0.34, 0xebe9df)
      for (let j = 0; j < 3; j++)
        frame(u, z, (2 * halfTurn * j) / 3 + 0.33 * u + z, () => {
          box(0.88, 6.18, 0, 1.49, 0.068, 0.282, porcelain)
        })
    }
  frame(0, 16.8, halfTurn, () => entrance(g, false))
  box(0, 0.028, 15.32, 5.1, 0.024, 2.61, 0x222727)
  serviceLine(g)
}
