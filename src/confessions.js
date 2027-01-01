export function createConfessions({ $, panel, note }, net) {
  $('confessions').onclick = async () => {
    panel('Campus confessions',
      '<small>Anonymous to players. An admin reviews each note. No names or contact details. Notes clear on server restart.</small>' +
      '<form id="noteForm"><textarea rows="3" aria-label="Your confession" placeholder="Something I never said on campus…" maxlength="160" required></textarea>' +
      '<button class="primary">Send for review</button><small role="status" id="noteStatus"></small></form>' +
      '<div id="noteWall">Loading notes…</div>')
    const wall = $('noteWall'), form = $('noteForm'), input = form.querySelector('textarea')
    if (!net.online || !net.confess) {
      form.querySelector('button').disabled = input.disabled = true
      $('noteStatus').textContent = ' Join a public campus to post.'
    }
    form.onsubmit = e => {
      e.preventDefault()
      if (!input.value.trim()) return
      $('noteStatus').textContent = net.confess?.(input.value.trim()) ? ' Sending…' : ' Reconnect to post.'
    }
    try {
      const response = await fetch('/confessions')
      if (!response.ok) throw Error()
      const notes = await response.json()
      wall.textContent = notes.length ? '' : 'No published notes yet.'
      for (const text of notes) {
        const card = document.createElement('article')
        card.textContent = text
        wall.append(card)
      }
    } catch { wall.textContent = 'Could not load notes. Reopen to try again.' }
  }
  return message => {
    if (!$('noteStatus')) return note(message)
    $('noteStatus').textContent = ' ' + message
    if (message === 'Sent for admin review.') $('noteForm').reset()
  }
}
