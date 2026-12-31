import { campusServer } from '../server.js'
import { chromium } from 'playwright-core'
import { once } from 'node:events'
import assert from 'node:assert/strict'
const server = campusServer()
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const browser = await chromium.launch({
  channel: 'chrome',
  args: [
    '--enable-unsafe-swiftshader',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
  ],
})
const errors = []
const photo = async (p, id) => {
  if (process.env.VIT_PREVIEW)
    await p.screenshot({ path: process.env.VIT_PREVIEW + '/' + id + '.jpg', quality: 92 })
}
const pick = (p, s) => p.getByRole('button', { name: s, exact: true }).click()
const tile = async (p, s) => {
  await p.keyboard.press('l')
  await p.locator('.lifeTile').filter({ hasText: s }).click()
}
const status = (p, s) => p.locator('#lifeStatus').filter({ hasText: s }).waitFor()
const zone = (p, s) => p.locator('#zone').filter({ hasText: s }).waitFor()
const tabs = []
try {
  for (const nick of ['Asha', 'Kunal', 'Tara']) {
    const p = await browser.newPage({ viewport: { width: 980, height: 624 } })
    tabs.push(p)
    p.setDefaultTimeout(18000)
    p.on('pageerror', (e) => {
      if (errors.length < 3) console.log(e.message)
      errors.push(e.message)
    })
    await p.goto('http://127.0.0.1:' + server.address().port + '/')
    await p.fill('#nickname', nick)
    await p.click('#joinPublic')
    await zone(p, tabs.length + ' player')
    if (tabs.length === 1) {
      await p.mouse.click(520, 309, { button: 'right' })
      await p.waitForFunction(() => !!document.pointerLockElement)
      await p.mouse.move(648, 325)
      await p.mouse.click(648, 325, { button: 'right' })
      await p.waitForFunction(() => !document.pointerLockElement)
      console.log('PASS right mouse locks and releases')
      await tile(p, 'My room')
      await pick(p, 'Coral')
      await pick(p, 'Orbit')
      await pick(p, 'Ice')
      await pick(p, 'Allow visits')
      await pick(p, 'Enter my room')
      await zone(p, 'My hostel room')
      await p.waitForTimeout(1800)
      await photo(p, 'Room')
    }
  }
  const [a, b, c] = tabs
  for (const p of tabs) await p.locator('#population').filter({ hasText: '3 online' }).waitFor()
  await tile(b, 'My room')
  await pick(b, 'Visit Asha')
  await zone(b, 'Asha')
  await tile(a, 'My room')
  await pick(a, 'Close visits')
  await zone(b, 'AB2')
  await a.keyboard.press('Escape')
  await a.click('#exit')
  console.log('PASS room customization, guest visit and closure')
  await tile(a, 'Group moves')
  await pick(a, 'Bhangra crew')
  await status(b, 'Bhangra crew')
  await tile(b, 'Group moves')
  await pick(b, 'Join routine')
  await c.waitForFunction(() => document.querySelectorAll('.tag[data-action=dance]').length >= 2)
  console.log('PASS synchronized group seen by observer')
  for (const p of [a, b]) {
    await tile(p, 'Group moves')
    await pick(p, 'Leave routine')
  }
  await tile(c, 'Hostel Cup')
  await pick(c, 'Block 3')
  await pick(c, 'Race the track')
  await status(c, 'Gate 1/12')
  await photo(c, 'Race')
  await tile(c, 'Hostel Cup')
  await pick(c, 'End race')
  await tile(c, 'Hostel Cup')
  await pick(c, 'Dance challenge')
  await status(c, 'Match')
  await tile(c, 'Hostel Cup')
  await pick(c, 'End challenge')
  await c.click('#offStage')
  console.log('PASS team, race gates and stage challenge')
  await tile(a, 'Festivals')
  await pick(a, 'Start Marigold Mela')
  await status(b, 'Marigold Mela')
  await tile(b, 'Festivals')
  await pick(b, 'Visit Marigold Mela')
  await b.waitForTimeout(4950)
  await photo(b, 'Festival')
  await b.keyboard.press('l')
  await photo(b, 'Life')
  await b.keyboard.press('Escape')
  console.log('PASS shared festival')
  for (const p of tabs) {
    await tile(p, 'Hide & seek')
    await pick(p, 'Join round')
    await p.locator('#lifeBody').filter({ hasText: 'Leave round' }).waitFor()
  }
  await pick(a, 'Start round')
  await a.locator('#blind').waitFor()
  await status(c, 'Hide')
  await a.locator('#blind').waitFor({ state: 'hidden', timeout: 41000 })
  await a.locator('#notice').filter({ hasText: 'Seeker wins' }).waitFor({ timeout: 7000 })
  console.log('PASS three players, countdown, automatic tags, results')
  await c.close()
  await a.locator('#population').filter({ hasText: '2 online' }).waitFor()
  console.log('PASS green counter on join and departure')
  assert.deepEqual(errors, [])
} catch (e) {
  for (const p of tabs.filter((p) => !p.isClosed()))
    console.log(
      await p.evaluate(() => [
        document.querySelector('#zone')?.textContent,
        document.querySelector('#lifeStatus')?.textContent,
        document.querySelector('dialog[open]')?.innerText.slice(-280),
      ]),
    )
  throw e
} finally {
  await browser.close()
  server.close()
}
