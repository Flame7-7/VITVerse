export function createUI({ release }) {
  const $ = (id) => document.getElementById(id),
    dlg = document.querySelector('dialog')
  let timer
  function note(t) {
    $('notice').textContent = t
    clearTimeout(timer)
    timer = setTimeout(() => ($('notice').textContent = ''), 4600)
  }
  // Only local templates are passed here. Dynamic text uses DOM text nodes.
  function panel(title, template = '') {
    release()
    const body = $('content')
    body.innerHTML = template
    const heading = document.createElement('h2')
    heading.textContent = title
    body.prepend(heading)
    dlg.showModal()
  }
  function btn(label, fn, el = $('content')) {
    let b = document.createElement('button')
    b.textContent = label
    b.onclick = fn
    el.append(b)
    return b
  }
  return { $, dlg, panel, note, btn }
}
