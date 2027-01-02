import { special, dining } from './satelliteCampus.js'
import { cafeSite } from './cafes.js'
import { ab2Site, entryOffset, block1Site } from './campusLayout.js'
import { teachingRoom } from './ab2Rooms.js'
import { messSite, buildMayuriHall } from './mayuri.js'
import { g1Site } from './girlsHostel.js'
import { g2Site } from './girlsBlockTwo.js'
import { boysSite, hostelSites } from './boysHostel.js'
import { g1Room, g1Lobby } from './girlsRooms.js'
const { PI: pi, sin, cos } = Math
export function createInteriors({
  frame,
  solid,
  box,
  post,
  sign,
  ground,
  tree,
  table,
  registerTable,
  random,
  cube,
  leaf,
  scale,
  cream,
  white,
  slate,
  rose,
  ink,
  glass,
  gold,
  walls,
  flushGeometry,
  tiledFloor,
}) {
  // Interiors use stable, separated coordinates so peers share positions and voice distance.
  const buildings = []
  const walnut = 0x824934,
    oak = 0xd99b5e,
    teal = 0x137576,
    paper = 0xf9efd8,
    blueSeat = 0x315986,
    metal = 0x475667
  const roomNames = {
    lecture: 'Lecture hall',
    reading: 'Library',
    lab: 'Computer lab',
    studio: 'Design studio',
    living: 'Common room',
    sleep: 'Hostel room',
    single: 'Single room',
    triple: 'Triple room',
    games: 'Indoor Games',
    food: 'Dining hall',
    woodTables: 'Red chairs',
    steelTables: 'Steel tables',
    sharedTable: 'Common table',
    dining: 'Window seats',
    auditorium: 'Auditorium',
    workshop: 'Electronics lab',
  }
  function register(name, x, z, a, d, kind, rooms) {
    let n = buildings.length
    buildings.push({
      name,
      a,
      kind,
      rooms,
      door: [x * scale + d * sin(a), z * scale + d * cos(a)],
      x: 1400 + n * 450,
      z: 160,
    })
  }
  register('AB1', 139, 215, -2.9, 4, 'reception', ['lecture', 'reading', 'auditorium', 'living'])
  register('AB2', ab2Site.x - entryOffset / scale, ab2Site.z, ab2Site.angle, 0, 'academic', [
    'lab',
    'lecture',
    'reading',
    'lecture',
  ])

  register('Lab complex', 10, 154, 1.62, 11, 'atrium', ['lab', 'workshop', 'workshop', 'lab'])
  register('Architecture', 21, 222, 1.36, 17, 'studio', ['studio', 'reading', 'lab', 'studio'])
  register('AB1 cafés', cafeSite.x, cafeSite.z, cafeSite.angle, cafeSite.door, 'cafe', [
    'food',
    'living',
    'food',
    'living',
  ])
  register('Mayuri mess', messSite.x, messSite.z, messSite.angle, messSite.door, 'mess', [
    'woodTables',
    'steelTables',
    'sharedTable',
    'dining',
  ])

  register('Hostel G1', g1Site.x, g1Site.z, g1Site.angle, 5, 'residence', [
    'single',
    'games',
    'reading',
    'triple',
  ])
  for (let [id, x, z, a] of [
    ['G2', g2Site.x, g2Site.z, g2Site.angle],
    [1, block1Site.x, block1Site.z, block1Site.angle],
    ...hostelSites.map(({ id, x, z, angle }) => [id, x, z, angle]),
    [4, 895, 774, -0.05],
    [5, boysSite.x, boysSite.z, boysSite.angle],
    [6, 1033, 870, -0.05],
    [7, 961, 788, -0.05],
    [8, 900, 869, -0.05],
  ])
    register('Hostel ' + id, x, z, a, id === 5 ? boysSite.door : 5, 'court', [
      'sleep',
      'living',
      'reading',
      'sleep',
    ])
  register('Special Block', special.x, special.z, special.angle, special.door, 'court', [
    'sleep', 'living', 'reading', 'sleep',
  ])
  register('Large Dining 2', dining.x, dining.z, dining.angle, 17, 'cafe', [
    'food', 'living', 'food', 'living',
  ])
  // Separate coordinates keep upstairs occupants out of downstairs voice range.
  for (const b of buildings) {
    if (b.kind !== 'residence' && b.kind !== 'court') continue
    b.recess = b.name === 'Hostel 5' ? .4 : b.name === 'Hostel G1' ? 3.65 : 2.4
    frame(b.door[0], b.door[1], b.a, () => {
      const base = b.kind === 'residence' ? .54 : .075
      const z = -b.recess
      const trim = b.kind === 'residence' ? 0x693630 : 0x153f49
      for (const k of [-1,1]) {
        box(k*1.82,base+1.41,z,.16,2.82,.55,trim)
        box(k*1.72,base+1.41,z+.25,.04,2.82,.07,0xe6ba74)
        box(k*1.82,base+.19,z,.24,.38,.62,0x464448)
      }
      box(0,base+2.96,z,3.84,.36,.56,trim)
      sign(b.name.toUpperCase() + '   /   LOBBY',0,base+2.96,z+.295,3.66,.34,'#153f49','#ffebbb')
      box(0,base+2.77,z,2.91,.04,.23,0xffefb8)
      if (b.kind !== 'residence') {
        box(0,base,z+.55,3.3,.03,1.6,trim)
        for (const k of [-1,1]) box(k*1.45,base+.021,z+.55,.045,.015,1.56,gold)
      }
    })
    b.upper = {
      ...b, level: 1, name: b.name + ' · Floor 1', z: b.z + 220, lower: b,
      rooms: ['triple', 'single', 'single', 'triple'],
    }
    if (b.name === 'Special Block') {
      b.upper.upper = {
        ...b.upper, level: 2, name: b.name + ' · Floor 2', z: b.z + 440, lower: b.upper,
        rooms: ['single', 'triple', 'triple', 'single'],
      }
    }
  }
  function obstacle(x, z, w, d, h, c) {
    box(x, h / 2, z, w, h, d, c)
    solid(x, z, w, d, h)
  }
  function planter(x, z, h = 1) {
    post(x, 0.38 * h, z, 0.85 * h, 0.76 * h, walnut)
    post(x, 0.73 * h, z, 0.95 * h, 0.16 * h, oak)
    for (let j = 0; j < 7; j++) {
      let a = j * 2.4
      box(
        x + cos(a) * 0.37 * h,
        (1.3 + random() * 0.48) * h,
        z + sin(a) * 0.37 * h,
        0.58 * h,
        1.4 * h,
        0.56 * h,
        [0x2c7952, 0x6eab52, 0x468b46][j % 3],
        null,
        leaf,
        0.4 * cos(a),
      )
    }
  }
  function light(x, z, h = 5.7) {
    box(x, h, z, 2.8, 0.1, 0.8, metal)
    box(x, h - 0.08, z, 2.63, 0.12, 0.67, 0xffffff)
  }
  function bench(x, z, w, c = teal) {
    box(x, 0.65, z, w, 0.33, 1.1, c)
    box(x, 1.1, z + 0.46, w, 1.04, 0.21, c)
    for (let s of [-1, 1]) box(x + s * (w / 2 - 0.2), 0.29, z, 0.18, 0.58, 0.92, metal)
    solid(x, z, w, 1, 1.62)
  }
  function desk(x, z, w = 3, d = 1.34) {
    box(x, 1.25, z, w, 0.16, d, oak)
    box(x, 1.13, z, w - 0.06, 0.12, d - 0.04, walnut)
    for (let s of [-1, 1]) box(x + s * (w / 2 - 0.19), 0.56, z, 0.15, 1.1, d - 0.17, metal)
    solid(x, z, w, d, 1.33)
  }
  function computer(x, z, n) {
    box(x, 1.48, z, 0.18, 0.4, 0.22, metal)
    box(x, 1.96, z, 1.63, 0.93, 0.15, ink)
    box(x, 1.97, z + 0.086, 1.48, 0.77, 0.04, 0x19364b)
    for (let i = 0; i < 6; i++) {
      let w = 0.31 + random() * 0.75
      box(
        x - 0.64 + w / 2,
        2.25 - i * 0.105,
        z + 0.115,
        w,
        0.048,
        0.02,
        [0xffb254, 0x6ee2c9, 0x80b7ff][(n + i) % 3],
      )
    }
    box(x, 1.38, z + 0.53, 1.16, 0.08, 0.39, metal)
    box(x + 0.8, 1.39, z + 0.52, 0.19, 0.1, 0.27, ink)
  }
  function cabinet(x, z, w = 3) {
    box(x, 1.87, z, w, 3.74, 0.85, walnut)
    solid(x, z, w, 0.85)
    for (let row = 0; row < 5; row++) {
      for (let i = 0; i < 12; i++) {
        let h = 0.37 + random() * 0.25
        box(
          x - w / 2 + 0.21 + (i * (w - 0.25)) / 12,
          0.22 + row * 0.69 + h / 2,
          z + 0.43,
          0.185,
          h,
          0.29,
          [rose, teal, cream, blueSeat, gold, 0x7c403d, 0x8ba6ab][Math.floor(random() * 7)],
        )
      }
      box(x, 0.17 + row * 0.69, z + 0.4, w, 0.1, 0.45, oak)
    }
  }
  function board(text) {
    box(0, 2.89, -7.92, 9, 3.28, 0.22, walnut)
    box(0, 2.89, -7.78, 8.79, 3.08, 0.12, 0x174c47)
    sign(text, 0, 3.15, -7.69, 7.1, 1, null, '#faf3cc', 'Georgia')
    box(0, 1.45, -7.59, 8.71, 0.11, 0.34, oak)
    for (let i = 0; i < 3; i++) box(1 + i * 0.28, 1.56, -7.52, 0.23, 0.07, 0.12, white)
  }
  function wallArt(x, z) {
    box(x, 3, z, 2.6, 2.86, 0.1, ink)
    box(x, 3, z + 0.08, 2.37, 2.63, 0.1, paper)
    for (let i = -2; i <= 2; i++)
      box(
        x + i * 0.39,
        2.91 + sin(i) * 0.28,
        z + 0.16,
        0.32,
        1.32 + cos(i) * 0.37,
        0.06,
        [teal, rose, gold, ink, oak][i + 2],
      )
  }
  function roomDetail(kind, residence = false) {
    for (let i of [-1, 1]) {
      light(i * 3, 3)
      light(i * 3, -4)
    }
    if (kind === 'lecture' || kind === 'lab' || kind === 'workshop') {
      board(
        kind === 'lecture'
          ? 'f (x)  =  x² + 2x + 1'
          : kind === 'lab'
            ? 'while (curious) { build(); }'
            : 'V = I × R',
      )
      for (let i of [-1, 1])
        for (let j = 0; j < 3; j++) {
          let x = i * 3.7,
            z = j * 3.4 - 3.1
          desk(x, z, 4.56, 1.55)
          for (let s of [-1, 1]) {
            bench(x + s * 1.12, z + 1.34, 1.35, kind === 'lecture' ? blueSeat : teal)
            if (kind === 'lab') computer(x + s * 1.12, z - 0.18, j)
            if (kind === 'lecture') {
              box(x + s * 1.12, 1.36, z, 0.73, 0.055, 0.91, paper)
              box(x + s * 1.12 + 0.29, 1.41, z, 0.044, 0.04, 0.56, blueSeat)
            }
            if (kind === 'workshop') {
              box(x + s * 1.12, 1.75, z, 1.55, 0.82, 0.84, slate)
              box(x + s * 1.12 - 0.24, 1.78, z + 0.43, 0.83, 0.55, 0.06, ink)
              for (let l = 0; l < 12; l++)
                box(
                  x + s * 1.12 - 0.57 + l * 0.06,
                  1.78 + 0.14 * sin(l),
                  z + 0.48,
                  0.063,
                  0.09,
                  0.03,
                  0x72f479,
                )
              for (let l = 0; l < 3; l++)
                box(x + s * 1.12 + 0.46, 1.58 + l * 0.2, z + 0.5, 0.16, 0.15, 0.1, rose)
            }
          }
        }
      desk(-3, -6, 2.9)
      planter(5.8, -6, 1.36)
      box(0, 5.41, -1, 1.42, 0.41, 1.12, white)
      box(0, 5.4, -1.6, 0.38, 0.3, 0.16, glass)
    } else if (kind === 'reading') {
      for (let j = -1; j <= 1; j++) cabinet(j * 3.6, -7.4, 3.25)
      for (let s of [-1, 1]) {
        frame(s * 6, 0, (-s * pi) / 2, () => {
          // Keep the reading room's east doorway accessible from the G1 lobby.
          for (let j = -1; j <= 1; j++) if (!(residence && s === 1 && j === 0)) cabinet(j * 3.15, 0)
        })
        if (s === 1)
          for (let j of [-1, 1]) {
            desk(0, j * 3, 4.4, 1.6)
            bench(0, j * 3 + 1.42, 3.6)
            for (let k = 0; k < 3; k++)
              box(0.8, 1.4 + k * 0.13, j * 3, 0.93, 0.12, 0.76, [rose, teal, cream][k])
          }
      }
    } else if (kind === 'studio') {
      wallArt(-4, -7.8)
      wallArt(4, -7.8)
      for (let j of [-1, 1])
        for (let s of [-1, 1]) {
          let x = s * 3.5,
            z = j * 3.6
          desk(x, z, 4.4, 2.74)
          box(x, 1.4, z, 3.9, 0.14, 2.38, paper)
          for (let i = 0; i < 5; i++) {
            let h = ((i % 3) + 1) * 0.39
            box(x + i * 0.66 - 1.35, 1.47 + h / 2, z + sin(i) * 0.54, 0.55, h, 0.89, i % 2 ? cream : white)
            box(x + i * 0.66 - 1.35, 1.46 + h, z + sin(i) * 0.54, 0.65, 0.1, 0.97, rose)
          }
        }
    } else if (kind === 'sleep') {
      // Shared bunk room: keep the two door axes open across the centre.
      box(0, .041, 0, 4.6, .034, 3.2, 0x285558)
      for (const edge of [-1, 1]) {
        box(0, .064, edge*1.39, 4.38, .015, .08, 0xf4c984)
        box(edge*2.13, .063, 0, .08, .015, 2.86, 0xf4c984)
      }
      for (let i=-2; i<=2; i++)
        frame(i*.7, 0, pi/4, () => box(0, .065, 0, .38, .018, .38, i%2 ? cream : gold))
      for (let s of [-1, 1]) {
        let x = s * 4.63
        for (let y of [1, 3.46]) {
          box(x, y, -2.5, 3, 0.26, 6, walnut)
          box(x, y + 0.23, -2.5, 2.93, 0.32, 5.91, paper)
          box(x, y + 0.47, -4.55, 2, 0.26, 1.2, white)
          box(x, y + 0.42, -1.52, 3.02, 0.19, 3.96, s > 0 ? blueSeat : teal)
        }
        for (let a of [-1, 1])
          for (let b of [-1, 1]) box(x + a * 1.44, 2.25, -2.5 + 2.9 * b, 0.16, 4.5, 0.16, walnut)
        for (let i = 0; i < 6; i++) box(x, 0.45 + i * 0.55, 0.56, 1.35, 0.1, 0.14, oak)
        for (let j of [-1, 1]) box(x + j * 0.65, 1.8, 0.56, 0.12, 3.6, 0.12, oak)
        // Guardrails, strapped luggage and reading lights at the headboards.
        for (const side of [-1, 1]) {
          box(x+side*1.44, 4.38, -2.72, .11, .14, 5.28, oak)
          box(x+side*1.44, 4.24, -2.72, .09, .43, .09, walnut)
          const bag = x + side*.67
          box(bag, .39, -.42, 1.18, .69, 1.49, side>0 ? 0x935139 : 0x334559)
          box(bag, .49, .35, .41, .085, .09, metal)
          for (const k of [-1,1]) box(bag+k*.36,.39,.337,.065,.67,.05,0xbd9966)
        }
        for (const y of [2.14,4.65]) {
          box(x,y,-5.38,2.38,.09,.22,metal)
          box(x,y-.055,-5.35,2.19,.04,.2,0xffebb0)
        }
        solid(x, -2.5, 3, 6)
        desk(x, 4, 3.75)
        computer(x, 3.86, 2)
        bench(x, 5.22, 1.6)
        obstacle(s * 1.7, -7.16, 2.7, 1.44, 4.3, oak)
        for (let j of [-1, 1]) {
          box(s * 1.7 + j * 0.65, 2.26, -6.42, 1.25, 3.84, 0.15, walnut)
          box(s * 1.7 + j * 0.24, 2.24, -6.29, 0.055, 0.42, 0.12, cream)
        }
      }
    } else if (kind === 'food') {
      for (let s of [-1, 1])
        for (let j of [-1, 0, 1]) {
          let x = s * 3.8,
            z = j * 5.05
          desk(x, z, 4.34, 1.75)
          for (let k of [-1, 1]) {
            frame(x, z + k * 1.43, k > 0 ? 0 : pi, () => bench(0, 0, 4.2, teal))
            post(x + k, 1.4, z, 0.86, 0.08, white)
            post(x + k, 1.48, z, 0.6, 0.1, gold)
          }
        }
    } else if (kind === 'auditorium') {
      box(0, 2.97, -7.88, 13.8, 5.8, 0.33, 0x772544)
      box(0, 3.3, -7.59, 8.55, 3.9, 0.21, white)
      sign('VIT  BHOPAL', 0, 3.35, -7.45, 7, 1.6, null, '#233a66', 'Georgia')
      for (let i of [-1, 1]) for (let j = 0; j < 4; j++) bench(i * 3.7, j * 2.67 - 3.04, 4.56, 0x992d3c)
    } else {
      table(0, 0)
      solid(0, 0, 2.75, 2.75)
      for (let s of [-1, 1]) frame(s * 5, 0, (s * pi) / 2, () => bench(0, 0, 6.5, teal))
      cabinet(-4, -7)
      planter(4, -6)
      wallArt(0, -7.79)
    }
  }

  function constructFloor(b) {
    const ab2 = b.name === 'AB2'
    const residence = b.kind === 'residence' || !!b.lower
    let start = walls.length
    frame(b.x, b.z, 0, () => {
      if (b.kind === 'mess')
        return buildMayuriHall({ frame, solid, box, post, sign, table, registerTable, cube })
      const court = b.kind === 'court' && !b.lower,
        atrium = b.kind === 'atrium',
        cafe = b.kind === 'cafe',
        accent = court ? 0x82baab : atrium ? 0x226fa3 : cafe ? 0xe88739 : 0x9b4a34
      if (!residence)
        ground(
          0,
          0,
          48,
          34,
          court ? '#cabfa7' : atrium ? '#9eacad' : '#dfc5a1',
          0.008,
          atrium ? 'cement' : 'pave',
        )
      for (let k of [-1, 1]) {
        obstacle(0, k * 17, 48, 0.36, 11, court ? 0xb7d6c2 : paper)
        box(0, 0.27, k * 16.77, 48, 0.54, 0.14, walnut)
        box(k * 16.5, 6.18, 0, 15.12, 0.38, 34, white)
        obstacle(k * 16.5, 0, 15, 0.34, 6, white)
        for (let z of [-14.1, 0, 14.1]) {
          let d = z === 0 ? 12 : 5.8
          obstacle(k * 9, z, 0.34, d, 6, white)
          box(k * 8.8, 1, z, 0.18, 2, d, ab2 || residence ? paper : accent)
          box(k * 8.73, ab2 || residence ? 0.12 : 2, z, 0.13, 0.16, d, ab2 || residence ? 0x998675 : oak)
        }
        for (let s of [-1, 1]) {
          let z = s * 8.5,
            index = (k > 0 ? 1 : 0) + (s > 0 ? 2 : 0),
            kind = b.rooms[index]
          if (b.upper || b.lower) {
            // Side-facing room numbers can be read from either end of the corridor.
            const paint = b.lower ? 0x78384e : 0x185752
            const number = String(((b.level || 0)*100 + 1) + index).padStart(3, '0')
            box(k*8.71, 4.63, z, .14, 1.23, 5.48, paint)
            for (const edge of [-1,1]) {
              box(k*8.64, 2, z+edge*2.57, .15, 4, .13, paint)
              box(k*8.54, 1.95, z+edge*2.9, .09, .35, .22, white)
              box(k*8.49, 1.95, z+edge*2.9, .05, .21, .1, metal)
            }
            box(k*8.08, 3.82, z-2.88, 1.43, .75, .16, walnut)
            for (const face of [0, pi])
              frame(k*8.08, z-2.88, face, () => sign(number,0,3.82,.09,1.31,.61,'#153b40','#fff0c8'))
            box(k*9.08, .048, z, 2.12, .05, 3.45, paint)
            for (const edge of [-1,1]) box(k*9.08,.077,z+edge*1.55,2.07,.02,.065,0xe6c68f)
          }
          solid(k * 9, z, 0.38, 5.3, 6.2, 4)
          box(k * 9, 5.1, z, 0.38, 2.2, 5.3, white)
          for (let edge of [-1, 1]) box(k * 9, 2.08, z + edge * 2.47, 0.57, 4.16, 0.22, walnut)
          if (kind !== 'auditorium')
            frame(k * (b.upper || b.lower ? 8.6 : 8.75), z, (-k * pi) / 2, () =>
              residence
                ? sign((b.lower ? (b.level*100 + 1 + index) + '  ' : '') + roomNames[kind], 0, 4.61, 0.1, 3.79, 0.88, '#18483b', 'white', 'Georgia')
                : sign(roomNames[kind].toUpperCase(), 0, 4.61, 0.1, 5.06, 0.88),
            )
          frame(k * 16.5, z, 0, () => {
            if (ab2 && kind === 'lecture') teachingRoom({ box, solid, frame, post, leaf }, index === 3)
            else if (residence && kind !== 'reading')
              frame(0, 0, (-k * pi) / 2, () => g1Room({ box, solid, frame, post, bench, table }, kind, index))
            else roomDetail(kind, residence)
          })
        }
        solid(k * 24, 0, 0.5, 34)
        box(k * 24, 0.58, 0, 0.45, 1.16, 34, white)
        box(k * 24, 5.27, 0, 0.45, 1.52, 34, cream)
        for (let j = -16; j <= 16; j += 2) box(k * 24, 2.85, j, 0.43, 3.55, 0.13, metal)
        box(k * 24, 3.82, 0, 0.43, 0.14, 34, metal)
        for (let j = -15; j < 16; j += 5) tree(k * (31 + random() * 5), j, 1.13)
        box(k * 47, -0.14, 0, 46, 0.24, 89, 0x89b755)
        box(k * 8.45, 5.9, 0, 1.13, 0.56, 34, white)
        if (atrium || court) {
          box(k * 9, 9, 0, 0.44, 6, 34, court ? 0xaad7c1 : k > 0 ? 0x127453 : blueSeat)
          box(k * 7, 6, 0, 4, 0.41, 34, white)
          for (let i = -15; i <= 15; i += 3) {
            post(k * 5, 6.83, i, 0.09, 1.45, metal)
            box(k * 8.7, 8.23, i, 0.25, 3.65, 1.88, i % 2 ? glass : walnut)
          }
          for (let y of [6.7, 7.55]) box(k * 5, y, 0, 0.15, 0.13, 34, metal)
        } else if (!residence) for (let i = -14; i <= 14; i += 7) light(k * 4.4, i, 7.82)
        for (let z of [-12, 0, 12]) {
          if (residence && z === -12) continue
          post(k * 7.6, 3, z, 0.68, 6, white)
          solid(k * 7.6, z, 0.66, 0.66)
        }
      }
      if (ab2) {
        box(6.3, 7.19, 0, 0.11, 0.11, 33, 0x6d4135)
        for (let z = -15; z <= 15; z += 5) {
          box(6.3, 7.43, z, 0.045, 0.48, 0.05, metal)
          for (let x = -2; x <= 2; x++)
            for (let v = -2; v <= 2; v++)
              box(x * 0.26, 0.016, z + v * 0.26, 0.26, 0.012, 0.26, (x + v) % 2 ? 0xc4b6a4 : 0x958878)
        }
      }
      if (!court && !residence) {
        box(0, atrium ? 12.4 : 8.15, 0, 18, 0.34, 34, white)
        for (let j = -15; j <= 15; j += 5)
          box(0, atrium ? 11.8 : 7.65, j, 18, 0.48, 0.36, atrium ? metal : cream)
      }
      frame(0, 16.7, pi, () => {
        box(0, 2, 0, 5.3, 4, 0.33, glass)
        box(0, 2, 0.2, 0.13, 4, 0.15, white)
        for (let k of [-1, 1]) box(k * 0.45, 1.85, 0.42, 0.1, 1.2, 0.12, white)
        sign(b.level === 2 ? 'LIFT   •   FLOOR 1' : b.lower ? 'LIFT   •   GROUND' : 'EXIT   •   CAMPUS', 0, 4.61, 0.15, 5.6, 0.84, '#186341')
      })
      if (b.upper || b.lower) {
        const label = b.upper ? 'FLOOR ' + b.upper.level : b.lower.level ? 'FLOOR 1' : 'GROUND'
        const color = b.lower ? '#643348' : '#155453'
        if (court) {
          box(0, 2.73, -16.15, 5.98, 5.46, .57, metal)
          for (const k of [-1,1]) {
            box(k*.86, 2.19, -15.81, 1.67, 4.38, .32, 0xc5cbd1)
            box(k*1.78, 2.23, -15.69, .09, 4.46, .17, 0x283440)
          }
          solid(0, -16.03, 6, .8, 5.5)
          box(2.26, 2, -15.81, .31, .7, .15, ink)
          box(2.26, 2.15, -15.7, .14, .14, .06, gold)
        }
        sign('LIFT   /   ' + label, 0, 4.97, -15.41, 5.65, .84, color)
        sign('Walk in', 0, 2.5, -15.34, 2.32, .62, color)
        for (let i = 0; i < 3; i++)
          for (const k of [-1, 1])
            frame(k * .27, -12 - i * .82, -k*.54, () => box(0, .06, 0, .69, .045, .15, gold))
        if (residence) sign('STAIRS  /  ' + label, 6.28, 5.24, -15.41, 4.15, .66, color)
        if (b.upper) {
          frame(-8.61, 2.78, pi/2, () => {
            box(0, 2.77, 0, 4.76, 2.98, .13, walnut)
            box(0, 2.77, .08, 4.5, 2.74, .09, 0xb68654)
            sign('MENU  /  CONFESSIONS', 0, 3.74, .16, 4.36, .59, '#164945')
            for (let i=0;i<5;i++) {
              const x = (i-2)*.81, y = 2.48 + .18*Math.sin(i*4)
              box(x, y, .16, .7, 1.04, .05, [0xffe696,0xb6ecdf,0xfac2ba][i%3])
              box(x, y+.43, .21, .09, .09, .05, rose)
              for (let j=0;j<4;j++) box(x,y+.17-j*.15,.2,j===3?.28:.5,.03,.02,metal)
            }
          })
        }
        if (b.lower) {
          box(0, .02, 0, 3.5, .03, 21, 0x844059)
          for (const k of [-1,1]) {
            box(k * 1.61, .044, 0, .06, .012, 21, 0xf1bf78)
            for (const z of [-6,0,6]) {
              box(k*8.64,2.88,z, .16, 2.42, 2.2, walnut)
              box(k*8.53,2.88,z, .08, 2.2, 2, 0xf3e1bd)
              for (let i=0; i<4; i++)
                box(k*8.46,2.55+.14*i,z-.6+i*.39,.06,.86+i*.22,.33,[teal,rose,gold,blueSeat][i])
            }
          }
        }
      }
      if (residence) {
        g1Lobby({ box, solid, post, frame })
      } else if (court) {
        for (let y of [6, 10.4, 14.8, 19.2]) {
          for (let k of [-1, 1]) {
            box(k * 9, y + 2.22, 0, 0.41, 4.45, 34, 0xb1d6be)
            box(k * 7, y, 0, 4, 0.4, 34, white)
            box(k * 5, y + 0.48, 0, 0.17, 0.81, 34, white)
            box(k * 5, y + 1.31, 0, 0.088, 0.09, 34, ink)
            for (let z = -15; z <= 15; z += 3) {
              box(k * 5, y + 0.97, z, 0.06, 0.67, 0.08, ink)
              if (y > 6) box(k * 8.7, y + 1.56, z, 0.18, 3, 1.62, z % 2 ? glass : walnut)
            }
          }
          box(0, y + 2.2, -16.9, 18, 4.4, 0.35, 0xafcfbb)
          box(0, y, -15.42, 18, 0.44, 3.5, white)
          box(0, y + 0.44, -13.68, 18, 0.88, 0.17, white)
          box(0, y + 1.35, -13.68, 18, 0.08, 0.08, ink)
          for (let x = -8; x <= 8; x += 2) {
            box(x, y + 1, -13.68, 0.065, 0.89, 0.065, ink)
            box(x, y + 1.75, -16.67, 1.24, 2.8, 0.16, glass)
          }
        }
        for (let k of [-1, 1]) {
          for (let z of [-13, -6, 0, 6, 13]) box(k * 5.16, 11.75, z, 0.49, 23.5, 0.55, 0xcccbc4)
          box(k * 3.6, 0.38, 5.29, 3.22, 0.71, 0.46, white)
          solid(k * 3.6, 5.29, 3.22, 0.46)
          box(k * 3.54, 0.17, 0, 3.15, 0.3, 10, 0x755c43)
          solid(k * 3.54, 0, 3.16, 10)
          for (let i = -4; i <= 4; i += 2) planter(k * 3.54, i, 0.83)
          frame(k * 5.8, 0, (k * pi) / 2, () => bench(0, 0, 5.52, slate))
          tree(k * 4, -12, 1.42)
        }
        sign(b.name.toUpperCase(), 0, 5, -16.74, 8, 1.31)
        box(0, 2, -16.73, 7.5, 4, 0.18, glass)
        for (let i = -3; i <= 3; i++) box(i, 2, -16.58, 0.1, 4, 0.11, white)
        for (let y of [6, 7.2]) box(0, y, -14, 18, 0.18, 0.25, metal)
        for (let x = -8; x <= 8; x++) post(x, 6.62, -14, 0.07, 1.2, metal)
        box(0, 5.8, -15.5, 18, 0.45, 3.2, white)
      } else if (atrium) {
        for (let k of [-1, 1]) {
          box(k * 8.58, 3, 0, 0.21, 6, 11.9, k < 0 ? 0x034888 : 0x0d8640)
          for (let j = -22; j <= 22; j++)
            box(k * 8.42, 5.89, j * 0.256, 0.136, 11.78, 0.056, k > 0 ? 0x198557 : 0x16589c)
          for (let i = -14; i < 15; i += 2)
            for (let s of [-1, 1])
              frame(k * 5, i, pi / 2, () => box(0, 6.88, 0, 2.24, 0.062, 0.09, ink, null, cube, s * 0.59))
          box(k * 4.79, 0.25, 5, 5, 0.5, 6.3, 0xb9ae97)
          solid(k * 4.79, 5, 5, 6.3)
          for (let j = 0; j < 24; j++) box(k * 4.79, 0.53, 2 + j * 0.25, 4.57, 0.072, 0.228, walnut)
          box(k * 6.64, 0.69, 5, 1.64, 0.42, 6.3, 0xe1d4bd)
          for (let i = 0; i < 8; i++) planter(k * 6.64, 2.35 + i * 0.76, 0.86)
          for (let x of [3, 7]) box(k * x, 5.96, 0, 0.42, 11.92, 0.47, white)
          for (let z of [-13, 0, 13]) post(k * 5.5, 3, z, 0.5, 6, white)
        }
        for (let i = 0; i < 16; i++) {
          let y = 0.37 * (i + 1),
            z = -6.15 - i * 0.48
          box(-5.65, y, z, 3.48, 0.36, 0.5, slate)
          box(-3.99, y + 0.68, z, 0.08, 1.37, 0.08, white)
          for (let j of [0.45, 0.94, 1.4]) box(-3.99, y + j, z, 0.1, 0.07, 0.56, white)
        }
        solid(-5.65, -9.77, 3.48, 7.84)
        box(-2.45, 5.74, -6, 0.88, 11.48, 1, white)
        box(-2.45, 5.51, -5.43, 2.24, 9.33, 0.14, 0x284793)
        sign('VIT BHOPAL', -2.45, 7.25, -5.33, 2.14, 0.46, null)
        sign('TECH FEST', -2.45, 6.68, -5.33, 2, 0.36, null, '#ffcb3b')
        for (let i = 0; i < 11; i++)
          box(-2.45, 2 + i * 0.34, -5.32, 1.7 - random() * 0.78, 0.076, 0.04, white)
        for (let i = 0; i < 4; i++)
          frame(6.38, -1.48 - i * 3, -1.07, () => {
            box(0, 1.71, 0, 1.89, 2.77, 0.1, i % 2 ? teal : blueSeat)
            for (let k of [-1, 1]) post(k * 0.76, 0.37, 0, 0.065, 0.74, metal)
            sign(['DESIGN', 'ROBOTICS', 'SCIENCE', 'PROJECTS'][i], 0, 2.57, 0.09, 1.72, 0.32, null)
            for (let j = 0; j < 5; j++)
              box(0, 0.83 + j * 0.28, 0.084, 1.44 - random() * 0.5, 0.081, 0.05, paper)
          })
        for (let i = -7; i <= 7; i++) box(i, 6.85, -2.5, 1.74, 0.08, 0.11, ink, null, cube, -0.92)
        box(0, 6, -4, 18, 0.49, 3, white)
        box(0, 7.55, -2.5, 16, 0.14, 0.15, ink)
        for (let i = -7; i <= 7; i++) {
          post(i, 6.8, -2.5, 0.09, 1.55, metal)
          box(i, 6.85, -2.5, 1.74, 0.08, 0.11, metal, null, cube, 0.92)
        }
        box(0, 5, -15, 6.2, 10, 0.53, 0x293f80)
        for (let i = 0; i < 9; i++) box(0, i * 0.38 + 1, -14.69, 5.9 - i * 0.47, 0.18, 0.1, 0x5dbcb1)
        sign('VIT', 0, 8.35, -14.68, 4.2, 1.9, null, 'white', 'Georgia')
        sign('LAB COMPLEX', 0, 5.55, -14.68, 5.9, 0.93)
        solid(0, -15, 6.2, 0.5)
      } else if (cafe) {
        box(0, 4, -16.68, 16, 7.85, 0.22, teal)
        sign(b.name === 'AB1 cafés' ? 'UNDERBELLY' : b.name.toUpperCase(), 0, 6.13, -16.48, 11, 1.55, '#104446')
        for (let j = -1; j <= 1; j++) {
          sign(['CHAI', 'DOSAS', 'THALI'][j + 1], j * 4.2, 4.18, -16.44, 3.6, 0.99, '#202d39', '#ffda84')
          for (let i = -1; i <= 1; i++) {
            post(j * 4.2 + i, 1.94, -12, 0.8, 0.45, white)
            post(j * 4.2 + i, 2.15, -12, 0.6, 0.1, gold)
          }
        }
        for (let i=-6; i<=6; i++) {
          box(i, 2.92, -11.12, .98, 1.14, .08, i%2 ? 0xb84920 : 0xf0a052)
          box(i, 2.31, -11.1, .98, .08, .1, cream)
          post(i, 1.05, -10.98, .075, 1.24, walnut)
        }
        for (const x of [-5,0,5]) {
          post(x, 6.82, -7, .045, 2.4, metal)
          post(x, 5.59, -7, 1.06, .38, 0xe3782a)
          post(x, 5.34, -7, .72, .15, 0xffe3a0)
        }
        obstacle(0, -12, 14, 1.65, 1.64, walnut)
        box(0, 1.68, -12, 14.25, 0.14, 1.9, cream)
        for (let k of [-1, 1]) {
          table(4 * k, 0)
          solid(4 * k, 0, 2.8, 2.8)
          planter(k * 6, -10, 1.4)
        }
      } else {
        box(0, 3.97, -16.57, 16, 7.8, 0.41, walnut)
        for (let j = 0; j < 27; j++)
          box(0, j * 0.28 + 0.37, -16.32, 9.8, 0.264, 0.12, j % 2 ? 0xb47040 : 0xac6738)
        for (let k of [-1, 1]) {
          let count = b.kind === 'reception' ? 16 : 7,
            step = 3.12 / count
          for (let i = 0; i < count; i++)
            for (let j = 0; j < Math.floor(7.74 / step); j++)
              box(
                k * (4.93 + (i + 0.5) * step),
                j * step + 0.32,
                -16.22,
                step - 0.009,
                step - 0.009,
                0.18,
                [0xda7644, 0x9f3b33, 0xefbd4b, 0x754234, 0x37606b, 0xe2c894, 0xc81f28, 0x262930][
                  Math.floor(random() * 8)
                ],
              )
          planter(k * 6.77, -12, 1.17)
          frame(k * 6.42, 0, (k * pi) / 2, () => bench(0, 0, 6.56, teal))
        }
        sign('V I T', 0.7, 4.93, -16.09, 3.16, 1.27, null, '#ffe0a1', 'Georgia')
        box(0.7, 4.38, -16.11, 3.12, 0.042, 0.06, gold)
        sign(
          b.kind === 'reception' ? 'B H O P A L' : b.name.toUpperCase(),
          0.7,
          4.03,
          -16.09,
          3.14,
          0.53,
          null,
          '#ffe0a1',
          'Georgia',
        )
        for (let j = 0; j < 24; j++)
          frame(-2.02, 0, 0, () =>
            box(
              0.78 * sin((j * pi) / 12),
              4.53 + 0.78 * cos((j * pi) / 12),
              -16.06,
              0.21,
              0.073,
              0.11,
              gold,
              null,
              cube,
              (-j * pi) / 12,
            ),
          )
        sign('VIT', -2, 4.56, -16.05, 1.27, 0.59, null, '#ffebbf', 'Georgia')
        obstacle(0, -11.6, 8.3, 1.65, 1.31, 0x655c55)
        for (let k of [-1, 1]) box(k * 2.13, 0.78, -10.72, 4.2, 1.1, 0.24, k < 0 ? 0xb7ab95 : 0x685d59)
        box(0, 1.52, -11.6, 9, 0.53, 2.44, 0xf3dfbf)
        if (b.kind === 'reception') {
          for (let k of [-1, 1]) {
            box(k * 7.92, 5.26, 0, 1.95, 0.28, 32, white)
            for (let y of [5.54, 6.55]) box(k * 6.99, y, 0, 0.07, 0.08, 32, ink)
            for (let i = -32; i <= 32; i++) box(k * 6.99, 6, i * 0.5, 0.035, 1.1, 0.04, ink)
            for (let z of [-12, -5, 5, 12]) box(k * 8.54, 3.8, z, 0.49, 7.6, 0.46, walnut)
            for (let z of [-14, -8, -3, 3, 8, 14])
              frame(k * 7.04, z, (-k * pi) / 2, () => {
                box(0, 6.03, 0, 1.61, 1.13, 0.08, ink)
                box(0, 6.03, 0.062, 1.51, 1.02, 0.07, cream)
                box(0, 6.03, 0.123, 0.71, 0.71, 0.07, 0xd56631, null, cube, 0.785)
                box(0, 6.03, 0.17, 0.41, 0.41, 0.07, gold)
              })
          }
          // The auditorium opens onto the west side of the lobby.
          frame(-9, 8.5, pi / 2, () => {
            for (let k of [-1, 1]) {
              box(k * 2.03, 2.22, 0.38, 1.46, 4.44, 0.48, 0x853621)
              solid(k * 2.03, 0.38, 1.46, 0.48)
              box(k * 1.46, 2, 0.68, 0.064, 0.85, 0.08, cream)
              box(k * 3.54, 2.11, 0.38, 0.98, 1.55, 0.15, paper)
              sign('NOTICE', k * 3.54, 2.52, 0.49, 0.94, 0.23, null, '#222222')
              for (let j = 0; j < 5; j++) box(k * 3.54, 1.68 + j * 0.14, 0.48, 0.67, 0.031, 0.031, ink)
            }
            box(0, 4.65, 0.37, 5.51, 1.27, 0.5, 0x853621)
            sign('AUDITORIUM', 0, 4.62, 0.68, 4.11, 0.57, null, '#ffdda0', 'Georgia')
            frame(-3.94, 2.74, 0.33, () => {
              solid(0, 0, 2, 3.1)
              box(0, 0.64, 0, 1.22, 0.52, 2.95, ink)
              for (let k of [-1, 1]) {
                for (let s of [-1, 1])
                  frame(k * 0.93, s * 1.03, pi / 2, () => {
                    box(0, 0.45, 0, 0.8, 0.91, 0.41, 0x151824, null, leaf)
                    box(0, 0.45, 0.18 * k, 0.41, 0.43, 0.06, slate, null, leaf)
                  })
                box(k * 0.57, 1.44, -0.86, 0.08, 1.52, 0.08, ink)
                frame(k * 0.57, 0, pi / 2, () => box(0, 1.44, 0, 2.24, 0.079, 0.1, ink, null, cube, 0.69))
              }
              box(0, 2.15, -0.86, 1.22, 0.09, 0.1, ink)
              sign('15', 0, 0.7, 1.51, 0.71, 0.53, 'white', '#10141a')
            })
          })
        }

        for (let k of [-1, 1]) frame(k * 8.53, 0, (-k * pi) / 2, () => wallArt(0, 0.05))
      }
    })
    b.walls = walls.splice(start)
    if (residence || b.kind === 'mess') tiledFloor(b)
    b.built = true
    flushGeometry()
  }

  return { buildings, roomNames, constructFloor, bench, obstacle }
}
