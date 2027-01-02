import { catalog, lookDescription, defaultLook } from './appearance.js'
import { Vector3 } from 'three'
import { trackPose, readPose } from './motion.js'

// Project the labels after the camera has moved. All player text is plain text.
export function createPlayers(world, avatar, me, net) {
  const records = new Map(),
    pool = []
  const layer = document.createElement('div')
  layer.id = 'nameTags'
  layer.setAttribute('aria-hidden', 'true')
  document.body.append(layer)
  const point = new Vector3()
  const measure = document.createElement('canvas').getContext('2d')
  measure.font = '600 13px system-ui'
  // Fit nearby names into separate rows without a layout read for every avatar.
  function place(record, x, y, placed) {
    const speaking = !record.bubble.hidden
    const width = Math.min(
      innerWidth * 0.6,
      Math.max(record.width + (record.talking ? 28 : 0), speaking ? record.textWidth : 0),
    )
    const height = 32 + (speaking ? record.textHeight : 0)
    const center = Math.max(width / 2 + 3, Math.min(innerWidth - width / 2 - 3, x))
    const left = center - width / 2,
      right = left + width
    let bottom = y
    for (let i = 0; i < placed.length; i++) {
      const collides = placed.find(
        (p) => p.left < right + 3 && p.right > left - 3 && p.top < bottom && p.bottom > bottom - height,
      )
      if (!collides) break
      bottom = collides.top - 2
    }
    if (bottom < height && speaking) bottom = height
    if (bottom < height) return
    placed.push({ left, right, top: bottom - height, bottom })
    const { tag } = record
    tag.style.left = center + 'px'
    tag.style.top = bottom + 'px'
    tag.hidden = false
  }
  function add(id, name) {
    const local = id === net.self
    const student = local ? me : pool.pop() || avatar()
    const tag = document.createElement('div'),
      label = document.createElement('span'),
      bubble = document.createElement('div')
    tag.className = local ? 'tag mine' : 'tag'
    label.textContent = name
    bubble.className = 'speech'
    bubble.hidden = true
    tag.append(bubble, label)
    tag.hidden = true
    layer.append(tag)
    records.set(id, {
      id,
      student,
      tag,
      bubble,
      width: measure.measureText(name).width + 25,
      until: 0,
      local,
      history: [],
      pose: [0, 0, 0, 0],
    })
  }
  function roster(previous, next) {
    for (const [id, entry] of records)
      if (!next.has(id)) {
        entry.student.admin = false
        entry.student.item = null
        entry.student.tumble = entry.student.swing = 0
        if (!entry.local) {
          entry.student.visible = false
          entry.student.pose('idle', performance.now() / 1000, defaultLook)
          pool.push(entry.student)
        }
        entry.tag.remove()
        records.delete(id)
      }
    for (const [id, player] of next) {
      const name = player.admin ? 'ADMIN  •  ' + player.name : player.name
      if (!records.has(id)) add(id, name)
      const entry = records.get(id)
      entry.student.admin = !!player.admin
      entry.tag.classList.toggle('owner', !!player.admin)
      entry.tag.lastChild.textContent = name
    }
  }
  function state(id, message) {
    const record = records.get(id)
    if (record && !record.local) trackPose(record.history, message, performance.now())
  }
  function speak(id, text) {
    const record = records.get(id)
    if (!record) return
    const pixels = measure.measureText(text).width * 1.13
    record.textWidth = Math.min(220, pixels + 26)
    record.textHeight =
      24 + 20 * Math.max(1, Math.ceil(pixels / Math.max(1, Math.min(198, innerWidth * 0.6 - 22))))
    record.bubble.textContent = text
    record.bubble.hidden = !text
    record.until = text ? performance.now() + 5200 : 0
  }
  function draw(now, inClub, beat, speaking) {
    const { cam } = world
    cam.updateMatrixWorld()
    const placed = []
    for (const record of records.values()) {
      const { student, tag, bubble, history, pose, local } = record
      if (!local) {
        const state = readPose(history, now - 110, pose)
        if (!state) {
          student.visible = false
          continue
        }
        student.position.set(pose[0], pose[1], pose[2])
        student.rotation.y = pose[3]
        student.visible = student.position.distanceToSquared(cam.position) < 380 * 380
        const synced = world.life.routine(record.id, state, now)
        student.item = state.item
        const changed = student.pose(
          synced.action,
          now / 1000,
          state.look,
          synced.move,
          synced.beat ?? (state.club ? beat : now * 0.012),
        )
        if (changed || !tag.title) {
          tag.title = lookDescription(state.look)
          tag.style.setProperty(
            '--hoodie',
            '#' + catalog.top.colors[state.look[3]].toString(16).padStart(6, '0'),
          )
        }
        if (tag.dataset.action !== synced.action) tag.dataset.action = synced.action
      }
      if (now > record.until) bubble.hidden = true
      tag.hidden = true
      if (world.life.tagHidden(record.id)) continue
      if (!student.visible || student.position.distanceToSquared(cam.position) > 48 * 48) continue
      point.copy(student.position)
      const talking = speaking(record.id, now)
      if (talking !== record.talking) {
        record.talking = talking
        tag.classList.toggle('talking', talking)
      }
      point.y += student.labelHeight
      point.project(cam)
      if (point.z > 1 || point.z < 0 || Math.abs(point.x) > 1 || Math.abs(point.y) > 1) continue
      place(record, (point.x + 1) * innerWidth * 0.5, (1 - point.y) * innerHeight * 0.5, placed)
    }
  }
  function distance(id) {
    const player = records.get(id)
    if (!player?.history.length) return Infinity
    // Voice must follow teleports and background updates even if rendering pauses.
    const last = player.history.at(-1)
    if (performance.now() - last.at > 4000) return Infinity
    const [x, y, z] = last.state.pos
    const local = me.position
    return Math.hypot(local.x - x, local.y - y, local.z - z)
  }
  function partner(action) {
    let closest = 2.6,
      target = null
    for (const [id, r] of records) {
      if (r.local || r.history.at(-1)?.state.action !== action) continue
      const d = distance(id)
      if (d >= closest || Math.abs(r.student.position.y - me.position.y) > 0.22) continue
      closest = d
      target = r.student.position
      // Respawning can put both people on exactly the same point.
      if (d < 0.25) {
        target = me.position.clone()
        target.x += id > net.self ? 0.26 : -0.26
      }
    }
    return target
  }
  return {
    swing(id, hit) {
      const now = performance.now()
      const actor = records.get(id)?.student
      if (actor) actor.swing = now
      const target = hit && records.get(hit[0])?.student
      if (target) target.tumble = now
    },
    partner,
    roster,
    state,
    speak,
    draw,
    distance,
    position: (id) => records.get(id)?.student.position,
  }
}
