import { sampleGroups } from '../../modules/board/animation/node-examples.js'
import { paintedStrikes } from '../../modules/board/animation/painted-strikes.js'
import { pictures, preparePicture, pictureProject } from '../../modules/board/animation/image-effects.js'
import { effectPoses } from '../../modules/board/animation/node-effects.js'
import { visual, audio, nodeProject, graphAudio, json } from './media.js'
import { se } from './sound.mjs'
import { stage, player, enemy } from './art.js'
import { sample, ids, check } from './model.js'
import { zipSync, strToU8 } from 'fflate'
const img = async (src) => {
  const i = new Image()
  i.src = src
  await i.decode()
  return i
}
window.stock = async (i, files) => {
  const [key, n] = [
    ['quickSlash', 1],
    ['quickHit', 4],
    ['quickHit', 2],
    ['lightning', 0],
  ][i]
  const pic = (paintedStrikes[key] || pictures[key])[n],
    graph = sampleGroups[key][n]
  const data = {},
    assets = {}
  const put = (id, r) => {
    assets[id] = r.a
    Object.assign(data, r.files)
  }
  const art = preparePicture(await img(files.sheet), pic)
  put('image', await visual('image', pictureProject(art), pic.peak))
  put('node', await visual('node', await nodeProject(graph), effectPoses[graph.name]?.[0] ?? pic.peak))
  put('stage', await visual('stage', stage()))
  put('actor', await visual('actor', player(await img(files.cast), i), 4))
  put('foe', await visual('foe', enemy(await img(files.foes))))
  for (const k of ['wind', 'impact']) {
    const g = se(i, k === 'wind')
    put(k, await audio(k, await graphAudio(JSON.stringify(g)), g.title, g))
  }
  put(
    'voice',
    await audio(
      'voice',
      Uint8Array.from(atob(files.voice), (c) => c.charCodeAt(0)),
      files.take,
    ),
  )
  const project = check(sample(i, assets))
  data['show.json'] = json(project)
  const blob = new Blob([zipSync(data)])
  return await new Promise((resolve) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result.split(',')[1])
    r.readAsDataURL(blob)
  })
}
