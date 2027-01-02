import { elevation as terrain } from './trek.js'
import { sitAt } from './lounge.js'
import { loadLook, avatarScale } from './appearance.js'
import { MathUtils, Vector3 } from 'three'
import {
  initialMotion,
  queueJump,
  toggleFlight,
  movePlayer,
  tryStep,
  stickInput,
  turnToward,
  cameraLimit,
  easeCamera,
} from './physics.js'

export function createControls(world, me) {
  const { cam, canvas: cv } = world
  const p = me.position
  const view = {
    ...initialMotion(),
    terrain,
    keys: {},
    yaw: 0,
    pitch: 0.23,
    zoom: 8,
    firstPerson: false,
    inside: null,
    look: loadLook(),
    emote: null,
    dance: 0,
  }
  const origin = new Vector3(),
    direction = new Vector3(),
    predicted = new Vector3(),
    aim = new Vector3()
  let orbit = 0,
    elevation = 0
  let boom = null,
    joystick = null,
    drag = null,
    stick = stickInput(0, 0)
  const held = new Map()
  let syncFlight = () => {},
    centerStick = () => {}

  function release() {
    if (document.pointerLockElement === cv) document.exitPointerLock()
    view.keys = {}
    view.queued = view.vx = view.vz = 0
    if (view.flying) view.vy = 0
    view.walking = false
    drag = null
    centerStick()
    for (const b of held.values()) b.classList.remove('held')
    held.clear()
  }
  function resetView(a = 0, crossing = false) {
    if (!crossing) release()
    Object.assign(view, initialMotion(), { ride: null, emote: null, dance: 0, seat: null })
    me.rotation.y = view.yaw = a
    view.pitch = view.inside ? 0.075 : 0.028
    view.zoom = view.inside ? 5 : 9
    boom = null
    syncFlight()
  }

  function bind({ $, dlg, note }, navigation, club) {
    const pad = $('pad'),
      thumb = $('thumb'),
      jump = $('jump'),
      down = $('descend'),
      fly = $('fly')
    syncFlight = () => {
      fly.setAttribute('aria-pressed', String(view.flying))
      $('flyLabel').textContent = view.flying ? 'Land' : 'Fly'
      fly.title = view.flying ? 'F to land · Space to rise · C to descend' : 'F to fly'
      jump.textContent = view.flying ? 'Rise' : 'Jump'
      down.hidden = !view.flying
      $('moveHint').textContent = view.flying
        ? 'Space · Rise　 C · Descend　 F · Land'
        : 'Space · Jump　 F · Fly'
    }
    function flight() {
      if (navigation.touring || dlg.open || view.seeking) return
      toggleFlight(view)
      syncFlight()
    }
    // Browsers can suppress the compatibility click after a multi-finger gesture.
    fly.addEventListener(
      'touchstart',
      (event) => {
        event.preventDefault()
        if (event.targetTouches.length === 1) flight()
      },
      { passive: false },
    )
    fly.onclick = flight
    syncFlight()
    window.onkeydown = (e) => {
      if (dlg.open) return
      if (club.active && /^Digit[0-8]$/.test(e.code)) club.danceMove(Number(e.code.at(-1)))
      if (e.key === '/' || e.code === 'Enter') {
        e.preventDefault()
        $('chat').click()
        return
      }
      if (e.code === 'KeyE' && !e.repeat && !$('enter').hidden) {
        $('enter').click()
        return
      }
      if (e.code === 'KeyE' && !e.repeat && !$('play').hidden) {
        $('play').click()
        return
      }
      if (e.code === 'Escape' && navigation.touring) navigation.stopTour()
      if (e.code === 'KeyV' && view.inside && !e.repeat) view.firstPerson = !view.firstPerson
      if (e.code === 'KeyF' && !e.repeat) flight()
      if (e.code === 'Space') {
        e.preventDefault()
        if (!e.repeat) queueJump(view)
      }
      view.keys[e.code] = true
    }
    window.onkeyup = (e) => (view.keys[e.code] = false)
    window.onblur = release
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) release()
    })

    // Each touch owns exactly one control. Other fingers can still orbit or jump.
    function track(el, start, move, end) {
      el.onpointerdown = (e) => {
        if (dlg.open || e.button !== 0 || !start(e)) return
        e.preventDefault()
        $('say').blur()
        el.setPointerCapture(e.pointerId)
      }
      el.onpointermove = move
      el.onpointerup = el.onpointercancel = el.onlostpointercapture = end
      el.oncontextmenu = (e) => e.preventDefault()
    }
    function steer(e) {
      if (joystick?.id !== e.pointerId) return
      const { x, z, r } = joystick
      stick = stickInput((e.clientX - x) / r, (e.clientY - z) / r)
      const d = stick.strength * r
      thumb.style.transform = 'translate(' + stick.x * d + 'px,' + stick.z * d + 'px)'
    }
    centerStick = () => {
      joystick = null
      stick = stickInput(0, 0)
      pad.classList.remove('held')
      thumb.style.transform = ''
    }
    track(
      pad,
      (e) => {
        if (joystick) return false
        const { left, top, width, height } = pad.getBoundingClientRect()
        joystick = { id: e.pointerId, x: left + width / 2, z: top + height / 2, r: width * 0.37 }
        pad.classList.add('held')
        steer(e)
        return true
      },
      steer,
      (e) => {
        if (e.pointerId === joystick?.id) centerStick()
      },
    )
    for (const b of [jump, down]) {
      track(
        b,
        (e) => {
          if (held.has(b.id)) return false
          held.set(b.id, b)
          b.dataset.pointer = String(e.pointerId)
          b.classList.add('held')
          if (b === jump) queueJump(view)
          return true
        },
        null,
        (e) => {
          if (b.dataset.pointer !== String(e.pointerId)) return
          held.delete(b.id)
          b.classList.remove('held')
        },
      )
    }
    function rotate(dx, dy) {
      view.yaw -= dx * 0.006
      view.pitch = MathUtils.clamp(
        view.pitch + dy * 0.005,
        view.inside || view.firstPerson ? -1.39 : -0.42,
        1.25,
      )
    }
    const locked = () => document.pointerLockElement === cv
    cv.addEventListener('mousedown', (e) => {
      if (e.button !== 2 || dlg.open || navigation.touring) return
      e.preventDefault()
      if (locked()) return document.exitPointerLock()
      $('say').blur()
      drag = null
      try {
        const pending = cv.requestPointerLock()
        pending?.catch(() => note('Camera lock unavailable. Drag to look around.'))
      } catch {
        note('Camera lock unavailable. Drag to look around.')
      }
    })
    document.addEventListener('pointerlockchange', () => {
      drag = null
      if (locked() && (dlg.open || document.hidden)) document.exitPointerLock()
      document.body.classList.toggle('mouseLook', locked())
    })
    document.addEventListener('mousemove', (e) => {
      if (locked() && !dlg.open) rotate(e.movementX, e.movementY)
    })
    document.addEventListener(
      'keydown',
      (e) => {
        if (locked() && ['Escape', 'Enter', 'Slash', 'Tab'].includes(e.code)) document.exitPointerLock()
      },
      true,
    )
    track(
      cv,
      (e) => {
        if (drag || locked()) return false
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
        return true
      },
      (e) => {
        if (drag?.id !== e.pointerId) return
        rotate(e.clientX - drag.x, e.clientY - drag.y)
        drag.x = e.clientX
        drag.y = e.clientY
      },
      (e) => {
        if (drag?.id === e.pointerId) drag = null
      },
    )
    cv.onwheel = (e) => {
      view.zoom = MathUtils.clamp(view.zoom + e.deltaY * 0.01, 3, 16)
    }
  }
  const walls = () => view.inside?.walls ?? world.walls
  const ceiling = () => (!view.inside ? 170 : 5.75)
  function step(dt) {
    if (view.frozen) return
    const k = view.keys
    const right = +!!(k.KeyD || k.ArrowRight) - !!(k.KeyA || k.ArrowLeft)
    const back = +!!(k.KeyS || k.ArrowDown) - !!(k.KeyW || k.ArrowUp)
    const keyboard = Math.hypot(right, back)
    // The outer part of the joystick blends continuously from walk to sprint.
    const maxRatio = view.inside ? 5.8 / 10 : 9 / 20
    const power =
      stick.strength < 0.75
        ? (stick.strength / 0.75) * maxRatio
        : maxRatio + (stick.strength - 0.75) * 4 * (1 - maxRatio)
    const input = {
      x: keyboard ? right / keyboard : stick.x * power,
      z: keyboard ? back / keyboard : stick.z * power,
      run: !keyboard || k.ShiftLeft || k.ShiftRight,
      vertical:
        +!!(k.Space || held.has('jump')) -
        !!(k.KeyC || k.ControlLeft || k.ControlRight || held.has('descend')),
    }
    if (view.seat) {
      if (view.emote === 'sit' && !view.flying && !view.queued && !input.x && !input.z) {
        sitAt(p, view.seat)
        return
      }
      const seat = view.seat
      const offset = seat.swing === undefined ? 1.14 : 1.46
      if (seat.exit !== undefined)
        p.set(
          seat.x - seat.exit * Math.sin(seat.a),
          seat.exit ? 0 : seat.y,
          seat.z - seat.exit * Math.cos(seat.a),
        )
      else p.set(seat.x + offset * Math.cos(seat.a), 0, seat.z - offset * Math.sin(seat.a))
      view.seat = null
      if (view.emote === 'sit') view.emote = null
    }
    const angle = movePlayer(p, view, input, walls(), ceiling(), dt)
    if (angle !== null) me.rotation.y = turnToward(me.rotation.y, angle, dt)
  }
  function updateCamera(inClub, dt) {
    const tilt = view.pitch + (!view.firstPerson && inClub ? 0.15 : 0)
    const follow = boom === null || view.firstPerson ? 1 : 1 - Math.exp(-24 * dt)
    orbit += (view.yaw - orbit) * follow
    elevation += (tilt - elevation) * follow
    const horizontal = Math.cos(elevation)
    direction.set(Math.sin(orbit) * horizontal, Math.sin(elevation), Math.cos(orbit) * horizontal)
    origin.copy(p)
    origin.y +=
      avatarScale *
      ((view.firstPerson ? 2.55 : inClub ? 1.72 : 2.56) - me.seated * (view.firstPerson ? 1.1 : 0.66))
    if (view.firstPerson) {
      boom = 0
      me.fade(0)
    } else {
      // Reserve room for the near plane at wide screen ratios and behind the player's head.
      const padding = Math.min(0.38, Math.max(0.2, cam.aspect * 0.07 + 0.07))
      const limit = cameraLimit(origin, direction, 17, walls(), ceiling(), padding, terrain)
      let ahead = limit
      if (view.walking || Math.abs(orbit - view.yaw) + Math.abs(tilt - elevation) > 0.001) {
        // Probe ahead while strafing past pillars or orbiting around a corner.
        aim.set(Math.sin(view.yaw) * Math.cos(tilt), Math.sin(tilt), Math.cos(view.yaw) * Math.cos(tilt))
        for (const lead of [0.055, 0.11]) {
          predicted.set(origin.x + view.vx * lead, origin.y, origin.z + view.vz * lead)
          const hit = cameraLimit(predicted, aim, 17, walls(), ceiling(), padding, terrain)
          if (hit > 0) ahead = Math.min(ahead, hit)
        }
      }
      boom = easeCamera(boom, view.zoom, limit, dt, ahead)
      me.fade(MathUtils.smoothstep(boom, 0.55, 1.65))
    }
    cam.position.copy(origin).addScaledVector(direction, boom)
    cam.lookAt(origin.sub(direction))
  }
  function gestureStep(target, gap, dt) {
    const dx = target.x - p.x,
      dz = target.z - p.z,
      d = Math.hypot(dx, dz)
    if (d < 0.2 || d > 2.65 || Math.abs(p.y - target.y) > 0.22) return
    me.rotation.y = Math.atan2(-dx, -dz)
    const scale = MathUtils.clamp((d - gap) * 0.5, -2 * dt, 2 * dt) / d
    const x = p.x + dx * scale,
      z = p.z + dz * scale
    if (tryStep(x, z, p, view, walls(), ceiling()) === p.y) p.set(x, p.y, z)
  }
  return { view, resetView, release, bind, step, updateCamera, gestureStep }
}
