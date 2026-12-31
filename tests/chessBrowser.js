import { campusServer } from '../server.js'
import { chromium } from 'playwright-core'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { Chess } from 'chess.js'
import { puzzles } from '../src/puzzles.js'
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
const status = (p, s) => p.locator('#status').filter({ hasText: s }).waitFor()
const move = async (p, from, to) => {
  await p.click('[data-square=' + from + ']')
  await p.click('[data-square=' + to + '].legal')
}
const url = 'http://127.0.0.1:' + server.address().port + '/'
async function tab(mobile = false) {
  const p = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1000, height: 700 },
    isMobile: mobile,
    hasTouch: mobile,
  })
  p.on('pageerror', (err) => {
    errors.push(err.message)
    console.log(err.message)
  })
  await p.goto(url)
  await p.waitForSelector('#nickname')
  return p
}
try {
  const a = await tab(true)
  await photo(a, 'WelcomePhone')
  await a.click('#solo')
  await a.click('#games')
  await photo(a, 'GameMenu')
  await a.click('#puzzle button')
  const game = new Chess(puzzles[Math.floor((Date.now() + 19800000) / 86400000) % puzzles.length])
  const mate = game.moves({ verbose: true }).find((m) => m.san.endsWith('#'))
  await move(a, mate.from, mate.to)
  await status(a, 'Checkmate!')
  await a.getByText('More games', { exact: true }).click()
  assert.match(await a.innerText('#puzzle'), /Solved today/)
  await a.getByText('Go to tables', { exact: true }).click()
  await a.locator('#play').filter({ hasText: 'Play chess' }).waitFor()
  await photo(a, 'Deck')
  await a.click('#play')
  await status(a, 'Your turn')
  await a.click('[data-square=e2]')
  await photo(a, 'ChessPhone')
  await a.click('[data-square=e4]')
  await a.waitForFunction(
    () =>
      document.querySelector('#surface small').textContent.startsWith('Select') &&
      !document.querySelector('[data-square=e2]').textContent,
  )
  await status(a, 'Your turn')
  console.log('PASS phone puzzle, chess at AB2 and computer reply')
  await a.goto(url)
  const b = await tab(),
    c = await tab()
  for (const [i, p] of [a, b, c].entries()) {
    await p.fill('#nickname', ['Ember', 'Cedar', 'Cloud'][i])
    await p.click('#joinPublic')
    await p
      .locator('#population')
      .filter({ hasText: i + 1 + ' online' })
      .waitFor()
    await p.click('#games')
    await p.locator('#tables [data-game=Chess] button').first().click()
    await status(p, ['Waiting', 'Ember', 'Watching'][i])
  }
  await status(a, 'Your turn')
  await move(a, 'f2', 'f3')
  await status(b, 'Your turn')
  await move(b, 'e7', 'e5')
  await status(a, 'Your turn')
  await move(a, 'g2', 'g4')
  await status(b, 'Your turn')
  await move(b, 'd8', 'h4')
  for (const p of [a, b, c]) await status(p, 'Checkmate')
  assert.equal(await c.locator('#chess button:enabled').count(), 0)
  await photo(c, 'Checkmate')
  await b.getByText('New game', { exact: true }).click()
  await status(a, 'Your turn')
  await a.close()
  await status(b, 'Waiting')
  await c.getByText('Take seat', { exact: true }).click()
  await status(b, 'Your turn')
  assert.deepEqual(errors, [])
  console.log('PASS multiplayer checkmate, observer, rematch and replacement after disconnect')
} finally {
  await browser.close()
  server.close()
}
