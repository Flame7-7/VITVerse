import { wornPitch } from './football.js'
import { buildMountain } from './mountain.js'
import { center, start } from './trek.js'
import { spawnBoards } from './spawnBoards.js'
import { cafeSite } from './cafes.js'
import { checkpoints, entryOffset, scale, ab2Site, block1Site, football, track, frontRoadZ } from './campusLayout.js'
import { buildTrack } from './track.js'
import { boysSite, hostelSites } from './boysHostel.js'
import { buildPonds } from './ponds.js'
import { redShed } from './redShed.js'
import { buildMayuri, messSite } from './mayuri.js'
import { buildGirlsHostel, g1Site, onG1Frontage } from './girlsHostel.js'
import { addTiledFloor, liftSteel } from './finishes.js'
import { forecourt } from './forecourt.js'
import * as T from 'three'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import { special, dining, approach, buildSatelliteCampus } from './satelliteCampus.js'
import { buildCampus } from './buildCampus.js'
import { createInteriors } from './createInteriors.js'
import { daylightCycle } from './daylight.js'
export function createWorld() {
  const streetLamps = []
  const outdoorSeats = [],
    wetSpots = []
  function seat(x, z, y, label = 'Bench', exit = 1.25) {
    const [u, v] = world(x, z),
      a = angle + Math.PI
    outdoorSeats.push({ x: u, z: v, y, a, label, exit })
  }
  const mobile = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 500
  let resolution = 1,
    frameStart = 0,
    frames = 0
  function pixelRatio() {
    const pixelBudget = mobile ? 1050000 : 3300000
    return (
      Math.min(devicePixelRatio, mobile ? 1.4 : 1.6, Math.sqrt(pixelBudget / (innerWidth * innerHeight))) *
      resolution
    )
  }
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(59, 1, 0.1, 380),
    r = new T.WebGLRenderer({ antialias: !mobile })
  document.body.append(r.domElement)
  window.onresize = () => {
    cam.aspect = innerWidth / innerHeight
    cam.updateProjectionMatrix()
    r.setPixelRatio(pixelRatio())
    r.setSize(innerWidth, innerHeight)
  }
  window.onresize()
  scene.background = new T.Color(0xaeddfc)
  scene.fog = new T.FogExp2(0xd1e6ee, 0.0054)

  const sky = document.createElement('canvas')
  sky.width = 2
  sky.height = 512
  const skyCtx = sky.getContext('2d'),
    blue = skyCtx.createLinearGradient(0, 0, 0, 512)
  blue.addColorStop(0, '#2777ca')
  blue.addColorStop(0.43, '#90d1fc')
  blue.addColorStop(0.68, '#deeff9')
  blue.addColorStop(1, '#f3e7ce')
  skyCtx.fillStyle = blue
  skyCtx.fillRect(0, 0, 2, 512)
  scene.background = new T.CanvasTexture(sky)
  scene.background.colorSpace = T.SRGBColorSpace
  scene.add(new T.HemisphereLight(0xe1eeff, 0xffd7ad, 1.35))
  const sun = new T.DirectionalLight(0xffe2bc, 2.65)
  scene.add(sun, sun.target)
  const fill = new T.DirectionalLight(0xffefda, 0.85)
  fill.position.set(3, 6, 4)
  scene.add(fill)
  r.shadowMap.enabled = true
  r.shadowMap.type = T.PCFSoftShadowMap
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(mobile ? 1024 : 2048)
  Object.assign(sun.shadow.camera, { left: -64, right: 64, top: 64, bottom: -64, near: 0.5, far: 310 })
  sun.shadow.normalBias = 0.031
  sun.shadow.bias = -0.00015
  r.shadowMap.autoUpdate = false
  const cube = new T.BoxGeometry(),
    leaf = new T.IcosahedronGeometry(0.54, 1),
    pole = new T.CylinderGeometry(0.5, 0.5, 1, 12),
    parts = new Map(),
    dummy = new T.Object3D(),
    walls = [],
    tables = []
  const routes = []
  let seed = 7180
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const pi = Math.PI,
    sin = Math.sin,
    cos = Math.cos,
    cream = 0xffe4b2,
    white = 0xfff9ea,
    slate = 0x98a0ac,
    rose = 0xd38b72,
    ink = 0x223042,
    glass = 0x264661,
    gold = 0xf7b226,
    green = 0x57883c
  const textures = {}
  function surface(name) {
    if (!textures[name]) {
      let m = new T.TextureLoader().load(name + '.jpg')
      m.wrapS = m.wrapT = T.RepeatWrapping
      m.colorSpace = T.SRGBColorSpace
      m.anisotropy = 4
      textures[name] = m
    }
    return textures[name]
  }
  function radial(color) {
    let a = document.createElement('canvas')
    a.width = a.height = 128
    let c = a.getContext('2d'),
      g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, color)
    g.addColorStop(0.34, color + '88')
    g.addColorStop(1, color + '00')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
    return new T.CanvasTexture(a)
  }
  const shade = radial('#000000'),
    glow = radial('#ffffff')
  let env,
    night = false
  new RGBELoader().load('kloofendal_48d_partly_cloudy_puresky.hdr', (m) => {
    m.mapping = T.EquirectangularReflectionMapping
    env = m
    scene.environment = m
    scene.backgroundIntensity = 0.65
  })
  const canopy = new T.PlaneGeometry(1, 1)
  const leafCanvas = document.createElement('canvas')
  leafCanvas.width = leafCanvas.height = 512
  const branch = leafCanvas.getContext('2d')
  for (let i = 0; i < 2800; i++) {
    let a = random() * pi * 2,
      rad = Math.sqrt(random()) * (188 + 25 * sin(a * 5) + 15 * cos(a * 9))
    let x = 256 + rad * cos(a),
      y = 256 + rad * sin(a)
    let l = 31 + random() * 31 + (256 - y) * 0.06
    branch.fillStyle = 'hsl(' + (78 + random() * 25) + ',43%,' + l + '%)'
    branch.beginPath()
    branch.ellipse(x, y, 5 + random() * 12, 4 + random() * 5, random() * pi, 0, pi * 2)
    branch.fill()
  }
  const foliage = new T.CanvasTexture(leafCanvas)
  foliage.colorSpace = T.SRGBColorSpace
  const materials = new Map(),
    vegetation = []
  function materialFor(type) {
    if (!materials.has(type)) materials.set(type, createMaterial(type))
    return materials.get(type)
  }
  function createMaterial(type) {
    if (type === 'walkConcrete') {
      // Short broom marks run across each poured slab.
      const tile = document.createElement('canvas')
      tile.width = 512
      tile.height = 288
      const ctx = tile.getContext('2d')
      ctx.fillStyle = '#f6f6f6'
      ctx.fillRect(0, 0, 512, 288)
      for (let i = 0; i < 2400; i++) {
        ctx.fillStyle = i % 3 ? '#5959590e' : '#ffffff59'
        ctx.fillRect(((i * 137.34) % 600) - 88, (i * 63.02) % 288, 5 + 71 * (0.5 + 0.5 * sin(i)), 1)
      }
      const slab = new T.CanvasTexture(tile)
      slab.colorSpace = T.SRGBColorSpace
      slab.anisotropy = 4
      return new T.MeshStandardMaterial({ map: slab, roughness: 0.94, envMapIntensity: 0.23 })
    }
    if (type === 'daylight') return new T.MeshBasicMaterial()
    if (type === 'stainless')
      return new T.MeshStandardMaterial({ metalness: 0.64, roughness: 0.32, envMapIntensity: 0.94 })
    if (type === 'steel') return liftSteel()
    if (type === 'paint') return new T.MeshLambertMaterial({ color: new T.Color(1.62, 1.84, 2.14) })
    if (type === 'stone')
      return new T.MeshStandardMaterial({
        map: surface('concrete_floor_02'),
        roughness: 0.27,
        metalness: 0.09,
        envMapIntensity: 0.45,
      })
    if (type === 'field' || type === 'fieldFoliage') {
      // Keep thin window openings legible from the far touchline. Blend
      // back to the regular campus haze before the camera's far plane.
      const m = type === 'fieldFoliage' ? createMaterial('leaf') : new T.MeshLambertMaterial()
      m.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader.replace(
          '#include <fog_vertex>',
          `
          #include <fog_vertex>
          #ifdef USE_FOG
            vFogDepth *= mix(0.39,1.,smoothstep(160.,320.,vFogDepth));
          #endif
        `,
        )
      }
      return m
    }
    if (type === 'leaf')
      return new T.MeshLambertMaterial({ map: foliage, alphaTest: 0.48, side: T.DoubleSide })
    if (type === 'glass' || type === 'litRoom')
      return new T.MeshStandardMaterial({ metalness: 0.42, roughness: 0.24, envMapIntensity: 1.65 })
    if (type === 'wood')
      return new T.MeshStandardMaterial({
        map: surface('wood_floor_deck'),
        roughness: 0.65,
        color: new T.Color(1.12, 1.72, 2.3),
      })
    if (type === 'road')
      return new T.MeshStandardMaterial({
        map: surface('asphalt_02'),
        bumpMap: mobile ? null : surface('asphalt_02'),
        bumpScale: 0.032,
        roughness: 0.94,
        color: new T.Color(4, 4, 4),
      })
    if (type === 'wall')
      return new T.MeshLambertMaterial({
        map: surface('plastered_wall_02'),
        color: new T.Color(1.6, 1.6, 1.6),
      })
    return new T.MeshLambertMaterial()
  }
  function makeTree(x, z, s) {
    post(x, 2.16 * s, z, 0.39 * s, 4.32 * s, 0x614637)
    for (let n = 0; n < 10; n++) {
      let a = n * 2.4,
        k = n < 7 ? 1.75 * s : 0.74 * s,
        h = (4.35 + random() * 1.6 + (n > 6 ? 1.3 : 0)) * s
      frame(x, z, a, () => {
        box(0.78 * s, 3.69 * s, 0, 0.17 * s, 3 * s, 0.17 * s, 0x5b4333, null, pole, -0.7)
        for (let j = 0; j < 3; j++)
          frame(k, 0, j * 1.047, () =>
            box(0, h, 0, 4.1 * s, 3.92 * s, 1, n < 7 ? 0xbac49e : 0xe1edbb, null, canopy, random() * 0.5),
          )
      })
    }
  }

  let ox = 0,
    oz = 0,
    angle = 0
  function world(x, z) {
    return [ox + x * cos(angle) + z * sin(angle), oz + z * cos(angle) - x * sin(angle)]
  }
  function frame(x, z, a, build) {
    let saved = [ox, oz, angle]
    ;[ox, oz] = world(x, z)
    angle += a
    build()
    ;[ox, oz, angle] = saved
  }
  function at(x, z, a, build) {
    frame(x * scale, z * scale, a, build)
  }
  function solid(x, z, w, d, top = 6, base = 0) {
    walls.push([...world(x, z), w / 2, d / 2, cos(angle), sin(angle), base, top])
  }
  function box(x, y, z, w, h, d, c, g, geo = cube, roll = 0, surfaceType) {
    if (g) {
      let m = new T.Mesh(cube, new T.MeshLambertMaterial({ color: c }))
      m.scale.set(w, h, d)
      m.position.set(x, y, z)
      g.add(m)
      return m
    }
    let type =
      surfaceType ??
      (geo === canopy
        ? 'leaf'
        : c === glass || c === 0x526476 || c === 0x243648
          ? 'glass'
          : c === 0x838277
            ? 'road'
            : [0x824934, 0xd99b5e, 0x9e5c30, 0xb47040, 0xac6738].includes(c)
              ? 'wood'
              : geo === cube && h > 1.6 && Math.max(w, d) > 1.8
                ? 'wall'
                : 'plain')
    let [u, v] = world(x, z),
      k = type + geo.id + ':' + Math.floor(u / 85) + ':' + Math.floor(v / 85)
    if (type === 'room') {
      type = Math.sin(u * 31 + y * 11 + v * 4) > -0.1 ? 'litRoom' : 'glass'
      k = type + ':' + k
    }
    if (!parts.has(k)) parts.set(k, { geo, type, list: [] })
    dummy.position.set(u, y, v)
    dummy.rotation.set(0, angle, roll, 'YXZ')
    dummy.scale.set(w, h, d)
    dummy.updateMatrix()
    parts.get(k).list.push([dummy.matrix.clone(), c])
  }
  function post(x, y, z, w, h, c, surfaceType) {
    box(x, y, z, w, h, w, c, null, pole, 0, surfaceType)
  }
  function sign(str, x, y, z, w, h, bg = '#172f4a', fg = 'white', font = 'Arial') {
    let a = document.createElement('canvas')
    a.width = ox > 1050 ? 384 : 768
    a.height = Math.round((a.width * h) / w)
    let c = a.getContext('2d')
    c.scale(a.width / 768, 1)
    if (bg) {
      c.fillStyle = bg
      c.fillRect(0, 0, 768, a.height)
    }
    c.font = 'bold ' + a.height * 0.77 + 'px ' + font
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = fg
    c.fillText(str, 384, a.height * 0.54, 720)
    let tex = new T.CanvasTexture(a)
    tex.colorSpace = T.SRGBColorSpace
    let m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: tex, transparent: !bg, alphaTest: 0.15 }),
    )
    let [u, v] = world(x, z)
    m.position.set(u, y, v)
    m.rotation.y = angle
    scene.add(m)
  }
  function ground(x, z, w, d, color, y = 0.01, mode = 'sand') {
    let t
    if (mode === 'brick') {
      let a = document.createElement('canvas')
      a.width = a.height = 256
      let c = a.getContext('2d')
      c.fillStyle = color
      c.fillRect(0, 0, 256, 256)
      for (let i = 0; i < 4800; i++) {
        c.fillStyle = random() > 0.5 ? '#ffffff1c' : '#36191012'
        c.fillRect(random() * 256, random() * 256, random() * 4, random() * 3)
      }
      if (mode === 'brick') {
        c.strokeStyle = '#5e4c3935'
        for (let j = 0; j < 16; j++)
          for (let i = -1; i < 8; i++) c.strokeRect(i * 32 + (j % 2) * 16, j * 16, 32, 16)
      }
      t = new T.CanvasTexture(a)
      t.wrapS = t.wrapT = T.RepeatWrapping
      t.repeat.set(w / 7, d / 7)
      t.colorSpace = T.SRGBColorSpace
      t.anisotropy = 4
    } else {
      // Keep the same seeded campus layout without painting unused canvases.
      for (let i = 0; i < 4800 * 5; i++) random()
    }
    let field = mode === 'earth' || ['#97b565', '#98b96a', '#89ac54', '#97ae57', '#c2af75'].includes(color),
      hall = ox > 1100 && mode !== 'cement',
      pavers = mode === 'brick'
    let tile = surface(
      mode === 'walk'
        ? 'floor_tiles_06'
        : field
          ? 'aerial_grass_rock'
          : hall
            ? 'floor_tiles_06'
            : 'concrete_floor_02',
    ).clone()
    tile.needsUpdate = true
    tile.repeat.set(w / (field ? 18 : 10), d / (field ? 18 : 10))
    tile.wrapS = tile.wrapT = T.RepeatWrapping
    let m = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshStandardMaterial({
        map: mode === 'parquet' ? surface('wood_floor_deck') : pavers ? t : tile,
        color: pavers
          ? 0xffffff
          : field
            ? new T.Color(color).multiplyScalar(1.68)
            : hall
              ? 0xffe0b4
              : new T.Color(color).multiplyScalar(1.3),
        roughness: hall ? 0.48 : 0.9,
        bumpMap: mobile || field || hall ? null : pavers ? t : tile,
        bumpScale: pavers ? 0.018 : 0.036,
        envMapIntensity: 0.29,
      }),
    )
    let [u, v] = world(x, z)
    m.rotation.order = 'YXZ'
    m.rotation.y = angle
    m.rotation.x = -pi / 2
    m.position.set(u, y, v)
    m.receiveShadow = true
    scene.add(m)
  }
  function tree(x, z, s = 1) {
    makeTree(x, z, s)
  }
  function hedge(x, z, w, d, h = 0.85) {
    box(x, h / 2, z, w, h, d, 0x427339)
    box(x, h, z, w + 0.04, 0.18, d + 0.03, 0x709b35)
  }
  function garden(x, z, w) {
    box(x, 0.11, z, w, 0.23, 2, 0xd3c8ad)
    hedge(x, z, w - 0.27, 1.7, 0.68)
    for (let i = 0; i < w; i += 0.45)
      box(
        x - w / 2 + i + 0.18,
        0.93,
        z + random() - 0.5,
        0.35,
        0.34,
        0.35,
        random() > 0.5 ? 0xf98151 : 0xffbbcc,
        null,
        leaf,
      )
  }

  function road(points, width = 8, trees = true, hostelRoute = false) {
    routes.push(points)
    for (let i = 1; i < points.length; i++) {
      let [a, b] = points[i - 1],
        [x, z] = points[i],
        len = Math.hypot(x - a, z - b) * scale
      const covered = hostelRoute && a >= 244

      at((a + x) / 2, (b + z) / 2, Math.atan2(x - a, z - b), () => {
        const approach = b === frontRoadZ && (z === frontRoadZ || x === 859)
        if (approach) {
          const slabs = Math.ceil(len / 4),
            span = len / slabs
          box(0, 0.016, 0, width, 0.045, len + 0.4, 0x91897e)
          for (let s = 0; s < slabs; s++)
            box(
              0,
              0.024,
              (s + 0.5) * span - len / 2,
              width,
              0.052,
              span - 0.018,
              0xa8a9a7,
              null,
              cube,
              0,
              'walkConcrete',
            )
          box(0, 0.051, 0, 0.018, 0.003, len, 0x958e84)
        } else box(0, 0.024, 0, width, 0.052, len + 0.4, 0x838277)
        for (let n = 0; n + 6 < len; n += 11)
          wetSpots.push([...world(Math.sin(n + len) * width * 0.24, n + 5 - len / 2), angle])
        for (let k of [-1, 1]) {
          box(k * (width / 2 + 1), 0.03, 0, 2, 0.08, len + 0.4, 0xd7c7ac)
          if (approach) {
            const start = Math.max(0, (k < 0 ? 463 : 448) - a * scale),
              end = Math.min(len, 581 - a * scale)
            const edge = k * (width / 2 + 0.71)
            box(k * (width / 2 + 1.58), 0.062, (start + end - len) / 2, 3.16, 0.058, end - start, 0x618040)
            for (let j = start + 0.4; j < end; j += 0.76) {
              if (k > 0 && a * scale + j > 577) continue
              const v = j - len / 2
              box(edge, 0.23, v, 0.77, 0.33, 0.81, 0x607b31)
              box(
                edge,
                0.4,
                v,
                0.95,
                0.49 + 0.11 * sin(j * 31),
                1.13,
                j % 3 < 1 ? 0x92a33c : 0xa8ac46,
                null,
                leaf,
              )
              if (j % 6 < 0.76) {
                box(edge + 1.18 * k, 0.45, v, 1.46, 0.98, 1.42, 0x38652d, null, leaf)
                for (let i = -1; i <= 1; i++)
                  box(edge + (1.1 + 0.22 * i) * k, 0.92, v + i * 0.23, 0.16, 0.15, 0.16, 0xd53528, null, leaf)
              }
            }
          }
          let n = Math.ceil(len / 1.6)
          for (let j = 0; j < n; j++) {
            if (approach && k > 0 && Math.abs(a * scale + ((j + 0.5) * len) / n - 549) < 2.5) continue
            box(
              (k * width) / 2,
              0.145,
              ((j + 0.5) * len) / n - len / 2,
              0.32,
              0.26,
              len / n,
              j % 2 ? 0xffbf23 : 0x292d34,
            )
          }
          if (trees && x !== 1086 && !(covered && k === -1))
            for (let j = 5; j < len - 2; j += 10) {
              const u = k * (width / 2 + 3.3),
                v = j - len / 2
              if ((hostelRoute && k === -1) || onG1Frontage(...world(u, v), scale)) {
                // The planted boundary and open gate replace the road's generic trees.
                // Advance the original size and ten clusters' height / rotation draws.
                for (let n = 0; n < 1 + 10 * 4; n++) random()
              } else tree(u, v, 0.82 + random() * 0.45)
            }
        }
        for (let j = 7; j < len; j += 22) {
          if (
            b === frontRoadZ &&
            z === frontRoadZ &&
            Math.abs(a * scale + j - (ab2Site.x * scale - entryOffset)) < 6
          )
            continue
          if (onG1Frontage(...world(width / 2 + 0.5, j - len / 2), scale)) continue
          if (approach) {
            const u = width / 2 + 0.53,
              v = j - len / 2
            post(u, 4, v, 0.135, 8, 0xb7bec1)
            post(u, 0.38, v, 0.235, 0.76, 0x8d9498)
            for (const k of [-1, 1]) {
              box(u + k * 0.96, 8.31, v, 2.1, 0.088, 0.095, 0xaab4bc, null, cube, k * 0.34)
              box(u + k * 1.91, 8.67, v, 0.69, 0.12, 0.29, ink, null, cube, k * 0.28)
              box(u + k * 1.91, 8.597, v, 0.57, 0.052, 0.24, 0xffefc0, null, cube, k * 0.28, 'daylight')
              streetLamps.push([...world(u + k * 1.91, v), 8.57])
            }
            continue
          }
          post(width / 2 + 0.5, 3, j - len / 2, 0.13, 6, ink)
          box(width / 2 - 0.22, 6, j - len / 2, 1.6, 0.18, 0.38, ink)
          box(width / 2 - 0.6, 5.88, j - len / 2, 0.77, 0.12, 0.36, 0xffefc0, null, cube, 0, 'daylight')
          streetLamps.push(world(width / 2 - 0.6, j - len / 2))
        }
      })
    }
  }
  function registerTable(x, z) {
    tables.push([...world(x, z), angle])
  }
  function table(x, z, y = 0) {
    registerTable(x, z)
    box(x, y + 0.6, z, 0.32, 1.2, 0.32, ink)
    box(x, y + 1.2, z, 2.8, 0.18, 2.8, 0xba642f)
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++)
        box(x + i * 0.4, y + 1.31, z + j * 0.4, 0.4, 0.05, 0.4, (i + j) % 2 ? cream : ink)
    for (let k of [-1, 1]) {
      box(x, y + 0.6, z + k * 2, 3, 0.27, 0.6, 0xb3562a)
      for (let a of [-1, 1]) box(x + a, y + 0.3, z + k * 2, 0.18, 0.6, 0.29, ink)
    }
  }

  const turnstiles = []
  function rotor(x, y, z) {
    const [u, v] = world(x, z),
      mount = new T.Group(),
      hub = new T.Group()
    mount.position.set(u, y, v)
    mount.rotation.x = -pi / 4
    mount.add(hub)
    scene.add(mount)
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * pi) / 3,
        end = new T.Vector3(0.8 * sin(a), -0.8, 0.8 * cos(a))
      const arm = new T.Mesh(pole, materialFor('stainless'))
      arm.scale.set(0.061, end.length(), 0.061)
      arm.position.copy(end).multiplyScalar(0.5)
      arm.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.normalize())
      hub.add(arm)
    }
    turnstiles.push({ mount, hub, u, v })
  }
  const geometry = {
    rotor,
    seat,
    streetLamps,
    world,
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
    registerTable,
    random,
    cube,
    leaf,
    canopy,
    pole,
    scale,
    cream,
    white,
    slate,
    rose,
    ink,
    glass,
    gold,
    green,
    walls,
    flushGeometry,
  }
  buildCampus(geometry)
  wornPitch(scene)
  buildTrack(scene, surface)
  buildPonds(scene, surface)
  buildMayuri(geometry)
  forecourt(geometry)
  redShed(geometry)
  buildGirlsHostel(geometry)
  ground(514, 431, 137, 55, '#bc9369', 0.003, 'earth')
  ground(514, 501, 137, 56, '#815e46', 0.003, 'earth')
  tree(464, 489, 1.18)
  tree(487, 516, 1.95)
  for (let x = 495; x < 580; x += 27) tree(x, 475 + (x % 3), 0.46)
  for (let x = 495; x < 580; x += 9)
    for (let z = 484; z < 522; z += 11) {
      post(x, 0.63, z, 0.055, 1.26, 0xb19873)
      box(x, 1.14, z, 0.69, 0.94, 0.7, 0x7a8a4b, null, leaf)
    }
  for (const [x, z, a] of [
    [492, 510, 0],
    [178, 621, -0.32],
  ]) {
    at(x, z, a + pi, () => {
      for (let j = -2; j <= 2; j++) box(0, 0.69, j * 0.18, 3.5, 0.108, 0.15, 0xb47040)
      for (let j = 0; j < 3; j++) box(0, 0.98 + j * 0.19, -0.43, 3.5, 0.15, 0.12, 0x9e5c30)
      for (const u of [-1.36, 1.36]) {
        box(u, 0.71, -0.44, 0.13, 1.39, 0.12, ink)
        box(u, 0.33, 0.31, 0.13, 0.66, 0.12, ink)
      }
      solid(0, 0, 3.5, 0.91, 1.41)
      for (const u of [-0.94, 0, 0.94]) seat(u, 0.1, 0.64)
    })
  }
  at(ab2Site.x, ab2Site.z, ab2Site.angle, () => {
    for (const j of [1, 3, 5]) {
      for (let u = -2; u <= 2; u++) seat(-31.5 + u, -(j + 0.5) * 0.44, (j + 1) * 0.17, 'Steps', 0)
      frame(-35.78 + j * 0.44, -6.45, -pi / 2, () => {
        for (let u = -1; u <= 1; u++) seat(u, 0, (j + 1) * 0.17, 'Steps', 0)
      })
      for (let u = -3; u <= 3; u++) seat(entryOffset + u, -(j + 0.37) * 0.47, (j + 1) * 0.17, 'Steps', 0)
      frame(38.05 - j * 0.47, -5.6, pi / 2, () => {
        for (let u = -1; u <= 1; u++) seat(u, 0.06, (j + 1) * 0.17, 'Steps', 0)
      })
    }
  })
  const gameSites = tables.slice(-2)
  buildSatelliteCampus(geometry)
  buildMountain(scene,geometry)
  const interiors = createInteriors({ ...geometry, tiledFloor: (b) => addTiledFloor(scene, b, mobile) })
  flushGeometry()
  function flushGeometry() {
    // Static meshes are batched in local squares for view culling.
    for (let { geo, type, list } of parts.values()) {
      let m = new T.InstancedMesh(geo, materialFor(type), list.length)
      list.forEach(([matrix, c], i) => {
        m.setMatrixAt(i, matrix)
        m.setColorAt(i, new T.Color(c))
      })
      m.castShadow = type !== 'road'
      m.receiveShadow = type !== 'leaf'
      if (type === 'leaf' || type === 'fieldFoliage') {
        m.computeBoundingSphere()
        vegetation.push(m)
      }
      m.matrixAutoUpdate = false
      scene.add(m)
    }
    parts.clear()
  }
  let lightX = -500,
    lightZ = -500
  function updateShadows(x, z, inside) {
    if (Math.hypot(x - lightX, z - lightZ) < 26) return
    lightX = x
    lightZ = z
    sun.target.position.set(x, 0, z)
    const dir = cycle.direction
    sun.position.set(x + dir.x * 117, Math.max(38, Math.abs(dir.y) * 118), z + dir.z * 117)
    r.shadowMap.needsUpdate = true
  }
  const locations = {
    'AB1 forecourt': [103, 145, -2.665],
    'AB1 lobby': [137, 208, -2.9],
    Architecture: [60, 231, 1.26],
    'Lab complex': [51, 151, 1.57],
    'AB1 cafés': [
      cafeSite.x + 31 * sin(cafeSite.angle),
      cafeSite.z + 31 * cos(cafeSite.angle),
      cafeSite.angle,
    ],
    'Winged lion': [6, 416, 1.54],
    MPH: [-13, 394, 1.57],
    Bridge: [19, 540, 0.04],
    'Girls’ hostels': [g1Site.x + 29 * sin(g1Site.angle), g1Site.z + 29 * cos(g1Site.angle), g1Site.angle],
    'Open-air theatre': [104, 655, -0.2],
    'Cricket ground': [380, 692, 0.27],
    AB2: [ab2Site.x - entryOffset / scale, ab2Site.z - 29, ab2Site.angle],
    'Jogging track': [track.x, track.z - (track.radius - track.lane / 2) / scale, Math.PI / 2 + track.angle],
    'Boys’ hostels': [
      boysSite.x + 37 * sin(boysSite.angle),
      boysSite.z + 37 * cos(boysSite.angle),
      boysSite.angle,
    ],
    'Mayuri mess': messSite.approach,
    'Mountain trek': [center/scale, (start+16)/scale, 0],
    'Football ground': [football.x / scale, football.z / scale, Math.PI],
    'Block 1': [block1Site.x, block1Site.z + 15, block1Site.angle],
    'Block 7': [961 - .85, 805, -.05],
    'Entrance road': [47, 30, pi],
    'Residence road': [134, 596, -0.1],
    'Hostel pond': [492, 508, -0.12],
    'Residence pond': [178.6, 619.1, -0.32],
    'G2 hostel': [397, 549, 0.1],
    'Hostel checkpoint': [827, checkpoints[0], -pi / 2],
    'AB2 east entrance': [653, 666, pi / 2 + 0.49],
    'Hostel walk': [755, 665, pi / 2],
    'Special Block': approach(special, 35),
    'Large Dining 2': approach(dining, 24),
    ...Object.fromEntries(
      hostelSites.map(({ id, x, z, angle: a }) => ['Block ' + id, [x + 36 * sin(a), z + 36 * cos(a), a]]),
    ),
  }
  const areas = Object.fromEntries(
    Object.entries(locations).map(([key, [x, z, a]]) => [key, [x * scale, z * scale, a]]),
  )
  const labLamps = []
  for (let [x, z] of [
    [35, 122],
    [39, 148],
    [43, 175],
  ]) {
    const light = new T.PointLight(0xffefcc, 190, 27, 1.85)
    light.position.set(x, 6, z)
    light.visible = false
    scene.add(light)
    labLamps.push(light)
    const head = new T.Mesh(cube, new T.MeshBasicMaterial({ color: 0xfffddd }))
    head.scale.set(1.5, 0.18, 0.65)
    head.position.set(x, 6.6, z)
    const stem = new T.Mesh(pole, new T.MeshLambertMaterial({ color: ink }))
    stem.scale.set(0.13, 6.5, 0.13)
    stem.position.set(x - 1, 3.25, z)
    const arm = new T.Mesh(cube, stem.material)
    arm.scale.set(1.9, 0.12, 0.14)
    arm.position.set(x - 0.21, 6.67, z)
    scene.add(head, stem, arm)
  }
  const skyLight = scene.children.find((o) => o.isHemisphereLight)
  const cycle = daylightCycle(scene, cam, sun, skyLight, streetLamps, glow, materials)
  function lighting(dark) {
    night = dark
    for (let light of labLamps) light.visible = dark
    lightX = -500
  }
  function render(p, inside) {
    for (const { mount, hub, u, v } of turnstiles) {
      mount.visible = !inside && Math.abs(p.x - u) < 57 && Math.abs(p.z - v) < 57
      if (mount.visible)
        hub.rotation.y =
          Math.abs(p.z - v - 0.74) < 0.98 ? (T.MathUtils.smoothstep(p.x, u - 0.96, u + 0.96) * 2 * pi) / 3 : 0
    }
    fill.visible = !!inside
    if (cycle.tick(env, inside, night)) lightX = -500
    updateShadows(p.x, p.z, inside)
    for (const mesh of vegetation) {
      const sphere = mesh.boundingSphere
      mesh.visible = sphere.center.distanceToSquared(p) < (sphere.radius + (mobile ? 145 : 245)) ** 2
    }
    // Adapt only after a sustained frame-rate change, with hysteresis for recovery.
    const now = performance.now()
    if (!frameStart || document.hidden) {
      frameStart = now
      frames = 0
    }
    frames++
    if (now - frameStart >= 2500) {
      const fps = (frames * 1000) / (now - frameStart)
      const next =
        fps < 28 ? Math.max(0.7, resolution - 0.1) : fps > 48 ? Math.min(1, resolution + 0.1) : resolution
      if (mobile && Math.abs(next - resolution) > 0.01) {
        resolution = next
        r.setPixelRatio(pixelRatio())
      }
      frames = 0
      frameStart = now
    }
    fill.intensity = 0.85
    r.render(scene, cam)
  }
  const noticeAt = spawnBoards({scene,frame,box,solid},areas.AB2)
  flushGeometry()
  function addSpawn() {
    const marker = new T.Group()
    scene.add(marker)
    const [x, z, yaw] = areas.AB2
    marker.position.set(x, 0.085, z)
    marker.rotation.y = yaw
    const spawnBase = new T.Mesh(
      new T.CylinderGeometry(3.55, 3.62, 0.1, 80),
      new T.MeshStandardMaterial({ color: 0x26374a, metalness: 0.33, roughness: 0.42 }),
    )
    marker.add(spawnBase)
    for (let [rad, width] of [
      [3.38, 0.09],
      [2.85, 0.044],
      [1.44, 0.04],
    ]) {
      let ring = new T.Mesh(
        new T.RingGeometry(rad - width, rad, 90),
        new T.MeshBasicMaterial({ color: 0x78f8de }),
      )
      ring.rotation.x = -pi / 2
      ring.position.y = 0.065
      marker.add(ring)
    }
    for (let i = 0; i < 16; i++) {
      let a = (i * pi) / 8,
        notch = new T.Mesh(cube, new T.MeshBasicMaterial({ color: i % 4 === 0 ? 0xffffff : 0x56bbbd }))
      notch.position.set(3.05 * sin(a), 0.071, 3.05 * cos(a))
      notch.rotation.y = a
      notch.scale.set(0.06, 0.02, 0.28)
      marker.add(notch)
    }
    let pad = document.createElement('canvas')
    pad.width = 768
    pad.height = 180
    let ctx = pad.getContext('2d')
    ctx.fillStyle = '#effffd'
    ctx.font = 'bold 117px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('SPAWN', 384, 127)
    let label = new T.Mesh(
      new T.PlaneGeometry(3.26, 0.79),
      new T.MeshBasicMaterial({ map: new T.CanvasTexture(pad), transparent: true }),
    )
    label.position.set(0, 0.079, 2.02)
    label.rotation.x = -pi / 2
    marker.add(label)
  }
  return {
    scene,
    mobile,
    cam,
    canvas: r.domElement,
    shade,
    glow,
    cube,
    areas,
    locations,
    routes,
    scale,
    walls,
    tables,
    gameSites,
    lighting,
    skyControls: cycle.controls,
    outdoorSeats,
    wetSpots,
    cycle,
    render,
    addSpawn,
    noticeAt,
    interiors,
    geometry: { solid, box, post, frame, world, sign, flushGeometry },
  }
}
