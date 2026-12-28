import { zipSync, unzipSync, strToU8, strFromU8 } from 'fflate'
import { keys, check, sounds, ids, types } from './model.js'
import { json, read, decode } from './media.js'
let stock
export const sourceText = (bytes) => strFromU8(bytes)
export async function init() {
  const b = document.getElementById('stock')
  const bytes = b
    ? Uint8Array.from(atob(b.textContent), (x) => x.charCodeAt(0))
    : new Uint8Array(await (await fetch('./battle/stock.zip')).arrayBuffer())
  stock = unzipSync(bytes)
}
export const preset = (i) => unpack(stock[ids[i] + '.zip'])
export function verify(a, bank, buffers) {
  for (const k of keys) {
    const m = a[k]
    if (sounds.includes(k)) {
      if (Math.abs(buffers[k].duration * 1000 - m.lengthMs) > 0.1)
        throw Error('音の長さが異なるため、素材を含むZIPで開いてください')
    } else if (
      bank[k].width !== m.width * m.cols ||
      bank[k].height !== m.height * Math.ceil(m.ms.length / m.cols)
    )
      throw Error('画像の寸法が異なります。素材を含むZIPで開いてください')
  }
}
export async function unpack(bytes) {
  let size = 0
  const files = unzipSync(bytes, {
    filter: (e) => {
      if (
        !/^(show\.json|(?:media|edit)\/[a-z]+\.(?:wav|png|dot\.json|nodes\.json)|source\/events\.json)$/.test(
          e.name,
        )
      )
        return false
      size += e.originalSize
      if (size > 160000000) throw Error('ZIPの展開サイズが大きすぎます')
      return true
    },
  })
  if (!files['show.json']) throw Error('戦闘演出スタジオで出力したZIPを指定してください')
  const p = check(read(files['show.json'])),
    bank = {},
    buffers = {}
  await Promise.all(
    keys.map(async (k) => {
      const a = p.assets[k],
        data = files[a.file]
      if (!data || (a.src && !files[a.src]) || (a.graph && !files[a.graph]))
        throw Error(k + ' の素材が不足しています')
      if (sounds.includes(k)) buffers[k] = await decode(data)
      else bank[k] = await createImageBitmap(new Blob([data], { type: 'image/png' }))
    }),
  )
  verify(p.assets, bank, buffers)
  return { p, files, bank, buffers }
}
export function pack(state) {
  const files = {
    'show.json': json(check(state.p)),
    'player.js': strToU8(PLAYER),
    'index.html': strToU8(DEMO),
    'phaser.min.js': stock['phaser.min.js'],
    'Phaser-LICENSE.md': stock['Phaser-LICENSE.md'],
  }
  // Export a lightweight event list for AIMusic's existing timing reader.
  // Do not guess a source frame after a cue has moved between exposures.
  files['events.json'] = json(
    state.p.shots
      .flatMap((s) =>
        Object.entries(types)
          .filter(([, key]) => s[key].enabled)
          .map(([type, key]) => {
            const ms = s[key].ms,
              origin = s.origin?.[key]
            return {
              layer: s.layer,
              name: s.name,
              type,
              ms,
              ...(origin?.ms === ms && Number.isInteger(origin.frame) && origin.frame < 24
                ? { frame: origin.frame }
                : {}),
            }
          }),
      )
      .sort((a, b) => a.ms - b.ms),
  )
  for (const m of Object.values(state.p.assets))
    for (const path of [m.file, m.src, m.graph]) if (path) files[path] = state.files[path]
  if (state.files['source/events.json']) files['source/events.json'] = state.files['source/events.json']
  files['README.txt'] = strToU8(
    'このフォルダーで python -m http.server 8000 を実行し、http://localhost:8000/ を開いてください。\n再編集はZIPを戦闘演出スタジオの「読み込み」へ。edit 内の dot.json は DotEditor、wind と impact の nodes.json は AIMusic で開けます。\nshow.json は時刻と参照先、media は再生用素材です。\nPhaser 3 の組み込み例は index.html を参照してください。\n',
  )
  return zipSync(files, { level: 5 })
}
export function save(data, name, type = 'application/octet-stream') {
  const url = URL.createObjectURL(new Blob([data], { type })),
    a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 15000)
}
export function idb(mode, key, value) {
  return new Promise((ok, fail) => {
    const r = indexedDB.open('dot-aimusic-battle-v1', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('sessions')
    r.onerror = () => fail(r.error)
    r.onsuccess = () => {
      const db = r.result,
        tx = db.transaction('sessions', mode),
        store = tx.objectStore('sessions')
      const f = mode === 'readonly' ? store.get(key) : store.put(value, key)
      tx.oncomplete = () => {
        db.close()
        ok(f.result)
      }
      tx.onabort = () => {
        db.close()
        fail(tx.error)
      }
    }
  })
}
