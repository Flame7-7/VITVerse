import * as T from 'three'
import { catalog } from './appearance.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const { PI, cos, sin } = Math
const white = 0xf7f5ec,
  ink = 0x24202a
// Build one rig, baking decorations into the geometry of each moving part.
// Clones share vertex buffers. Only the palette materials vary between players.
export function studentTemplate() {
  const root = new T.Group()
  const parts = new Map()
  function joint(parent, name, x = 0, y = 0, z = 0) {
    const g = new T.Group()
    g.name = name
    parent.add(g)
    g.position.set(x, y, z)
    return g
  }
  function add(parent, tint, geo, x, y, z, rx = 0, ry = 0, rz = 0, shade = 1) {
    const key = typeof tint === 'number' ? 'detail' : tint
    const color = new T.Color(typeof tint === 'number' ? tint : 0xffffff).multiplyScalar(shade)
    const shape = geo.index ? geo.toNonIndexed() : geo
    shape.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z)
    const colors = new Float32Array(shape.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i)
    shape.setAttribute('color', new T.BufferAttribute(colors, 3))
    if (!parts.has(parent)) parts.set(parent, new Map())
    const items = parts.get(parent)
    if (!items.has(key)) items.set(key, [])
    items.get(key).push(shape)
  }
  function oval(p, c, x, y, z, w, h, d, tilt = 0, shade = 1) {
    add(p, c, new T.SphereGeometry(1, 12, 8).scale(w, h, d), x, y, z, 0, 0, tilt, shade)
  }
  function soft(p, c, x, y, z, w, h, d, r, tilt = 0, shade = 1) {
    add(p, c, new RoundedBoxGeometry(w, h, d, 1, r), x, y, z, 0, 0, tilt, shade)
  }
  function form(p, c, rows, depth = 1, shade = 1) {
    const profile = rows.map(([y, r]) => new T.Vector2(r, y))
    add(p, c, new T.LatheGeometry(profile, 18).scale(1, 1, depth), 0, 0, 0, 0, 0, 0, shade)
  }
  function line(p, c, points, r) {
    const path = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)))
    add(p, c, new T.TubeGeometry(path, 8, r, 5, false), 0, 0, 0)
  }
  const body = joint(root, 'hips', 0, 1.33, 0),
    torso = joint(body, 'torso'),
    head = joint(torso, 'head', 0, 1.25, -0.025)
  head.scale.set(1.5, 1.4, 1.44)
  // Sweater, hood, ribs, pocket and a small two-tone varsity V.
  form(
    torso,
    'top',
    [
      [-0.095, 0],
      [-0.09, 0.3],
      [-0.055, 0.356],
      [0.079, 0.371],
      [0.27, 0.343],
      [0.46, 0.37],
      [0.664, 0.41],
      [0.738, 0.388],
      [0.8, 0.28],
      [0.815, 0],
    ],
    0.71,
  )
  form(
    torso,
    'top',
    [
      [-0.094, 0.32],
      [-0.086, 0.354],
      [-0.017, 0.358],
    ],
    0.72,
    0.68,
  )
  soft(torso, 'top', 0, 0.159, -0.225, 0.456, 0.207, 0.1, 0.042, 0, 0.78)
  oval(torso, 'skin', 0, 0.84, 0, 0.143, 0.182, 0.142)
  oval(torso, 'top', 0, 0.757, 0.18, 0.374, 0.181, 0.217, 0, 0.8)
  add(
    torso,
    'top',
    new T.TorusGeometry(0.208, 0.069, 7, 20).scale(1.28, 1, 1),
    0,
    0.808,
    -0.024,
    PI / 2,
    0,
    0,
    1.12,
  )
  for (const k of [-1, 1]) {
    line(
      torso,
      white,
      [
        [k * 0.104, 0.8, -0.234],
        [k * 0.083, 0.68, -0.299],
        [k * 0.093, 0.53, -0.282],
      ],
      0.011,
    )
    oval(torso, ink, k * 0.093, 0.524, -0.282, 0.014, 0.027, 0.014)
    line(
      torso,
      white,
      [
        [k * 0.215, 0.234, -0.273],
        [k * 0.169, 0.189, -0.281],
        [k * 0.138, 0.129, -0.278],
      ],
      0.007,
    )
    soft(torso, white, 0.222 + k * 0.024, 0.604, -0.245, 0.024, 0.113, 0.018, 0.006, -k * 0.44)
  }
  // Tapered jaw, ears, eyelids and eyes with a small catchlight.
  form(
    head,
    'skin',
    [
      [-0.295, 0],
      [-0.277, 0.124],
      [-0.23, 0.199],
      [-0.134, 0.267],
      [-0.039, 0.288],
      [0.068, 0.295],
      [0.19, 0.259],
      [0.27, 0.159],
      [0.29, 0],
    ],
    0.949,
  )
  oval(head, 'skin', 0, -0.076, -0.262, 0.019, 0.015, 0.018, 0, 0.92)
  const eyes = joint(head, 'eyes', 0, -0.014, 0)
  line(
    head,
    0x723a39,
    [
      [-0.053, -0.133, -0.252],
      [0, -0.155, -0.251],
      [0.053, -0.133, -0.252],
    ],
    0.011,
  )
  for (const k of [-1, 1]) {
    oval(head, 'skin', k * 0.28, -0.047, 0.006, 0.055, 0.085, 0.06)
    oval(head, 'skin', k * 0.299, -0.05, -0.031, 0.025, 0.047, 0.022, 0, 0.69)
    oval(eyes, white, k * 0.115, -0.01, -0.249, 0.068, 0.076, 0.028)
    oval(eyes, ink, k * 0.111, -0.005, -0.269, 0.052, 0.072, 0.017)
    oval(eyes, 0x995338, k * 0.111, -0.031, -0.279, 0.041, 0.038, 0.01)
    oval(eyes, 0x1b182b, k * 0.111, 0.002, -0.283, 0.035, 0.05, 0.009)
    oval(eyes, 0xffffff, k * 0.111 - 0.015, 0.026, -0.293, 0.019, 0.019, 0.006)
    oval(eyes, 0xffead5, k * 0.111 + 0.017, -0.038, -0.292, 0.009, 0.009, 0.004)
    line(
      eyes,
      ink,
      [
        [k * 0.063, 0.039, -0.273],
        [k * 0.115, 0.066, -0.265],
        [k * 0.18, 0.045, -0.23],
      ],
      0.012,
    )
    oval(head, 0xe68179, k * 0.173, -0.103, -0.201, 0.037, 0.014, 0.019)
    line(
      head,
      0x3b2522,
      [
        [k * 0.068, 0.094, -0.272],
        [k * 0.117, 0.109, -0.259],
        [k * 0.17, 0.094, -0.221],
      ],
      0.014,
    )
  }
  for (let i = 0; i < catalog.hair.choices.length; i++) {
    const hair = joint(head, 'hair' + i)
    oval(hair, 'tint', 0, 0.191, 0.021, 0.311, i === 3 ? 0.144 : 0.198, 0.329)
    oval(hair, 'tint', 0, 0.076, 0.146, 0.283, 0.235, 0.191)
    for (const k of [-1, 1]) oval(hair, 'tint', k * 0.266, 0.092, 0.038, 0.052, 0.151, 0.186, k * 0.12)
    if (i === 0) {
      oval(hair, 'tint', 0.07, 0.253, -0.168, 0.265, 0.144, 0.169, -0.32, 1.15)
      oval(hair, 'tint', -0.139, 0.242, -0.154, 0.174, 0.127, 0.149, 0.6)
      oval(hair, 'tint', 0.125, 0.22, -0.232, 0.181, 0.086, 0.104, -0.53, 1.32)
      oval(hair, 'tint', -0.129, 0.264, -0.242, 0.083, 0.106, 0.071, 0.69, 1.2)
    } else if (i === 1) {
      for (let j = 0; j < 18; j++) {
        const a = j * 2.4
        oval(
          hair,
          'tint',
          0.241 * sin(a),
          0.231 + 0.044 * cos(3 * j),
          0.224 * cos(a),
          0.112,
          0.121,
          0.126,
          0,
          0.87 + 0.23 * sin(j),
        )
      }
      oval(hair, 'tint', 0, 0.319, 0, 0.226, 0.116, 0.209)
    } else if (i === 2) {
      oval(hair, 'tint', 0, 0.198, 0.262, 0.208, 0.2, 0.194)
      oval(hair, 0xf9a14a, 0, 0.177, 0.365, 0.138, 0.14, 0.136)
      oval(hair, 'tint', 0, -0.044, 0.423, 0.183, 0.332, 0.134)
      oval(hair, 'tint', 0.055, -0.244, 0.447, 0.156, 0.195, 0.129, 0.44, 1.1)
      for (const k of [-1, 1]) {
        oval(hair, 'tint', k * 0.146, 0.236, -0.209, 0.188, 0.088, 0.094, -k * 0.53, 1.15)
        oval(hair, 'tint', k * 0.266, -0.016, -0.134, 0.039, 0.181, 0.054, k * 0.07)
      }
    } else if (i === 3) {
      oval(hair, 'tint', 0, 0.194, -0.138, 0.264, 0.126, 0.149)
    } else {
      for (const k of [-1, 1]) {
        oval(hair, 'tint', k * 0.265, -0.013, -0.105, 0.066, i === 5 ? 0.29 : 0.17, 0.11, k * 0.07)
        if (i === 4) {
          oval(hair, 'tint', k * 0.268, 0.295, 0.095, 0.157, 0.16, 0.155)
          oval(hair, 'tint', k * 0.298, 0.327, 0.056, 0.112, 0.106, 0.11, 0, 1.34)
          for (let j = 0; j < 5; j++) {
            const a = (j * PI * 2) / 5
            oval(hair, white, k * 0.284 + 0.036 * cos(a), 0.236 + 0.036 * sin(a), -0.119, 0.023, 0.023, 0.016)
          }
          oval(hair, 0xffac30, k * 0.284, 0.236, -0.136, 0.023, 0.023, 0.013)
        }
        if (i === 5) {
          oval(hair, 'tint', k * 0.206, -0.055, 0.122, 0.15, 0.304, 0.203, -k * 0.14)
          for (let j = 0; j < 2; j++)
            soft(hair, 0xffd35f, k * 0.236, 0.104 + j * 0.04, -0.236, 0.088, 0.018, 0.03, 0.008, k * 0.32)
        }
        if (i === 6) {
          oval(hair, ink, k * 0.331, -0.015, 0, 0.082, 0.148, 0.131)
          oval(hair, 0x57d5ff, k * 0.387, -0.015, 0, 0.037, 0.11, 0.096)
          oval(hair, ink, k * 0.402, -0.015, 0, 0.031, 0.082, 0.07)
        }
      }
      if (i === 6)
        line(
          hair,
          ink,
          [
            [-0.345, 0, 0],
            [-0.303, 0.273, 0],
            [0, 0.403, 0],
            [0.303, 0.273, 0],
            [0.345, 0, 0],
          ],
          0.032,
        )
      if (i === 5) soft(hair, 'tint', 0, -0.026, 0.183, 0.567, 0.58, 0.354, 0.145)
      for (let j = -2; j <= 2; j++) {
        const x = j * 0.087
        oval(
          hair,
          'tint',
          x,
          0.212 + 0.018 * cos(j * 4),
          -0.255 + 0.015 * j * j,
          0.074,
          0.129,
          0.092,
          i === 6 ? -0.66 : -x * 1.5,
          1.15 + 0.1 * cos(j * 3),
        )
      }
    }
  }
  const frames = joint(head, 'frames'),
    lenses = joint(frames, 'lenses')
  for (const k of [-1, 1]) {
    add(frames, 0x202236, new T.TorusGeometry(0.1, 0.013, 6, 24), k * 0.126, -0.016, -0.309, 0, k * -0.11)
    line(
      frames,
      0x202236,
      [
        [k * 0.22, 0, -0.296],
        [k * 0.286, 0.012, -0.159],
        [k * 0.304, 0.008, 0.03],
      ],
      0.012,
    )
    oval(lenses, 0x193041, k * 0.126, -0.016, -0.307, 0.102, 0.102, 0.022)
    oval(lenses, 0x687a89, k * 0.126 - 0.028, 0.021, -0.328, 0.034, 0.01, 0.006, 0.6)
  }
  soft(frames, 0x202236, 0, 0, -0.314, 0.068, 0.019, 0.019, 0.006)
  // Panelled backpack and two fitted straps.
  const bag = joint(torso, 'pack')
  soft(bag, 'bag', 0, 0.392, 0.371, 0.603, 0.704, 0.283, 0.109)
  soft(bag, 'bag', 0, 0.315, 0.494, 0.532, 0.357, 0.105, 0.05, 0, 1.45)
  soft(bag, 0x1c2438, 0, 0.41, 0.551, 0.416, 0.023, 0.009, 0.004)
  soft(bag, 0xf4af58, 0.147, 0.385, 0.559, 0.024, 0.067, 0.013, 0.004, -0.16)
  soft(bag, 0xe3a45e, 0, 0.594, 0.513, 0.096, 0.096, 0.018, 0.018, 0.785)
  soft(bag, 0x5f3828, 0, 0.595, 0.525, 0.026, 0.045, 0.009, 0.003)
  for (const k of [-1, 1]) {
    line(
      bag,
      'bag',
      [
        [k * 0.25, 0.672, 0.302],
        [k * 0.319, 0.769, 0],
        [k * 0.316, 0.648, -0.184],
        [k * 0.302, 0.424, -0.181],
        [k * 0.334, 0.162, 0.074],
      ],
      0.044,
    )
    soft(bag, ink, k * 0.319, 0.489, -0.184, 0.108, 0.085, 0.05, 0.015)
  }
  for (const k of [-1, 1]) {
    const arm = joint(torso, 'arm' + k, k * 0.409, 0.651, 0),
      elbow = joint(arm, 'elbow' + k, 0, -0.482, 0)
    form(
      arm,
      'top',
      [
        [-0.549, 0],
        [-0.512, 0.118],
        [-0.398, 0.133],
        [-0.205, 0.149],
        [-0.055, 0.161],
        [0.052, 0.151],
        [0.113, 0.104],
        [0.137, 0],
      ],
      1.08,
    )
    form(
      elbow,
      'top',
      [
        [-0.439, 0],
        [-0.427, 0.114],
        [-0.349, 0.127],
        [-0.256, 0.137],
        [-0.059, 0.136],
        [0.046, 0.119],
        [0.095, 0],
      ],
      1.02,
    )
    form(
      elbow,
      'top',
      [
        [-0.465, 0.092],
        [-0.459, 0.115],
        [-0.39, 0.119],
      ],
      1.02,
      0.63,
    )
    oval(elbow, 'skin', 0, -0.546, -0.004, 0.089, 0.134, 0.104)
    oval(elbow, 'skin', -k * 0.066, -0.517, -0.062, 0.039, 0.078, 0.044)
    for (const y of [-0.244, -0.303])
      form(
        arm,
        white,
        [
          [y, 0.153],
          [y + 0.027, 0.156],
        ],
        1.08,
        0.87,
      )
    const thigh = joint(body, 'thigh' + k, k * 0.173, 0, 0),
      knee = joint(thigh, 'knee' + k, 0, -0.592, 0),
      ankle = joint(knee, 'ankle' + k, 0, -0.592, 0)
    form(
      thigh,
      'pants',
      [
        [-0.692, 0],
        [-0.644, 0.106],
        [-0.587, 0.139],
        [-0.44, 0.143],
        [-0.201, 0.17],
        [0.03, 0.182],
        [0.107, 0.143],
        [0.127, 0],
      ],
      1.12,
    )
    form(
      knee,
      'pants',
      [
        [-0.551, 0],
        [-0.546, 0.122],
        [-0.334, 0.135],
        [-0.212, 0.151],
        [-0.049, 0.144],
        [0.056, 0.115],
        [0.101, 0],
      ],
      1.06,
    )
    form(
      knee,
      'pants',
      [
        [-0.557, 0.123],
        [-0.508, 0.129],
      ],
      1.06,
      0.62,
    )
    soft(ankle, 0xe3e0dc, 0, -0.103, -0.092, 0.287, 0.095, 0.528, 0.044)
    soft(ankle, white, 0, -0.024, -0.076, 0.278, 0.167, 0.483, 0.075)
    soft(ankle, 'top', 0, 0.016, 0.083, 0.28, 0.139, 0.165, 0.041)
    for (let j = 0; j < 3; j++)
      soft(ankle, 0x979fae, 0, 0.064, -0.205 + j * 0.047, 0.137, 0.012, 0.017, 0.005)
    soft(ankle, 'top', k * 0.136, -0.016, -0.092, 0.012, 0.054, 0.163, 0.005)
  }
  for (const [parent, groups] of parts) {
    for (const [slot, items] of groups) {
      const geometry = mergeGeometries(items)
      const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.76 }))
      mesh.material.name = slot
      parent.add(mesh)
    }
  }
  return root
}
