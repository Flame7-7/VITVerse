import { DefaultLoadingManager } from 'three'

export function startLoading() {
  const screen = document.getElementById('loading')
  const text = document.getElementById('loadingText')
  const progress = screen.querySelector('progress')
  const manager = DefaultLoadingManager
  let ready = false
  manager.onProgress = (_, done, total) => {
    progress.max = total
    progress.value = done
    text.textContent = done === total ? 'Rendering campus…' : 'Loading campus · ' + done + ' of ' + total
  }
  manager.onLoad = () => {
    ready = true
  }
  // Optional sky and surface downloads must not block a playable scene.
  const timeout = setTimeout(() => {
    ready = true
  }, 9000)
  return () => {
    if (!ready || screen.dataset.failed) return false
    clearTimeout(timeout)
    manager.onLoad = manager.onProgress = undefined
    screen.remove()
    document.body.classList.remove('starting')
    return true
  }
}

const paths = {
  mic: 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 10v1a7 7 0 1 0 14 0v-1 M12 18v4 M8 22h8',
  life: 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  ambience: 'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
  ride: 'M9 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M23 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M5 16l5-8 3 8H5 M13 16l4-8H9 M19 16l-3-12h-3 M7 6h4',
  sky: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2',
  chatMic: 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 10v1a7 7 0 0 0 14 0v-1 M12 18v4 M9 22h6',
  map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16 M15 5v16',
  menu: 'M4 6h16 M4 12h16 M4 18h16',
  games: 'M8 6h8q4 0 5 6l1 5q0 5-6-1H8q-6 6-6 1l1-5q1-6 5-6z M6 11h4 M8 9v4 M15 12h.1 M18 10h.1',
  gestures: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M8 10h.1 M16 10h.1 M8 14q4 6 8 0',
  fly: 'M3 10 21 3l-7 18-3-8z M11 13 21 3',
  respawn: 'M4 11a8 8 0 1 1 2 7 M4 4v7h7',
  club: 'M9 17V5l11-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M20 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  indoors: 'M2 21h20 M5 21V3h14v18 M9 21V14h6v7 M9 7h1 M14 7h1 M9 10h1 M14 10h1',
  news: 'M4 4h13v16H5a2 2 0 0 1-2-2V4h1m13 5h4v9a2 2 0 0 1-4 0M7 9h6m-6 4h6m-6 4h3',
  confessions: 'M3 5h18v14H3z M3 5l9 7 9-7',
  styleBtn: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21a8 7 0 0 1 16 0z',
  help: 'M2 5h20v14H2z M6 9h.1 M10 9h.1 M14 9h.1 M18 9h.1 M7 15h10',
}
export function createHud({ $, panel }) {
  for (const [id, d] of Object.entries(paths)) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    const path = document.createElementNS(svg.namespaceURI, 'path')
    svg.setAttribute('viewBox', '0 0 24 24')
    svg.setAttribute('aria-hidden', 'true')
    path.setAttribute('d', d)
    svg.append(path)
    $(id).prepend(svg)
  }
  const menu = $('menu'),
    tray = $('tray')
  function toggle(open) {
    tray.hidden = !open
    menu.setAttribute('aria-expanded', String(open))
  }
  menu.onclick = () => toggle(tray.hidden)
  document.addEventListener('keydown', (e) => {
    if (
      e.repeat ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey ||
      document.querySelector('dialog').open ||
      e.target.closest?.('input,textarea,[contenteditable]')
    )
      return
    if (e.code === 'KeyM') $('map').click()
    if (e.code === 'KeyH') $('help').click()
  })
  for (const [id, key] of Object.entries({
    life: 'L',
    map: 'M',
    gestures: 'G',
    fly: 'F',
    help: 'H',
    ride: 'B',
  })) {
    $(id).setAttribute('aria-keyshortcuts', key)
    $(id).title = $(id).textContent.trim() + ' (' + key + ')'
  }
  tray.addEventListener('click', (e) => {
    if (e.target.closest('button')) toggle(false)
  })
  document.addEventListener('pointerdown', (e) => {
    if (!tray.hidden && !menu.contains(e.target) && !tray.contains(e.target)) toggle(false)
  })
  document.addEventListener('keydown', (e) => {
    if (!tray.hidden && e.key === 'Escape') {
      toggle(false)
      menu.focus()
    }
  })
  document.addEventListener('focusin', (e) => {
    if (!menu.contains(e.target) && !tray.contains(e.target)) toggle(false)
  })
  $('help').onclick = () =>
    panel(
      'Controls',
      '<dl id="keys"><dt>Move</dt><dd>WASD or joystick</dd><dt>Run</dt><dd>Shift or full tilt</dd><dt>Look</dt><dd>Right-click to lock or release the camera. Escape releases it too. Drag to look on touchscreens.</dd><dt>Map</dt><dd>M to search and travel</dd><dt>Campus life</dt><dd>L for activities</dd><dt>Players</dt><dd>Tap the green online count to see your campus and invite friends.</dd><dt>Controls</dt><dd>H</dd><dt>Zoom</dt><dd>Scroll</dd><dt>Jump or rise</dt><dd>Space</dd><dt>Fly</dt><dd>F</dd><dt>Descend</dt><dd>C or Ctrl</dd><dt>Enter or exit</dt><dd>Walk through hostel doors. Press E at other marked doors.</dd><dt>Indoor camera</dt><dd>V</dd><dt>Kick football</dt><dd>Aim the camera and press E near the ball or tap Kick ball</dd><dt>Items</dt><dd>1 scooter, 2 bicycle, 3 rose, 4 giant hand. Face a nearby player and press 4 again or click to slap. Press 0 to put items away.</dd><dt>Emotes</dt><dd>G</dd><dt>Sit or stand</dt><dd>X</dd><dt>Chat</dt><dd>/ or Enter</dd></dl>',
    )
}
