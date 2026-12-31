// The central walk follows the map arrival bearing toward AB1.
export function forecourt({
  at,
  frame,
  ground,
  tree,
  box,
  post,
  solid,
  sign,
  leaf,
  random,
  seat,
  world,
  streetLamps,
}) {
  at(103, 145, -2.665, () => {
    ground(0, -14, 20, 42, '#d7c7ae', 0.019, 'pave')
    ground(0, -14, 8.4, 42, '#ceb095', 0.033, 'brick')
    for (const k of [-1, 1]) {
      ground(k * 4.48, -14, 0.46, 42, '#615959', 0.036, 'pave')
      ground(k * 11.8, -13, 9, 40, '#97b565', 0.027)
      for (const z of [-3, -15, -27]) {
        frame(8.45 * k, z, 0, () => {
          box(0, 0.19, 0, 2.65, 0.35, 7.8, 0x987465)
          box(0, 0.39, 0, 2.78, 0.12, 7.94, 0xf1dcc2)
          solid(0, 0, 2.74, 7.9, 0.45)
          box(0, 0.48, 0, 2.45, 0.14, 7.6, 0x594336)
          tree(0.34 * k, 0, 1.29)
          solid(0.34 * k, 0, 0.5, 0.5, 4.9)
          for (let j = 0; j < 32; j++) {
            const x = ((j % 3) - 1) * 0.77,
              d = (j / 3 - 5.25) * 0.67
            box(x, 0.67, d, 0.92, 0.52 + random() * 0.37, 1.19, j % 2 ? 0x57863d : 0x356644, null, leaf)
            box(
              x + 0.18,
              0.99 + random() * 0.14,
              d,
              0.23,
              0.21,
              0.29,
              j % 3 ? 0xef6d5b : 0xffc64d,
              null,
              leaf,
            )
          }
        })
        frame(5.75 * k, z - 2.9, 0, () => {
          post(0, 0.24, 0, 0.39, 0.48, 0x273449)
          post(0, 2.92, 0, 0.145, 5.85, 0x35445a)
          box(0, 5.83, 0, 0.9, 0.13, 0.9, 0x263447)
          box(0, 5.5, 0, 0.53, 0.57, 0.53, 0xfff1b6)
          streetLamps?.push([...world(0, 0), 5.5])
          box(0, 5.19, 0, 0.63, 0.1, 0.63, 0x263447)
          solid(0, 0, 0.2, 0.2, 5.91)
          if (z !== -3) {
            box(k * 0.71, 4.99, 0, 1.6, 0.065, 0.075, 0x293950)
            const blue = z === -15
            box(k * 0.83, 3.71, 0, 1.28, 2.48, 0.045, blue ? 0x153967 : 0xaf442d)
            sign('VIT', k * 0.83, 4.08, 0.035, 1.12, 0.54, null, '#fff5d9', 'Georgia')
            sign('BHOPAL', k * 0.83, 3.62, 0.035, 1.09, 0.235, null)
            for (const y of [2.64, 2.77]) box(k * 0.83, y, 0.03, 1.28, 0.06, 0.022, 0xffc85b)
          }
        })
      }
      for (const z of [-9, -21]) {
        frame(6.75 * k, z, (-k * Math.PI) / 2, () => {
          for (let j = 0; j < 5; j++) box(0, 0.69, 0.36 - 0.18 * j, 3.5, 0.108, 0.151, 0xb47040)
          for (let j = 0; j < 3; j++) box(0, 0.98 + j * 0.19, -0.43, 3.5, 0.15, 0.12, 0x9e5c30)
          for (const u of [-1.36, 1.36]) {
            box(u, 0.71, -0.44, 0.13, 1.39, 0.12, 0x273446)
            box(u, 0.33, 0.31, 0.13, 0.66, 0.12, 0x273446)
          }
          solid(0, 0, 3.5, 0.91, 1.41)
          for (const u of [-0.94, 0, 0.94]) seat?.(u, 0.1, 0.64)
        })
      }
    }
  })
}
