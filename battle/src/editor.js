import { inflateSync } from 'fflate'
import { decorate, icon } from './icons.js'
import { init, preset, unpack, pack, verify, save, idb, sourceText } from './files.js'
import { labels, sounds, ids, names, tracks, keys, anchor, shift, events, check, clamp } from './model.js'
import { json, read, visual, dot, nodeProject, graphAudio, audio, decode, wav } from './media.js'
import { buildTimeline, colors, wave } from './timeline.js'
const $ = (id) => document.getElementById(id),
  el = (tag, text) => {
    let d = document.createElement(tag)
    if (text != null) d.textContent = text
    return d
  }
const btn = (text, fn) => {
  let b = el('button', text)
  b.onclick = fn
  return b
}
const showNum = (n) => Number(n.toFixed(3)),
  msg = (s) => ($('status').textContent = s)
let state,
  p,
  j = 0,
  sel = 'hit',
  time = 0,
  mode = 'both',
  view = 'both',
  link = true,
  ctx,
  ctl,
  paused = false,
  toastTimer,
  job = 0,
  locked = false
let history = [],
  future = [],
  saved = {},
  ranges,
  saveTimer,
  sessionId = 0
const BC = window.BattleCue,
  shot = () => p.shots[j],
  cue = () => shot()[sel]
