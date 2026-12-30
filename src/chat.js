export function createChat(ui, controls, net, showBubble) {
  const { $, note } = ui
  const historyLog = []
  const ignored = new Set()
  function log(text, name = '', id = null) {
    historyLog.push({ text, name, id })
    if (historyLog.length > 40) historyLog.shift()
    const history = $('history')
    history.replaceChildren()
    for (const item of historyLog) {
      const row = document.createElement('div')
      if (item.name) {
        const label = document.createElement('strong')
        label.textContent = item.name + '  '
        row.append(label)
      }
      row.append(document.createTextNode(item.text))
      history.append(row)
    }
    history.scrollTop = history.scrollHeight
    if ($('talk').classList.contains('closed')) $('chat').textContent = 'Chat •'
  }
  function toggleTalk(show) {
    $('talk').classList.toggle('closed', !show)
    $('chat').textContent = 'Chat'
    $('chat').setAttribute('aria-expanded', String(show))
    $('collapse').setAttribute('aria-expanded', String(show))
    $('collapse').textContent = show ? '−' : '+'
    if (!show) $('say').blur()
  }
  function receive(id, text) {
    if (ignored.has(id)) return
    const name = net.players.get(id)?.name
    if (!name) return
    log(text, name, id)
    showBubble(id, text)
  }
  function toggleHidden(id) {
    if (ignored.has(id)) ignored.delete(id)
    else {
      ignored.add(id)
      showBubble(id, '')
      for (const line of historyLog) if (line.id === id) line.text = 'Message hidden'
    }
    log(ignored.has(id) ? 'Messages hidden.' : 'Messages visible again.', 'Room')
  }
  $('collapse').onclick = () => toggleTalk($('talk').classList.contains('closed'))
  $('chat').onclick = () => {
    toggleTalk(true)
    $('say').focus()
  }
  $('say').onfocus = controls.release
  $('say').onkeydown = (e) => {
    e.stopPropagation()
    if (e.key === 'Escape') e.target.blur()
  }
  $('chatForm').onsubmit = (e) => {
    e.preventDefault()
    const text = $('say').value.trim()
    if (text) {
      if (net.online) {
        if (!net.send({ chat: text })) {
          note('Message not sent. Check your text or wait a moment.')
          return
        }
        receive(net.self, text)
      } else log(text, 'You (solo)')
      $('say').value = ''
    }
    $('say').blur()
  }
  function roster(previous, next) {
    if (!previous.size || !next.size) {
      ignored.clear()
      historyLog.length = 0
      log(
        next.size
          ? next.size === 1
            ? 'Public campus ' + net.campus + ' is open. Waiting for other players.'
            : 'Joined public campus ' + net.campus + '.'
          : 'You are exploring solo.',
        'Room',
      )
    }
    for (const [id, player] of previous)
      if (!next.has(id)) {
        ignored.delete(id)
        if (next.size) log(player.name + ' left.', 'Room')
      }
    for (const [id, player] of next)
      if (!previous.has(id) && id !== net.self)
        log(player.name + (previous.size ? ' joined.' : ' is here.'), 'Room')
  }
  log('Welcome to VITVerse. Choose Play online to meet other players.')
  toggleTalk(innerWidth > 800 && innerHeight > 490)
  const compact = matchMedia('(max-width:800px), (max-height:490px)')
  compact.addEventListener('change', (e) => {
    if (e.matches) toggleTalk(false)
  })
  return { roster, receive, toggleTalk, toggleHidden, hidden: (id) => ignored.has(id) }
}
