// Local -Z points to the room window. The same camera and collision geometry
// works when the room is on the opposite side of the corridor.
const white = 0xf8f6f0,
  oak = 0x674737,
  walnut = 0x49342d,
  steel = 0xc3c7cb
const sides = [-1, 1]

export function g1Room({ box, solid, frame, post, bench, table }, kind, index = 0) {
  const triple = kind === 'triple'
  const accent = [0x226466, 0x944957, 0x265784, 0x995030][index]
  const linen = [0x79a999, 0xd7979f, 0x89b6cf, 0xe5b47c][index]
  function windowAndCurtains(width, open, plum) {
    box(0, 3, -7.19, 16.56, 5.99, 0.15, white)
    box(0, 3, -7.05, width + 0.25, 4.4, 0.16, 0x625653)
    box(0, 3, -6.94, width, 4.19, 0.09, 0xd6eee9)
    for (let i = -4; i <= 4; i++) box((i * width) / 9, 3, -6.86, 0.038, 4.19, 0.055, 0x4e4a48)
    for (let i = -2; i <= 2; i++) box(0, 3 + 0.78 * i, -6.84, width, 0.041, 0.04, 0x4e4a48)
    box(0, 5.25, -6.65, width + 0.92, 0.075, 0.09, steel)
    const panel = (width + 0.6 - open) / 2
    for (const k of sides) {
      for (let i = 0; i < 18; i++) {
        const x = k * (open / 2 + ((i + 0.5) * panel) / 18),
          wave = Math.cos(i * 1.38)
        const tones = plum ? [0x441930, 0x632547, 0x783259] : [0x39312f, 0x514543, 0x584e48]
        box(
          x,
          3.04,
          -6.6 + wave * 0.073,
          panel / 18 + 0.012,
          4.26 + 0.025 * wave,
          0.13,
          tones[Math.round(wave) + 1],
        )
        if (i % 3 === 1) box(x, 5.19, -6.61, 0.081, 0.18, 0.12, steel)
      }
    }
  }
  function bed(x, z, tone) {
    box(x, 0.48, z, 2.83, 0.92, 5.32, walnut)
    box(x, 0.98, z, 2.81, 0.23, 5.27, white)
    box(x, 1.126, z, 2.83, 0.19, 5.3, tone)
    for (let j = -4; j <= 4; j++)
      for (let i = -2; i <= 2; i++) post(x + 0.51 * i, 1.224, z + 0.53 * j, 0.137, 0.012, linen)
    for (const k of sides) box(x, 0.79, z + 2.69 * k, 2.92, 1.58, 0.13, oak)
    box(x, 1.33, z-1.93, 2.06, .24, .96, 0xffeedc)
    for (const dz of [1.33,1.53]) box(x,1.25,z+dz,2.84,.04,.08,0xf7c985)
    solid(x, z, 2.95, 5.53, 1.58)
  }
  // Personal details stay on the furniture so the walking aisle remains clear.
  function wardrobe() {
    box(0, 2.61, 0, 2.72, 5.21, 1.46, walnut)
    for (const k of sides) {
      box(k * 0.675, 2.6, 0.74, 1.326, 5.14, 0.076, white)
      box(k * 0.675, 2.52, 0.79, 1.326, 1.59, 0.055, oak)
      post(k * 0.19, 2.57, 0.91, 0.061, 0.79, steel)
      for (const y of [2.2, 2.94]) box(k * 0.19, y, 0.85, 0.061, 0.06, 0.14, steel)
    }
    solid(0, 0, 2.73, 1.88, 5.22)
  }
  function workstation(overhead = true) {
    box(0, 1.31, 0, 3.08, 0.13, 1.52, 0xe6d8c8)
    box(0, 0.66, -0.65, 2.96, 1.23, 0.1, oak)
    for (const k of sides) box(k * 1.45, 0.63, 0, 0.12, 1.26, 1.51, oak)
    solid(0, 0, 3.08, 1.52, 1.38)
    for (let i=0;i<3;i++) box(-.88,1.43+i*.12,0,.8,.1,.63,[0x285761,0xdf9254,0x603148][i])
    post(1.08,1.72,-.28,.08,.72,steel)
    post(1.08,2.09,-.28,.45,.28,0xe8a151)
    // Open laptop, keyboard and a bottle beside the lamp.
    box(.12,1.41,.14,1.12,.055,.78,0x647680)
    box(.12,1.79,-.24,1.12,.77,.07,0x172438)
    box(.12,1.8,-.195,1.02,.65,.025,0x518b98)
    for (let row=0; row<4; row++) {
      box(.12,1.448,-.08+row*.106,.92,.015,.07,0x273442)
      box(-.09+row*.045,1.99-row*.12,-.175,.4+row*.09,.03,.012,0xa1ebec)
    }
    post(1.18,1.7,.37,.25,.64,accent)
    post(1.18,2.05,.37,.16,.1,steel)
    if (overhead) {
      // Wall cupboard and two open shelves above the writing surface.
      box(0, 3.96, -0.65, 3.03, 1.53, 0.12, walnut)
      for (const k of sides) {
        box(k * 1.48, 3.96, -0.22, 0.1, 1.53, 0.96, oak)
        box(0, 3.96 + k * 0.75, -0.22, 3.05, 0.09, 0.96, oak)
      }
      box(0, 3.96, -0.23, 0.09, 1.5, 0.95, oak)
      box(-0.74, 3.93, -0.21, 1.45, 0.07, 0.94, oak)
      box(0.76, 3.96, 0.26, 1.42, 1.47, 0.092, oak)
      post(0.22, 3.91, 0.36, 0.05, 0.41, steel)
      for (let i=0; i<6; i++) {
        const h = .43 + .07*(i%3)
        box(-1.29+i*.184,3.26+h/2,-.04,.16,h,.48,[linen,accent,white,0xf0a25e][i%4])
      }
      solid(0, -0.18, 3.06, 1.18, 4.78, 3.16)
    }
    const seat = 0xc97e43
    box(0, 0.75, 1.23, 1.06, 0.13, 1.03, seat)
    box(0, 1.28, 1.67, 1.06, 1.04, 0.14, seat)
    for (const k of sides) {
      box(k * 0.49, 1.11, 1.31, 0.1, 0.095, 0.9, 0xe2bc8a)
      for (const t of sides) post(k * 0.46, 0.55, 1.23 + t * 0.38, 0.094, 1.1, 0xe2bc8a)
    }
    solid(0, 1.23, 1.1, 1.1, 1.81)
  }
  if (kind === 'games') {
    windowAndCurtains(6.4, 1.25, false)
    // The blue folding table is scenery. The two networked board games
    // remain at their established seats under the red shed.
    frame(0, -2.81, 0, () => {
      box(0, 1.29, 0, 5.4, 0.13, 3.04, 0x214f99)
      for (const k of sides) {
        box(k * 2.64, 1.36, 0, 0.045, 0.015, 2.99, white)
        box(0, 1.36, k * 1.47, 5.31, 0.015, 0.044, white)
        post(0, 1.48, k * 1.56, 0.056, 0.52, 0x25272d)
        for (const s of sides)
          box(k * 1.53, 0.62, s * 1.25, 0.07, 1.67, 0.08, 0x25272d, null, undefined, s * k * 0.79)
      }
      box(0, 1.36, 0, 5.4, 0.015, 0.028, white)
      box(0, 1.52, 0, 0.045, 0.31, 3.14, 0x212939)
      box(0, 1.695, 0, 0.055, 0.035, 3.14, white)
      solid(0, 0, 5.43, 3.14, 1.7)
    })
    frame(5.61, 2.3, 0, () => {
      table(0, 0)
      solid(0, 0, 2.82, 2.82, 1.3)
    })
    frame(-6.7, 0, -Math.PI / 2, () => bench(0, 0, 5.5, 0x604232))
    return
  }
  windowAndCurtains(triple ? 5.4 : 4.1, triple ? 0.82 : 1.65, index % 2 === 1)
  // Ceiling fan, woven runner and a warm string of lights across the window.
  post(0,5.66,0,.09,.63,steel)
  post(0,5.32,0,.54,.23,walnut)
  for (let i=0;i<3;i++) frame(0,0,i*Math.PI*2/3,()=>box(1.08,5.32,0,1.86,.06,.32,oak))
  box(0,.034,1,2.17,.026,6.4,accent)
  for (const k of sides) {
    box(k*.95,.053,1,.055,.012,6.38,linen)
    for (let i=0;i<3;i++) box(0,.054,1+k*(2.58+i*.19),2.14,.012,.065,linen)
  }
  for (let i=-6; i<=6; i++) {
    const y=5.1+.014*i*i
    box(i*.6,y,-6.4,.62,.032,.04,walnut,null,undefined,.046*i)
    post(i*.6,y-.095,-6.4,.105,.17,0xffdb88)
  }
  if (!triple) {
    // A pinboard above the bed with snapshots and pinned notes.
    frame(-4.29,1.44,Math.PI/2,()=>{
      box(0,3.11,0,3.62,1.97,.09,walnut)
      box(0,3.11,.06,3.45,1.8,.07,0xb17a48)
      for (let i=0;i<4;i++) frame(-1.24+i*.82,.12,0,()=>{
        const y=3.05+.19*Math.cos(i*3)
        box(0,y,0,.69,.92,.035,white)
        box(0,y+.06,.03,.57,.63,.015,[accent,linen,0xd49752,0x60889d][i])
        box(0,y+.4,.06,.09,.09,.04,0xe35246)
      })
    })
  }
  if (!triple) {
    for (const k of sides) {
      box(k * 4.43, 3, 0, 0.21, 6, 14.4, white)
      solid(k * 4.43, 0, 0.21, 14.4)
    }
    bed(-2.74, 1.27, accent)
    frame(-3.54, -3.5, Math.PI / 2, workstation)
    frame(3.58, -3.68, -Math.PI / 2, wardrobe)
  } else {
    for (const k of sides) {
      frame(-7.23, k * 4.73, Math.PI / 2, wardrobe)
      bed(6.45, 3.03 * k, k > 0 ? 0xad6473 : 0x934154)
      frame(k * 3.31, -5.78, 0, () => workstation(false))
    }
    frame(-7.21, 0, Math.PI / 2, workstation)
    bed(-3.3, 2.89, accent)
    for (const k of sides) {
      box(k * 5.3, 3, -6.97, 1.6, 4.4, 0.15, 0x817972)
      for (let y = 1; y <= 5; y++) box(k * 5.3, y, -6.72, 1.62, 0.08, 0.57, white)
    }
  }
}

