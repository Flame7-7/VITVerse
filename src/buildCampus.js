import { buildCafes } from './cafes.js'
import { buildAB2Field } from './ab2.js'
import { buildBoysHostel, hostelSites } from './boysHostel.js'
import { buildHostelBoundary } from './hostelBoundary.js'
import { buildG2 } from './girlsBlockTwo.js'
import {
  ab2Site,
  block1Site,
  avenue,
  avenueZ,
  ab2FrontRoad,
  frontRoadZ,
  scale,
  rearRoadEnd,
  frontRoadWidth,
  pavementDepth,
  entryOffset,
  paths,
} from './campusLayout.js'
import { shelter } from './redShed.js'
import { buildFootballGround } from './football.js'
const { PI: pi, sin, cos } = Math
export function buildCampus({
  rotor,
  at,
  frame,
  solid,
  box,
  post,
  sign,
  ground,
  tree,
  hedge,
  garden,
  road,
  table,
  random,
  cube,
  leaf,
  canopy,
  cream,
  white,
  slate,
  rose,
  ink,
  glass,
  gold,
  green,
}) {
  ground(360, 300, 1650, 1450, '#97b565', -0.05)
  at(115, 157, -2.9, () => ground(0, 0, 90, 91, '#bfa889', 0.001))
  road(
    [
      [43, 5],
      [56, 152],
      [66, 228],
      [81, 327],
      [15, 338],
      [20, 571],
    ],
    8,
    false,
  )
  road([[20, 571], [145, 594], ...avenue], 8, true, true)
  road([avenue[1], ...ab2FrontRoad], frontRoadWidth, false)
  road(
    [
      [865, avenueZ(865)],
      [859, 676],
      [852, 789],
      // Clear the rear of Block 2, including the kerb and streetlamps.
      [974, 798],
      [993, 818],
      [1072, 823],
      [1115, 805],
      [1086, 576],
    ],
    6,
    false,
  )
  road(
    [
      [500, frontRoadZ],
      [500, rearRoadEnd[1]],
      rearRoadEnd,
    ],
    5,
    false,
  )
  road(
    [
      [81, 327],
      [167, 313],
    ],
    6,
    false,
  )
  road(
    [
      [72, 298],
      [99, 291],
      [203, 265],
    ],
    6,
    false,
  )
  for (let i = 0; i < 85; i++) {
    let x = random() * 840
    tree(x, -10 - random() * 30, 1.6)
    tree(x, 645 + random() * 25, 1.5)
  }
  for (let i = 0; i < 44; i++) tree(-55 - random() * 30, i * 15, 1.6)
  // Academic wings and open reception hall
  const facadeColors = [cream, slate, rose, cream, rose, slate]
  function wing(w, levels, d = 11, style = 'academic') {
    let H = levels * 3.55,
      hostel = style === 'hostel',
      n = Math.round(w / (hostel ? 3.6 : 3.1))
    solid(0, -d / 2, w, d, H + 0.175)
    box(0, H / 2, -d / 2, w, H, d, hostel ? 0xc0c9ce : cream)
    box(0, H, -d / 2, w + 0.55, 0.35, d + 0.55, white)
    for (let side of [1, -1])
      frame(0, side === 1 ? 0 : -d, side === 1 ? 0 : pi, () => {
        for (let j = 0; j < levels; j++)
          for (let i = 0; i < n; i++) {
            let step = w / n,
              x = (i + 0.5) * step - w / 2,
              y = (j + 0.5) * 3.55
            let c = hostel
              ? 0xd1d4d6
              : style === 'pixel'
                ? Math.abs(x) < 6 || i === 0 || i === n - 1
                  ? 0x164b9a
                  : (j + Math.floor(i / 2) * 2) % 6 < 2
                    ? 0xf4c535
                    : (i + j) % 3
                      ? 0x434954
                      : 0xeae7df
                : style === 'stripe' || i < 2 || i >= n - 2
                  ? [rose, cream, slate][j % 3]
                  : facadeColors[(j * 2 + i + Math.floor(i / 3)) % 6]
            box(x, y, 0.08, step, 3.55, 0.18, c)
            let a = hostel ? 1.33 : step * 0.56
            box(x, y, 0.185, a, 1.72, 0.09, 0x39393a)
            box(
              x,
              y - 0.07,
              0.24,
              a - 0.2,
              1.51,
              0.05,
              random() > 0.62 ? 0x526476 : 0x243648,
              null,
              undefined,
              0,
              hostel || style === 'pixel' ? 'room' : 'glass',
            )
            box(x, y, 0.29, 0.078, 1.56, 0.06, white)
            box(x, y + 0.39, 0.29, a, 0.066, 0.06, white)
            for (let k of [-1, 1]) box(x + k * (a * 0.47), y, 0.33, 0.07, 1.71, 0.11, 0x524d4c)
            if (!hostel && i % 3 === 0) {
              box(x, y - 0.53, 0.52, a, 0.042, 0.048, ink)
              for (let f of [-1, 0, 1]) box(x + f * a * 0.44, y - 0.69, 0.52, 0.035, 0.36, 0.04, ink)
            }
            box(x, y - 0.87, 0.33, a + 0.1, 0.12, 0.36, white)
            if (!hostel) {
              box(x, y + 0.97, 0.43, a + 0.36, 0.2, 0.6, cream)
              box(x - a / 2, y, 0.34, 0.16, 1.86, 0.33, cream)
            }
          }
      })
    for (let k of [-1, 1]) {
      box((k * w) / 2, H / 2, 0, 0.4, H, 0.6, white)
      for (let j = 0; j < levels; j++)
        box(
          k * (w / 2 + 0.06),
          (j + 0.5) * 3.55,
          -d / 2,
          0.18,
          3.55,
          d,
          hostel ? 0xc7d5e0 : [rose, cream, slate][j % 3],
        )
      if (hostel && k === -1)
        frame(-w / 2 - 0.16, -d / 2, -pi / 2, () => {
          for (let j = 0; j < levels; j++)
            for (let i = 0; i < 6; i++) {
              const x = ((i - 2.5) * d) / 6,
                y = (j + 0.5) * 3.55,
                h = i < 4 ? 1.36 : 0.47
              box(x, y, 0.052, 1.28, h, 0.094, 0x394752, null, undefined, 0, 'room')
              box(x, y - h / 2, 0.15, 1.41, 0.09, 0.32, white)
            }
        })
    }
  }
  function reception() {
    ground(0, -5, 14, 15, '#e1c69c', 0.08, 'pave')
    box(0, 3.5, -10, 14, 7, 0.55, 0x9e5c30)
    solid(0, -10, 14, 0.5, 7)
    for (let k of [-1, 1])
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 18; j++)
          box(
            k * (3.7 + i * 0.39),
            j * 0.38 + 0.4,
            -9.69,
            0.37,
            0.36,
            0.12,
            [0xd06531, 0xa5351d, 0xe8af44, 0x604133, 0x435860, 0xe6c394][Math.floor(random() * 6)],
          )
    sign('V I T', 0.65, 4.6, -9.66, 3, 1.5, null, '#ffefbe', 'Georgia')
    sign('B H O P A L', 0.65, 3.65, -9.66, 3, 0.5, null, '#ffefbe', 'Georgia')
    post(-1.77, 1, -7, 0.47, 1.8, cream)
    box(0, 0.73, -6, 7, 1.4, 1.5, 0xb79c7e)
    box(0, 1.46, -6, 7.5, 0.28, 1.86, white)
    solid(0, -6, 7.4, 1.8, 1.6)
    for (let i = -1; i <= 1; i++) box(i * 3.7, 6.9, -3, 1.8, 0.1, 1.1, white)
  }
  function academicOne() {
    const n = 6,
      H = 3.55 * n
    for (let k of [-1, 1]) {
      frame(k * 21.5, 2.83, -k * 0.18, () => {
        wing(31, n, 13)
        for (let j = 0; j < n; j++) {
          let x = k * 12.15
          box(x, j * 3.55 + 1.77, 0.69, 6.72, 3.55, 0.63, [rose, slate, cream][j % 3])
          for (let u = -1; u <= 1; u++) {
            box(x + u * 1.96, j * 3.55 + 1.91, 1.036, 1.15, 1.52, 0.11, 0x253141)
            box(x + u * 1.96, j * 3.55 + 1.91, 1.11, 0.06, 1.52, 0.06, 0xa4a5a0)
          }
        }
        for (let u of [8.75, 15.38]) box(k * u, H / 2, 0.67, 0.86, H + 0.4, 1.18, white)
        garden(0, 2, 28)
        for (let i = -12; i <= 12; i += 6) {
          post(i, 1.7, 2, 0.18, 2.5, 0x8b612c)
          box(i, 2.8, 2, 1.85, 2.9, 1.85, green, null, leaf)
        }
      })
      frame(k * 31, -21, (k * pi) / 2, () => wing(32, n, 9, 'stripe'))
    }
    frame(0, -33, pi, () => {
      wing(60, n, 9, 'stripe')
      // Faceted bend in the striped stairwell wall.
      const r = 7.4
      for (let i = 0; i <= 9; i++) {
        let a = ((i - 9) * pi) / 18
        frame(-22.6 + r * sin(a), -5.55 + r * cos(a), a, () => {
          for (let j = 0; j < 8; j++)
            box(0, 1.34 + j * 2.69, 0, 1.36, 2.69, 0.42, [rose, cream, slate, cream][j % 4])
          if (i % 3 === 0) box(0, 11, 0.29, 0.43, 22, 0.51, slate)
        })
      }
      for (let j = 0; j < 8; j++)
        box(-14, 1.34 + j * 2.69, 1.21, 17.6, 2.69, 1.72, [rose, cream, slate, cream][j % 4])
      for (let x = -22.6; x < -4; x += 4.3) box(x, 11, 2.2, 0.54, 22, 0.75, 0x7c8798)
      solid(-12, 1.24, 21, 2.48, 22)
      solid(12, 0.89, 28, 1.78, 22)
      solid(-3.4, 1, 3.7, 2.85, 24)
      box(-3.4, 12, 1, 3.7, 24, 2.85, slate)
      for (let x = -1; x <= 30; x += 3.1) box(x, 10.9, 0.91, 0.93, 21.8, 1.66, cream)
      garden(-13, 3.7, 21)
      garden(15, 3, 24)
      for (let i = 6; i < 29; i += 6) tree(i, 4.3, 0.91)
    })
    ground(0, 7, 79, 19, '#c9b89e', 0.054, 'pave')
    solid(0, -5, 13, 12, H + 1, 7)
    box(0, (H + 8) / 2, -5, 13, H - 6, 12, white)
    box(0, (H + 7) / 2, 1.15, 10, H - 7, 0.4, 0x0d1927)
    for (let j = 1; j <= 4; j++) box(0, 7 + j * 2.75, 1.4, 10, 0.1, 0.18, 0x42596c)
    for (let k of [-1, 1]) {
      box(k * 5.73, H / 2, 1.55, 1.46, H + 1.4, 1.1, white)
      solid(k * 5.73, 1.55, 1.46, 1, H + 0.7)
      box(k * 1.63, (H + 7) / 2, 1.53, 0.44, H - 7, 0.6, white)
      box(k * 4.5, 3.5, 7.8, 1.04, 7, 1.04, white)
      solid(k * 4.5, 7.8, 0.78, 0.78, 7)
    }
    solid(0, 4, 14, 10, 7.31, 6.69)
    box(0, 7, 4, 14, 0.62, 10, white)
    box(0, H + 0.72, -4, 14, 0.48, 13, white)

    {
      for (let k of [-1, 1]) {
        frame(k * 33, 22, 0.12 * k, () => {
          for (let i = -4; i <= 4; i += 2) {
            box(i, 0.51, 0, 0.76, 0.75, 1.95, ink)
            box(i, 0.91, 0.24, 0.8, 0.23, 1.1, 0x503e33)
            for (let j of [-1, 1]) {
              box(i, 0.36, j * 0.86, 0.33, 0.68, 0.69, 0x273047, null, leaf)
              post(i + j * 0.29, 1.18, 0.68, 0.07, 0.52, ink)
            }
            box(i, 1.4, 0.68, 0.95, 0.09, 0.1, ink)
          }
        })
        for (let j = 0; j < 5; j++) tree(k * (39 + random() * 2), j * 4 + 6, 0.9 + random() * 0.48)
      }
      for (let i = -2; i <= 2; i++) {
        let color = [0x455270, 0xe7e5e2, 0xc8d3d4, 0xc84232, 0xf4f3f2][i + 2]
        frame(-47, 26 + 4 * i, -1.4, () => {
          box(0, 0.87, 0, 2.5, 1.05, 5, color)
          box(0, 1.72, -0.2, 2.3, 0.85, 2.98, 0x293846)
          box(0, 2.18, -0.2, 2.34, 0.16, 3.08, color)
          for (let k of [-1, 1]) {
            box(0.8 * k, 1, 2.53, 0.57, 0.34, 0.1, white)
            box(1.14 * k, 1.72, 0, 0.14, 0.85, 0.17, color)
            for (let l of [-1, 1]) box(k * 1.22, 0.5, 1.57 * l, 0.44, 1.12, 1.15, 0x22272e, null, leaf)
          }
        })
      }

      for (let x of [-3, 0, 3]) post(x, H + 1.5, 1, 0.11, 1.5, ink)
      sign('V I T', 0, H + 2.48, 1.2, 10, 3.9, null, '#fffdfa', 'Georgia')
      reception()
    }
    sign('ACADEMIC BLOCK 1', 0, 7.04, 9.03, 8, 0.62, '#fdf3db', '#253855')
  }
  at(139, 215, -2.9, () => academicOne())
  at(ab2Site.x, ab2Site.z, ab2Site.angle, () => {
    buildAB2Field({ frame, box, solid, sign })
    // Paved approaches through the two recessed rear corners.
    const roadCenter = (rearRoadEnd[1] - ab2Site.z) * scale
    const pavement = roadCenter - 4.5
    for (const [x, start] of [[-32, 62], [30.5, 54]])
      ground(x, -(start+pavement)/2, 5, pavement-start, '#c9b89e', .065, 'walk')
    for (let i=-2; i<=2; i++)
      box(-32, .058, -roadCenter+i*.91, 4.6, .012, .42, 0xf3f0dc)
    ground(0, pavementDepth / 2, 79, pavementDepth, '#c9b89e', 0.054, 'pave')
    ground(entryOffset, pavementDepth / 2, 10, pavementDepth, '#bfbaa2', 0.066, 'brick')
  })

  for (let i = 0; i < 9; i++) {
    at(93 + i * 6, 336 - i * 0.86, 0, () => tree(0, 0, 0.83 + random() * 0.38))
  }
  buildCafes({ at, box, post, solid, ground, table, sign, cube })
  function modern(w, h, d) {
    solid(0, 0, w, d, h + 0.185)
    box(0, h / 2, 0, w, h, d, 0x99b1c4)
    box(0, h, 0, w + 0.65, 0.37, d + 0.65, white)
    for (let j = 0; j < 4; j++)
      frame(0, 0, (j * pi) / 2, () => {
        let a = j % 2 ? d : w,
          b = j % 2 ? w : d
        box(0, h / 2, b / 2, a, h, 0.2, glass)
        for (let i = -a / 2; i <= a / 2; i += 1.5) box(i, h / 2, b / 2 + 0.12, 0.08, h, 0.11, 0x8baab3)
        for (let i = 0; i < h; i += 1.8) box(0, i, b / 2 + 0.12, a, 0.1, 0.1, 0x6991a3)
        for (let k of [-1, 1]) box(k * (a / 2 - 1.2), h / 2, b / 2 + 0.18, 2.45, h, 0.35, white)
      })
  }
  at(21, 222, 1.36, () => {
    modern(12, 13, 28)
    sign('ARCHITECTURE', 0, 3, 14.49, 10, 1)
  })
  at(10, 154, 1.62, () => {
    ground(0, 0, 65, 63, '#c7c8be', 0.019, 'pave')
    for (let k of [-1, 1]) {
      frame(k * 18, 0, 0, () => modern(22, 13, 15))
      if (k === -1) frame(0, k * 17, 0, () => modern(16, 13, 18))
      box(k * 6.85, 6.25, 0, 0.3, 12.5, 13, k === 1 ? 0x10763a : 0x185ea3)
      for (let z of [-6, 5]) post(k * 5.7, 5, z, 0.5, 10, white)
    }
    solid(0, 0, 15, 14, 10.3, 9.7)
    box(0, 10, 0, 15, 0.6, 14, white)
    solid(0, 0, 15, 4, 5.465, 5.135)
    box(0, 5.3, 0, 15, 0.33, 4, white)
    for (let x = -6; x <= 6; x += 1.5) {
      post(x, 6, 2, 0.08, 1.4, ink)
      box(x, 6, 2, 1.9, 0.08, 0.1, ink, null, cube, 0.7)
    }
    box(0, 6.7, 2, 14, 0.1, 0.12, ink)
    sign('LAB COMPLEX', 0, 10, 7.36, 11, 1.6)
  })

  function shortWalk(x, z, n) {
    frame(x, z + n * 2.5, 0, () => shelter({ box, cube, solid }, n * 5))
  }
  at(18, 413, 0.04, () => {
    for (let i = -43; i < 54; i += 9) tree(7, i, 1.15)
  })
  at(19, 521, 0.04, () => {
    for (let k of [-1, 1]) {
      box(8, 0.05, 5 + k * 14, 26, 0.1, 3, 0x7eabbd)
      box(6, 1, 5 + k * 14, 0.28, 0.28, 24, 0xb63a2c)
      for (let i = -5; i < 17; i += 3) post(6, 0.59, 5 + k * 14 + i, 0.12, 1, 0x963c2d)
    }
    for (let i = 0; i < 5; i++) tree(12, -14 + i * 7, 1.3)
  })
  at(-12, 419, pi / 2, () => {
    for (let k of [-1, 1]) {
      if (k === -1) {
        frame(k * 18, -5, 0, () => modern(15, 8, 33))
        box(k * 18, 4, 11.9, 15, 8, 0.6, 0xedeada)
      }
      hedge(k * 9, 0, 1, 23)
    }
    frame(0, -18, 0, () => modern(23, 8, 9))
    box(0, 4, -13.16, 22, 8, 0.62, white)
    sign('MULTIPURPOSE HALL', 0, 5, -12.8, 12, 1)

    frame(18, -3, 0, () => {
      ground(0, 0, 17, 32, '#ceb086', 0.104, 'parquet')
      for (let k of [-1, 1]) {
        box(k * 8.5, 5, 0, 0.5, 10, 32, cream)
        solid(k * 8.5, 0, 0.5, 32, 10)
        for (let i = -14; i <= 14; i += 4) box(k * 8.2, 2.2, i, 0.3, 3.6, 2.4, glass)
        if (k === 1) {
          for (let u of [-1, 1]) {
            box(5.5 * u, 5, 16, 6, 10, 0.4, white)
            solid(5.5 * u, 16, 6, 0.4, 10)
          }
          box(0, 7.5, 16, 5, 5, 0.4, white)
        } else {
          box(0, 5, -16, 17, 10, 0.4, white)
          solid(0, -16, 17, 0.4, 10)
        }
        box(0, 3.4, k * 13, 0.15, 1.8, 0.17, ink)
        box(0, 3.6, k * 13, 2, 1.35, 0.15, white)
        box(0, 3.1, k * 12.4, 0.8, 0.1, 0.8, rose)
        box(0, 3.6, k * 13.12, 2.2, 1.55, 0.1, ink)
        box(0, 0.126, k * 12, 13, 0.02, 0.1, white)
        box(k * 6.5, 0.126, 0, 0.1, 0.02, 24, white)
        post(k * 6, 1.6, 0, 0.2, 3.2, 0xb23f2a)
      }
      for (let k of [-1, 1]) {
        box(k * 6, 0.39, 0, 0.97, 0.59, 1.27, ink)
        for (let j of [-1, 1]) box(k * 6, 0.19, j * 0.57, 0.81, 0.19, 0.2, slate)
        for (let i = -14; i < 15; i += 4)
          for (let j of [-1, 1]) box(k * 7.97, 2.32, i + j * 0.86, 0.17, 3.89, 0.97, 0x242431)
        for (let j of [3, 8.9]) box(0, 0.14, k * j, 13, 0.026, 0.068, 0xffcd44)
        for (let i = -1; i <= 1; i++) box(i * 0.68, 6.62, k * 13, 0.08, 5.62, 0.08, 0xedb324)
      }
      for (let j = -15; j <= 15; j += 3)
        for (let i = -8; i <= 8; i++)
          box(i, 9.01, j, 1.48, 0.066, 0.088, ink, null, cube, i % 2 ? 0.82 : -0.82)
      for (let j = -15; j <= 15; j += 3) box(0, 8.48, j, 17, 0.12, 0.13, ink)
      solid(0, 0, 18, 33, 10.15, 9.85)
      box(0, 10, 0, 18, 0.3, 33, white)
      for (let i = -15; i <= 15; i += 3) {
        box(0, 9.5, i, 17, 0.22, 0.22, ink)
        box(0, 9.1, i, 4, 0.14, 0.34, white)
      }
      for (let i = 0; i <= 10; i++) box(0, 1.36 + 0.14 * i, 0, 12, 0.013, 0.018, ink)
      for (let i = -6; i <= 6; i += 0.4) box(i, 2.05, 0, 0.03, 1.4, 0.04, ink)
      box(0, 2.8, 0, 12, 0.13, 0.08, white)
    })
    tree(0.1, -3.8, 1.64)
    for (let k of [-1, 1]) {
      box(k * 9.43, 4.15, -0.7, 0.25, 8.3, 24, white)
      box(k * 9.26, 3.98, -0.7, 0.12, 0.92, 23, 0x263335)
      for (let i = -11; i <= 10; i += 2) box(k * 9.17, 4, i, 0.11, 1, 0.08, white)
    }
    ground(0, 2, 18, 26, '#98b96a', 0.082)
    hedge(0, -10, 18, 1)
    for (let k of [-1, 1]) tree(k * 5, -6, 1.15)
    // Sculpture on the garden plinth
    frame(0, 6, -0.32, () => {
      let brass = 0xd99717,
        light = 0xffd34f
      box(0, 0.85, 0, 4.25, 1.65, 2.18, white)
      box(0, 1.69, 0, 4.75, 0.28, 2.6, white)
      box(0, 1.9, 0, 4, 0.22, 1.63, gold)
      solid(0, 0, 4.4, 2.5, 4.6)
      box(-0.17, 3.03, 0, 3.06, 1.13, 1.04, gold, null, leaf)
      for (let k of [-1, 1]) {
        for (let i of [-1, 1]) {
          box(i * 1.03, 2.56, k * 0.36, 0.32, 1.15, 0.37, gold, null, cube, i * 0.12)
          box(i * 1.03 + 0.16, 2.1, k * 0.36, 0.58, 0.18, 0.4, light)
        }
        for (let j = 0; j < 9; j++)
          box(
            -0.42,
            3.34 + j * 0.15,
            k * (0.44 + j * 0.05),
            2.25 + 0.07 * j,
            0.23,
            0.23,
            j % 2 ? gold : light,
            null,
            cube,
            0.18 - j * 0.117,
          )
      }
      box(1.04, 3.48, 0, 1.5, 1.58, 1.47, brass, null, leaf)
      frame(1.4, 0.25, -0.63, () => {
        box(0, 3.59, 0, 1.08, 1.02, 1.1, light, null, leaf)
        for (let i of [-1, 1]) {
          box(i * 0.39, 4, 0, 0.26, 0.33, 0.18, gold)
          box(i * 0.23, 3.7, 0.46, 0.105, 0.08, 0.09, ink)
        }
        box(0, 3.43, 0.5, 0.58, 0.4, 0.35, gold)
        box(0, 3.57, 0.7, 0.22, 0.11, 0.1, 0x653b14)
      })
      for (let i = 0; i < 15; i++)
        box(-1.46 - i * 0.083, 3.07 + 0.32 * sin(i * 0.34), 0, 0.2, 0.14, 0.16, gold)
      box(-2.68, 2.7, 0, 0.26, 0.42, 0.24, brass, null, leaf)
    })
  })
  at(47, 52, 0.09, () => {
    shortWalk(7, -18, 9)
    for (let i = 0; i < 8; i++) tree(-16, i * 7 - 21, 1.2)
    frame(-8, 0, pi, () => {
      for (let k of [-1, 1]) post(k * 1.7, 2.4, 0, 0.099, 4.84, ink)
      ;[
        'MULTIPURPOSE HALL',
        'ACADEMIC BLOCK',
        'ARCHITECTURE',
        'LABORATORY BLOCK',
        'FOOD COURT',
        'SITE OFFICE',
        'SURVEILLANCE BLOCK',
        'CHANCELLOR’S RESIDENCE',
        'GIRLS’ HOSTEL',
        'BOYS’ HOSTEL',
        'STAFF QUARTERS',
      ].forEach((s, i) => {
        box(0, 4.68 - i * 0.38, 0, 5.24, 0.33, 0.09, 0x363330)
        sign(s + '     ›', 0, 4.68 - i * 0.38, 0.06, 4.92, 0.34, '#403c35', '#ffefbd', 'Georgia')
      })
      for (let k of [-1, 1]) post(5 + 1.6 * k, 1.48, 0, 0.075, 3, white)
      box(5, 2.22, 0, 3.84, 3.26, 0.13, 0x152965)
      sign('VIT BHOPAL UNIVERSITY', 5, 3.28, 0.1, 3.74, 0.42, null, 'white')
      sign('TECHNOLOGY  &  SCIENCE', 5, 2.72, 0.1, 3.62, 0.37, null, '#ffe875')
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 3; j++) box(3.6 + i * 0.56, 1.48 + 0.3 * j, 0.1, 0.44, 0.22, 0.04, white)
      box(3.9, 3.66, 0.1, 1.66, 0.18, 0.02, 0xbd372c, null, cube, -0.15)
      box(0, 0.81, -3, 24, 0.17, 0.17, 0xb33b31)
    })
  })

  // The plaza runs from the pitch to the field-side pavement.
  at(ab2Site.x, ab2Site.z, ab2Site.angle, () => ground(0, 25.7, 86, 23.6, '#caba9d', 0.051, 'pave'))
  frame(paths.stairTurn[0], paths.stairTurn[1], 0, () => ground(7, 0, 14, 4.45, '#c9b89e', 0.054, 'walk'))
  at(987, 692, -0.08, () => {
    // The hostel garden ends at the sidewalk beside the jogging track.
    ground(0, 9, 35, 15, '#c8b295', 0.078, 'pave')
    garden(0, 8, 26)
  })
  at(1033, 791, pi - 0.05, () => {
    ground(0, 19, 39, 31, '#89ac54', 0.034)
    post(-2, 0.077, 19, 7.8, 0.1, 0x9e7d72)
    post(-2, 0.135, 19, 6.9, 0.06, 0x577f7e)
    for (let i = 0; i < 74; i++) {
      let a = i * 0.105,
        r = 5.05 + sin(a * 2 + 0.2)
      for (let j = 0; j < 7; j++)
        box(
          -2 + (r + random()) * cos(a),
          0.124,
          19 + (r + random()) * sin(a),
          0.33,
          0.24,
          0.29,
          random() > 0.52 ? 0xbd7e86 : 0xe7bfa9,
          null,
          leaf,
        )
    }
    ground(14, 20, 12, 22, '#418979', 0.053)
    for (let j = 0; j <= 22; j++) {
      box(7.96, 1.69, 9 + j, 0.051, 3.33, 0.051, 0x14685b)
      box(7.96, 0.14 + j * 0.14, 20, 0.024, 0.021, 22, 0x14685b)
    }
    for (let k of [-1, 1]) {
      box(14, 0.086, 20 + k * 9, 10, 0.026, 0.08, white)
      box(14 + k * 5, 0.086, 20, 0.08, 0.026, 18, white)
      post(14, 1.74, 20 + k * 9, 0.14, 3.46, ink)
      box(14, 3.45, 20 + k * 9, 1.75, 1.04, 0.12, white)
    }
    for (let i = 0; i < 3; i++) {
      frame(-18, 10 + i * 6, pi / 2, () => {
        box(0, 2, -4, 6, 4, 8, 0xa9917c)
        solid(0, -4, 6, 8, 4.82)
        box(0, 4.7, -4, 6.6, 0.24, 9, 0x655751, null, cube, 0.28)
        box(0, 1.82, 0.1, 4.72, 3.47, 0.1, ink)
      })
    }
    garden(-9, 13, 6)
    tree(-11, 11, 0.65)
  })
  function dorm(num, x, z, w, n = 7, a = -0.05, style = 'hostel') {
    at(x, z, a, () => {
      wing(w, n, 12, style)
      solid(0, 2, 12, 5, 4.25, 3.75)
      box(0, 4, 2, 12, 0.5, 5, 0xdfded6)
      for (let k of [-1, 1]) {
        post(k * 5, 2, 4, 0.32, 4, slate)
        garden(k * 9, 3, 5)
      }
      box(0, 1.8, 0.5, 7, 3.55, 0.33, ink)
      sign('BLOCK-' + num, 0, 4.1, 4.53, 9, 0.9, '#d8d9d3', '#212536')
    })
  }
  // G1 now has a separate model. Preserve the random sequence of the old
  // two facades (14 bays, 6 levels) and the two 12-flower planters.
  for (let i = 0; i < 2 * 14 * 6 + 2 * 12 * 2; i++) random()
  for (let i = 0; i < 2 * 23 * 6 + 2 * 12 * 2; i++) random()
  buildG2({ at, frame, box, solid, hedge })
  dorm(1, block1Site.x, block1Site.z, 84, 7, block1Site.angle, 'pixel')
  for (const site of hostelSites) {
    // Retain the random draws of the replaced seven-storey facades and gardens.
    for (let i = 0; i < 2 * 11 * 7 + 2 * 12 * 2; i++) random()
    buildBoysHostel({ at, frame, box, solid, ground, hedge }, site)
  }
  dorm(4, 895, 774, 38)
  // Preserve the seeded window and planter choices for the other blocks.
  for (let i = 0; i < 2 * 11 * 8 + 2 * 12 * 2; i++) random()
  buildBoysHostel({ at, frame, box, solid, ground, hedge })
  dorm(6, 1033, 870, 41)
  dorm(7, 961, 788, 37)
  dorm(8, 900, 869, 50)
  // Preserve the seeded sequence of the former ground texture.
  for (let i = 0; i < 4800 * 5; i++) random()
  at(383, 664, 0.02, () => {
    ground(0, 0, 137, 105, '#b0906a', 0.01, 'earth')
    ground(0, 0, 4, 22, '#cfb182', 0.02)
    for (let k of [-1, 1]) {
      for (let i = -1; i <= 1; i++) post(i * 0.22, 0.54, 10 * k, 0.09, 1, white)
      box(0, 1.05, k * 10, 0.58, 0.08, 0.1, white)
    }
  })
  buildFootballGround({ frame, box, solid, ground, post, cube })
  buildHostelBoundary({ frame, box, solid, ground, sign, rotor })
  at(109, 627, -0.2, () => {
    for (let i = 0; i < 6; i++) {
      box(0, i * 0.34, 7 + i, 28, 0.46, 1.1, 0xc58b65)
      solid(0, 7 + i, 28, 1.1, i * 0.34 + 0.23)
    }
    solid(0, -4, 24, 12, 2)
    box(0, 1, -4, 24, 2, 12, cream)
    solid(0, -10, 24, 0.6, 8)
    box(0, 4, -10, 24, 8, 0.6, rose)
    sign('VIT BHOPAL', 0, 5, -9.6, 14, 2, null)
  })

  // The central forecourt stays open between the parked vehicles.
  at(136, 565, -0.1, () => {
    box(0, 5, -4, 27, 10, 12, 0xf5eed5)
    solid(0, -4, 27, 12, 10.145)
    for (let j = 0; j < 3; j++) {
      box(0, j * 3.34 + 3.3, -4, 28, 0.33, 13.7, white)
      for (let i = -4; i <= 4; i++) {
        box(i * 2.88, j * 3.34 + 1.72, 2.04, 1.82, 1.99, 0.16, glass)
        box(i * 2.88, j * 3.34 + 1.72, 2.19, 0.08, 1.99, 0.1, white)
      }
    }
    ground(0, 13, 19, 10, '#bfafa1', 0.063, 'brick')
    for (let k of [-1, 1]) {
      box(k * 14, 1.39, 10, 20, 2.78, 0.58, white)
      solid(k * 14, 10, 20, 0.58, 2.78)
      box(k * 4, 1.63, 10, 0.79, 3.26, 0.9, white)
      for (let i = 0; i < 5; i++) tree(k * (6 + i * 4), 7, 1.15 + random() * 0.5)
    }
    for (let j = 0; j < 19; j++) box(0, 0.16 + j * 0.135, 10, 8, 0.099, 0.16, 0x485561)
    solid(0, 10, 8, 0.3, 2.64)
    box(-7, 1.83, 11, 3, 3.66, 2.7, white)
    solid(-7, 11, 3, 2.7, 3.79)
    box(-7, 2.31, 12.4, 2.6, 1.62, 0.15, glass)
    box(-7, 3.67, 11, 3.7, 0.24, 3.5, 0xdadbd5)
  })
  at(19, 521, 0.04, () => {
    box(6, 0.93, 0, 0.24, 0.24, 68, 0xc83e29)
    for (let i = -31; i < 32; i += 4) post(6, 0.5, i, 0.14, 0.99, 0xb12813)
    for (let k of [-1, 1]) {
      post(-5, 0.68, 2 + k * 0.41, 0.75, 1.32, k === 1 ? 0x327cd2 : 0x3a9147)
      post(-5, 1.36, 2 + k * 0.41, 0.79, 0.13, ink)
    }
  })
}
