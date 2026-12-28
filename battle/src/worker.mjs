import { parseGraph, renderGraph } from '../../../AIMusic/src/sound-graph.mjs'
import { encodeWAV } from '../../../AIMusic/src/audio.mjs'
self.onmessage = ({ data }) => {
  try {
    const g = parseGraph(data),
      { pcm } = renderGraph(g)
    if (pcm.left.length > 48000 * 30) throw Error('音声を30秒以内にしてください')
    if (pcm.report.silent) throw Error('無音のため、出力と配線を確認してください')
    const bytes = encodeWAV(pcm)
    self.postMessage({ bytes }, [bytes.buffer])
  } catch (e) {
    self.postMessage({ error: e.message })
  }
}
