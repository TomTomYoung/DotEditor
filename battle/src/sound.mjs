import { blankGraph, createNode, arrange } from '../../../AIMusic/src/sound-graph.mjs'
export function se(i, wind) {
  const g = blankGraph(['木刀', '鉄パイプ', '素手', '雷魔法'][i] + (wind ? '・風切り' : '・命中'))
  g.seed = 72 + i
  const add = (type, p = {}, inputs = {}, title = '') => {
    let id = 's' + g.nodes.length
    g.nodes.push(createNode(type, id, 0, 0, p, inputs, title))
    return id
  }
  const tone = (wave, start, end, seconds, gain, decay, attack = 0.001, release = 0.05, curve = 0.4) =>
    add('osc', { wave, start, end, seconds, gain, decay, attack, release, curve })
  const mix = (a, b, c) => add('mix', {}, c ? { a, b, c } : { a, b })
  let sound
  if (wind) {
    let d = [0.21, 0.28, 0.125, 0.45][i]
    let a = tone(
      'noise',
      [830, 2200, 720, 400][i],
      [4400, 620, 3100, 5200][i],
      d,
      0.93,
      1,
      d * 0.35,
      d * 0.55,
      1.5,
    )
    let b = tone(
      i === 3 ? 'triangle' : 'noise',
      i === 3 ? 320 : 230,
      i === 3 ? 1160 : 700,
      d,
      i === 3 ? 0.18 : 0.58,
      1,
      d * 0.5,
      d * 0.46,
      2,
    )
    sound = mix(a, b)
  } else {
    const core = tone(
      'sine',
      [212, 163, 192, 143][i],
      [61, 51, 43, 29][i],
      [0.32, 0.48, 0.27, 0.72][i],
      0.78,
      [14, 10, 17, 6][i],
      0.0005,
      0.1,
      0.24,
    )
    const snap = tone(
      'noise',
      [5300, 8500, 3000, 10300][i],
      145,
      [0.08, 0.09, 0.12, 0.51][i],
      0.96,
      i === 3 ? 8 : 31,
      0.0005,
      0.035,
    )
    if (i < 2)
      sound = mix(
        core,
        snap,
        add('weapon', {
          weapon: i ? 'spear' : 'staff',
          material: i ? 'iron' : 'wood',
          stroke: 'hit',
          pitch: i ? 'D4' : 'G4',
          gain: 0.86,
        }),
      )
    else if (i === 2) sound = mix(core, snap, tone('triangle', 320, 62, 0.1, 0.32, 24))
    else
      sound = add(
        'room',
        { tail: 0.55, wet: 0.29 },
        { sound: mix(core, snap, tone('metal', 3100, 124, 0.43, 0.38, 9)) },
      )
  }
  g.nodes[0].inputs.sound = sound
  arrange(g)
  return g
}
