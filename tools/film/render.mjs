// node tools/film/render.mjs <output folder> [frame,frame,…]   Needs the dev server and playwright-core.
import fs from 'node:fs'
import { chromium } from 'playwright-core'
const [, , out, only] = process.argv
fs.mkdirSync(out, { recursive: true })
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: process.env.SMALL ? { width: 720, height: 640 } : { width: 1600, height: 900 }, deviceScaleFactor: process.env.SMALL ? 2 : 1.5 })
p.on('pageerror', (e) => console.log(String(e)))
await p.goto((process.env.B || 'http://localhost:5180') + '/tools/film/index.html')
await p.waitForFunction(() => window.ready, null, { timeout: 60000 }); await p.waitForTimeout(5000)
const n = await p.evaluate(() => window.FRAMES.reduce((a, c) => a + c, 0))
const frames = only ? only.split(',').map(Number) : Array.from({ length: n + 1 }, (_, i) => i)
await p.evaluate((n) => window.seek(n), n); await p.waitForTimeout(3000)
fs.writeFileSync(`${out}/spots.json`, JSON.stringify(await p.evaluate(() => window.spots())))
for (const i of frames) {
  await p.evaluate(async (i) => { window.seek(i); for (let k = 0; k < 4; k++) await new Promise(requestAnimationFrame) }, i)
  await p.screenshot({ path: `${out}/${String(i).padStart(3, '0')}.png` })
}
console.log(frames.length, 'frames'); await b.close()
