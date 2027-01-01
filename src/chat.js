export function createChat(ui, controls, net, showBubble) {
  const { $, note } = ui
  const panel = $('talk')
  const grip = document.createElement('button')
  grip.id = 'chatResize'
  grip.title = 'Drag or use arrow keys to resize chat. Double-click to reset.'
  grip.setAttribute('aria-label', grip.title)
  grip.textContent = '◢'
  panel.append(grip)
  const key = 'vitverse.chatSize'
  function resize(w, h) {
    if (!Number.isFinite(w) || !Number.isFinite(h)) return
    panel.style.setProperty('--chat-width', Math.max(232, Math.min(innerWidth - 24, w)) + 'px')
    panel.style.setProperty('--chat-height', Math.max(52, Math.min(innerHeight - 135, h)) + 'px')
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify([panel.offsetWidth, $('history').offsetHeight])) } catch {}
  }
  try {
    const size = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(size)) resize(size[0], size[1])
  } catch {}
  grip.onpointerdown = e => {
    e.preventDefault()
    grip.setPointerCapture(e.pointerId)
    const w = panel.offsetWidth, h = $('history').offsetHeight
    grip.onpointermove = m => resize(w + m.clientX - e.clientX, h + m.clientY - e.clientY)
  }
  grip.onlostpointercapture = () => {
    grip.onpointermove = null
    save()
  }
  grip.onkeydown = e => {
    const step = { ArrowLeft: [-20,0], ArrowRight: [20,0], ArrowUp: [0,-20], ArrowDown: [0,20] }[e.key]
    if (!step) return
    e.stopPropagation()
    e.preventDefault()
    resize(panel.offsetWidth + step[0], $('history').offsetHeight + step[1])
    save()
  }
  grip.ondblclick = () => {
    panel.style.removeProperty('--chat-width')
    panel.style.removeProperty('--chat-height')
    try { localStorage.removeItem(key) } catch {}
  }
  const historyLog = []
  const ignored = new Set()
  function log(text, name = '', id = null) {
    if (name && net.players.get(id)?.admin) name = 'ADMIN • ' + name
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
