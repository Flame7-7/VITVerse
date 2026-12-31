export const RANGE = 30

export function gainAt(distance) {
  if (!Number.isFinite(distance) || distance < 0) return 0
  return Math.min(1, Math.max(0, (RANGE - distance) / (RANGE - 3)))
}

// A talker calls a listener. When both can speak, the lower seat calls
// and the other answers with their own microphone on the same connection.
export function callerFor(a, b) {
  if (!a?.voice || !b?.voice || a.id === b.id) return null
  if (a.voice === true && b.voice === true) return Math.min(a.id, b.id)
  if (a.voice === true) return a.id
  if (b.voice === true) return b.id
  return null
}

export function createVoice({ $, note, dlg, panel, btn }, net, distance) {
  const calls = new Map(),
    retryAfter = new Map(),
    muted = new Set()
  let nextOffer = 0,
    mode = false,
    stream = null,
    requesting = false,
    generation = 0
  const mic = $('mic')
  let context, localMeter
  function startMeters() {
    try {
      context ??= new AudioContext()
      context.resume().catch(() => {})
    } catch {}
  }
  function meter(media) {
    if (!context) return
    try {
      const source = context.createMediaStreamSource(media),
        analyser = context.createAnalyser()
      analyser.fftSize = 1024
      source.connect(analyser)
      const data = new Float32Array(analyser.fftSize)
      let next = 0,
        until = 0
      return {
        close() {
          source.disconnect()
          analyser.disconnect()
        },
        active(now) {
          if (now >= next) {
            next = now + 60
            analyser.getFloatTimeDomainData(data)
            let power = 0
            for (const sample of data) power += sample * sample
            if (power / data.length > 0.000144) until = now + 260
          }
          return now < until
        },
      }
    } catch {
      return null
    }
  }
  function speaking(id, now) {
    if (id === net.self) return !!localMeter?.active(now)
    const entry = calls.get(id)
    return !!(entry?.audio && !entry.audio.muted && !entry.audio.paused && entry.meter?.active(now))
  }
  const chatMic = $('chatMic')
  chatMic.onclick = () => mic.click()
  function indicator() {
    $('voiceLabel').textContent = requesting
      ? 'Cancel mic'
      : mode === true
        ? 'Mic on'
        : mode
          ? 'Listening'
          : 'Voice off'
    mic.classList.toggle('active', !!mode || requesting)
    mic.title = mode === true ? 'Turn off your microphone and leave voice' : 'Nearby voice options'
    chatMic.dataset.mode = requesting ? 'pending' : mode === true ? 'live' : mode || 'off'
    chatMic.title = requesting
      ? 'Cancel microphone request'
      : mode === 'listen'
        ? 'Listening · Voice options'
        : mic.title
    chatMic.setAttribute('aria-label', chatMic.title)
    chatMic.setAttribute('aria-pressed', String(mode === true))
  }
  function detach(id) {
    const entry = calls.get(id)
    if (!entry) return
    calls.delete(id)
    entry.meter?.close()
    if (entry.audio) {
      entry.audio.muted = true
      entry.audio.pause()
      entry.audio.srcObject = null
    }
    entry.call.close()
  }
  function stop(notify = true) {
    generation++
    requesting = false
    const enrolled = mode !== false
    mode = false
    const old = stream
    localMeter?.close()
    localMeter = null
    context?.close().catch(() => {})
    context = null
    stream = null
    old?.getTracks().forEach((track) => track.stop())
    for (const id of calls.keys()) detach(id)
    retryAfter.clear()
    if (notify && enrolled) net.send({ voice: false })
    indicator()
  }
  function canConnect(id) {
    const local = net.players.get(net.self),
      remote = net.players.get(id)
    return mode && local?.voice === mode && remote?.address && gainAt(distance(id)) > 0
      ? callerFor(local, remote)
      : null
  }
  function play(audio) {
    audio.play().catch((err) => {
      if (audio.srcObject && err.name === 'NotAllowedError') note('Tap to hear nearby players.')
    })
  }
  function volume(id, audio) {
    const gain = gainAt(distance(id))
    audio.muted = muted.has(id) || gain === 0
    audio.volume = audio.muted ? 0 : gain
  }
  function updateVolumes() {
    for (const [id, { audio }] of calls) if (audio) volume(id, audio)
  }
  function trackCall(id, call, initiator) {
    const remote = net.players.get(id)
    const entry = {
      call,
      initiator,
      address: remote.address,
      remoteMode: remote.voice,
      since: performance.now(),
      audio: null,
    }
    calls.set(id, entry)
    const ended = () => {
      if (calls.get(id) !== entry) return
      retryAfter.set(id, performance.now() + 900)
      detach(id)
    }
    call.on('close', ended)
    call.on('error', ended)
    call.on('stream', (incoming) => {
      if (calls.get(id) !== entry) return
      if (canConnect(id) !== initiator || entry.remoteMode !== true) return ended()
      const tracks = incoming.getAudioTracks()
      if (tracks.length !== 1 || incoming.getVideoTracks().length) return ended()
      if (entry.audio) return
      const audio = new Audio()
      entry.audio = audio
      entry.meter = meter(incoming)
      audio.dataset.player = String(id)
      volume(id, audio)
      audio.srcObject = incoming
      tracks[0].addEventListener('ended', ended, { once: true })
      play(audio)
    })
  }
  function accept(id, call) {
    if (canConnect(id) !== id || calls.has(id) || call.peer !== net.players.get(id)?.address) {
      call.close()
      return
    }
    trackCall(id, call, id)
    try {
      call.answer(mode === true ? stream : undefined)
    } catch {
      detach(id)
    }
  }
  function sync() {
    if (!mode) return
    updateVolumes()
    const now = performance.now()
    for (const [id, entry] of calls) {
      const remote = net.players.get(id)
      const pc = entry.call.peerConnection
      const invalid =
        remote?.address !== entry.address ||
        remote?.voice !== entry.remoteMode ||
        canConnect(id) !== entry.initiator
      const failed =
        ['failed', 'closed'].includes(pc?.connectionState) ||
        (now - entry.since > 9000 &&
          (!entry.call.open ||
            !pc ||
            pc.connectionState !== 'connected' ||
            (remote?.voice === true && !entry.audio)))
      if (invalid || failed) {
        detach(id)
        retryAfter.set(id, now + (failed ? 1200 : 300))
      }
    }
    // Space out outgoing offers when a crowd enters voice together.
    if (mode !== true || !stream || now < nextOffer) return
    for (const id of net.players.keys()) {
      if (id === net.self || calls.has(id) || canConnect(id) !== net.self) continue
      // Let the host's roster reach both ends before making a new offer.
      if (!retryAfter.has(id)) {
        retryAfter.set(id, now + 200)
        continue
      }
      if (now < retryAfter.get(id)) continue
      retryAfter.set(id, now + 1200)
      const call = net.call(id, stream)
      if (call) {
        trackCall(id, call, net.self)
        nextOffer = now + 400
        break
      }
    }
  }
  function roster(previous, next) {
    if (!next.size) {
      stop(false)
      muted.clear()
      return
    }
    for (const id of previous.keys())
      if (!next.has(id)) {
        detach(id)
        muted.delete(id)
        retryAfter.delete(id)
      }
    sync()
  }
  function toggleMute(id) {
    if (!net.players.has(id) || id === net.self) return
    if (muted.has(id)) muted.delete(id)
    else muted.add(id)
    updateVolumes()
  }
  async function enableMicrophone() {
    if (!net.online || requesting) return
    const token = ++generation
    requesting = true
    indicator()
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
        video: false,
      })
      if (token !== generation || !net.online) {
        media.getTracks().forEach((track) => track.stop())
        return
      }
      for (const id of calls.keys()) detach(id)
      retryAfter.clear()
      stream = media
      localMeter = meter(media)
      mode = true
      media.getAudioTracks()[0].addEventListener(
        'ended',
        () => {
          if (stream === media) {
            stop()
            note('Microphone disconnected. Voice is off.')
          }
        },
        { once: true },
      )
      if (!net.send({ voice: true })) {
        stop(false)
        return
      }
      note('Mic on. Nearby voice participants can hear you.')
    } catch {
      if (token === generation) note('Microphone unavailable. You can still choose Listen only.')
    } finally {
      if (token === generation) {
        requesting = false
        indicator()
      }
    }
  }
  mic.onclick = () => {
    if (!net.online) return note('Join a public campus to use voice.')
    if (requesting || mode === true) {
      stop()
      return
    }
    panel(
      'Nearby voice',
      '<div class="roomPane"><p>Voices fade as you move apart. Only players who join voice can hear one another.</p>' +
        '<small>Voice connects you directly to other players and can reveal your IP address. Use the Public menu to mute someone.</small><div id="voiceChoices"></div></div>',
    )
    btn(
      'Turn mic on',
      () => {
        dlg.close()
        startMeters()
        enableMicrophone()
      },
      $('voiceChoices'),
    ).className = 'primary'
    if (mode === 'listen')
      btn(
        'Leave voice',
        () => {
          dlg.close()
          stop()
        },
        $('voiceChoices'),
      )
    else
      btn(
        'Listen only',
        () => {
          dlg.close()
          if (!net.online) return
          mode = 'listen'
          startMeters()
          if (!net.send({ voice: mode })) mode = false
          indicator()
        },
        $('voiceChoices'),
      )
  }
  addEventListener('click', () => {
    for (const { audio } of calls.values()) if (audio?.srcObject && audio.paused) play(audio)
  })
  setInterval(sync, 200)
  indicator()
  function failed() {
    stop(false)
    note('Voice connection failed. You can still play and use text chat.')
  }
  return { speaking, accept, roster, failed, updateVolumes, toggleMute, isMuted: (id) => muted.has(id) }
}
