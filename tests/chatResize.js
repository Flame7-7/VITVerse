import { campusServer } from '../server.js'
import { chromium } from 'playwright-core'
import { once } from 'node:events'
import assert from 'node:assert/strict'

const server = campusServer()
server.listen(0, '127.0.0.1')
await once(server, 'listening')
let browser
try {
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  const page = await browser.newPage()
  page.on('pageerror', console.error)
  page.setDefaultTimeout(15000)
  await page.goto('http://127.0.0.1:' + server.address().port)
  const panel = page.locator('#talk')
  const grip = page.locator('#chatResize')
  await grip.waitFor()
  await page.keyboard.press('Escape')
  const initial = await panel.boundingBox()
  await grip.hover()
  const { x, y } = await grip.boundingBox()
  await page.mouse.down()
  await page.mouse.move(x + 100, y + 90, { steps: 4 })
  await page.mouse.up()
  const resized = await panel.boundingBox()
  assert.ok(resized.width > initial.width && resized.height > initial.height)
  await page.reload()
  await grip.waitFor()
  assert.equal((await panel.boundingBox()).width, resized.width)
  await page.setViewportSize({ width: 375, height: 650 })
  await page.keyboard.press('Escape')
  await page.click('#chat')
  assert.ok((await panel.boundingBox()).width < 375)
  console.log('Chat resize, reload and mobile bounds passed')
} finally {
  await browser?.close()
  server.close()
}
