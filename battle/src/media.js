import {
  timeline,
  exposures,
  makeCanvas,
  composite,
  frame,
  track,
} from '../../modules/board/animation/motion.js'
import { restore, serialize } from '../../modules/board/animation/project.js'
import { eventList } from '../../modules/board/animation/battle-model.js'
import { validateGraph } from '../../modules/board/animation/node-model.js'
import { encodeWAV } from '../../../AIMusic/src/audio.mjs'
import { strToU8, strFromU8 } from 'fflate'
// Tag the actual rendered bytes, so a JSON referring to a changed clip cannot
// silently load the built-in material with the same name and duration.
function tag(bytes) {
  let a = 1,
    b = 0
  for (const n of bytes) {
    a = (a + n) % 65521
    b = (b + a) % 65521
  }
  return bytes.length + '-' + a + '-' + b
}
export const json = (o) => strToU8(JSON.stringify(o, null, 2))
export const read = (b) => JSON.parse(strFromU8(b))
export const png = (c) => Uint8Array.from(atob(c.toDataURL().split(',')[1]), (x) => x.charCodeAt(0))
export const source = (c, name) => ({
  title: name,
  w: c.width,
  h: c.height,
  cols: 1,
  loop: false,
  layers: [track(name, [frame(c, 100)])],
})
export function work(code, data) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))
    const w = new Worker(url)
    function end(d) {
      clearTimeout(timer)
      w.terminate()
      URL.revokeObjectURL(url)
      d.error ? reject(Error(d.error)) : resolve(d)
    }
    const timer = setTimeout(
      () => end({ error: '素材の処理が長すぎます。サイズやノード数を減らしてください。' }),
      15000,
    )
    w.onmessage = (e) => end(e.data)
    w.onerror = (e) => end({ error: e.message || '描画用ワーカーを起動できません' })
    w.postMessage(data)
  })
}
export async function nodeProject(data) {
  const g = validateGraph(data)
  const { frames } = await work(DOT_WORKER, { graph: g })
  const at = (i) => Math.round((i * 1000) / g.fps)
  const l = track(
    g.name,
    frames.map((im, i) => {
      const c = makeCanvas(g.w, g.h)
      c.getContext('2d').putImageData(im, 0, 0)
      return frame(c, at(i + 1) - at(i))
    }),
  )
  l.graph = g
  return { title: g.name, w: g.w, h: g.h, cols: 8, loop: false, layers: [l] }
}
export async function graphAudio(text) {
  return (await work(AUDIO_WORKER, text)).bytes
}
export async function visual(id, p, peak = 0) {
  const line = timeline(p),
    cuts = exposures(p, line)
  if (cuts.length > 600 || p.w * p.h * cuts.length > 16000000 || line.end > 180000)
    throw Error('600コマ・1600万画素・180秒以内の素材を選んでください')
  const cols = Math.min(
    cuts.length,
    Math.floor(8192 / p.w),
    Math.max(1, p.cols, Math.ceil((cuts.length * p.h) / 8192)),
  )
  if (!cols || Math.ceil(cuts.length / cols) * p.h > 8192) throw Error('シートの寸法が大きすぎます')
  const sheet = makeCanvas(cols * p.w, Math.ceil(cuts.length / cols) * p.h)
  const temp = makeCanvas(p.w, p.h),
    ctx = temp.getContext('2d'),
    out = sheet.getContext('2d')
  cuts.forEach((cut, i) => {
    composite(ctx, p, line, cut.t)
    out.drawImage(temp, (i % cols) * p.w, Math.floor(i / cols) * p.h)
  })
  const file = 'media/' + id + '.png',
    src = 'edit/' + id + '.dot.json',
    files = { [file]: png(sheet), [src]: strToU8(serialize(p)) }
  const a = {
    file,
    src,
    tag: tag(files[file]),
    title: p.title,
    width: p.w,
    height: p.h,
    cols,
    ms: cuts.map((f) => f.ms),
    peak: Math.max(0, Math.min(peak, cuts.length - 1)),
  }
  if (p.layers.length === 1 && p.layers[0].graph) {
    a.graph = 'edit/' + id + '.nodes.json'
    files[a.graph] = json(p.layers[0].graph)
  }
  return { a, files, image: sheet }
}
export async function dot(bytes) {
  let p = await restore(new Blob([bytes]))
  return { p, events: eventList(p) }
}
export async function decode(bytes) {
  const c = new OfflineAudioContext(2, 1, 48000)
  return c.decodeAudioData(bytes.slice().buffer)
}
export function wav(buffer) {
  return encodeWAV({
    left: buffer.getChannelData(0),
    right: buffer.getChannelData(buffer.numberOfChannels > 1 ? 1 : 0),
    sampleRate: buffer.sampleRate,
  })
}
export function onset(b) {
  const len = b.length,
    channels = Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i))
  let peak = 0
  for (const d of channels) for (let j = 0; j < len; j++) peak = Math.max(peak, Math.abs(d[j]))
  if (!peak) throw Error('無音のファイルです')
  for (let i = 0; i < len; i++)
    if (channels.some((c) => Math.abs(c[i]) >= peak * 0.04)) return (i * 1000) / b.sampleRate
}
export async function audio(id, bytes, title, graph) {
  const buffer = await decode(bytes)
  if (buffer.duration > 30) throw Error('音声を30秒以内にしてください')
  const file = 'media/' + id + '.wav',
    a = { file, title, tag: tag(bytes), lengthMs: buffer.length / 48, onsetMs: onset(buffer) }
  const files = { [file]: bytes }
  if (graph) {
    a.src = 'edit/' + id + '.nodes.json'
    files[a.src] = json(graph)
  }
  return { a, files, buffer }
}
