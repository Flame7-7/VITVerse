const live = ['https://vitverse-campus-production.up.railway.app', 'https://vitverse-campus-interiors.foggypretzel1024.chatgpt.site'].includes(location.origin)
export let visitor
if (live) {
  visitor = crypto.randomUUID()
  try {
    const saved = localStorage.getItem('vit-visitor')
    if (/^[a-f0-9-]{36}$/.test(saved)) visitor = saved
    else localStorage.setItem('vit-visitor', visitor)
  } catch {}
}
const logged = new Set()
export function metric(kind) {
  if (!live || logged.has(kind)) return
  logged.add(kind)
  let source = 'Direct'
  try {
    const ref = document.referrer ? new URL(document.referrer).hostname : ''
    if (
      new URLSearchParams(location.search).get('utm_source')?.toLowerCase() === 'reddit' ||
      /(^|\.)(reddit\.com|redd\.it)$/.test(ref)
    )
      source = 'Reddit'
    else if (location.hash.startsWith('#campus-')) source = 'Invite'
    else if (ref && ref !== location.hostname) source = 'Other'
  } catch {}
  fetch('https://vitverse-campus-production.up.railway.app/visit', {
    method: 'POST',
    credentials: 'omit',
    mode: 'no-cors',
    referrerPolicy: 'strict-origin',
    keepalive: true,
    body: JSON.stringify({
      kind,
      id: visitor,
      source,
      device: matchMedia('(pointer:coarse)').matches ? 'Mobile' : 'Desktop',
    }),
  }).catch(() => {})
}
