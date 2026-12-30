import * as T from 'three'
import { catalog, features, saveLook, presets } from './appearance.js'

const tabs = {
  Characters: [],
  Outfit: ['top', 'pants', 'bag'],
  Hair: ['hair', 'tint'],
  Face: ['skin', 'glasses'],
}
function stage(avatar) {
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1.8, -1.8, 0.1, 20)
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
  const canvas = renderer.domElement
  canvas.id = 'model'
  canvas.setAttribute('aria-label', 'Avatar preview. Drag to rotate.')
  const student = avatar(scene)
  scene.add(new T.HemisphereLight(0xfffaff, 0xd8ddff, 1.66))
  function light(color, power, x, y, z) {
    const key = new T.DirectionalLight(color, power)
    key.position.set(x, y, z)
    scene.add(key)
  }
  light(0xfff0dc, 2.32, 4, 5, 3)
  light(0xb7e7ff, 2.65, -3, 3, -4)
  light(0xffffff, 0.55, -3, 1, 3)
  const base = new T.Mesh(
    new T.CylinderGeometry(1, 1.04, 0.065, 52),
    new T.MeshStandardMaterial({ color: 0xe8fffa }),
  )
  base.position.y = -0.039
  scene.add(base)
  camera.position.set(0, 2.24, 7)
  camera.lookAt(0, 1.6, 0)
  const portrait = new T.OrthographicCamera(-0.98, 0.98, 0.82, -0.82, 0.1, 20)
  portrait.position.set(0, 2.58, 7)
  portrait.lookAt(0, 2.43, 0)
  renderer.setSize(144, 120, false)
  student.rotation.y = Math.PI - 0.16
  const portraits = presets.map(({ look }) => {
    student.pose('idle', 1, look)
    renderer.render(scene, portrait)
    return canvas.toDataURL()
  })
  let drag = null
  canvas.onpointerdown = (e) => {
    if (drag) return
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX }
  }
  canvas.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return
    student.rotation.y += (e.clientX - drag.x) * 0.021
    drag.x = e.clientX
  }
  canvas.onpointercancel =
    canvas.onlostpointercapture =
    canvas.onpointerup =
      (e) => {
        if (e.pointerId === drag?.id) drag = null
      }
  let width,
    height,
    previous = -Infinity
  function draw(now, look) {
    if (!canvas.isConnected || now - previous < 32) return
    previous = now
    if (canvas.clientWidth !== width || canvas.clientHeight !== height) {
      width = canvas.clientWidth
      height = canvas.clientHeight
      if (!height || !width) return
      renderer.setSize(width, height, false)
      camera.right = (1.8 * width) / height
      camera.left = -camera.right
      camera.updateProjectionMatrix()
    }
    student.pose('idle', now * 0.001, look)
    renderer.render(scene, camera)
  }
  function reset() {
    student.rotation.y = Math.PI - 0.29
    drag = null
  }
  function turn(angle) {
    student.rotation.y += angle
  }
  return { draw, canvas, turn, reset, portraits }
}

export function createWardrobe({ $, panel, btn, dlg, note }, view, avatar) {
  let preview, draft
  $('styleBtn').onclick = () => {
    draft = [...view.look]
    panel(
      'Your avatar',
      `<div id="wardrobe">
      <div id="studio"><div id="turntable"></div><div id="rotate"><span>Drag to rotate</span></div></div>
      <div id="closet"><div id="categories"></div><div id="options"></div>
        <div id="outfitActions"><button id="undoLook">Reset</button><button class="primary" id="saveLook">Save look</button></div>
      </div>
    </div>`,
    )
    preview ??= stage(avatar)
    preview.reset()
    $('turntable').append(preview.canvas)
    const left = btn('‹', () => preview.turn(-Math.PI / 3), $('rotate'))
    $('rotate').prepend(left)
    left.setAttribute('aria-label', 'Rotate left')
    btn('›', () => preview.turn(Math.PI / 3), $('rotate')).setAttribute('aria-label', 'Rotate right')
    let active = 'Characters'
    function refresh() {
      for (const tab of $('categories').children)
        tab.setAttribute('aria-pressed', String(tab.textContent === active))
      const area = $('options')
      area.replaceChildren()
      if (active === 'Characters') {
        const grid = document.createElement('div')
        grid.id = 'characters'
        area.append(grid)
        const select = () =>
          presets.forEach(({ look }, i) =>
            grid.children[i].setAttribute('aria-pressed', String(look.every((v, j) => v === draft[j]))),
          )
        presets.forEach(({ name, look, background }, i) => {
          const tile = btn(
            name,
            () => {
              draft = [...look]
              preview.reset()
              select()
            },
            grid,
          )
          const img = document.createElement('img')
          img.alt = ''
          img.draggable = false
          img.src = preview.portraits[i]
          img.style.backgroundColor = background
          tile.prepend(img)
        })
        select()
      }
      for (const key of tabs[active]) {
        const index = features.indexOf(key)
        const { label, choices, colors } = catalog[key]
        const field = document.createElement('fieldset')
        const title = document.createElement('legend')
        const chosen = document.createElement('span')
        title.textContent = label
        title.append(chosen)
        field.append(title)
        const row = document.createElement('div')
        row.className = 'picks'
        field.append(row)
        area.append(field)
        const update = () => {
          chosen.textContent = colors ? choices[draft[index]] : ''
          Array.from(row.children).forEach((b, i) =>
            b.setAttribute('aria-pressed', String(i === draft[index])),
          )
        }
        choices.forEach((name, i) => {
          const b = btn(
            name,
            () => {
              draft[index] = i
              update()
            },
            row,
          )
          b.title = name
          if (colors && colors[i] !== null) {
            b.className = 'swatch'
            b.style.backgroundColor = '#' + colors[i].toString(16).padStart(6, '0')
            b.setAttribute('aria-label', name)
            b.textContent = ''
          }
        })
        update()
      }
    }
    for (const tab of Object.keys(tabs))
      btn(
        tab,
        () => {
          active = tab
          refresh()
        },
        $('categories'),
      )
    refresh()
    $('undoLook').onclick = () => {
      draft = [...view.look]
      preview.reset()
      refresh()
    }
    $('saveLook').onclick = () => {
      view.look = [...draft]
      if (!saveLook(view.look)) note('Look applied for this session. Storage is unavailable.')
      dlg.close()
    }
    preview.draw(performance.now(), draft)
  }
  return function drawPreview(now) {
    if (dlg.open && preview) preview.draw(now, draft)
  }
}
