// Render stage and action layers into native DotEditor projects at build time.
import { makeCanvas, frame, track } from '../../modules/board/animation/motion.js'
import { source } from './media.js'
export function stage() {
  const c = makeCanvas(384, 164),
    g = c.getContext('2d')
  let seed = 223
  const rand = (n) => Math.floor(n * ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296))
  const box = (x, y, w, h, color) => {
    g.fillStyle = color
    g.fillRect(Math.round(x), Math.round(y), w, h)
  }
  const circle = (x, y, r, t) => {
    for (let j = -r; j <= r; j++) {
      const l = Math.round(Math.sqrt(r * r - j * j))
      box(x - l, y + j, l * 2 + 1, 1, t)
    }
  }
  const bands = [
    '#241f50',
    '#302862',
    '#413476',
    '#514086',
    '#674992',
    '#845891',
    '#ac668b',
    '#df7e83',
    '#ffa66c',
  ]
  for (let y = 0; y < 120; y++) box(0, y, 384, 1, bands[Math.min(8, Math.floor(y / 12))])
  for (let i = 0; i < 98; i++) box(rand(384), rand(71), 1, 1, i % 2 ? '#e6ccfd99' : '#facba24f')
  for (let i = 0; i < 19; i++) {
    let x = rand(395) - 31,
      y = rand(65) + 16
    for (let j = 0; j < 7; j++) box(x + rand(50), y + rand(5), rand(32), rand(3) + 1, '#d27ca827')
  }
  for (let r = 44; r > 15; r -= 5) circle(306, 36, r, '#ffa1810a')
  circle(306, 36, 15, '#ffd794')
  circle(305, 35, 13, '#fff1c1')
  for (let i = 0; i < 4; i++) box(273 + rand(30), 43 + rand(6), rand(36) + 15, 1, '#fba99b88')
  for (let z = 0; z < 3; z++) {
    let x = -5
    while (x < 384) {
      const w = rand(22) + 13,
        top = 75 + z * 13 - rand(22) - (x < 77 || x > 335 ? rand(30) : 0)
      const b = ['#70518a', '#463865', '#28274b'][z]
      box(x, top, w, 72, b)
      box(x, top, 3, 74, '#16183d48')
      box(x, top, w, 1, '#faa4a079')
      if (rand(3) === 0) {
        box(x + 3, top - 5, w - 8, 5, b)
        box(x + 6, top - 12, 1, 10, b)
        box(x + 6, top - 12, 1, 1, '#ff796e')
      }
      for (let j = top + 4; j < 119; j += 6)
        for (let i = x + 4; i < x + w - 3; i += 5)
          box(i, j, 3, 2, rand(4) ? '#aea3f031' : rand(2) ? '#ffb371a1' : '#ffdc96c3')
      x += w + rand(3)
    }
  }
  for (let j = 0; j < 3; j++) {
    for (let x = 0; x < 384; x++)
      box(x, 27 + j * 3 + Math.floor(15 * Math.sin((Math.PI * (x - 36)) / 331)), 1, 1, '#272043')
  }
  for (const x of [35, 367]) {
    box(x, 13, 4, 122, '#1c1c37')
    box(x, 13, 1, 116, '#554267')
    box(x - 10, 23, 26, 3, '#1c1c37')
    for (let i = -8; i < 18; i += 7) box(x + i, 19, 2, 4, '#302344')
    box(x - 2, 53, 7, 16, '#161a34')
    box(x - 2, 54, 7, 2, '#665280')
  }
  box(0, 118, 384, 46, '#262442')
  for (let x = 0; x < 384; x += 32) {
    box(x, 95, 2, 26, '#18192e')
    box(x, 95, 1, 26, '#4c4568')
  }
  for (let y of [94, 104, 115]) {
    box(0, y, 384, 3, '#1b1c38')
    box(0, y, 384, 1, '#8f6c89')
  }
  for (let y = 120; y < 164; y++) {
    box(0, y, 384, 1, y < 128 ? '#454065' : y < 146 ? '#373350' : '#2c2d4a')
    for (let x = -1; x < 385; x += 52) box(x + ((x - 192) * (y - 120)) / 140, y, 1, 1, '#1c1e38')
  }
  for (const y of [120, 126, 138, 157]) {
    box(0, y, 384, 1, '#202039')
    box(0, y + 1, 384, 1, '#595072')
  }
  for (let i = 0; i < 155; i++) box(rand(384), 122 + rand(41), 2 + rand(8), 1, '#8c83a52d')
  for (const x of [0, 338]) {
    box(x, 100, 46, 26, '#1d2039')
    box(x, 99, 46, 2, '#796080')
    for (let j = 0; j < 5; j++) box(x + 4, 105 + j * 3, 38, 1, '#45415e')
    box(x + 2, 100, 1, 26, '#4a4365')
  }
  for (let x of [55, 330]) {
    box(x - 6, 131, 13, 3, '#17172c')
    for (let i = 0; i < 15; i++) {
      let w = Math.floor(i / 4) + 1
      box(x - w, 117 + i, 2 * w, 1, i > 4 && i < 8 ? '#ffdcad' : '#c75447')
    }
  }
  return source(c, '夕暮れの屋上')
}
export function player(sheet, i) {
  const frames = [],
    arms = []
  const idx = [2, 2, 26, 4][i]
  const w = 176,
    h = 128
  for (let j = 0; j < 7; j++) {
    const c = makeCanvas(w, h),
      a = makeCanvas(w, h),
      ctx = c.getContext('2d'),
      g = a.getContext('2d')
    ctx.imageSmoothingEnabled = g.imageSmoothingEnabled = false
    const rot = [0, -0.13, -0.22, -0.05, 0.14, 0.19, 0.04][j],
      s = [1, 0.96, 0.92, 0.98, 1, 0.95, 0.98][j]
    const pivot = (b) => {
      b.translate(88, 123)
      b.rotate(rot)
      b.scale(1, s)
    }
    pivot(ctx)
    pivot(g)
    ctx.drawImage(sheet, (idx % 8) * 96, Math.floor(idx / 8) * 96, 96, 96, -48, -96, 96, 96)
    if (i < 2) {
      g.translate(20, -54)
      g.rotate([-0.97, -1.26, -1.83, -0.82, -0.15, 0.37, -0.48][j])
      const bar = (x, y, w, h, t) => {
        g.fillStyle = t
        g.fillRect(x, y, w, h)
      }
      bar(-9, -4, 63, 9, '#100f23')
      bar(-8, -3, 61, 7, i ? '#656480' : '#95512e')
      bar(-8, -3, 60, 2, i ? '#dddffd' : '#ffda8c')
      bar(-7, 0, 59, 1, i ? '#959cca' : '#cd8451')
      if (!i) {
        bar(8, -8, 3, 17, '#3f2330')
        bar(8, -7, 1, 15, '#e79c5f')
      } else {
        bar(49, -4, 5, 9, '#b9b4d1')
        bar(51, -2, 3, 5, '#42436b')
      }
      bar(-3, -4, 8, 10, '#3f2535')
      bar(-2, -3, 6, 7, '#ffba88')
      bar(-1, -3, 4, 2, '#ffebc4')
    }
    if (i === 3 && j > 0) {
      g.globalCompositeOperation = 'lighter'
      const r = [0, 4, 9, 12, 14, 6, 2][j]
      const light = g.createRadialGradient(38, -57, 0, 38, -57, r * 2)
      light.addColorStop(0, '#fff')
      light.addColorStop(0.28, '#70dbff')
      light.addColorStop(1, '#441ae000')
      g.fillStyle = light
      g.fillRect(5, -92, 70, 70)
    }
    frames.push(frame(c, [86, 72, 86, 55, 65, 60, 100][j]))
    arms.push(frame(a, frames.at(-1).ms))
  }
  return {
    title: ['木刀の振り下ろし', '鉄パイプの強打', '踏み込み突き', '雷の詠唱'][i],
    w,
    h,
    cols: 4,
    loop: false,
    layers: [track('人物', frames), track('武器・魔力', arms)],
  }
}
export function enemy(sheet) {
  const c = makeCanvas(132, 108),
    g = c.getContext('2d')
  g.translate(132, 0)
  g.scale(-1, 1)
  g.drawImage(sheet, 0, 0, 132, 108, 0, 0, 132, 108)
  return source(c, '一つ目の巨人')
}