const inline = !!$('stock')
function notify(s) {
  msg(s)
  clearTimeout(toastTimer)
  $('toast').textContent = s
  $('toast').hidden = false
  if ($('modal').open) $('content').append($('toast'))
  else document.body.append($('toast'))
  toastTimer = setTimeout(() => ($('toast').hidden = true), 4200)
}
async function run(fn) {
  if (locked) return
  locked = true
  try {
    await fn()
  } catch (e) {
    notify(e.message || String(e))
    console.error(e)
  } finally {
    locked = false
  }
}
function toSnapshot() {
  return { ...state, p: structuredClone(p) }
}
function remember() {
  stop()
  history.push(toSnapshot())
  if (history.length > 40) history.shift()
  future = []
}
function updateSession() {
  saved[p.id] = { state, history, future }
  clearTimeout(saveTimer)
  const copy = state
  saveTimer = setTimeout(async () => {
    try {
      await idb('readwrite', 'last', { p: copy.p, files: copy.files })
    } catch {
      msg('端末に自動保存できません。Phaser 3 出力で編集用素材も保存できます。')
    }
  }, 400)
}
function undo(redo = false) {
  const src = redo ? future : history,
    dst = redo ? history : future
  if (!src.length) return
  stop()
  dst.push(toSnapshot())
  state = src.pop()
  p = state.p
  j = Math.min(j, p.shots.length - 1)
  time = cue().ms
  done()
}
function install(s, reset = false) {
  if (state) saved[p.id] = { state, history, future }
  stop()
  state = s
  p = state.p
  sessionId++
  history = reset ? [] : saved[p.id]?.history || []
  future = reset ? [] : saved[p.id]?.future || []
  if (reset) delete saved[p.id]
  j = 0
  sel = 'hit'
  time = shot().hit.ms
  timeline.reset()
  refresh()
  msg(p.title + '　・　' + p.shots.length + ' 打　／　音素材 48 kHz')
}
async function load(i, reset = false) {
  const id = ids[i]
  if (p?.id === id && !reset) return
  const s = (!reset && saved[id]?.state) || (await preset(i))
  install(s, reset)
}
function done() {
  ranges = BC.span(p)
  time = clamp(time, ranges.start, ranges.end)
  refresh()
  updateSession()
}
function step() {
  if ($('snap').value !== 'frame') return +$('snap').value
  const a = p.assets[view === 'node' ? 'node' : 'image']
  return a.ms[a.peak]
}
function change(v, drag = false) {
  if (!Number.isFinite(v)) return
  if (!drag) remember()
  v = clamp(Math.round(v), 0, 120000)
  if (sel === 'hit') shift(shot(), v, link)
  else cue().ms = v
  time = v
  if (drag) refresh()
  else done()
}
function pick(k, index) {
  stop()
  sel = k
  j = index
  time = cue().ms
  refresh()
  timeline.move(time, true)
}
function toggle(k) {
  remember()
  shot()[k].enabled = !shot()[k].enabled
  done()
}
function seek(t) {
  stop()
  time = clamp(t, ranges.start, ranges.end)
  paused = true
  playLabel(false)
  paint(time)
}
function advance(dir) {
  const a = p.assets[view === 'node' ? 'node' : 'image']
  const local = BC.peak(a) + BC.clock(p)(time, shot().fx.ms)
  const i = BC.frame(a, local)
  const delta = i >= 0 ? a.ms[dir === 1 ? i : Math.max(0, i - 1)] : a.ms[a.peak]
  seek(time + delta * dir)
  timeline.move(time, true)
}
const timeline = buildTimeline({
  get: () => ({ ...state, j, sel, time, view }),
  pick,
  change,
  seek,
  toggle,
  done,
  step,
  remember,
})
const panels = [...document.querySelectorAll('[data-panel]')]
function format(t) {
  return (t < 0 ? '−' : '') + (Math.abs(t) / 1000).toFixed(3) + ' s'
}
function paint(t) {
  time = t
  $('time').textContent = format(time)
  timeline.move(time, !!ctl)
  if (mode === 'audio') {
    const c = $('audioView').querySelector('canvas'),
      g = c.getContext('2d')
    g.clearRect(0, 0, c.width, c.height)
    const x = (t) => (c.width * (t - ranges.start)) / (ranges.end - ranges.start)
    for (const s of p.shots)
      for (const [i, k] of sounds.entries()) {
        const a = s[k]
        if (!a.enabled) continue
        const w = document.createElement('canvas')
        w.width = 600
        w.height = 48
        const buf = state.buffers[k]
        if (!audioWaves.has(buf)) {
          wave(w, buf, colors[k])
          audioWaves.set(buf, w)
        }
        g.drawImage(
          audioWaves.get(buf),
          x(a.ms - a.anchorMs),
          24 + i * 55,
          x(p.assets[k].lengthMs) - x(0),
          48,
        )
      }
    g.fillStyle = '#ffb468'
    g.fillRect(x(shot().hit.ms), 0, 2, c.height)
    g.fillStyle = 'white'
    g.fillRect(x(time), 0, 2, c.height)
    return
  }
  for (const panel of panels) {
    if (panel.hidden) continue
    const key = panel.dataset.panel,
      a = p.assets[key]
    const r = BC.draw(panel.querySelector('canvas').getContext('2d'), p, state.bank, time, key)
    panel.querySelector('.frame').textContent = (r.fx[j] < 0 ? '—' : r.fx[j] + 1) + ' / ' + a.ms.length
  }
}
const audioWaves = new WeakMap()
function playLabel(on) {
  const near = $('localPlay')
  near.dataset.icon = on ? 'pause' : 'play'
  near.innerHTML = icon(near.dataset.icon)
  near.ariaLabel = near.title = on ? '一時停止' : '調整した演出を再生'
  const b = $('play')
  b.textContent = on ? '一時停止' : paused ? '再開' : '再生'
  b.dataset.icon = on ? 'pause' : 'play'
  decorate(b)
}
function stop(keep = false) {
  job++
  ctl?.stop()
  ctl = null
  paused = keep
  playLabel(false)
}
async function play() {
  if (ctl) {
    stop(true)
    return
  }
  const start = paused && time < ranges.end ? time : ranges.start
  stop()
  const id = job
  try {
    if (mode !== 'visual') ctx ??= new AudioContext({ latencyHint: 'interactive', sampleRate: 48000 })
    const current = BC.transport({
      ctx,
      project: p,
      buffers: state.buffers,
      render: paint,
      onEnd: () => {
        if (job !== id) return
        stop()
        if ($('loop').ariaPressed === 'true') play()
        else {
          paint(shot().hit.ms)
          timeline.move(time, true)
        }
      },
    })
    ctl = current
    playLabel(true)
    await current.play(start, +$('speed').value, mode !== 'visual')
  } catch (e) {
    stop()
    notify('再生できませんでした。' + e.message)
  }
}
function sync() {
  const s = shot(),
    box = $('sync'),
    imp = s.impact
  box.replaceChildren()
  const delta = imp.ms - s.hit.ms,
    adjusted = delta + p.assets.impact.onsetMs - imp.anchorMs
  const row = (label, value, warn = false) => {
    const r = el('div')
    r.className = 'spread'
    const b = el('b', value)
    if (warn) b.className = 'warn'
    r.append(el('span', label), b)
    box.append(r)
  }
  const diff = (n) => (n > 0 ? '+' : '') + showNum(n) + ' ms'
  row(
    '命中音の打点',
    imp.enabled && imp.level ? diff(delta) : '消音',
    delta !== 0 || !imp.level || !imp.enabled,
  )
  row('波形の立ち上がり', imp.enabled && imp.level ? diff(adjusted) : '—', Math.abs(adjusted) > 1)
  row('エフェクトの打点', s.fx.enabled ? diff(s.fx.ms - s.hit.ms) : '非表示', s.fx.ms !== s.hit.ms)
  if (s.origin?.hit)
    row('元の命中（0始まり）', (s.origin.hit.frame ?? '—') + ' f  /  ' + s.origin.hit.ms + ' ms')
  const b = btn('命中音とエフェクトを揃える', () => {
    remember()
    s.impact.ms = s.fx.ms = s.hit.ms
    s.impact.anchorMs = p.assets.impact.onsetMs
    s.impact.enabled = s.fx.enabled = true
    if (!s.impact.level) s.impact.level = 76
    time = s.hit.ms
    done()
  })
  box.append(b)
}
function fields() {
  const s = shot(),
    c = cue(),
    f = $('fields')
  $('selection').textContent = labels[sel]
  $('selection').style.color = colors[sel]
  $('when').value = showNum(c.ms)
  $('shot').replaceChildren(...p.shots.map((s, n) => new Option(n + 1 + '打目 ' + s.name, n)))
  $('shot').value = j
  $('remove').disabled = p.shots.length === 1
  $('add').disabled = p.shots.length === 64
  f.replaceChildren()
  const number = (label, key, min, max, unit = '', digits = 0) => {
    const r = el('label', label),
      n = el('input')
    n.type = 'number'
    n.value = showNum(c[key])
    n.min = min
    n.max = max
    n.step = 10 ** -digits
    n.onchange = () => {
      if (!n.value) return (n.value = showNum(c[key]))
      remember()
      c[key] = clamp(+Number(n.value).toFixed(digits), min, max)
      done()
    }
    r.append(n, unit)
    f.append(r)
  }
  if (sel === 'hit') {
    const r = el('label'),
      cb = el('input')
    cb.type = 'checkbox'
    cb.checked = link
    cb.onchange = () => {
      link = cb.checked
    }
    r.append(cb, '命中に合わせて5項目を移動')
    f.append(r, el('p', 'エフェクト・命中音・ヒットストップ・画面振動・ダメージ表示の時間差を保ちます。'))
  } else if (sounds.includes(sel)) {
    number('音量', 'level', 0, 150, '%')
    number('音源内の打点', 'anchorMs', 0, p.assets[sel].lengthMs, 'ms', 3)
    f.append(
      btn('波形から打点を検出', () => {
        remember()
        c.anchorMs = p.assets[sel].onsetMs
        done()
      }),
    )
  } else if (sel === 'actor') {
    number('敵までの距離', 'reach', 10, 220, 'px')
    f.append(el('p', 'ここで動き始め、命中時に攻撃ポーズを取ります。'))
  } else if (sel === 'fx') {
    number('表示幅', 'size', 10, 400, 'px')
    f.append(el('p', '時刻は打点です。素材の編集で打点のコマを変更できます。'))
  } else {
    number('長さ', 'len', 0, 5000, 'ms')
    if (sel === 'shake') number('振れ幅', 'px', 0, 30, 'px')
    if (sel === 'damage') number('表示する数値', 'value', 0, 999999)
    if (sel === 'stop') f.append(el('p', 'キャラとエフェクトの動きを止めます。音声と表示時刻は進みます。'))
  }
  sync()
}
function refresh() {
  ranges = BC.span(p)
  msg(p.title + '　・　' + p.shots.length + ' 打　／　音素材 48 kHz')
  $('end').textContent = '/ ' + format(ranges.end)
  $('undo').disabled = !history.length
  $('redo').disabled = !future.length
  for (const b of $('sets').children) b.ariaPressed = String(b.dataset.id === p.id)
  for (const [id, v] of [
    ['mode', mode],
    ['view', view],
  ])
    for (const b of $(id).children) b.ariaPressed = String(b.dataset.v === v)
  $('screens').classList.toggle('single', view !== 'both')
  $('audioView').hidden = mode !== 'audio'
  for (const panel of panels) {
    const k = panel.dataset.panel
    panel.hidden = mode === 'audio' || (view !== 'both' && view !== k)
    panel.querySelector('.badge span').textContent = p.assets[k].title
  }
  timeline.draw()
  fields()
  paint(time)
}
function modal(title) {
  stop()
  document.body.append($('toast'))
  $('toast').hidden = true
  $('modalTitle').textContent = title
  $('content').replaceChildren()
  if (!$('modal').open) $('modal').showModal()
  return $('content')
}
function close() {
  $('modal').close()
}
function choose(accept, fn) {
  const f = $('file')
  f.accept = accept
  f.value = ''
  f.onchange = () => {
    const a = f.files[0]
    if (!a) return
    run(async () => {
      if (a.size > 125000000) throw Error('125 MB 以内の素材を指定してください')
      await fn(new Uint8Array(await a.arrayBuffer()), a.name)
    })
  }
  f.click()
}
const assetNames = {
  image: '画像版',
  node: 'ノード版',
  stage: '背景',
  actor: 'キャラ',
  foe: '敵',
  ...Object.fromEntries(sounds.map((k) => [k, labels[k]])),
}
function assign(k, r) {
  remember()
  state = {
    ...state,
    files: { ...state.files, ...r.files },
    bank: { ...state.bank },
    buffers: { ...state.buffers },
  }
  p.assets[k] = r.a
  if (r.image) state.bank[k] = r.image
  else {
    state.buffers[k] = r.buffer
    for (const s of p.shots) s[k].anchorMs = k === 'impact' ? r.a.onsetMs : 0
  }
  done()
}
async function loadMaterial(k, bytes, name) {
  const sound = sounds.includes(k)
  let r
  if (sound) {
    if (/\.json$/i.test(name)) {
      const text = sourceText(bytes),
        data = read(bytes)
      if (data?.format !== 'aimusic-nodes') throw Error('AIMusic の nodes.json または WAV を選んでください')
      r = await audio(k, await graphAudio(text), data.title, data)
    } else {
      const b = await decode(bytes)
      r = await audio(k, wav(b), name)
    }
  } else {
    const data = read(bytes)
    let proj,
      at = p.assets[k].peak
    if (data.format === 'DotEditor.motion') {
      const result = await dot(bytes)
      proj = result.p

      r = await visual(k, proj, p.assets[k].peak)
      if (result.events.length && ['image', 'node'].includes(k)) {
        const hit = result.events.find((e) => e.type === '命中')
        if (hit) r.a.peak = Math.max(0, BC.frame(r.a, hit.ms))
      }
    } else {
      if (!data.nodes || data.format === 'aimusic-nodes')
        throw Error('DotEditor の dot.json またはノードを指定してください')
      proj = await nodeProject(data)
      r = await visual(k, proj, at)
    }
  }
  assign(k, r)
  close()
  notify(assetNames[k] + ' に「' + r.a.title + '」を読み込みました。')
}
function replaceShots(data, bytes) {
  const list = events(data, shot()),
    next = { ...p, shots: list }
  check(next)
  remember()
  state = { ...state, p: next, files: { ...state.files, 'source/events.json': bytes } }
  p = next
  j = data.format === 'AIMusic-sync-1' ? clamp(Math.trunc(+data.index || 0), 0, list.length - 1) : 0
  sel = 'hit'
  time = shot().hit.ms
  timeline.reset()
  done()
  close()
  notify(list.length + '打を読み込みました。素材は現在の作例を使用します。')
}
async function importProject(bytes, name) {
  if (/\.zip$/i.test(name)) {
    const next = await unpack(bytes)
    install(next, true)
    done()
    close()
    notify('素材と編集データを復元しました。')
    return
  }
  const d = read(bytes)
  if (!d || typeof d !== 'object') throw Error('JSON の形式を確認してください')
  if (d?.format === 'battle-cue') {
    check(d)
    let base = state
    if (d.id !== p.id) base = saved[d.id]?.state || (await preset(ids.indexOf(d.id)))
    verify(d.assets, base.bank, base.buffers)
    for (const k of keys)
      if (
        d.assets[k].title !== base.p.assets[k].title ||
        d.assets[k].tag !== base.p.assets[k].tag ||
        d.assets[k].src !== base.p.assets[k].src ||
        d.assets[k].graph !== base.p.assets[k].graph
      )
        throw Error('参照先の素材が異なります。素材を含むZIPを開いてください。')
    if (base !== state) install(base)
    remember()
    p = d
    state.p = p
    j = 0
    sel = 'hit'
    time = shot().hit.ms
    done()
    close()
    notify('演出JSONを読み込みました。')
    return
  }
  if (Array.isArray(d) || Array.isArray(d.events)) return replaceShots(d, bytes)
  if (d.format === 'aimusic-nodes' || d.format === 'DotEditor.motion' || d.nodes)
    return route(bytes, name, d)
  throw Error('対応するイベント、演出JSON、素材、またはZIPを指定してください。')
}
function route(bytes, name, d) {
  const c = modal('素材の割り当て'),
    sound = !d || d.format === 'aimusic-nodes'
  c.append(el('p', name + ' をどの素材に使いますか。現在の作品の全打に反映されます。'))
  for (const k of sound ? ['impact', 'wind', 'voice'] : ['image', 'node', 'actor', 'foe', 'stage'])
    c.append(btn(assetNames[k], () => run(() => loadMaterial(k, bytes, name))))
}
function readFile(bytes, name) {
  return /\.(wav|mp3|ogg)$/i.test(name) ? route(bytes, name) : importProject(bytes, name)
}
function filesDialog() {
  const c = modal('読み込み')
  c.append(
    btn('DotEditor のイベント JSON を開く', () => choose('.json', importProject)),
    el('p', 'events.json、clip.json、AIMusic の sync.json に対応。命中ごとに現在の技を割り当てます。'),
    btn('AIMusic のノード JSON ・ WAV を開く', () => choose('.json,.wav,.ogg,.mp3', readFile)),
    btn('DotEditor の作品・ノードを開く', () => choose('.json', importProject)),
    btn('演出 JSON ・ 素材一式 ZIP を開く', () => choose('.json,.zip', importProject)),
    btn('前回の自動保存を開く', () =>
      run(async () => {
        const r = await idb('readonly', 'last')
        if (!r) throw Error('この端末に自動保存はありません。')
        const { zipSync } = await import('fflate')
        const next = await unpack(zipSync({ ...r.files, 'show.json': json(r.p) }, { level: 0 }))
        install(next, true)
        close()
        notify('前回の編集を復元しました。')
      }),
    ),
    el(
      'p',
      'ファイルを画面にドロップしても開けます。保存先を移すときは素材を含む「Phaser 3 出力」をお使いください。',
    ),
  )
}

