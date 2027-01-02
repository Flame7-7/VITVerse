import { counterAt, center, trail, elevation, start, end } from './trek.js'
import { messSite } from './mayuri.js'
import {
  ab2Site,
  entryOffset,
  coveredRoutes,
  football,
  track,
  ponds,
  ab2EntryAt,
} from './campusLayout.js'
const { PI: pi, sin, cos } = Math
export function createNavigation({ world, me, controls, ui, chat, net }) {
  const { cam, areas, locations, routes, scale, walls, tables, lighting } = world
  const { buildings, roomNames, constructFloor } = world.interiors
  const { view, resetView } = controls
  const { toggleTalk } = chat
  const { $, dlg, note, panel, btn } = ui
  const p = me.position
  let nearDoor = null
  let returnEntry
  function enterBuilding(b, index = -1) {
    if (!view.inside) returnEntry = b.name === 'AB2' && ab2EntryAt(p)
    stopTour()
    if (!b.built) constructFloor(b)
    view.inside = b
    view.firstPerson = true
    // Enter the tiered room at the foot of the aisle, facing the seats.
    const tiered = b.name === 'AB2' && index === 3
    const x = index < 0 ? 0 : index % 2 === 0 ? -16.5 : 16.5
    const z = index < 0 ? 11 : index < 2 ? -2.16 : tiered ? 1.9 : 14.84
    if ((b.kind === 'residence' || b.lower) && index >= 0 && b.rooms[index] !== 'reading') {
      // Start just inside the door, looking down the central aisle.
      const side = Math.sign(x)
      p.set(b.x + side * 10.7, 0, b.z + (index < 2 ? -8.5 : 8.5))
      resetView((-side * pi) / 2)
    } else {
      p.set(b.x + x, 0, b.z + z)
      resetView(tiered ? pi : 0)
    }
    if (dlg.open) dlg.close()
  }
  function leaveBuilding() {
    stopTour()
    if (!view.inside) return
    let b = view.inside
    while (b.lower) b = b.lower
    if (b.personal) return b.leave()
    view.inside = null
    view.firstPerson = false
    if (returnEntry && b.name === 'AB2') {
      const { x, y, z, yaw } = returnEntry
      p.set(x,y,z)
      resetView(yaw)
    } else {
      p.set(b.door[0], 0, b.door[1])
      resetView(b.a + pi)
    }
    returnEntry = null
    if (dlg.open) dlg.close()
  }
  function directory() {
    if (!view.inside) return
    if (view.inside.personal) return view.inside.edit()
    let b = view.inside
    const hint =
      b.kind === 'mess'
        ? 'Walk down the aisle or jump to a seating area.'
        : 'Walk through any open doorway or jump to a room.'
    panel(b.name, '<small>' + hint + '</small><div id="rooms"></div>')
    btn(
      {
        court: 'Courtyard',
        atrium: 'Atrium',
        cafe: 'Food counter',
        residence: 'Lift lobby',
        mess: 'Main aisle',
      }[b.kind] || 'Reception',
      () => enterBuilding(b),
      $('rooms'),
    )
    b.rooms.forEach((k, i) => btn(roomNames[k] + ' · ' + ((b.level || 0)*100 + i + 1), () => enterBuilding(b, i), $('rooms')))
    if (b.upper) btn('Floor ' + b.upper.level + ' · Bedrooms', () => enterBuilding(b.upper))
    if (b.lower) btn(b.lower.level ? 'Floor 1 · Bedrooms' : 'Ground floor', () => enterBuilding(b.lower))
    btn('Exit to campus', leaveBuilding).className = 'primary'
  }
  $('indoors').onclick = directory
  $('exit').onclick = leaveBuilding
  $('viewMode').onclick = () => (view.firstPerson = !view.firstPerson)
  $('enter').onclick = () => {
    if (view.inside?.lower) enterBuilding(view.inside.lower)
    else if (view.inside) leaveBuilding()
    else if (nearDoor) enterBuilding(nearDoor)
  }
  // Keep the current input and heading as the coordinate frame changes at a doorway.
  function crossDoor(b, entering, lateral) {
    if (!b.built) constructFloor(b)
    const turn = entering ? -b.a : b.a
    const { yaw, pitch, vx, vz } = view
    const facing = me.rotation.y
    view.inside = entering ? b : null
    view.firstPerson = entering
    if (entering) p.set(b.x + lateral, 0, b.z + 14.35)
    else p.set(b.door[0] + lateral*cos(b.a), 0, b.door[1] - lateral*sin(b.a))
    resetView(yaw + turn, true)
    view.pitch = Math.max(-.22, Math.min(.26, pitch))
    me.rotation.y = facing + turn
    view.vx = vx*cos(turn) + vz*sin(turn)
    view.vz = vz*cos(turn) - vx*sin(turn)
  }
  function updateDoors() {
    let label = ''
    const walking = view.walking && !view.flying && !view.ride && !dlg.open && tourIndex < 0
    const floor = view.inside
    if (walking && (floor?.upper || floor?.lower || floor?.kind === 'cafe')) {
      const x = p.x - floor.x, z = p.z - floor.z
      const lift = Math.abs(x) < 1.8 && z < -14
      const stairs = (floor.lower || floor.kind === 'residence') && Math.abs(x-6.31)<1.8 && z < -14 && p.y > 1
      const exit = Math.abs(x) < 2.6 && z > 15 && p.y < 1.6
      if ((floor.upper || floor.lower) && ((lift || stairs) && view.vz < 0 || exit && floor.lower && view.vz > 0)) {
        const next = exit ? floor.lower : floor.upper || floor.lower
        enterBuilding(next)
        p.set(next.x, 0, next.z - 10)
        resetView(pi)
        note(next.name + (next.level ? ' · Rooms ' + next.level + '01–' + next.level + '04' : ' · Ground floor'))
      } else if (exit && view.vz > 0) {
        if (floor.upper) crossDoor(floor, false, Math.max(-1.2, Math.min(1.2, x)))
        else leaveBuilding()
      }
    }
    if (!view.inside) {
      let distance = 9.5
      nearDoor = null
      for (let b of buildings) {
        let d = Math.hypot(p.x - b.door[0], p.z - b.door[1])
        if (b.name === 'AB2' && ab2EntryAt(p)) d = 0
        if (d < distance) {
          distance = d
          nearDoor = b
        }
      }
      if (nearDoor && p.y < 1.6) {
        const b = nearDoor
        const auto = b.kind === 'cafe'
        const inward = view.vx * sin(b.a) + view.vz * cos(b.a) < -.1
        if (b.upper) {
          const dx = p.x - b.door[0], dz = p.z - b.door[1]
          const lateral = dx*cos(b.a) - dz*sin(b.a)
          const depth = dx*sin(b.a) + dz*cos(b.a) + b.recess
          if (walking && inward && Math.abs(lateral) < 1.65 && depth < .55 && depth > -1.25)
            crossDoor(b, true, lateral)
          nearDoor = null
        } else if (auto && walking && inward && distance < 3.1) {
          enterBuilding(b)
          nearDoor = null
        } else label = (auto ? 'Walk in · ' : 'Enter ') + b.name
      }
    } else if (
      !view.inside.upper && !view.inside.lower &&
      p.y < 1.6 &&
      Math.abs(p.x - view.inside.x) < 3.7 &&
      p.z - view.inside.z > (view.inside.personal ? 3 : 13)
    )
      label = 'Exit to campus'
    $('enter').hidden = !label || tourIndex >= 0
    $('enter').textContent = label + '  [E]'
    $('indoors').hidden = !view.inside
    $('exit').hidden = !view.inside
    $('viewMode').textContent = view.firstPerson ? '3rd person' : '1st person'
    $('viewMode').hidden = !view.inside
  }
  function placeName() {
    let x = p.x - view.inside.x,
      z = p.z - view.inside.z
    if (Math.abs(x) < 9) return view.inside.name
    return view.inside.name + ' · ' + roomNames[view.inside.rooms[Number(x > 0) + 2 * Number(z > 0)]]
  }

  function travel(name) {
    stopTour()
    view.inside = null
    view.firstPerson = false
    let [x, z, a] = areas[name]
    p.set(x, 0, z)
    resetView(a)
    view.zoom = name === 'AB1 lobby' ? 7.5 : 10
    if (name === 'Football ground') {
      p.x -= 1.7 + 1.25 * Math.floor(net.self / 2)
      p.z += net.self % 2 ? -1.25 : 1.25
      resetView(-pi / 2)
      view.pitch = 0.32
      view.zoom = 5
    }
    if (name === 'Girls’ hostels') {
      view.pitch = -0.17
      view.zoom = 5
    }
    if (name === 'AB2 games') {
      view.pitch = 0.44
      view.zoom = 6
    }
    if (name === 'Mountain trek') {
      view.pitch = -.14
      view.zoom = 7
    }
    if (name === 'Special Block') view.pitch = -.23
    if (name === 'Boys’ hostels') view.pitch = -0.11
    if (name === 'G2 hostel' || name === 'AB2 east entrance') {
      view.pitch = -0.25
      view.zoom = 6
    }
    if (name === 'Hostel walk' || name === 'Hostel checkpoint') {
      view.pitch = 0.04
      view.zoom = 4
    }
    if (name === 'Block 2' || name === 'Block 3') {
      view.pitch = -0.31
      view.zoom = 5
    }
  }
  let tourIndex = -1,
    chatWasOpen = false
  // Outdoor positions share each landmark's rotated coordinate frame.
  function outdoor(x, z, a, u, v, turn = 0, tilt = -0.08) {
    return {
      x: x * scale + u * cos(a) + v * sin(a),
      z: z * scale + v * cos(a) - u * sin(a),
      yaw: a + turn,
      tilt,
    }
  }
  function indoor(name, x, z, yaw = 0, tilt = -0.08) {
    let b = buildings.find((t) => t.name === name)
    return { b, x: x + b.x, z: z + b.z, yaw, tilt }
  }
  const stops = [
    ['Main entrance', '0-main', outdoor(47, 52, 0.09, -9.45, -7.7, pi, -0.024)],
    ['VIT campus', '1-vit', outdoor(139, 215, -2.9, 13, 50, 0.27, -0.14)],
    ['Winged lion', '2-lion', outdoor(-12, 419, pi / 2, 0, 14, 0, -0.03)],
    ['Chancellor’s residence', '3-cr', outdoor(136, 565, -0.1, -1, 20, 0, -0.1)],
    ['Multipurpose hall', '4-mph', outdoor(-12, 419, pi / 2, 11.12, 2.8, -0.86, -0.084)],
    ['AB1 reception', '5-ab01', indoor('AB1', -0.6, -5.1, 0, -0.11)],
    ['AB2 portico', '6-ab02', outdoor(ab2Site.x, ab2Site.z, ab2Site.angle, entryOffset, 8.1, 0, -0.18)],
    ['AB1 cafés', '7-ab03', outdoor(84, 295, 0, 0, 0, -0.71, -0.21)],
    ['Lab road at night', '8-lc01', outdoor(54, 158, 0, 0, 0, -2.51, -0.052)],
    ['Lab complex', '9-lc02', indoor('Lab complex', 1.2, 3, 0.11, -0.18)],
    ['Lab courtyard', '10-lc03', indoor('Lab complex', 0, 11, 0, -0.12)],
    ['Auditorium foyer', '11-audi', indoor('AB1', 0.6, 8.5, pi / 2, -0.045)],
    ['Jogging track', '12-ground', outdoor(track.x, track.z, track.angle, 0, 0, pi, -0.11)],
    [
      'Mayuri mess',
      '13-hostel',
      outdoor(messSite.x, messSite.z, messSite.angle, 0, messSite.door + 4, pi, -0.1),
    ],
    ['Bridge', '14-bridge', outdoor(19, 521, 0.04, 0, -14, pi, -0.01)],
    ['Hostel courtyard', '15-block', indoor('Hostel 2', 1, 10, 0.08, -0.19)],
  ]
  function stopTour() {
    if (tourIndex < 0) return
    tourIndex = -1
    lighting(false)
    cam.fov = 59
    cam.updateProjectionMatrix()
    $('tourBar').hidden = true
    document.body.classList.remove('touring')
    if (chatWasOpen) toggleTalk(true)
    view.firstPerson = !!view.inside
  }
  function visit(i) {
    $('notice').textContent = ''
    if (tourIndex === -1) {
      chatWasOpen = !$('talk').classList.contains('closed')
      toggleTalk(false)
    }
    tourIndex = (i + stops.length) % stops.length
    let [title, id, v] = stops[tourIndex]
    view.inside = v.b || null
    if (view.inside && !view.inside.built) constructFloor(view.inside)
    resetView(v.yaw)
    p.set(v.x, 0, v.z)
    view.pitch = v.tilt
    view.firstPerson = true
    cam.fov = innerWidth < 600 ? 85 : 68
    cam.updateProjectionMatrix()
    lighting(id === '8-lc01')
    $('tourBar').hidden = false
    document.body.classList.add('touring')
    $('tourChoice').value = tourIndex
    $('tourSource').href = 'https://vitsta360.techynar.com/explore?scene=' + id
  }
  stops.forEach(([name], i) => $('tourChoice').add(new Option(i + 1 + ' / 16   ' + name, i)))
  $('tourChoice').onchange = (e) => {
    visit(+e.target.value)
    e.target.blur()
  }
  $('tourChoice').onkeydown = (e) => e.stopPropagation()
  $('tourBack').onclick = () => visit(tourIndex - 1)
  $('tourForward').onclick = () => visit(tourIndex + 1)
  $('tourEnd').onclick = stopTour
  travel('AB2')
  function openMap() {
    panel(
      'Campus map',
      '<label class="mapSearch">Find a destination<input type="search" id="findStop" placeholder="Search AB2, hostels, cafés…" autocomplete="off"></label><small id="mapHint">Choose a stop to travel. The arrow marks your location.</small><canvas id="plan" width="1250" height="936"></canvas><div id="stops"></div>',
    )
    let plan = $('plan'),
      ctx = plan.getContext('2d'),
      spots = [],
      active = -1
    function render() {
      ctx.save()
      ctx.fillStyle = '#b1ce8d'
      ctx.fillRect(0, 0, 1250, 936)
      ctx.translate(77, 23)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.fillStyle = '#488d99'
      for (const outline of ponds) {
        ctx.beginPath()
        for (const [x, z] of outline) ctx.lineTo(x, z)
        ctx.closePath()
        ctx.fill()
      }
      for (let [x, z, w, d] of [
        [115, 160, 117, 99],
        [383, 664, 137 / scale, 105 / scale],
      ]) {
        ctx.fillStyle = '#dac09b'
        ctx.fillRect(x - w / 2, z - d / 2, w, d)
      }
      ctx.save()
      ctx.translate(track.x, track.z)
      ctx.rotate(-track.angle)
      ctx.scale(1 / scale, 1 / scale)
      for (const [r, fill] of [
        [track.radius, '#965c42'],
        [track.radius - track.lane, '#dfcd9c'],
      ]) {
        ctx.beginPath()
        ctx.roundRect(-track.straight / 2 - r, -r, track.straight + 2 * r, 2 * r, r)
        ctx.fillStyle = fill
        ctx.fill()
      }
      ctx.restore()
      ctx.save()
      ctx.scale(1/scale,1/scale)
      for (const [radius,color] of [[113,'#92a899'],[89,'#819693'],[64,'#c0cfd0'],[34,'#f2f8f8']]) {
        ctx.beginPath()
        ctx.ellipse(center,199,radius,radius*1.18,0,0,2*pi)
        ctx.fillStyle=color
        ctx.fill()
      }
      ctx.beginPath()
      for(let z=start+15; z>=end-15; z--) ctx.lineTo(trail(z),z)
      ctx.strokeStyle='#9a502e'
      ctx.lineWidth=6
      ctx.stroke()
      ctx.restore()
      for (let route of routes) {
        ctx.beginPath()
        for (let [x, z] of route) ctx.lineTo(x, z)
        for (let [w, col] of [
          [17, '#fff0ce'],
          [10, '#879089'],
        ]) {
          ctx.strokeStyle = col
          ctx.lineWidth = w
          ctx.stroke()
        }
      }
      ctx.save()
      ctx.scale(1 / scale, 1 / scale)
      ctx.translate(football.x, football.z)
      const { length, width } = football
      ctx.fillStyle = '#508b42'
      ctx.fillRect(-length / 2, -width / 2, length, width)
      ctx.strokeStyle = 'white'
      ctx.lineWidth = 1
      ctx.strokeRect(-length / 2, -width / 2, length, width)
      ctx.beginPath()
      ctx.arc(0, 0, 5, 0, 2 * pi)
      ctx.stroke()
      ctx.restore()
      ctx.strokeStyle = '#b92d25'
      ctx.lineWidth = 5
      for (const path of coveredRoutes) {
        ctx.beginPath()
        for (const [x, z] of path) ctx.lineTo(x / scale, z / scale)
        ctx.stroke()
      }
      for (let [x, z, w, d, c, s, base] of walls) {
        if (base > 0) continue
        ctx.save()
        ctx.translate(x / scale, z / scale)
        ctx.rotate(-Math.atan2(s, c))
        ctx.scale(1 / scale, 1 / scale)
        ctx.fillStyle = '#695348'
        ctx.fillRect(-w, -d + 4, 2 * w, 2 * d)
        ctx.fillStyle = '#f6e7ca'
        ctx.fillRect(-w, -d, 2 * w, 2 * d)
        ctx.restore()
      }
      ctx.font = 'bold 26px Arial'
      ctx.textAlign = 'center'
      ctx.fillStyle = '#183552'
      ctx.fillText('N ↑', 1090, 79)
      for (let [i, [x, z]] of spots.entries()) {
        ctx.fillStyle = i === active ? '#335aa0' : '#14243a'
        ctx.beginPath()
        ctx.arc(x, z, 21, 0, pi * 2)
        ctx.fill()
        ctx.strokeStyle = 'white'
        ctx.lineWidth = 2
        ctx.stroke()
        ctx.fillStyle = '#c2fa60'
        ctx.fillText(i + 1, x, z + 9)
      }
      ctx.translate(
        (view.inside ? view.inside.door[0] : p.x) / scale,
        (view.inside ? view.inside.door[1] : p.z) / scale,
      )
      ctx.rotate(-view.yaw)
      ctx.fillStyle = '#ff632b'
      ctx.beginPath()
      ctx.moveTo(0, -22)
      ctx.lineTo(-14, 14)
      ctx.lineTo(0, 8)
      ctx.lineTo(14, 14)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = 'white'
      ctx.lineWidth = 3
      ctx.stroke()
      ctx.restore()
    }
    const names = Object.keys(locations)
    for (let [i, name] of names.entries()) {
      let [x, z] = locations[name]
      if (i === 0) x += 57
      if (i === 1) x += 47
      if (i === 2) x -= 53
      if (name === 'Winged lion') z += 30
      if (name === 'MPH') x -= 25
      if (name === 'AB2') z += 24
      if (name === 'AB2 games') x -= 30
      if (name === 'Block 1') z -= 34
      if (name === 'Mayuri mess') z += 54
      spots.push([x, z])
      let b = btn(
        name,
        () => {
          travel(name)
          dlg.close()
        },
        $('stops'),
      )
      b.insertAdjacentHTML('afterbegin', '<span>' + (i + 1) + '</span>')
      b.onmouseenter = b.onfocus = () => {
        active = i
        render()
      }
    }
    const filter = $('findStop')
    const simplify = (s) =>
      s
        .normalize('NFD')
        .replace(/[\u0300-\u036f’']/g, '')
        .toLowerCase()
        .trim()
    filter.oninput = () => {
      const query = simplify(filter.value)
      let matches = 0
      Array.from($('stops').children).forEach((button, i) => {
        button.hidden =
          !simplify(names[i] + (names[i] === 'AB2 games' ? ' chess ludo board games' : '')).includes(query) &&
          String(i + 1) !== query
        if (!button.hidden) matches++
      })
      $('mapHint').textContent = !matches
        ? 'No destinations found. Try a shorter name.'
        : query
          ? 'Tap a result or press Enter to travel to the first match.'
          : 'Choose a stop to travel. The arrow marks your location.'
      plan.hidden = !!query
    }
    filter.onkeydown = (e) => {
      if (e.key !== 'Enter' || e.isComposing) return
      e.preventDefault()
      e.stopPropagation()
      $('stops').querySelector('button:not([hidden])')?.click()
    }
    plan.onclick = (e) => {
      let r = plan.getBoundingClientRect(),
        x = ((e.clientX - r.left) * 1250) / r.width - 77,
        z = ((e.clientY - r.top) * 936) / r.height - 23
      let ds = spots.map(([a, b]) => Math.hypot(x - a, z - b)),
        min = Math.min(...ds)
      if (min < 46) {
        travel(names[ds.indexOf(min)])
        dlg.close()
      }
    }
    render()
  }

  $('map').onclick = () => {
    openMap()
    $('content').insertAdjacentHTML(
      'beforeend',
      '<p><small>Unofficial reconstruction with compressed distances and approximate locations. Visual references from <a target="_blank" style="color:white" href="https://vitsta360.techynar.com/">VITsta360</a> and Esri World Imagery. CC0 materials and sky by <a href="https://polyhaven.com/" target="_blank" style="color:white">Poly Haven</a>. Map data © <a style="color:white" href="https://openstreetmap.org/copyright" target="_blank">OpenStreetMap contributors</a>.</small></p>',
    )
  }
  const backToSpawn = () => {
    travel('AB2')
    if (dlg.open) dlg.close()
    note('AB2 • Spawn')
  }
  $('respawn').onclick = backToSpawn
  const startStop = Number(new URLSearchParams(location.search).get('tour'))
  if (net.host && Number.isInteger(startStop) && startStop >= 1 && startStop <= stops.length)
    visit(startStop - 1)
  function updateHud() {
    let nearest = '',
      min = Infinity
    for (let [name, [x, z]] of Object.entries(areas)) {
      let l = Math.hypot(x - p.x, z - p.z)
      if (name === 'AB2 games') {
        // Only label the deck itself. The stage exit still belongs to AB2.
        const [cx, cz] = world.gameSites[2]
        if (Math.abs(p.x - cx) > 4.5 || p.z < cz - 4 || p.z > cz + 11.4) continue
      }
      if (name === 'AB2') l = Math.min(l, Math.hypot(p.x - ab2Site.x * scale, p.z - z))
      if (l < min) {
        min = l
        nearest = name
      }
    }
    if (!view.inside && elevation(p.x,p.z)>0) nearest = p.z <= end && Math.abs(p.x-center)<30 ? 'Summit market' : 'Mountain trek · '+Math.round(p.y)+' m'
    nearest = world.ball.label() || nearest
    const locationName =
      tourIndex >= 0 ? stops[tourIndex][0] : view.inside ? placeName() : view.onStage ? 'AB2 stage' : nearest
    const zone = $('zone'),
      count =
        ' · ' + (net.online ? net.players.size + (net.players.size === 1 ? ' player' : ' players') : 'Solo')
    if (zone.textContent !== locationName + count) {
      const detail = document.createElement('span')
      if (net.online) detail.className = 'visuallyHidden'
      detail.textContent = count
      zone.replaceChildren(locationName, detail)
    }
    const seat = view.seat || world.lounge.nearest(p)
    const gamesLabel = $('gamesLabel')
    const gamesText = view.seat?.label === 'Chess' && !view.atTable ? 'Play chess' : 'Games'
    if (gamesLabel.textContent !== gamesText) gamesLabel.textContent = gamesText
    const play = $('play')
    const shop = tourIndex < 0 && counterAt(p)
    if (shop) {
      play.hidden = false
      const label = shop.name + ' · Free ' + shop.snack + ' [E]'
      if (play.textContent !== label) play.textContent = label
      return
    }
    const board = tourIndex < 0 && !view.seat && world.noticeAt(p)
    if (board) {
      play.hidden = false
      const label = 'Read ' + board.title + ' [E]'
      if (play.textContent !== label) play.textContent = label
      return
    }
    if (tourIndex < 0 && world.ball.canKick()) {
      play.hidden = false
      if (play.textContent !== 'Kick ball [E]') play.textContent = 'Kick ball [E]'
      return
    }
    play.hidden =
      tourIndex >= 0 || p.y > 1.5 || (!seat && !tables.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < 4))
    const table = world.lounge.nearbyGame(p)
    const label = view.seat
      ? 'Stand up'
      : seat
        ? seat.label === 'Swing'
          ? 'Ride swing'
          : 'Sit · ' + seat.label
        : table === 2
          ? 'Play chess'
          : table === 1
            ? 'Play Ludo'
            : 'Play at this table'
    if (play.textContent !== label) play.textContent = label
  }
  return {
    travel,
    updateDoors,
    updateHud,
    stopTour,
    get touring() {
      return tourIndex >= 0
    },
  }
}
