import * as T from 'three'
const storage = 'vitverse.dorm.1'
const fabrics = [0x207b9d, 0xc36166, 0x638e50],
  woods = [0xb87851, 0xf3d5a3, 0x455269],
  lights = [0xffdc98, 0x91dffc, 0xffa8db]
export const choices = [
  ['Bedding', 'Lagoon', 'Coral', 'Sage'],
  ['Furniture', 'Teak', 'Birch', 'Slate'],
  ['Posters', 'Sunset', 'Orbit', 'Mountains'],
  ['Lighting', 'Honey', 'Ice', 'Blush'],
]
export function personalRoom({ world, me, controls, ui, navigation, net }, edit) {
  const { view, resetView } = controls,
    { dlg, note } = ui
  let design = 0
  try {
    const n = Number(localStorage.getItem(storage))
    if (Number.isInteger(n) && n >= 0 && n < 81) design = n
  } catch {}
  const group = new T.Group()
  world.scene.add(group)
  group.visible = false
  const room = { personal: true, built: true, walls: [], edit, leave, x: 0, z: 1800, door: [0, 0], a: 0 }
  const solid = []
  function box(x, y, z, w, h, d, mat, wall = false) {
    const m = new T.Mesh(
      world.cube,
      typeof mat === 'number' ? new T.MeshStandardMaterial({ color: mat }) : mat,
    )
    m.scale.set(w, h, d)
    m.position.set(x, y, z)
    m.receiveShadow = m.castShadow = true
    group.add(m)
    if (wall) solid.push([x, z, w / 2, d / 2, 1, 0, Math.max(0, y - h / 2), y + h / 2])
    return m
  }
  const wood = new T.MeshStandardMaterial(),
    quilt = new T.MeshStandardMaterial(),
    lamp = new T.MeshBasicMaterial()
  const light = new T.PointLight(0xffffff, 13, 11, 1.8)
  light.position.set(0, 4, 0)
  group.add(light)
  box(0, -0.13, 0, 12, 0.24, 10, 0x9a7152)
  for (let i = -9; i <= 9; i++) box(0, 0.003, i * 0.5, 12, 0.007, 0.015, 0x92654e)
  box(0, 2.75, -5, 12, 5.5, 0.22, 0xb4afa4, true)
  for (const k of [-1, 1]) box(6 * k, 2.75, 0, 0.2, 5.5, 10, 0xbda789, true)
  box(0, 2.75, 5, 12, 5.5, 0.2, 0xe4ceb2, true)
  box(0, 5.6, 0, 12, 0.2, 10, 0xf4edd6, true)
  box(0, 1.7, 4.86, 2.1, 3.4, 0.12, wood)
  box(0.7, 1.5, 4.74, 0.12, 0.22, 0.14, 0xf0bb62)
  box(0, 5.42, 0, 1.75, 0.15, 0.96, lamp)
  box(0, 0.013, -0.4, 5.8, 0.02, 4.6, quilt)
  for (const k of [-1, 1]) box(k * 2.65, 0.031, -0.4, 0.08, 0.013, 4.43, 0xfff0d3)
  // Bed, reading lamp, bedside shelf and wardrobe.
  box(-4.25, 0.4, -2.34, 2.8, 0.8, 4.68, wood, true)
  box(-4.25, 1.03, -2.34, 2.75, 0.48, 4.62, 0xfff2d4, true)
  box(-4.25, 1.28, -1.7, 2.81, 0.19, 3.34, quilt)
  box(-4.25, 1.41, -3.99, 1.94, 0.32, 0.86, 0xfffaef)
  box(-4.25, 1.43, -3.18, 2.81, 0.12, 0.37, 0xfff5e8)
  box(-2.1, 0.63, -4.18, 1.24, 1.26, 1.25, wood, true)
  box(-2.1, 1.51, -4.18, 0.07, 0.5, 0.07, 0x343145)
  box(-2.1, 1.94, -4.18, 0.67, 0.56, 0.67, lamp)
  box(-5.11, 2, 2.91, 1.55, 4, 3.1, wood, true)
  for (const k of [-1, 1]) box(-4.29, 2, 2.91 + k * 0.17, 0.09, 0.54, 0.08, 0xf8dc9c)
  // Desk, chair, notebook, monitor, books and a lit window.
  box(3.93, 1.31, -3.9, 3.72, 0.16, 1.63, wood, true)
  for (const k of [-1, 1]) box(3.93 + 1.64 * k, 0.63, -3.9, 0.15, 1.26, 1.41, wood, true)
  box(3.74, 1.75, -4.04, 0.14, 0.7, 0.24, 0x28283a)
  box(3.74, 2.25, -4.04, 1.91, 1.22, 0.13, 0x21243b)
  box(3.74, 2.25, -3.96, 1.76, 1.08, 0.03, lamp)
  box(3.73, 1.42, -3.39, 1.46, 0.07, 0.48, 0x28283a)
  for (let i = 0; i < 6; i++)
    box(
      4.92 + i * 0.13,
      1.79,
      -4.29,
      0.12,
      0.73 + 0.16 * Math.sin(i),
      0.54,
      [0xca5c57, 0x346485, 0xd79d37][i % 3],
    )
  box(3.88, 0.5, -2.09, 1.13, 1, 1.02, wood, true)
  box(3.88, 1.08, -2.09, 1.22, 0.18, 1.15, quilt)
  box(3.88, 1.6, -1.56, 1.19, 1.28, 0.11, wood, true)
  box(5.87, 3.07, 1.22, 0.12, 3, 4.8, new T.MeshBasicMaterial({ color: 0x91c9e2 }))
  for (let i = -2; i <= 2; i++) box(5.77, 3.07, 1.22 + i * 1.19, 0.11, 3, 0.065, wood)
  box(5.76, 3.07, 1.22, 0.1, 0.08, 4.84, wood)
  for (let i = 0; i < 21; i++)
    box(i * 0.53 - 5.3, 4.76 - 0.39 * Math.cos(i * 0.62), -4.8, 0.12, 0.17, 0.12, lamp)
  const art = []
  for (let i = 0; i < 3; i++) {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 320
    const g = c.getContext('2d')
    g.fillStyle = ['#ffb155', '#192249', '#84c4bb'][i]
    g.fillRect(0, 0, 256, 320)
    g.fillStyle = ['#fff6b5', '#ebacfe', '#ffedd0'][i]
    g.beginPath()
    g.arc(131, 117, i === 1 ? 80 : 60, 0, Math.PI * 2)
    g.fill()
    if (i === 1) {
      g.strokeStyle = 'white'
      g.lineWidth = 7
      g.beginPath()
      g.ellipse(133, 117, 125, 25, -0.46, 0, Math.PI * 2)
      g.stroke()
      for (let j = 0; j < 48; j++) g.fillRect((j * 89) % 256, (j * 137) % 320, 3, 3)
    } else
      for (let j = 0; j < 4; j++) {
        g.fillStyle = ['#c17151', '#943d47', '#672341', '#242537'][j]
        if (i === 2) g.fillStyle = ['#607e89', '#4e7880', '#295661', '#142f41'][j]
        g.beginPath()
        g.moveTo(0, 320)
        for (let x = 0; x <= 260; x += i === 2 ? 52 : 2)
          g.lineTo(x, 169 + 36 * j + Math.sin(x * 0.025 + 3 * j) * (i === 2 ? 70 : 23))
        g.lineTo(256, 320)
        g.fill()
      }
    const map = new T.CanvasTexture(c)
    map.colorSpace = T.SRGBColorSpace
    art.push(map)
  }
  const posters = []
  for (const x of [-4.23, 0, 3.76]) {
    box(x, 3.28, -4.82, 1.93, 2.4, 0.09, wood)
    posters.push(box(x, 3.28, -4.75, 1.74, 2.2, 0.05, new T.MeshBasicMaterial({ map: art[0] })))
  }
  function paint(code) {
    quilt.color.setHex(fabrics[code % 3])
    wood.color.setHex(woods[Math.floor(code / 3) % 3])
    lamp.color.setHex(lights[Math.floor(code / 27)])
    light.color.copy(lamp.color)
    posters.forEach((m, i) => (m.material.map = art[((Math.floor(code / 9) % 3) + (i === 1 ? 1 : 0)) % 3]))
  }
  function enter(owner = net.self, code = design) {
    if (view.atTable) return note('Stand up from the game first.')
    if (view.inside !== room) room.door = view.inside?.door?.slice() ?? [me.position.x, me.position.z]
    navigation.stopTour()
    room.owner = owner
    room.x = 3000 + owner * 60
    room.name = owner === net.self ? 'My hostel room' : (net.players.get(owner)?.name || 'Guest') + '’s room'
    group.position.set(room.x, 0, room.z)
    room.walls = solid.map(([x, z, ...v]) => [x + room.x, z + room.z, ...v])
    group.visible = true
    paint(code)
    view.inside = room
    view.firstPerson = true
    me.position.set(room.x, 0, room.z + 2.89)
    resetView()
    view.pitch = -0.043
    dlg.close()
    if (view.flying) view.flying = false
  }
  function leave() {
    if (view.inside !== room) return
    group.visible = false
    view.inside = null
    view.firstPerson = false
    me.position.set(room.door[0], 0, room.door[1])
    resetView()
    if (dlg.open) dlg.close()
  }
  return {
    enter,
    leave,
    room,
    get design() {
      return design
    },
    choose(i, n) {
      const power = 3 ** i
      design += (n - (Math.floor(design / power) % 3)) * power
      try {
        localStorage.setItem(storage, String(design))
      } catch {
        note('Room saved for this session only.')
      }
      if (view.inside === room && room.owner === net.self) paint(design)
    },
    frame(rows) {
      group.visible = view.inside === room
      if (group.visible && room.owner !== net.self) {
        const code = rows.find((v) => v[0] === room.owner)?.[6]
        if (!code || !net.online) {
          leave()
          note('This room has closed.')
        } else paint(code - 1)
      }
    },
  }
}