const pending = new Map()
function embed(k, src) {
  const d = modal('素材を編集し、「演出へ戻す」で反映')
  $('modal').classList.add('embedded')
  const frame = el('iframe')
  frame.title = assetNames[k] + ' の編集'
  d.append(frame)
  const host = frame.contentWindow
  pending.set(host, { k, sessionId, src })
  $('modal').onclose = () => {
    pending.delete(host)
    frame.remove()
    $('modal').classList.remove('embedded')
    $('modal').onclose = null
  }
  const b64 = $(!p.assets[k].src ? 'waveApp' : sounds.includes(k) ? 'soundApp' : 'dotApp').textContent
  frame.srcdoc = sourceText(inflateSync(Uint8Array.from(atob(b64), (v) => v.charCodeAt(0))))
}
function openEditor(k) {
  const a = p.assets[k],
    isAudio = sounds.includes(k),
    app = !a.src ? 'AIMusic/wave.html' : isAudio ? 'AIMusic/nodes.html' : 'DotEditor/animation.html'
  const src = a.src ? sourceText(state.files[a.src]) : state.files[a.file]
  const url = '../' + app + '?battle=1'
  if (inline) {
    embed(k, src)
  } else {
    const win = window.open(url, '_blank')
    if (!win) throw Error('別ウィンドウを開けません。素材を保存して編集してください。')
    for (const [key] of pending) if (key.closed) pending.delete(key)
    pending.set(win, { k, sessionId, src })
  }
}
window.addEventListener('message', (ev) => {
  if (ev.origin !== (inline ? window.origin : location.origin) || !pending.has(ev.source)) return
  const item = pending.get(ev.source),
    target = ev.origin === 'null' ? '*' : ev.origin
  if (ev.data?.type === 'battle-events' && inline)
    return run(async () => {
      replaceShots(ev.data.list, json(ev.data.list))
    })
  if (ev.data?.type === 'battle-ready')
    ev.source.postMessage({ type: 'battle-load', text: item.src }, target)
  if (ev.data?.type === 'battle-wave' && ev.data.bytes instanceof Uint8Array)
    return run(async () => {
      if (item.sessionId !== sessionId) throw Error('編集中の作例が変わったため反映できません。')
      await loadMaterial(item.k, ev.data.bytes, assetNames[item.k] + '.wav')
      if (!inline) ev.source.postMessage({ type: 'battle-ok' }, target)
    })
  if (ev.data?.type === 'battle-return' && typeof ev.data.text === 'string')
    run(async () => {
      if (item.sessionId !== sessionId)
        throw Error('作例が変わりました。素材を保存して、元の作例の「差し替え」で読み込み直してください。')
      await loadMaterial(item.k, new TextEncoder().encode(ev.data.text), 'edited.json')
      if (!inline) ev.source.postMessage({ type: 'battle-ok' }, target)
    })
})
function materials() {
  const c = modal('素材の編集')
  c.append(el('p', '「編集」で素材を開き、作業後はエディタ上の「演出へ戻す」を押してください。'))
  c.append(el('p', 'キャラ・画像版・ノード版の数字は打点のコマです。1から数えます。'))
  for (const k of keys) {
    const a = p.assets[k],
      r = el('div'),
      info = el('div')
    r.className = 'assetrow'
    info.append(el('strong', assetNames[k]), el('small', a.title))
    r.append(info)
    if (['image', 'node', 'actor'].includes(k)) {
      const n = el('input')
      n.type = 'number'
      n.value = a.peak + 1
      n.min = 1
      n.max = a.ms.length
      n.ariaLabel = assetNames[k] + ' 打点'
      n.onchange = () => {
        remember()
        a.peak = clamp(Math.trunc(+n.value - 1), 0, a.ms.length - 1)
        n.value = a.peak + 1
        done()
      }
      r.append(n)
    }
    r.append(btn(inline ? '編集' : '編集 ↗', () => run(() => openEditor(k))))
    const dl = (path) => save(state.files[path], path.split('/').pop())
    r.append(btn(a.src ? '編集用' : 'WAV', () => dl(a.src || a.file)))
    if (a.graph) r.append(btn('ノード', () => dl(a.graph)))
    if (a.src) r.append(btn(sounds.includes(k) ? 'WAV' : 'PNG', () => dl(a.file)))
    r.append(
      btn('差し替え', () =>
        choose(sounds.includes(k) ? '.json,.wav,.mp3,.ogg' : '.json', (bytes, name) =>
          loadMaterial(k, bytes, name),
        ),
      ),
    )
    c.append(r)
  }
}
function help() {
  const c = modal('戦闘演出の合わせ方')
  for (const [head, body] of [
    [
      '1　作例を選んで再生',
      '作例は命中の瞬間から表示します。「再生」で先頭から、下の目盛りを押してから「再開」で途中から再生します。比較中も音は一度だけ鳴ります。速度を下げると音程も下がります。',
    ],
    [
      '2　時間を合わせる',
      '◆ を左右に動かすか、トラック名を選び、時刻を入力します。命中を移動すると初期設定では5項目が追従します。＋で一打を追加。トラック名の右のアイコンで選択中の一打の表示や音を切り替えます。',
    ],
    [
      '3　素材を編集する',
      '「読み込み」で DotEditor のイベントを取り込み、素材の編集でアニメや音を差し替えます。音源内の打点には WAV 内の経過時間を指定します。波形の検出は最大振幅の4%を初めて超える位置です。',
    ],
    [
      '4　持ち出す',
      'JSON 保存は時間と素材への参照です。素材を入れ替えたら「Phaser 3 出力」で編集用ファイルも含めて保存します。ZIPをそのまま読み込むと編集を再開できます。最後の変更はこのブラウザーに1件、自動保存します。',
    ],
  ])
    c.append(el('h3', head), el('p', body))
}
function bind() {
  document.querySelectorAll('[data-icon]').forEach(decorate)
  names.forEach((n, i) => {
    const b = btn(n, () => run(() => load(i)))
    b.dataset.id = ids[i]
    b.dataset.icon = ids[i]
    decorate(b)
    $('sets').append(b)
  })
  $('close').onclick = close
  $('help').onclick = help
  $('open').onclick = filesDialog
  $('assets').onclick = materials
  $('save').onclick = () => {
    stop()
    save(json(check(p)), p.id + '.battle.json', 'application/json')
    msg('時刻と参照先を保存しました。素材を含めるには「Phaser 3 出力」を使います。')
  }
  $('export').onclick = () =>
    run(async () => {
      stop()
      $('export').disabled = true
      try {
        await new Promise((r) => setTimeout(r, 15))
        save(pack(state), p.id + '-battle.zip', 'application/zip')
        notify('編集素材・演出JSON・Phaser 3 の再生ページをZIPにまとめました。')
      } finally {
        $('export').disabled = false
      }
    })
  $('undo').onclick = () => undo()
  $('redo').onclick = () => undo(true)
  $('reset').onclick = () =>
    run(async () => {
      const next = await preset(ids.indexOf(p.id))
      remember()
      state = next
      p = next.p
      sel = 'hit'
      j = 0
      time = shot().hit.ms
      sessionId++
      done()
      msg('初期状態に戻しました。元に戻す操作もできます。')
    })
  $('mode').onclick = (e) => {
    if (!e.target.dataset.v) return
    const keep = paused || !!ctl
    stop(keep)
    mode = e.target.dataset.v
    refresh()
  }
  $('view').onclick = (e) => {
    if (!e.target.dataset.v) return
    view = e.target.dataset.v
    if (mode === 'audio') {
      stop()
      mode = 'both'
    }
    refresh()
  }
  $('loop').onclick = () => {
    $('loop').ariaPressed = String($('loop').ariaPressed !== 'true')
  }
  $('speed').onchange = () => {
    if (ctl) {
      stop(true)
      play()
    }
  }
  $('play').onclick = play
  $('localPlay').onclick = play
  $('home').onclick = () => seek(ranges.start)
  $('prev').onclick = () => advance(-1)
  $('next').onclick = () => advance(1)
  $('goto').onclick = () => pick('hit', j)
  $('earlier').onclick = () => change(cue().ms - step())
  $('later').onclick = () => change(cue().ms + step())
  $('jump').onclick = () => change(time)
  $('when').onchange = (e) => (e.target.value ? change(+e.target.value) : fields())
  $('shot').onchange = (e) => pick(sel, +e.target.value)
  $('add').onclick = () => {
    if (p.shots.length >= 64) return
    const s = structuredClone(shot()),
      d = Math.min(120000 - Math.max(...tracks.map((k) => s[k].ms)), 400)
    if (d <= 0) return notify('追加する時刻を120秒以内にしてください')
    remember()
    for (const k of tracks) s[k].ms += d
    delete s.origin
    s.layer = Math.max(...p.shots.map((s) => s.layer)) + 1
    p.shots.push(s)
    j = p.shots.length - 1
    sel = 'hit'
    time = s.hit.ms
    done()
    timeline.move(time, true)
  }
  $('remove').onclick = () => {
    if (p.shots.length === 1) return
    remember()
    p.shots.splice(j, 1)
    j = Math.max(0, j - 1)
    time = cue().ms
    done()
  }
  document.addEventListener('keydown', (e) => {
    if (!p || $('modal').open || e.target.matches('input,select,textarea') || e.repeat) return
    if (e.code === 'Space') {
      e.preventDefault()
      play()
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      advance(e.key === 'ArrowLeft' ? -1 : 1)
    }
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
      e.preventDefault()
      undo(e.shiftKey)
    }
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && ctl) stop(true)
  })
  window.addEventListener('resize', () => {
    if (p) timeline.draw()
  })
  window.addEventListener('dragover', (e) => e.preventDefault())
  window.addEventListener('drop', (e) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f && p)
      run(async () => {
        if (f.size > 125000000) throw Error('125 MB 以内の素材を指定してください')
        await readFile(new Uint8Array(await f.arrayBuffer()), f.name)
      })
  })
}
async function start() {
  bind()
  await init()
  await load(0)
  $('desk').inert = false
  if (!inline && location.search.includes('from=dot') && opener) {
    window.addEventListener(
      'message',
      (e) => {
        if (e.origin !== location.origin || e.source !== opener || e.data?.type !== 'battle-events') return
        run(async () => {
          const data = e.data.list
          replaceShots(data, json(data))
        })
      },
      { once: true },
    )
    opener.postMessage({ type: 'battle-events-ready' }, location.origin)
  }
}
start().catch((e) => {
  notify('作例を開けません。' + e.message)
  console.error(e)
})
