import { campusServer } from '../server.js'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { once } from 'node:events'

const dedicated = process.argv.includes('--public')
// Both multiplayer modes need byte-range requests for seeking to the shared stage clock.
const server = campusServer({ dedicated })
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port + '/'
const errors = []
let browser
async function tab(context, url) {
  const page = await context.newPage()
  page.setDefaultTimeout(30000)
  page.on('pageerror', (err) => {
    errors.push(err.message)
    console.error(err.message)
  })
  page.on('response', (res) => {
    if (res.url().startsWith('http://127.0.0.1') && res.status() >= 400) errors.push(res.url())
  })
  await page.goto(url)
  await zone(page, 'Solo')
  return page
}
const zone = (page, text) => page.locator('#zone').filter({ hasText: text }).waitFor()
const button = (page, name) => page.getByRole('button', { name, exact: true }).click()
const close = (page) => page.keyboard.press('Escape')
async function menuAction(page, selector) {
  await page.click('#menu')
  await page.click(selector)
  await page.locator('#tray').waitFor({ state: 'hidden' })
}
async function say(from, to, message) {
  await from.click('#chat')
  await from.fill('#say', message)
  await from.press('#say', 'Enter')
  await to.locator('#history').filter({ hasText: message }).waitFor({ state: 'attached' })
  assert.equal(await to.locator('#history img').count(), 0)
}
async function join(page, nickname, count) {
  await page.fill('#nickname', nickname)
  await page.click('#joinPublic')
  try {
    await zone(page, count + ' player')
  } catch (error) {
    console.log(
      'Could not join',
      nickname,
      await page.evaluate(() => [
        document.querySelector('#zone')?.textContent,
        document.querySelector('#roomError')?.textContent,
        document.querySelector('dialog h2')?.textContent,
        innerWidth,
      ]),
    )
    throw error
  }
  await page.locator('dialog').waitFor({ state: 'hidden' })
}
async function waitAudio(page, expected) {
  try {
    await page.waitForFunction((ids) => {
      const live = window.testAudio.filter((a) => a.srcObject)
      return (
        live.length === ids.length &&
        ids.every((id) =>
          live.some(
            (a) =>
              a.dataset.player === id &&
              !a.paused &&
              !a.muted &&
              a.volume > 0 &&
              a.currentTime > 0 &&
              a.srcObject.getAudioTracks()[0].readyState === 'live',
          ),
        )
      )
    }, expected)
  } catch (error) {
    console.log(
      'Expected audio from',
      expected,
      'Current',
      await page.evaluate(() => ({
        zone: document.getElementById('zone').textContent,
        mic: document.getElementById('mic').textContent,
        streams: window.testAudio
          .filter((a) => a.dataset.player)
          .map((a) => [a.dataset.player, a.paused, a.volume, a.currentTime, !!a.srcObject]),
      })),
    )
    throw error
  }
}
async function enableVoice(page, listen = false) {
  if (!(await page.isVisible('#chatMic'))) await page.click('#chat')
  await page.click('#chatMic')
  await button(page, listen ? 'Listen only' : 'Turn mic on')
  await page
    .locator('#mic')
    .filter({ hasText: listen ? 'Listening' : 'Mic on' })
    .waitFor()
  assert.equal(await page.getAttribute('#chatMic', 'aria-pressed'), String(!listen))
}
async function testVoice(host, guest, third) {
  await third.click('#respawn')
  for (const page of [host, guest, third]) assert.equal(await page.evaluate(() => window.micTracks.length), 0)
  await enableVoice(guest)
  await enableVoice(third)
  await waitAudio(guest, ['2'])
  await waitAudio(third, ['1'])
  await waitAudio(host, [])
  await enableVoice(host, true)
  await waitAudio(host, ['1', '2'])
  await guest.locator('.tag.mine.talking').waitFor({ state: 'attached' })
  await host.locator('.tag:not(.mine).talking').first().waitFor({ state: 'attached' })
  console.log('PASS active mic indicators for self and listener')
  assert.equal(await host.evaluate(() => window.micTracks.length), 0)
  console.log(
    'PASS guest-to-guest voice with host offline from voice and listen-only without microphone access',
  )
  await enableVoice(host)
  await Promise.all([waitAudio(host, ['1', '2']), waitAudio(guest, ['0', '2']), waitAudio(third, ['0', '1'])])
  console.log('PASS all three speakers simultaneously hear the other two')
  await guest.click('#invite')
  assert.equal(await guest.getByRole('button', { name: 'Kick' }).count(), 0)
  const row = guest.locator('[data-seat="2"]')
  await row.getByRole('button', { name: 'Mute', exact: true }).click()
  assert.ok(
    await guest.evaluate(() =>
      window.testAudio.some((a) => a.dataset.player === '2' && a.srcObject && a.muted && a.volume === 0),
    ),
  )
  assert.ok(
    await guest.evaluate(() =>
      window.testAudio.some((a) => a.dataset.player === '0' && a.srcObject && !a.muted && a.volume > 0),
    ),
  )
  await waitAudio(host, ['1', '2'])
  await row.getByRole('button', { name: 'Unmute' }).click()
  await close(guest)
  await waitAudio(guest, ['0', '2'])
  console.log('PASS local mute, unaffected other speaker, unmute and independent text controls')
  await third.keyboard.down('w')
  try {
    await host.waitForFunction(() =>
      window.testAudio.some(
        (a) => a.srcObject && a.dataset.player === '2' && a.volume < 0.84 && a.volume > 0.1,
      ),
    )
  } finally {
    await third.keyboard.up('w')
  }
  await third.click('#map')
  await third.locator('#stops button').filter({ hasText: 'AB1 lobby' }).click()
  await third.click('#enter')
  await third.locator('#exit').waitFor()
  await waitAudio(guest, ['0'])
  await waitAudio(host, ['1'])
  await waitAudio(third, [])
  await third.click('#respawn')
  await waitAudio(third, ['0', '1'])
  await host.locator('#mic.active').waitFor()
  await host.click('#mic')
  await host.click('#respawn')
  await waitAudio(host, [])
  await waitAudio(guest, ['2'])
  assert.ok(await host.evaluate(() => window.micTracks.every((t) => t.readyState === 'ended')))
  await enableVoice(host)
  await waitAudio(host, ['1', '2'])
  console.log('PASS distance falloff, room separation, return to range and microphone restart')
}
async function multiplayer(context, host) {
  await host.fill('#nickname', '<invalid>')
  await host.click('#joinPublic')
  assert.match(await host.innerText('#roomError'), /Start with/)
  await join(host, 'Maple', 1)
  const guest = await tab(context, url)
  await join(guest, 'Comet', 2)
  const third = await tab(context, url)
  await join(third, 'Comet', 3)
  assert.equal(context.pages().length, 3)
  for (const page of [host, guest, third]) {
    await zone(page, '3 players')
    await page.waitForFunction(() => document.querySelectorAll('.tag:not([hidden])').length === 3)
    assert.deepEqual((await page.locator('.tag span').allTextContents()).sort(), [
      'Comet',
      'Comet-2',
      'Maple',
    ])
  }

  await menuAction(third, '#styleBtn')
  await button(third, 'Kai')
  await button(third, 'Outfit')
  await button(third, 'Mango')
  await button(third, 'Khaki')
  await button(third, 'Sage')
  await button(third, 'Hair')
  await button(third, 'Curls')
  await button(third, 'Copper')
  await button(third, 'Face')
  await button(third, 'Sienna')
  await button(third, 'Round')
  await button(third, 'Save look')
  const observers = [host, guest]
  const observe = async (action) =>
    Promise.all(
      observers.map((page) =>
        page
          .locator('.tag[data-action="' + action + '"]')
          .filter({ hasText: 'Comet-2' })
          .waitFor({ state: 'attached' }),
      ),
    )
  for (const other of observers) {
    await other
      .locator('.tag[title="Mango hoodie · Khaki trousers · Copper Curls · Sage backpack · Round"]')
      .filter({ hasText: 'Comet-2' })
      .waitFor()
  }
  await third.keyboard.press('x')
  await observe('sit')
  await third.keyboard.press('x')
  await observe('idle')
  await third.keyboard.press('g')
  await button(third, 'Clap')
  await observe('clap')
  await third.click('#gestures')
  await button(third, 'Robot')
  await observe('dance')
  await third.keyboard.down('w')
  try {
    await observe('walk')
  } finally {
    await third.keyboard.up('w')
  }
  await third.click('#respawn')
  await observe('idle')
  console.log(
    'PASS both observers receive the same guest outfit, sitting, gesture, dance and movement cancellation',
  )
  const flyer = guest.locator('.tag').filter({ hasText: 'Comet-2' })
  await third.keyboard.press('f')
  assert.equal(await third.getAttribute('#fly', 'aria-pressed'), 'true')
  await observe('fly')
  await third.keyboard.down('Space')
  try {
    await flyer.waitFor({ state: 'hidden' })
  } finally {
    await third.keyboard.up('Space')
  }
  await third.keyboard.down('c')
  try {
    await flyer.waitFor({ state: 'visible' })
  } finally {
    await third.keyboard.up('c')
  }
  await third.keyboard.press('f')
  assert.equal(await third.getAttribute('#fly', 'aria-pressed'), 'false')
  console.log('PASS keyboard flight, descent and landing with altitude relayed to a third tab')
  assert.match(await host.innerText('#history'), /Comet-2 joined/)
  await host.click('#invite')
  const link = await host.inputValue('#campusLink')
  assert.equal(link, url + '#campus-1')
  assert.equal(await host.locator('#campusList div').count(), 3)
  await close(host)
  await say(host, guest, '<img src=x> still text')
  await say(guest, third, 'reply from tab two')
  await third.locator('.speech').filter({ hasText: 'reply from tab two' }).waitFor()
  await say(third, guest, 'chat from tab three')
  await host.locator('#history').filter({ hasText: 'chat from tab three' }).waitFor()
  assert.equal(await third.locator('#nameTags img').count(), 0)
  const tag = guest.locator('.tag').filter({ hasText: 'Comet-2' })
  const initial = await tag.evaluate((el) => el.style.left)
  await third.keyboard.down('d')
  await guest.waitForFunction(
    (before) =>
      Array.from(document.querySelectorAll('.tag')).find((el) => el.lastChild.textContent === 'Comet-2')
        ?.style.left !== before,
    initial,
  )
  await third.keyboard.up('d')
  await guest.click('#invite')
  await guest
    .locator('#campusList div')
    .filter({ hasText: 'Comet-2' })
    .getByRole('button', { name: 'Hide chat' })
    .click()
  await close(guest)
  await third.waitForTimeout(850)
  await say(third, host, 'local visibility test')
  await guest.waitForTimeout(250)
  assert.doesNotMatch(await guest.innerText('#history'), /local visibility test/)
  assert.equal(await guest.locator('.speech').filter({ hasText: 'local visibility test' }).count(), 0)
  console.log(
    'PASS public matching without links in three tabs, unique names, bubbles, movement and guest relay',
  )
  await host.click('#games')
  await host.locator('#tables [data-game=Tic-tac-toe] button').first().click()
  await guest.click('#games')
  await guest.locator('#tables [data-game=Tic-tac-toe] button').first().click()
  await third.click('#games')
  await third.locator('#tables [data-game=Tic-tac-toe] button').first().click()
  await third.locator('#status').filter({ hasText: 'Watching' }).waitFor()
  await host.locator('#grid button').nth(4).click()
  await guest.locator('#grid button').nth(4).filter({ hasText: 'X' }).waitFor()
  await guest.locator('#grid button').nth(7).click()
  await host.locator('#grid button').nth(7).filter({ hasText: 'O' }).waitFor()
  await guest.locator('#grid button').nth(7).filter({ hasText: 'O' }).waitFor()
  assert.equal((await guest.locator('#grid button').allTextContents()).join(''), 'XO')
  await third.locator('#grid button').nth(7).filter({ hasText: 'O' }).waitFor()
  assert.equal(await third.locator('#grid button:enabled').count(), 0)
  await button(host, 'New game')
  await guest.waitForFunction(() => !document.querySelector('#grid').textContent)
  await close(host)
  await close(guest)
  await close(third)
  for (const p of [guest, third, host]) {
    await p.click('#games')
    await p.locator('#tables [data-game=Ludo]').locator('button').first().click()
    await p.locator('#seats span').filter({ hasText: 'You' }).waitFor()
  }
  await guest.locator('#seats span').nth(2).waitFor()
  await button(guest, 'Start Ludo')
  await button(guest, 'Roll dice')
  for (const p of [host, third, guest]) {
    await p.locator('#status').filter({ hasText: 'Rolled' }).waitFor()
  }
  for (const p of [host, guest, third]) {
    await close(p)
    await p.click('#respawn')
  }
  console.log('PASS table moves, spectator, reset and three-player Ludo')
  for (const p of [guest, third, host]) {
    await p.click('#map')
    await p.locator('#stops button').filter({ hasText: 'Football ground' }).click()
    await zone(p, 'Football 0 – 0')
    if (p !== third) await p.locator('#play').filter({ hasText: 'Kick ball' }).waitFor()
  }
  await guest.click('#play')
  await Promise.all([host, guest, third].map((p) => zone(p, '1 – 0')))
  for (const p of [host, guest, third]) await p.click('#respawn')
  console.log('PASS guest football shot and shared score in three tabs')

  await menuAction(host, '#sky')
  await button(host, 'Night')
  await host.locator('#clock').filter({ hasText: '22:00' }).waitFor({ state: 'attached' })
  await menuAction(host, '#sky')
  await button(host, 'Rain')
  await host.click('#map')
  await host.locator('#stops button').filter({ hasText: 'Hostel pond' }).click()
  await host.locator('#play').filter({ hasText: 'Sit · Bench' }).waitFor()
  await host.keyboard.press('x')
  await host.locator('#play').filter({ hasText: 'Stand up' }).waitFor()
  await guest.locator('.tag[data-action="sit"]').first().waitFor({ state: 'attached' })
  await host.click('#play')
  await host.click('#respawn')
  await menuAction(host, '#ambience')
  await host.locator('#ambientLevel').press('Home')
  assert.equal(await host.innerText('#levelText'), 'Muted')
  await host.locator('#ambientLevel').press('ArrowRight')
  await close(host)
  await menuAction(host, '#sky')
  await button(host, 'Auto weather')
  console.log('PASS rain, pond bench, replicated sit, stand and independent ambience volume')
  await menuAction(host, '#sky')
  await button(host, 'Automatic')
  for (const [label, action] of [
    ['Bicycle', 'bike'],
    ['Scooter', 'scooter'],
  ]) {
    await menuAction(host, '#ride')
    await button(host, label)
    for (const page of [guest, third])
      await page.locator('.tag[data-action="' + action + '"]').waitFor({ state: 'attached' })
    await host.keyboard.press('b')
  }
  for (const label of ['Garba', 'Giddha', 'Kuthu', 'High five', 'Fist bump']) {
    await host.click('#gestures')
    await button(host, label)
    const action = label === 'High five' ? 'highFive' : label === 'Fist bump' ? 'bump' : 'dance'
    await guest.locator('.tag[data-action="' + action + '"]').waitFor({ state: 'attached' })
    if (action === 'highFive') {
      await guest.click('#gestures')
      await button(guest, label)
      await host.locator('#notice').filter({ hasText: 'High five!' }).waitFor()
    }
  }
  await host.click('#respawn')
  console.log('PASS clock, rides and emotes in three tabs')
  await testVoice(host, guest, third)
  await menuAction(host, '#club')
  await menuAction(guest, '#club')
  await zone(host, 'AB2 stage')
  for (const name of ['Bhangra', 'Baraat', 'Jhatka']) {
    await button(host, name)
    assert.equal(await host.innerText('#moves .selected'), name)
  }
  await guest.click('#offStage')
  await zone(guest, 'AB2 ·')
  await guest.keyboard.down('w')
  try {
    await guest.locator('#mix').waitFor()
  } finally {
    await guest.keyboard.up('w')
  }
  await zone(guest, 'AB2 stage')
  await host.click('#next')
  await guest.locator('#song').filter({ hasText: 'Midnight Circuit' }).waitFor()
  await button(host, 'Spin')
  await button(guest, 'Wave')
  await host.locator('#moves .selected').filter({ hasText: 'Spin' }).waitFor()
  await guest.locator('#moves .selected').filter({ hasText: 'Wave' }).waitFor()
  await host.click('#groupDance')
  await guest.click('#groupDance')
  await menuAction(third, '#club')
  await third.locator('#song').filter({ hasText: 'Midnight Circuit' }).waitFor()
  await third.click('#groupDance')
  for (const tab of [host, guest, third])
    assert.equal(await tab.getAttribute('#groupDance', 'aria-pressed'), 'true')
  await host.click('#pause')
  for (const tab of [host, guest, third])
    await tab.waitForFunction(() => window.testAudio.some((a) => a.src.includes('track1.wav') && a.paused))
  await Promise.all(
    [host, guest, third].map((tab) =>
      tab.waitForFunction(() =>
        window.testAudio.some(
          (a) =>
            a.src.includes('track1.wav') && a.readyState >= 2 && a.paused && !a.seeking && a.currentTime > 0,
        ),
      ),
    ),
  )
  const times = await Promise.all(
    [host, guest, third].map((tab) =>
      tab.evaluate(() => window.testAudio.find((a) => a.src.includes('track1.wav')).currentTime),
    ),
  )
  assert.ok(Math.max(...times) - Math.min(...times) < 0.12, JSON.stringify(times))
  await host.click('#pause')
  await host.click('#respawn')
  await zone(host, 'AB2 ·')
  await guest.click('#next')
  await third.locator('#song').filter({ hasText: 'Dhol Rush' }).waitFor()
  await third.waitForFunction(() =>
    window.testAudio.some((a) => a.src.includes('track0.wav') && !a.paused && a.currentTime > 0),
  )
  await third.click('#respawn')
  console.log(
    'PASS AB2 stage walk-on, group dance, late arrival, shared pause, host departure from stage and guest song request',
  )

  await guest.click('#respawn')
  await waitAudio(guest, ['0', '2'])
  await host.click('#invite')
  if (dedicated) {
    assert.equal(await host.getByRole('button', { name: 'Kick' }).count(), 0)
    await host.close()
    await zone(guest, '2 players')
    await zone(third, '2 players')
    await waitAudio(guest, ['2'])
    await say(guest, third, 'Campus stays online')
    const replacement = await tab(context, link)
    await join(replacement, 'River', 3)
    await say(replacement, guest, 'Joined after first player left')
    assert.ok(server.kickPlayer(1, 0))
    await zone(replacement, 'Solo')
    await zone(guest, '2 players')
    console.log(
      'PASS dedicated room, voice and chat survive first player closing, public link rejoins, server moderation',
    )
    return
  }
  const victim = host.locator('[data-seat="2"]')
  await victim.getByRole('button', { name: 'Kick', exact: true }).click()
  await button(host, 'Cancel')
  await zone(third, '3 players')
  await victim.getByRole('button', { name: 'Kick', exact: true }).click()
  await button(host, 'Confirm kick')
  await zone(third, 'Solo')
  await third.locator('#notice').filter({ hasText: 'removed' }).waitFor()
  await waitAudio(third, [])
  assert.ok(await third.evaluate(() => window.micTracks.every((t) => t.readyState === 'ended')))
  await waitAudio(host, ['1'])
  await waitAudio(guest, ['0'])
  await close(host)
  console.log('PASS host-only kick, cancel, microphone cleanup and remaining two-way audio')
  await third.close()
  await zone(host, '2 players')
  await zone(guest, '2 players')
  assert.match(await host.innerText('#history'), /Comet-2 left/)
  const replacement = await tab(context, link)
  await join(replacement, 'River', 3)
  await say(replacement, guest, 'shared campus link')
  await enableVoice(replacement)
  await waitAudio(replacement, ['0', '1'])
  await waitAudio(host, ['1', '2'])
  await replacement.close()
  await zone(host, '2 players')
  await waitAudio(guest, ['0'])
  const lastGuest = await tab(context, url)
  await join(lastGuest, 'Comet', 3)
  await lastGuest.click('#invite')
  await button(lastGuest, 'Leave campus')
  await zone(lastGuest, 'Solo')
  await zone(host, '2 players')
  await host.click('#invite')
  await button(host, 'Leave campus')
  await zone(guest, 'Solo')
  await waitAudio(guest, [])
  for (const page of [host, guest])
    assert.ok(await page.evaluate(() => window.micTracks.every((track) => track.readyState === 'ended')))
  console.log('PASS abrupt disconnect, public link, seat reuse and host departure')
}
async function solo(page) {
  await page.click('#map')
  for (const name of [
    'Block 2',
    'Block 3',
    'Hostel pond',
    'Residence pond',
    'G2 hostel',
    'Hostel checkpoint',
    'AB2 east entrance',
    'Hostel walk',
  ])
    assert.equal(await page.locator('#stops button').filter({ hasText: name }).count(), 1)
  await page.locator('#stops button').filter({ hasText: 'G2 hostel' }).click()
  await page.locator('#enter').filter({ hasText: 'Walk in · Hostel G2' }).click()
  await zone(page, 'Hostel G2')
  await page.click('#exit')
  await page.click('#map')
  await page.locator('#stops button').filter({ hasText: 'Hostel checkpoint' }).click()
  await zone(page, 'Hostel checkpoint')
  await page.click('#map')
  await page.locator('#stops button').filter({ hasText: 'AB2 east entrance' }).click()
  await zone(page, 'AB2 east entrance')
  await page.click('#map')
  await page.locator('#stops button').filter({ hasText: 'AB1 cafés' }).click()
  await page.keyboard.down('w')
  try {
    await page.locator('#enter').filter({ hasText: 'Walk in · AB1 cafés' }).waitFor()
  } finally {
    await page.keyboard.up('w')
  }
  await page.keyboard.press('e')
  await page.locator('#exit').waitFor()
  await page.click('#exit')
  await page.locator('#enter').filter({ hasText: 'Walk in · AB1 cafés' }).waitFor()
  console.log('PASS café map, terrace, entrance and exit')
  await page.click('#map')
  await page.locator('#stops button').filter({ hasText: 'Jogging track' }).click()
  await zone(page, 'Jogging track')
  await page.click('#map')
  await page.locator('#stops button').nth(2).click()
  await zone(page, 'Architecture')
  await page.click('#menu')
  assert.equal(
    await page
      .locator('#tray button:visible')
      .filter({ hasText: /Interiors|Rooms|360° tour/ })
      .count(),
    0,
  )
  await page.keyboard.press('Escape')
  await page.click('#map')
  await page.locator('#stops button').filter({ hasText: 'Football ground' }).click()
  await page.locator('#play').filter({ hasText: 'Kick ball' }).waitFor()
  await page.keyboard.press('e')
  await zone(page, '1 – 0')
  await page.locator('#play').filter({ hasText: 'Kick ball' }).waitFor()
  await page.click('#map')
  await page.locator('#stops button').filter({ hasText: 'AB1 lobby' }).click()
  await page.click('#enter')
  await page.locator('#exit').waitFor()
  await menuAction(page, '#indoors')
  await page.locator('#rooms button').nth(1).click()
  await zone(page, 'Lecture hall')
  await page.click('#viewMode')
  await page.click('#exit')
  await page.goto(url + '?tour=1')
  await zone(page, 'Main entrance')
  assert.equal(await page.locator('#tourChoice option').count(), 16)
  for (let i = 0; i < 16; i++) {
    await page.selectOption('#tourChoice', String(i))
    const label = await page.locator('#tourChoice option:checked').textContent()
    await zone(page, label.replace(/^\d+ \/ 16\s+/, ''))
  }
  await page.selectOption('#tourChoice', '6')
  await zone(page, 'AB2 portico')
  await page.click('#tourEnd')
  await page.locator('#enter').filter({ hasText: 'Enter AB2' }).waitFor()
  await page.keyboard.press('e')
  await page.locator('#exit').waitFor()
  await menuAction(page, '#indoors')
  await page.locator('#rooms button').nth(1).click()
  await zone(page, 'Computer lab')
  for (const index of [2, 4]) {
    await menuAction(page, '#indoors')
    await page.locator('#rooms button').nth(index).click()
    await zone(page, 'Lecture hall')
    await page.locator('dialog').waitFor({ state: 'hidden' })
  }
  await page.click('#exit')
  await page.locator('#enter').filter({ hasText: 'Enter AB2' }).waitFor()
  console.log('PASS AB2 portico, physical door, computer lab, both teaching rooms and exit')
  await page.click('#map')
  await page.locator('#stops button').filter({ hasText: 'Boys’ hostels' }).click()
  await zone(page, 'Boys’ hostels')
  await page.keyboard.down('w')
  try {
    await page.locator('#enter').filter({ hasText: 'Walk in · Hostel 5' }).waitFor()
  } finally {
    await page.keyboard.up('w')
  }
  await page.keyboard.press('e')
  await zone(page, 'Hostel 5')
  await page.click('#exit')
  await page.locator('#enter').filter({ hasText: 'Walk in · Hostel 5' }).waitFor()
  console.log('PASS Block 5 map, arcade, courtyard, interior and exit')
  for (const id of [2, 3]) {
    await page.click('#map')
    await page
      .locator('#stops button')
      .filter({ hasText: 'Block ' + id })
      .click()
    await zone(page, 'Block ' + id)
    await page.keyboard.down('w')
    try {
      await page
        .locator('#enter')
        .filter({ hasText: 'Walk in · Hostel ' + id })
        .waitFor()
    } finally {
      await page.keyboard.up('w')
    }
    await page.keyboard.press('e')
    await zone(page, 'Hostel ' + id)
    await page.click('#exit')
    await page
      .locator('#enter')
      .filter({ hasText: 'Walk in · Hostel ' + id })
      .waitFor()
    console.log('PASS Block ' + id + ' entrance, interior and exit')
  }
  await page.click('#map')
  await page.locator('#stops button').filter({ hasText: 'Girls’ hostels' }).click()
  await zone(page, 'Girls’ hostels')
  await page.keyboard.down('w')
  try {
    await page.locator('#enter').filter({ hasText: 'Walk in · Hostel G1' }).waitFor()
  } finally {
    await page.keyboard.up('w')
  }
  await page.keyboard.press('e')
  await zone(page, 'Hostel G1')
  for (const room of ['Single room', 'Indoor Games', 'Library', 'Triple room', 'Lift lobby']) {
    await menuAction(page, '#indoors')
    await page.locator('#rooms button').filter({ hasText: room }).click()
    await zone(page, room === 'Lift lobby' ? 'Hostel G1 · Solo' : 'Hostel G1 · ' + room)
  }
  await page.click('#exit')
  await page.locator('#enter').filter({ hasText: 'Walk in · Hostel G1' }).waitFor()
  console.log('PASS G1 map, road approach, entrance, lobby, four rooms and exit')
  await page.click('#map')
  await page.locator('#stops button').filter({ hasText: 'Mayuri mess' }).click()
  await zone(page, 'Mayuri mess')
  await page.keyboard.down('w')
  try {
    await page.locator('#enter').filter({ hasText: 'Enter Mayuri mess' }).waitFor()
  } finally {
    await page.keyboard.up('w')
  }
  await page.keyboard.press('e')
  await page.locator('#exit').waitFor()
  for (const area of ['Red chairs', 'Steel tables', 'Common table', 'Window seats', 'Main aisle']) {
    await menuAction(page, '#indoors')
    await page.locator('#rooms button').filter({ hasText: area }).click()
    await zone(page, 'Mayuri mess · ' + (area === 'Main aisle' ? 'Solo' : area))
  }
  await page.keyboard.down('s')
  try {
    await page.locator('#enter').filter({ hasText: 'Exit to campus' }).waitFor()
  } finally {
    await page.keyboard.up('s')
  }
  await page.keyboard.press('e')
  await page.locator('#enter').filter({ hasText: 'Enter Mayuri mess' }).waitFor()
  console.log('PASS Mayuri map, arcade, dining hall, four seating areas and physical exit')
  await page.click('#respawn')
  await zone(page, 'AB2 ·')
  await menuAction(page, '#styleBtn')
  await button(page, 'Rotate right')
  await button(page, 'Mira')
  await button(page, 'Outfit')
  await button(page, 'Mint')
  await button(page, 'Save look')
  await menuAction(page, '#styleBtn')
  await button(page, 'Outfit')
  await button(page, 'Rose')
  await close(page)
  await menuAction(page, '#styleBtn')
  await button(page, 'Outfit')
  assert.equal(
    await page.getByRole('button', { name: 'Mint', exact: true }).getAttribute('aria-pressed'),
    'true',
  )
  await close(page)
  await page.click('#games')
  await page.locator('#tables [data-game=Tic-tac-toe] button').first().click()
  await page.locator('#grid button').first().click()
  await page.locator('#grid button').filter({ hasText: 'O' }).waitFor()
  await close(page)
  console.log('PASS map, interiors, camera, tour, avatar and solo game')
  for (const label of ['Bonfire', 'Swing', 'Chess chairs']) {
    await page.click('#games')
    await button(page, label)
    await page.locator('#play').filter({ hasText: 'Stand up' }).waitFor()
    await page.click('#play')
    await page
      .locator('#play')
      .filter({ hasText: /Sit|Ride/ })
      .waitFor()
    await page.keyboard.press('e')
    await page.locator('#play').filter({ hasText: 'Stand up' }).waitFor()
    await page.keyboard.down('d')
    await page.waitForFunction(() => document.querySelector('#play').textContent !== 'Stand up')
    await page.keyboard.up('d')
  }
  console.log('PASS fire, swing and chess seats, stand, reseat and walk away')
  await page.setViewportSize({ width: 390, height: 760 })
  await page.goto(url + '?tour=2')
  await zone(page, 'VIT campus')
  await page.click('#tourForward')
  await zone(page, 'Winged lion')

  await page.keyboard.press('f')
  assert.equal(await page.getAttribute('#fly', 'aria-pressed'), 'false')
  await page.click('#tourEnd')
  await page.locator('#pad').waitFor()
  await page.click('#respawn')
  await menuAction(page, '#styleBtn')
  await button(page, 'Tara')
  await button(page, 'Reset')
  await button(page, 'Outfit')
  assert.equal(
    await page.getByRole('button', { name: 'Mint', exact: true }).getAttribute('aria-pressed'),
    'true',
  )
  assert.ok(await page.locator('#model').isVisible())
  assert.ok(await page.locator('#wardrobe').evaluate((el) => el.scrollWidth <= el.clientWidth))
  await close(page)
  await page.click('#gestures')
  await button(page, 'Sit')
  await page.click('#gestures')
  await button(page, 'Stand')
  await menuAction(page, '#club')
  await page.locator('#mix.folded').waitFor()
  await page.click('#stageToggle')
  await button(page, 'Spin')
  await page.click('#stageToggle')
  assert.equal(await page.locator('#moves').isVisible(), false)
  await page.click('#offStage')
  await page.click('#respawn')
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
  const touch = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  const point = async (selector, id) => {
    const { x, y, width, height } = await page.locator(selector).boundingBox()
    return { x: x + width / 2, y: y + height / 2, id }
  }
  try {
    const pad = await point('#pad', 1)
    const forward = { ...pad, y: pad.y - 47 }
    const jump = await point('#jump', 2)
    const camera = { id: 3, x: 170, y: 290 }
    await touch('touchStart', pad)
    await touch('touchMove', forward)
    await touch('touchStart', forward, jump, camera)
    await touch('touchMove', forward, jump, { ...camera, x: 233 })
    await page.locator('#pad.held').waitFor()
    await page.locator('#jump.held').waitFor()
    assert.match(await page.locator('#thumb').evaluate((el) => el.style.transform), /-[0-9]/)
    await touch('touchEnd')
    await page.locator('#pad.held').waitFor({ state: 'detached' })
    assert.equal(await page.locator('#thumb').evaluate((el) => el.style.transform), '')
    await touch('touchStart', await point('#fly', 1))
    await touch('touchEnd')
    await page.locator('#descend').waitFor()
    assert.equal(await page.innerText('#jump'), 'Rise')
    for (const id of ['jump', 'descend']) {
      await touch('touchStart', await point('#' + id, 1))
      await page.locator('#' + id + '.held').waitFor()
      await touch('touchCancel')
      await page.locator('#' + id + '.held').waitFor({ state: 'detached' })
    }
    await page.click('#respawn')
    assert.equal(await page.innerText('#jump'), 'Jump')
    assert.equal(await page.getAttribute('#fly', 'aria-pressed'), 'false')
  } finally {
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false })
    await cdp.detach()
  }
  console.log(
    'PASS mobile tour, simultaneous touch joystick, jump and look, flight, touch cancel and respawn',
  )
}
try {
  browser = await chromium.launch({
    channel: 'chrome',
    args: [
      '--enable-unsafe-swiftshader',
      '--use-fake-device-for-media-stream',
      '--use-fake-ui-for-media-stream',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
    ],
  })
  const context = await browser.newContext({ viewport: { width: 820, height: 515 } })
  await context.addInitScript(() => {
    window.testAudio = []
    window.micTracks = []
    const getMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
    navigator.mediaDevices.getUserMedia = async (opts) => {
      const stream = await getMedia(opts)
      window.micTracks.push(...stream.getAudioTracks())
      return stream
    }
    window.Audio = class extends Audio {
      constructor(...args) {
        super(...args)
        window.testAudio.push(this)
      }
    }
  })
  const host = await tab(context, url)
  await host.locator('#loading').waitFor({ state: 'detached' })
  await host.click('#solo')
  await host.click('#menu')
  await host.keyboard.press('Escape')
  assert.equal(await host.getAttribute('#menu', 'aria-expanded'), 'false')
  await menuAction(host, '#help')
  await host.locator('#keys').waitFor()
  await close(host)
  if (!dedicated) await solo(host)
  await host.setViewportSize({ width: 820, height: 515 })
  await host.goto(url)
  await zone(host, 'AB2 ·')
  await multiplayer(context, host)
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  server.close()
}
