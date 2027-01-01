import { campusServer } from '../server.js'
import { chromium } from 'playwright-core'
import { once } from 'node:events'
const server = campusServer()
server.listen(0,'127.0.0.1')
await once(server,'listening')
let browser
try {
  browser = await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  const page = await browser.newPage({viewport:{width:840,height:535}})
  page.setDefaultTimeout(30000)
  page.on('pageerror', e=>console.error(e.message))
  await page.goto('http://127.0.0.1:'+server.address().port)
  await page.locator('#joinForm').waitFor()
  await page.fill('#nickname','Tester')
  await page.click('#joinPublic')
  await page.locator('dialog').waitFor({state:'hidden'})
  async function walk(key, target) {
    await page.keyboard.down('Shift')
    await page.keyboard.down(key)
    try { await target.waitFor() }
    finally {
      await page.keyboard.up(key)
      await page.keyboard.up('Shift')
      console.log(await page.locator('#zone').textContent())
    }
  }
  for (const [stop,name] of [['Girls’ hostels','Hostel G1'],['Block 7','Hostel 7'],['AB1 cafés','AB1 cafés'],['Boys’ hostels','Hostel 5'],['G2 hostel','Hostel G2']]) {
    console.log('Testing',stop)
    await page.click('#map')
    await page.locator('#stops button').filter({hasText:stop}).click()
    await walk('w',page.locator('#exit'))
    if (name.startsWith('Hostel')) {
      await walk('w',page.locator('#zone').filter({hasText:'Floor 1'}))
      if (name === 'Hostel G1') {
        await walk('s', page.locator('#zone').filter({hasText:'Hostel G1 · 1 player'}))
        await walk('w', page.locator('#zone').filter({hasText:'Girls’ hostels'}))
        await walk('s', page.locator('#exit'))
        await walk('w',page.locator('#zone').filter({hasText:'Floor 1'}))
      }
      await page.click('#menu')
      await page.click('#indoors')
      await page.locator('#rooms button').filter({hasText:'Single room'}).first().click()
      await page.locator('#zone').filter({hasText:'Floor 1 · Single room'}).waitFor()
    }
    await page.click('#exit')
  }
  await page.click('#menu')
  await page.click('#confessions')
  await page.getByText('No published notes yet.').waitFor()
  await page.fill('#noteForm textarea','I miss the canteen.')
  await page.click('#noteForm button')
  await page.getByText('Sent for admin review.').waitFor()
  console.log('Review submission passed')
} finally {
  await browser?.close()
  server.close()
}
