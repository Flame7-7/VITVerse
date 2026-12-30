import { emotes, dances, currentAction } from './appearance.js'

export function createEmotes(ui, view, navigation, club) {
  const { $, dlg, btn, panel, note } = ui
  let until = 0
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
    const stop = action === view.emote && action === 'sit'
    clear()
    if (!stop) {
      view.emote = action
      until = action === 'sit' ? Infinity : performance.now() + 3000
    }
    if (dlg.open) dlg.close()
  }
  function selectDance(i) {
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
    dances.forEach((name, i) => btn(name, () => selectDance(i), $('danceList')))
  }
  window.addEventListener('keydown', (e) => {
    if (dlg.open || navigation.touring || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code === 'KeyG') $('gestures').click()
    if (e.code === 'KeyX') perform('sit')
  })
  function update(now) {
    if (view.atTable) {
      view.emote = 'sit'
      return
    }
    if (view.walking || !view.grounded || navigation.touring) clear()
    else if (!view.seat && view.emote && now >= until) view.emote = null
  }
  function pose() {
    const index = club.active ? club.dance : view.dance
    const action = currentAction(view, index)
    return { action, move: action === 'dance' ? index : 0 }
  }
  return { pose, update }
}
