import { emotes, dances, currentAction } from './appearance.js'

export function createEmotes(ui, view, navigation, club, players, gestureStep) {
  const { $, dlg, btn, panel, note } = ui
  let until = 0
  const paired = (action) => ['highFive', 'handshake', 'bump'].includes(action)
  let matched = false
  $('ride').onclick = () => {
    if (view.seeking) return note('Finish hide and seek before riding.')
    if (view.ride) {
      view.ride = null
      note('Back on foot')
      return
    }
    if (!available() || view.inside || club.active || view.atTable || view.seat)
      return note('Stand outside, away from the stage, to ride.')
    panel(
      'Campus rides',
      '<p>Steer with your usual controls. Hold Shift or push the joystick fully for extra speed. Press B or choose Ride again to hop off.</p>',
    )
    for (const [ride, name] of [
      ['bike', 'Bicycle'],
      ['scooter', 'Scooter'],
    ])
      btn(name, () => {
        clear()
        view.ride = ride
        dlg.close()
        note(name + ' · B or Menu → Ride to hop off')
      })
  }
  function clear() {
    view.emote = null
    view.dance = 0
    until = 0
  }
  function available() {
    if (navigation.touring) return false
    if (!view.grounded || view.flying) {
      note('Land first to use emotes.')
      return false
    }
    return true
  }
  function perform(action) {
    if (!available()) return
    if (action === 'sit' && !view.seat && !$('play').hidden && $('play').textContent.startsWith('Sit · ')) {
      $('play').click()
      return
    }
    view.ride = null
    matched = false
    const stop = action === view.emote && action === 'sit'
    clear()
    if (!stop) {
      view.emote = action
      until = action === 'sit' ? Infinity : performance.now() + (paired(action) ? 8500 : 3000)
      if (paired(action)) note('Stand close together and choose the same emote.')
    }
    if (dlg.open) dlg.close()
  }
  function selectDance(i) {
    view.ride = null
    clear()
    if (club.active) club.danceMove(i)
    else view.dance = i
    dlg.close()
  }
  $('gestures').onclick = () => {
    if (!available()) return
    panel('Emotes', '<div id="gesturesList"></div><h3>Dances</h3><div id="danceList"></div>')
    btn(view.emote === 'sit' ? 'Stand' : 'Sit', () => perform('sit'), $('gesturesList'))
    for (const [key, name] of Object.entries(emotes)) btn(name, () => perform(key), $('gesturesList'))
    $('gesturesList').append(
      Object.assign(document.createElement('p'), {
        textContent: 'Choose the same handshake, high five or fist bump near a friend.',
      }),
    )
    btn('Group dances & poses', () => $('life').click(), $('gesturesList'))
    dances.forEach((name, i) => btn(name, () => selectDance(i), $('danceList')))
  }
  window.addEventListener('keydown', (e) => {
    if (dlg.open || navigation.touring || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.target.closest?.('input,textarea,[contenteditable]')) return
    if (e.code === 'KeyB') $('ride').click()
    if (e.code === 'KeyG') $('gestures').click()
    if (e.code === 'KeyX') perform('sit')
  })
  function update(now, dt) {
    if (view.flying || !view.grounded || view.inside || view.atTable || view.seat || club.active)
      view.ride = null
    if (view.atTable) {
      view.emote = 'sit'
      return
    }
    if (view.walking || !view.grounded || navigation.touring) clear()
    else if (!view.seat && view.emote && now >= until) view.emote = null
    if (paired(view.emote)) {
      const p = players.partner(view.emote)
      if (p) {
        if (!matched || until - now > 1180) gestureStep(p, view.emote === 'bump' ? 1.32 : 1.17, dt)
        if (!matched) {
          matched = true
          until = now + 1900
          note(emotes[view.emote] + '!')
        }
      }
    }
  }
  function pose() {
    const index = club.active ? club.dance : view.dance
    const action = currentAction(view, index)
    return { action, move: action === 'dance' ? index : 0 }
  }
  return { pose, update }
}
