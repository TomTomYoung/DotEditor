// Run from this folder's checkout. Uses only local assets.
const fs = require('node:fs'),
  path = require('node:path'),
  http = require('node:http')
const { chromium } = require('playwright'),
  assert = require('node:assert/strict')
const root = path.resolve(__dirname, '../../..')
const read = (f) => fs.readFileSync(f)
const out = path.resolve(process.env.RESULTS || path.join(root, 'results'))
fs.mkdirSync(out, { recursive: true })
const url = require('node:url').pathToFileURL(
  process.env.HTML || path.join(root, 'Battle-Timeline.html'),
).href
const { zipSync, unzipSync } = require('fflate')
const ids = ['wood', 'pipe', 'fist', 'magic']
const mime = {
  '.json': 'application/json',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.png': 'image/png',
  '.wav': 'audio/wav',
  '.html': 'text/html',
}
const httpd = http.createServer((req, res) => {
  const file = path.resolve(root, '.' + new URL(req.url, 'http://localhost').pathname)
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile())
    return res.writeHead(404).end()
  res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
})
;(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  const data = { controls: [], cases: [], issues: [] }
  let pg
  try {
    await new Promise((ok) => httpd.listen(0, '127.0.0.1', ok))
    const base = 'http://127.0.0.1:' + httpd.address().port + '/'
    const c = await browser.newContext({ viewport: { width: 1366, height: 820 }, deviceScaleFactor: 1 })
    c.setDefaultTimeout(16000)
    c.on('page', (page) =>
      page.on('pageerror', (e) => {
        console.log('Error', e.message)
        data.issues.push(e.message)
      }),
    )
    const p = (pg = await c.newPage())
    const status = async () => p.locator('#status').textContent()
    const wait = async () => p.locator('#desk:not([inert])').waitFor()
    await p.goto(url)
    await wait()
    const download = async (sel) => {
      const [d] = await Promise.all([p.waitForEvent('download'), p.click(sel)])
      return read(await d.path())
    }
    const upload = async (name, buffer) => {
      await p.locator('#open').click()
      const [fc] = await Promise.all([
        p.waitForEvent('filechooser'),
        p.locator('#content button').first().click(),
      ])
      await fc.setFiles({ name, buffer, mimeType: 'application/octet-stream' })
      await p.locator('#modal').waitFor({ state: 'hidden' })
    }
    const save = async () => JSON.parse(await download('#save'))
    await p.mouse.move(683, 410)
    await p.evaluate(() => {
      window.route = []
      for (const type of ['pointermove', 'click', 'scroll'])
        addEventListener(type, (e) => route.push([type, e.clientX, e.clientY, e.target.id]), true)
    })
    async function click(id) {
      const b = await p.locator(id).boundingBox()
      await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 10 })
      await p.mouse.down()
      await p.mouse.up()
    }
    await click('#later')
    assert.equal(await p.locator('#when').inputValue(), '410')
    await click('#localPlay')
    await p.waitForTimeout(220)
    assert.equal(await p.locator('#play').textContent(), '一時停止')
    const pathEvents = await p.evaluate(() => window.route)
    let last = [683, 410],
      dist = 0
    for (const [type, x, y, id] of pathEvents) {
      if (type === 'pointermove') {
        dist += Math.hypot(x - last[0], y - last[1])
        last = [x, y]
      } else if (type === 'click') data.controls.push({ id, x, y, dist: Math.round(dist) })
    }
    data.scroll = pathEvents.filter((e) => e[0] === 'scroll').length
    console.log(data.controls, 'scroll', data.scroll)
    assert.equal((await save()).shots[0].impact.ms, 410)
    await p.click('#undo')
    assert.equal(await p.locator('#when').inputValue(), '400')
    await p.click('#redo')
    await p.click('#undo')
    for (const id of ids) {
      await p.click('[data-id=' + id + ']')
      await p.waitForSelector('[data-id=' + id + '][aria-pressed=true]')
      const bytes = await download('#export')
      const files = unzipSync(bytes)
      const show = JSON.parse(Buffer.from(files['show.json'])),
        s = show.shots[0]
      assert.equal(
        JSON.parse(Buffer.from(files['events.json'])).find((e) => e.type === '命中').ms,
        s.hit.ms,
      )
      const folder = path.join(out, id)
      for (const [name, content] of Object.entries(files)) {
        const dest = path.join(folder, name)
        fs.mkdirSync(path.dirname(dest), { recursive: true })
        fs.writeFileSync(dest, content)
      }
      for (const k of ['voice', 'wind', 'impact'])
        assert.equal(Buffer.from(files[show.assets[k].file]).readUInt32LE(24), 48000)
      const ph = (pg = await c.newPage())
      await ph.goto(base + path.relative(root, folder).split(path.sep).join('/') + '/index.html')
      await ph.locator('#play:enabled').waitFor()
      await ph.click('#play')
      await ph.waitForFunction(() => document.getElementById('msg').textContent.includes('指定'))
      const sync = await ph.evaluate(async () => {
        const p = fx.project,
          s = p.shots[0],
          b = {},
          a = p.assets
        const scene = game.scene.scenes[0],
          res = { id: p.id, phaser: Phaser.VERSION, ms: s.hit.ms, msg: el('msg').textContent }
        const v = {}
        for (const k of ['stage', 'actor', 'foe', 'image', 'node'])
          v[k] = scene.textures.get('cue-' + k).getSourceImage()
        for (const mode of ['image', 'node']) {
          const c = document.createElement('canvas')
          c.width = 768
          c.height = 328
          const g = c.getContext('2d'),
            draw = (t) => BattleCue.draw(g, p, v, t, mode)
          const before = draw(s.hit.ms - 1),
            at = draw(s.hit.ms),
            held = draw(s.hit.ms + s.stop.len - 1)
          res[mode] = {
            expected: a[mode].peak,
            prior: before.fx[0],
            actual: at.fx[0],
            held: held.fx[0],
            actor: at.actor,
          }
        }
        // Render only the impact channel through the same scheduling function. Locate its actual audible onset.
        for (const k of ['impact', 'wind', 'voice']) b[k] = scene.cache.audio.get('cue-' + k)
        res.samples = []
        for (const rate of [1, 0.5]) {
          const project = structuredClone(p)
          project.shots[0].wind.enabled = project.shots[0].voice.enabled = false
          const ctx = new OfflineAudioContext(
            2,
            Math.ceil(((s.hit.ms + a.impact.lengthMs + 50) * 48) / rate),
            48000,
          )
          BattleCue.schedule(ctx, project, b, 0, 0, rate)
          const o = await ctx.startRendering()
          const left = o.getChannelData(0),
            right = o.getChannelData(1)
          let peak = 0,
            i = 0
          for (let j = 0; j < o.length; j++) peak = Math.max(peak, Math.abs(left[j]), Math.abs(right[j]))
          while (i < o.length && Math.max(Math.abs(left[i]), Math.abs(right[i])) < peak * 0.04) i++
          res.samples.push({
            rate,
            peak,
            detected: i,
            target: Math.round((s.hit.ms * 48) / rate),
            errorSamples: i - Math.round((s.hit.ms * 48) / rate),
          })
        }
        return res
      })
      console.log(sync)
      data.cases.push(sync)
      for (const k of ['node', 'image']) {
        assert.equal(sync[k].actual, sync[k].expected)
        assert.equal(sync[k].held, sync[k].expected)
        assert.equal(sync[k].prior, sync[k].actual - 1)
        assert.equal(sync[k].actor, show.assets.actor.peak)
      }
      for (const sample of sync.samples) {
        assert.ok(sample.peak > 0)
        assert.ok(Math.abs(sample.errorSamples) <= 2)
      }
      await ph.click('#compare')
      await ph.click('#stop')
      await ph.close()
      pg = p
    }
    const list = [
      { layer: 3, name: 'A', type: '命中', frame: 4, ms: 257 },
      { layer: 3, name: 'A', type: '効果音', frame: 5, ms: 297 },
      { layer: 3, name: 'A', type: '画面振動', frame: 6, ms: 337 },
      { layer: 3, name: 'A', type: 'ダメージ表示', frame: 7, ms: 377 },
      { layer: 4, name: 'B', type: '命中', frame: 2, ms: 678 },
      { layer: 4, name: 'B', type: '効果音', frame: 1, ms: 638 },
    ]
    await upload('events.json', Buffer.from(JSON.stringify(list)))
    const project = await save()
    assert.equal(project.shots.length, 2)
    assert.deepEqual(
      project.shots.map((s) => s.impact.ms),
      [297, 638],
    )
    assert.equal(project.shots[0].damage.ms, 377)
    await p.locator('#sync button').click()
    const complete = await download('#export')
    await p.click('[data-id=wood]')
    await p.waitForSelector('[data-id=wood][aria-pressed=true]')
    await upload('edited.zip', complete)
    assert.equal((await save()).shots[0].impact.ms, 257)
    await p.click('#remove')
    await p.click('#add')
    assert.equal((await save()).shots.length, 2)
    await p.click('#reset')
    await p.waitForTimeout(550)
    await p.click('#sets [data-id=wood]')
    await p.waitForSelector('[data-id=wood][aria-pressed=true]')
    const mark = await p.locator('[data-k=hit] .pin').first().boundingBox()
    await p.mouse.move(mark.x + mark.width / 2, mark.y + mark.height / 2)
    await p.mouse.down()
    await p.mouse.move(mark.x + mark.width / 2 + 80, mark.y + mark.height / 2, { steps: 10 })
    await p.mouse.up()
    const drag = (await save()).shots[0]
    assert.ok(drag.hit.ms > 400)
    assert.equal(drag.hit.ms, drag.impact.ms)
    console.log('drag to', drag.hit.ms)
    await p.click('#undo')
    await p.click('#home')
    const jsonData = await save()
    jsonData.shots[0].impact.ms = 259
    await upload('timing.battle.json', Buffer.from(JSON.stringify(jsonData)))
    assert.equal((await save()).shots[0].impact.ms, 259)
    await p.click('#undo')

    await upload('events.json', read(path.join(out, 'wood', 'events.json')))
    assert.equal((await save()).shots[0].hit.ms, 400)
    const wave = await c.newPage()
    await wave.goto(base + 'AIMusic/wave.html')
    await wave.setInputFiles('#events', path.join(out, 'wood', 'events.json'))
    await wave.waitForFunction(() => document.querySelector('#hits').textContent.includes('400 ms'))
    await wave.close()

    for (const k of ['audio', 'visual', 'both']) {
      await p.click('#mode [data-v=' + k + ']')
      await p.click('#play')
      await p.waitForTimeout(165)
      assert.equal(await p.locator('#play').textContent(), '一時停止')
      assert.equal(await p.locator('#audioView').isVisible(), k === 'audio')
      await p.click('#play')
    }
    for (const width of [320, 390, 768, 1024, 1366]) {
      await p.setViewportSize({ width, height: 820 })
      const body = await p.evaluate(() => document.documentElement.scrollWidth)
      console.log('viewport', width, body)
      assert.ok(body <= width)
    }
    for (const variant of ['命中音', '画像版', 'ノード版']) {
      await p.click('#assets')
      await p
        .locator('.assetrow')
        .filter({ has: p.locator('strong', { hasText: variant }) })
        .getByRole('button', { name: /^編集( ↗)?$/ })
        .click()
      const f = p.frameLocator('iframe')
      await f.locator('#battleReturn:enabled').waitFor()
      if (variant === '命中音') {
        await f.locator('#wav:enabled').waitFor()
        const control = f.locator('#inspector input[type=number]').first()
        await control.fill('335')
        await control.blur()
      }
      await f.locator('#title').fill('往復' + variant)
      await f.locator('#title').blur()
      await f.locator('#battleReturn').click()
      await p.locator('#modal').waitFor({ state: 'hidden' })
      assert.match(await status(), /往復/)
      console.log(await status())
    }
    await p.click('#assets')
    await p
      .locator('.assetrow')
      .filter({ has: p.locator('strong', { hasText: '掛け声' }) })
      .getByRole('button', { name: /^編集( ↗)?$/ })
      .click()
    const wav = p.frameLocator('iframe')
    await wav.locator('#battleReturn:enabled').waitFor()
    await wav.locator('#b').fill('160')
    await wav.locator('#b').blur()
    await wav.locator('#battleReturn').click()
    await p.locator('#modal').waitFor({ state: 'hidden' })
    const changed = await save()
    assert.equal(changed.assets.voice.lengthMs, 160)
    console.log('wave trim', changed.assets.voice.lengthMs)

    assert.notEqual(
      changed.assets.impact.tag,
      JSON.parse(read(path.join(out, 'wood', 'show.json'))).assets.impact.tag,
    )
    const tab = await c.newPage()
    pg = tab
    await tab.goto(base + 'DotEditor/battle.html')
    await tab.waitForSelector('#desk:not([inert])')
    for (const variant of ['命中音', '画像版']) {
      await tab.click('#assets')
      const [page] = await Promise.all([
        tab.waitForEvent('popup'),
        tab
          .locator('.assetrow')
          .filter({ has: tab.locator('strong', { hasText: variant }) })
          .getByRole('button', { name: /^編集( ↗)?$/ })
          .click(),
      ])
      await page.waitForSelector('#battleReturn:enabled')
      await page.fill('#title', '連携' + variant)
      await page.locator('#title').blur()
      await page.click('#battleReturn')
      await tab.waitForSelector('#modal', { state: 'hidden' })
      assert.match(await tab.locator('#status').textContent(), /連携/)
      await page.close()
    }
    const dot = await c.newPage()
    pg = dot
    await dot.goto(base + 'DotEditor/animation.html')
    await dot.waitForFunction(() => document.getElementById('title').value === '爆発')
    await dot.click('#fxLab')
    await dot.fill('#fxDelay', '97')
    await dot.click('#fxAdd')
    await dot.click('#fxLab')
    const [joined] = await Promise.all([dot.waitForEvent('popup'), dot.click('#cueSend')])
    await joined.waitForFunction(() => document.querySelector('#when').value === '257')
    console.log('DotEditor ms', await joined.locator('#when').inputValue())
    data.directTransfer = 257
    assert.deepEqual(data.issues, [])
    console.log('PASS')
  } catch (e) {
    await pg?.screenshot({ path: path.join(out, 'failure.png') }).catch(() => {})
    throw e
  } finally {
    fs.writeFileSync(path.join(out, 'validation.json'), JSON.stringify(data, null, 2))
    httpd.close()
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
