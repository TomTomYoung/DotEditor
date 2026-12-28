const fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path')
const { deflateSync } = require('fflate')
const { buildSync } = require('esbuild')
const { execFileSync } = require('node:child_process')
const read = (f) => fs.readFileSync(f, 'utf8')
const pack = (id, text) =>
  '<script type="application/octet-stream" id="' +
  id +
  '">' +
  Buffer.from(deflateSync(Buffer.from(text))).toString('base64') +
  '</script>'
module.exports = (compile) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'battle-'))
  const file = path.join(tmp, 'dot.html')
  let dot
  try {
    execFileSync(process.execPath, ['../tools/pack-animation.cjs', file])
    dot = read(file).replace('<body>', '<body><script>window.BATTLE_EMBED=true</script>')
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
  const base = '../../AIMusic/'
  const worker = compile(base + 'src/sound-worker.mjs')
  const src = read(base + 'src/sound-editor.mjs')
    .replace("{ type: 'module' }", "{ type: 'classic' }")
    .replace(
      "new URL('./sound-worker.mjs', import.meta.url)",
      'URL.createObjectURL(new Blob([' +
        JSON.stringify(worker).replaceAll('$', '$$$$') +
        "],{type:'text/javascript'}))",
    )
  const js = buildSync({
    stdin: { contents: src, resolveDir: path.resolve(base + 'src') },
    bundle: true,
    minify: true,
    write: false,
    format: 'iife',
    target: 'es2021',
    external: ['node:*'],
    define: { 'import.meta.url': 'self.location.href' },
  }).outputFiles[0].text
  const audio = read(base + 'nodes.html')
    .replace(/<meta http-equiv="Content-Security-Policy".*?>/, '')
    .replace(/<link rel="stylesheet".*?>/, () => '<style>' + read(base + 'src/sound.css') + '</style>')
    .replace(
      /<script type="module".*?<\/script>/,
      () => '<script>window.BATTLE_EMBED=true;' + js.replace(/<\/script/gi, '<\\/script') + '</script>',
    )
    .replace('href="./index.html"', 'href="#"')
    .replace('id="roll"', 'id="roll" style="display:none"')
  const wave = read(base + 'wave.html')
    .replace('href="./index.html"', 'href="#"')
    .replace(
      /<link rel="stylesheet".*?>/,
      () => '<style>' + read(base + 'src/wave.css') + '</style><script>window.BATTLE_EMBED=true</script>',
    )
    .replace(
      '<script src="./src/wave.js"></script>',
      () => '<script>' + read(base + 'src/wave.js') + '</script>',
    )
    .replace(
      '<script src="./src/sync.js"></script>',
      () => '<script>' + read(base + 'src/sync.js') + '</script>',
    )
  return pack('dotApp', dot) + pack('soundApp', audio) + pack('waveApp', wave)
}
