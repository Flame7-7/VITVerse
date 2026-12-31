import * as T from 'three'

const { sin, cos, PI } = Math
const wood = 0xa25b34,
  cedar = 0xe2a363,
  iron = 0x203442,
  cream = 0xffedc1
const colors = [0xe94854, 0x22ae7c, 0xffb52b, 0x3888df]
const swingAngle = (i) => 0.27 * sin(((Date.now() % 4000) * PI) / 2000 + i * 1.7)

export function buildLounge(world, site) {
  const { box, frame, solid, post, sign } = world.geometry
  const x = site.x + 25,
    z = site.z
  const seats = [],
    ludo = [],
    swings = []
  const group = new T.Group()
  group.position.set(x, 0, z)
  world.scene.add(group)
  const ball = new T.SphereGeometry(0.5, 10, 7)
  function chair(u, v, a, color, label) {
    const seat = { x: x + u, z: z + v, a, label, y: 0.32 }
    if (label) seats.push(seat)
    else ludo.push(seat)
    frame(u, v, a, () => {
      solid(0, 0, 1, 0.9, 0.62)
      for (const side of [-1, 1]) {
        for (const end of [-1, 1]) box(0.46 * side, 0.27, 0.38 * end, 0.11, 0.54, 0.11, iron)
        box(side * 0.47, 0.72, 0.42, 0.1, 0.94, 0.1, wood)
        box(side * 0.47, 0.6, -0.29, 0.09, 0.47, 0.09, wood)
        box(side * 0.47, 0.84, 0, 0.13, 0.08, 0.94, cedar)
      }
      box(0, 0.45, 0, 1.03, 0.12, 0.93, wood)
      box(0, 0.56, 0, 0.85, 0.12, 0.8, color)
      for (let i = 0; i < 3; i++) box(0, 0.8 + i * 0.2, 0.43, 0.88, 0.17, 0.09, i === 2 ? color : cedar)
    })
  }
  function board(u, v, isLudo) {
    frame(u, v, 0, () => {
      solid(0, 0, 2.46, 2.46, 1.05)
      for (const i of [-1, 1]) for (const j of [-1, 1]) box(i, 0.52, j, 0.16, 1, 0.16, iron)
      box(0, 0.95, 0, 2.52, 0.16, 2.52, wood)
      box(0, 1.04, 0, 2.32, 0.035, 2.32, cream)
      if (isLudo) {
        for (let i = 0; i < 4; i++)
          frame(0, 0, (i * PI) / 2, () => {
            box(-0.69, 1.065, -0.69, 0.91, 0.02, 0.91, colors[i])
            box(0, 1.065, -0.62, 0.14, 0.02, 0.9, colors[i])
            for (const j of [-1, 1])
              for (const k of [-1, 1]) {
                const px = -0.69 + j * 0.19,
                  pz = -0.69 + k * 0.19
                post(px, 1.08, pz, 0.28, 0.02, cream)
                post(px, 1.16, pz, 0.14, 0.15, colors[i])
                box(px, 1.26, pz, 0.18, 0.18, 0.18, colors[i], null, ball)
              }
            for (let n = 0; n < 6; n++) box(0, 1.083, -0.23 - n * 0.154, 0.46, 0.01, 0.012, iron)
          })
      } else {
        for (let j = 0; j < 8; j++)
          for (let k = 0; k < 8; k++) {
            const px = (j - 3.5) * 0.28,
              pz = (k - 3.5) * 0.28
            if ((j + k) % 2 === 0) box(px, 1.066, pz, 0.28, 0.02, 0.28, 0x365861)
            if (k > 1 && k < 6) continue
            const c = k < 2 ? 0x151e30 : 0xfff2cc
            const h = k === 1 || k === 6 ? 0.12 : [0.21, 0.24, 0.27, 0.32, 0.36, 0.27, 0.24, 0.21][j]
            post(px, 1.1, pz, 0.2, 0.05, c)
            post(px, 1.12 + h / 2, pz, 0.1, h, c)
            box(px, 1.12 + h, pz, 0.16, 0.14, 0.16, c, null, h === 0.21 ? world.cube : ball)
            if (h === 0.36) box(px, 1.22 + h, pz, 0.045, 0.13, 0.045, c)
          }
      }
    })
    for (let i = 0; i < (isLudo ? 4 : 2); i++) {
      const a = (i * PI) / (isLudo ? 2 : 1)
      chair(u + 2 * sin(a), v + 2 * cos(a), a, isLudo ? colors[i] : i ? iron : cream, isLudo ? null : 'Chess')
    }
  }
  const bulbs = []
  frame(x, z, 0, () => {
    // Keep the deck inside the grass strip between the road and the pitch.
    for (let i = 0; i < 39; i++) box(0, 0.015, (i - 19) * 0.39, 25, 0.08, 0.379, i % 2 ? 0xad7048 : 0xba8056)
    for (const side of [-1, 1]) {
      box(0, 0.045, side * 7.68, 25, 0.14, 0.16, iron)
      for (const u of [-12.35, 0, 12.35]) {
        post(u, 2.1, side * 7.53, 0.14, 4.2, iron)
        solid(u, side * 7.53, 0.15, 0.15, 4.2)
      }
      for (let i = 0; i < 24; i++) {
        const y = (t) => 4.1 - 0.66 * Math.abs(sin((t * PI) / 12))
        const dy = y(i + 1) - y(i)
        box(
          (i - 11.5) * 1.03,
          (y(i) + y(i + 1)) / 2,
          side * 7.53,
          Math.hypot(1.03, dy),
          0.036,
          0.036,
          iron,
          null,
          world.cube,
          Math.atan2(dy, 1.03),
        )
        bulbs.push([(i - 12) * 1.03, y(i) - 0.105, side * 7.53])
      }
    }
    board(-8, -3.7, false)
    board(-8, 3.7, true)
    sign('CHESS', -8, 1.72, -7.45, 2.4, 0.57, '#17333e', '#ffe4a8')
    sign('LUDO', -8, 1.72, 7.62, 2.4, 0.57, '#17333e', '#ffe4a8')
    for (const v of [-7.53, 7.53]) post(-8, 0.89, v, 0.12, 1.72, iron)
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3 + PI / 6
      chair(3.35 * sin(a), 3.35 * cos(a), a, i % 2 ? 0x2bafa1 : 0xffae43, 'Bonfire')
    }
    post(0, 0.13, 0, 3.45, 0.16, 0x544b47)
    solid(0, 0, 2.65, 2.65, 1.6)
    for (let i = 0; i < 16; i++)
      frame(0, 0, (i * PI) / 8, () => {
        box(0, 0.36, 1.4, 0.55, 0.38, 0.42, i % 2 ? 0x837775 : 0xab9990)
        if (i % 2 === 0) box(0, 0.56, 0.62, 0.26, 1.52, 0.28, 0x643323, null, world.cube, 0.62)
      })
    // Twin swings face across the fire toward the stage.
    frame(9, 0, PI / 2, () => {
      box(0, 3.95, 0, 8.6, 0.23, 0.25, cedar)
      solid(0, 0, 8.6, 0.25, 4.08, 3.83)
      for (const side of [-1, 1]) {
        frame(side * 3.94, 0, PI / 2, () => {
          for (const k of [-1, 1]) box(k * 0.64, 2, 0, 0.21, 4.13, 0.21, iron, null, world.cube, k * 0.32)
        })
        solid(side * 3.94, 0, 0.25, 2.66, 4)
      }
    })
  })
  world.gameSites[1] = [x - 8, z + 3.7, 0]
  world.gameSites[2] = [x - 8, z - 3.7, 0]
  world.tables.push(world.gameSites[1], world.gameSites[2])
  const entry = [x - 11, z - 3.7, -PI / 2]
  world.areas['AB2 games'] = entry
  world.locations['AB2 games'] = [entry[0] / world.scale, entry[1] / world.scale, entry[2]]
  function nearbyGame(p) {
    let nearest = -1,
      distance = 4
    world.gameSites.forEach(([u, v], i) => {
      const d = Math.hypot(u - p.x, v - p.z)
      if (d < distance) {
        nearest = i
        distance = d
      }
    })
    return nearest
  }
  const lights = new T.InstancedMesh(ball, new T.MeshBasicMaterial({ color: 0xffed9b }), bulbs.length)
  const dummy = new T.Object3D()
  bulbs.forEach(([u, y, v], i) => {
    dummy.position.set(u, y, v)
    dummy.scale.set(0.19, 0.25, 0.19)
    dummy.updateMatrix()
    lights.setMatrixAt(i, dummy.matrix)
  })
  group.add(lights)
  const rope = new T.MeshLambertMaterial({ color: cream }),
    plank = new T.MeshLambertMaterial({ color: cedar })
  for (let i = 0; i < 2; i++) {
    const v = i ? 1.9 : -1.9
    const pivot = new T.Group()
    pivot.position.set(9, 3.94, v)
    group.add(pivot)
    for (const k of [-1, 1]) {
      const line = new T.Mesh(world.cube, rope)
      line.scale.set(0.045, 3.42, 0.045)
      line.position.set(0, -1.71, k * 0.76)
      pivot.add(line)
    }
    const seat = new T.Mesh(world.cube, plank)
    seat.scale.set(0.86, 0.16, 1.72)
    seat.position.y = -3.42
    pivot.add(seat)
    swings.push(pivot)
    seats.push({ x: x + 9, z: z + v, y: 0.32, a: PI / 2, label: 'Swing', swing: i })
  }
  const fire = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial(), 42)
  fire.frustumCulled = false
  const glow = new T.PointLight(0xff822d, 0, 10)
  glow.position.y = 1.6
  group.add(fire, glow)
  for (let i = 0; i < 42; i++)
    fire.setColorAt(i, new T.Color([0xff4813, 0xff9218, 0xffdf46, 0xffed91][i % 4]))
  function animate(distance, now) {
    group.visible = distance < 130 ** 2
    if (!group.visible) return
    swings.forEach((s, i) => (s.rotation.z = swingAngle(i)))
    const t = now * 0.001
    glow.intensity = distance < 56 ** 2 ? 32 + 6 * sin(t * 11) + 4 * sin(t * 19) : 0
    for (let i = 0; i < 42; i++) {
      const a = i * 2.4,
        spark = i >= 20,
        f = (t * (0.55 + (i % 3) * 0.1) + i * 0.618) % 1
      const r = spark ? 0.45 + f * 0.5 : 0.84 - (i % 4) * 0.18
      const h = spark ? 0.06 * (1 - f) : (0.52 + 0.22 * (i % 4)) * (0.88 + 0.21 * sin(10 * t + i))
      dummy.position.set(
        r * cos(a) + 0.11 * sin(t * 4 + i),
        spark ? 1 + f * 2.6 : 0.53 + h * 0.69,
        r * sin(a),
      )
      dummy.scale.set(spark ? h : 0.38, h, spark ? h : 0.39)
      dummy.rotation.z = 0.18 * sin(6 * t + i)
      dummy.updateMatrix()
      fire.setMatrixAt(i, dummy.matrix)
    }
    fire.instanceMatrix.needsUpdate = true
  }
  function nearest(p) {
    let found,
      dist = 2.25
    for (const seat of seats) {
      const d = Math.hypot(seat.x - p.x, seat.z - p.z)
      if (d < dist && (seat.exit === undefined || (d < 1.85 && Math.abs(p.y - seat.y) < 0.86))) {
        found = seat
        dist = d
      }
    }
    return found
  }
  seats.push(...(world.outdoorSeats || []))
  return { seats, ludo, chess: seats.filter((s) => s.label === 'Chess'), nearest, nearbyGame, animate }
}

export function sitAt(p, seat) {
  const angle = seat.swing === undefined ? 0 : swingAngle(seat.swing)
  p.set(seat.x + 3.42 * sin(angle), seat.y + 3.42 * (1 - cos(angle)), seat.z)
}
