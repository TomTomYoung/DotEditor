const fs = require('node:fs'),
  path = require('node:path'),
  { buildSync } = require('esbuild'),
  { zipSync } = require('fflate')
process.chdir(path.resolve(__dirname, '..'))
const read = (f) => fs.readFileSync(f),
  txt = (f) => read(f).toString(),
  write = (f, b) => fs.writeFileSync(f, b)
const compile = (f, define = {}) =>
  buildSync({
    absWorkingDir: process.cwd(),
    entryPoints: [f],
    bundle: true,
    write: false,
    format: 'iife',
    target: 'es2021',
    minify: true,
    external: ['node:*'],
    define: { 'import.meta.url': 'self.location.href', ...define },
    legalComments: 'inline',
  }).outputFiles[0].text
const globals = {
  DOT_WORKER: JSON.stringify(compile('../modules/board/animation/sketch-worker.js')),
  AUDIO_WORKER: JSON.stringify(compile('src/worker.mjs')),
}
const b64 = (f) => read(f).toString('base64'),
  onsen = '../../onsen/'
async function build() {
  if (process.argv.includes('--stock')) {
    const { chromium } = require('playwright'),
      browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
    try {
      const page = await browser.newPage()
      page.on('pageerror', console.error)
      await page.addScriptTag({ content: compile('src/stock.js', globals) })
      const files = {
        'phaser.min.js': read(onsen + 'vendor/phaser.min.js'),
        'Phaser-LICENSE.md': read(onsen + 'vendor/Phaser-LICENSE.md'),
      }
      const url = (f) => 'data:image/' + f.split('.').pop() + ';base64,' + b64(f)
      for (let [i, id] of ['wood', 'pipe', 'fist', 'magic'].entries()) {
        const take = ['f1', 'f3', 'f2', 'f1'][i]
        const { execFileSync } = require('node:child_process')
        const voice = JSON.parse(txt(onsen + 'js/kiai.js').match(/clips: (\{[^\n]*\})/)[1])[take]
        const encoded = Buffer.from(txt(onsen + 'js/kiai.js').match(/audio: '([^']+)'/)[1], 'base64')
        const raw = execFileSync(
          'ffmpeg',
          [
            '-v',
            'error',
            '-i',
            'pipe:0',
            '-ss',
            String(voice[0]),
            '-t',
            String(voice[1]),
            '-ar',
            '48000',
            '-ac',
            '1',
            '-f',
            'wav',
            'pipe:1',
          ],
          { input: encoded },
        )
        raw.writeUInt32LE(raw.length - 8, 4)
        const start = raw.indexOf('data') + 4
        raw.writeUInt32LE(raw.length - start - 4, start)
        const bytes = await page.evaluate(
          (a) => window.stock(...a),
          [
            i,
            {
              sheet: url('../samples/' + (i === 3 ? 'Battle' : 'Strikes') + '-art.png'),
              cast: url(onsen + 'assets/battleCast.webp'),
              foes: url(onsen + 'assets/battleFoes.webp'),
              voice: raw.toString('base64'),
              take,
            },
          ],
        )
        files[id + '.zip'] = readBuffer(bytes)
        console.log(id, files[id + '.zip'].length)
      }
      write('stock.zip', zipSync(files))
    } finally {
      await browser.close()
    }
  }
  if (!process.argv.includes('--stock-only')) {
    const embeds = require('./embed.cjs')(compile)
    const js = compile('src/editor.js', {
      ...globals,
      PLAYER: JSON.stringify(txt('player.js')),
      DEMO: JSON.stringify(txt('demo.html')),
    })
    write('editor.js', js)
    const html = txt('../battle.html')
      .replace('</body>', () => embeds + '</body>')
      .replace('<link rel="stylesheet" href="battle/style.css">', '<style>' + txt('style.css') + '</style>')
      .replace(
        '<script src="battle/player.js"></script>',
        () => '<script>' + txt('player.js') + '</script>',
      )
      .replace(
        '<script src="battle/editor.js"></script>',
        () =>
          '<script id="stock" type="application/octet-stream">' +
          b64('stock.zip') +
          '</script><script>' +
          js.replace(/<\/script/gi, '<\\/script') +
          '</script>',
      )
    write(process.env.OUT || '../../Battle-Timeline.html', html)
  }
}
function readBuffer(b) {
  return new Uint8Array(Buffer.from(b, 'base64'))
}
build().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