// The lift and staircase share the floor transition in navigation.js.
export function g1Lobby({ box, solid, post, frame }) {
  const dark = 0x37272a
  box(0, 6.13, 0, 18, 0.32, 34, white)
  for (const z of [-12, -6, 0, 6, 12]) box(0, 5.89, z, 2.82, 0.12, 0.47, white)
  box(-2.6, 2.99, -16.44, 12.3, 5.98, 0.62, dark, null, undefined, 0, 'stone')
  solid(-2.6, -16.35, 12.3, 0.93)
  for (const x of [-5.51, 0.29]) {
    box(x, 2.19, -16, 3.18, 4.38, 0.28, 0x555559)
    box(x, 2.16, -15.84, 2.91, 4.28, 0.11, 0x1c1b1e)
    for (const k of sides) {
      box(x + k * 0.705, 2.08, -15.74, 1.353, 4.15, 0.1, 0xd8d8dd, null, undefined, 0, 'steel')
      box(x + k * 1.5, 2.13, -15.77, 0.098, 4.32, 0.12, steel)
    }
    box(x, 4.3, -15.75, 3.15, 0.18, 0.16, steel)
    box(x + 1.86, 2.04, -16.06, 0.23, 0.63, 0.16, steel)
    for (const y of [1.93, 2.13]) box(x + 1.86, y, -15.97, 0.1, 0.08, 0.05, dark)
    solid(x, -15.81, 3.18, 0.34)
  }
  for (const x of [-7.62, 3.71]) {
    box(x, 3, -11.72, 0.69, 6, 0.72, 0xffebd4)
    solid(x, -11.72, 0.69, 0.72)
  }
  // Shallow treads and side rails keep the adjacent doorway clear.
  for (let i = 0; i < 8; i++) {
    const h = (i + 1) * 0.306,
      z = -11.66 - i * 0.51
    box(6.31, h / 2, z, 4.47, h, 0.51, 0x948884)
    box(6.31, h - 0.04, z + 0.16, 4.47, 0.08, 0.2, 0x60534e)
    solid(6.31, z, 4.47, 0.51, h)
    if (i % 2 === 0) post(4.22, h + 0.57, z, 0.067, 1.14, 0x535053)
  }
  frame(4.22, -13.45, Math.PI / 2, () => {
    for (const y of [1.7, 2.1, 2.55]) box(0, y, 0, 4.72, 0.068, 0.071, 0x514744, null, undefined, 0, 0.54)
  })
  solid(4.22, -13.45, 0.18, 4.2, 3.71)
  box(6.31, 1.224, -16.09, 4.47, 2.448, 1.43, 0x948884)
  solid(6.31, -16.09, 4.47, 1.43, 2.448)
}
