import { metric } from './metrics.js'
import { CAPACITY, requestedCampus, validName } from './protocol.js'

export function createRooms(ui, net, chat, voice) {
  const { $, dlg, note, panel, btn } = ui
  let nickname =
    ['Mango', 'Comet', 'Bamboo', 'Peacock', 'Pixel', 'Maple'][Math.floor(Math.random() * 6)] +
    Math.floor(Math.random() * 900 + 100)
  let target = requestedCampus(location.hash)
  const entry = $('invite')
  function clearLink() {
    target = null
    if (location.hash) history.replaceState(null, '', location.pathname + location.search)
  }
  function copyLink() {
    const input = $('campusLink')
    navigator.clipboard
      ?.writeText(input.value)
      .then(() => note('Public link copied'))
      .catch(() => input.select())
    if (!navigator.clipboard) input.select()
  }
  function showPlayers() {
    const area = $('campusList')
    if (!area) return
    $('campusCount').textContent = net.players.size + ' / ' + CAPACITY
    area.replaceChildren()
    for (const [id, player] of net.players) {
      const row = document.createElement('div')
      row.dataset.seat = id
      const identity = document.createElement('span')
      identity.textContent =
        player.name + (id === net.self ? ' (you)' : '') + (!net.dedicated && id === 0 ? ' · Host' : '')
      const status = document.createElement('small')
      status.textContent =
        player.voice === true ? 'Mic on' : player.voice === 'listen' ? 'Listening' : 'Voice off'
      if (player.voice) status.className = 'voiceActive'
      identity.append(status)
      row.append(identity)
      if (id !== net.self) {
        const actions = document.createElement('section')
        row.append(actions)
        const audio = btn(
          '',
          () => {
            voice.toggleMute(id)
            updateMute()
          },
          actions,
        )
        function updateMute() {
          const muted = voice.isMuted(id)
          audio.textContent = muted ? 'Unmute' : 'Mute'
          audio.setAttribute('aria-pressed', String(muted))
          audio.title = (muted ? 'Hear ' : 'Silence ') + player.name + ' on this device'
        }
        updateMute()
        const text = btn(
          chat.hidden(id) ? 'Show chat' : 'Hide chat',
          () => {
            chat.toggleHidden(id)
            text.textContent = chat.hidden(id) ? 'Show chat' : 'Hide chat'
          },
          actions,
        )
        if (net.report)
          btn(
            'Report',
            () => {
              const panel = document.createElement('div')
              panel.textContent = 'Choose the closest reason'
              ;['Harassment', 'Spam', 'Unsafe behaviour', 'Cheating'].forEach((reason, i) =>
                btn(
                  reason,
                  () => {
                    if (net.players.get(id)?.name !== player.name) return showPlayers()
                    if (net.report(id, i)) {
                      panel.textContent = 'Report sent for review.'
                    } else panel.textContent = 'Wait a few seconds before reporting again.'
                  },
                  panel,
                ),
              )
              btn('Cancel', showPlayers, panel)
              actions.replaceChildren(panel)
            },
            actions,
          )
        if (net.host) {
          const kick = btn(
            'Kick',
            () => {
              actions.replaceChildren()
              const confirm = btn(
                'Confirm kick',
                () => {
                  if (net.players.get(id) === player && net.kick(id))
                    note(player.name + ' was removed from this campus.')
                  else showPlayers()
                },
                actions,
              )
              confirm.className = 'kick'
              btn('Cancel', showPlayers, actions).focus()
            },
            actions,
          )
          kick.className = 'kick'
        }
      }
      area.append(row)
    }
  }
  function roomInfo() {
    panel(
      'Public campus ' + net.campus,
      '<div class="roomPane"><div class="rosterTitle">Players <strong id="campusCount"></strong></div><div id="campusList"></div>' +
        '<label for="campusLink">Anyone can join with this link</label><input readonly id="campusLink">' +
        '<div id="roomActions"></div></div>',
    )
    $('campusLink').value = location.origin + location.pathname + '#campus-' + net.campus
    btn('Copy public link', copyLink, $('roomActions')).className = 'primary'
    btn(
      'Leave campus',
      () => {
        dlg.close()
        net.leave('You left the public campus.')
      },
      $('roomActions'),
    )
    showPlayers()
  }
  function open(error = '') {
    if (net.online) return roomInfo()
    if (net.joining) {
      panel(
        'Finding a campus',
        '<div class="roomPane"><p>Looking for an open spot…</p><div id="cancelSearch"></div></div>',
      )
      btn(
        'Cancel',
        () => {
          net.leave()
          open()
        },
        $('cancelSearch'),
      )
      return
    }
    panel(
      target ? 'Public campus ' + target : 'Welcome to campus',
      `<form class="roomPane" id="joinForm"><p>Explore VIT Bhopal with up to ${CAPACITY} players or take a solo walk.</p>` +
        '<label for="nickname">Nickname</label><input id="nickname" required autocomplete="off" maxlength="18" spellcheck="false">' +
        '<small>Keep personal details private. We count visits and returns with a random browser ID. ' +
        (net.dedicated
          ? 'Optional voice calls can reveal your IP address to other voice participants.'
          : 'Peer-to-peer connections can reveal IP addresses to connected players.') +
        '</small>' +
        '<div id="roomError" role="alert"></div><button type="submit" class="primary" id="joinPublic">Join public campus</button>' +
        '<button type="button" id="solo">Explore solo</button></form>',
    )
    $('nickname').value = nickname
    $('nickname').addEventListener('focus', (e) => e.target.select())
    $('nickname').setAttribute('aria-label', 'Nickname')
    $('roomError').textContent = error
    $('solo').onclick = () => {
      metric('solo')
      clearLink()
      dlg.close()
    }
    $('joinForm').onsubmit = (e) => {
      e.preventDefault()
      const name = $('nickname').value.trim().normalize('NFC')
      if (!validName(name)) {
        $('roomError').textContent =
          'Start with a letter or number. Use up to 18 letters, numbers, spaces, dashes or underscores.'
        return
      }
      nickname = name
      net.join(name, target)
    }
  }
  function refresh() {
    $('inviteLabel').hidden = net.online
    entry.title = net.online
      ? 'Players and invite link · ' + net.players.size + ' / ' + CAPACITY
      : 'Join a public campus'
    $('inviteLabel').textContent = net.online
      ? 'Public · ' + net.players.size + '/' + CAPACITY
      : net.joining
        ? 'Connecting…'
        : 'Play online'
    if (net.online) showPlayers()
  }
  function status(reason) {
    refresh()
    if (net.joining) return open()
    if (net.online) {
      target = null
      if ($('cancelSearch') && dlg.open) dlg.close()
      return
    }
    clearLink()
    if (!net.online && dlg.open && $('voiceChoices')) dlg.close()
    if (reason) {
      if (dlg.open && $('cancelSearch')) open(reason)
      else {
        if (dlg.open && ($('campusList') || $('voiceChoices') || reason.includes('removed'))) dlg.close()
        note(reason)
      }
    }
  }
  entry.onclick = () => open()
  dlg.addEventListener('close', () => {
    if (!dlg.open && net.joining) net.leave()
  })
  return { open, status, refresh }
}
