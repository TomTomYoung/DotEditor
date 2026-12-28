import { tracks, labels, sounds, anchor, clamp } from './model.js'
import { icon } from './icons.js'
const $ = (id) => document.getElementById(id)
export const colors = {
  actor: '#82b6ff',
  fx: '#bd9af6',
  voice: '#67d9bd',
  wind: '#64ccdf',
  hit: '#ffb864',
  impact: '#ff936e',
  stop: '#a7aafa',
  shake: '#f7a3c0',
  damage: '#d9ce84',
}
const div = (parent, cls, txt) => {
  const d = document.createElement('div')
  d.className = cls
  if (txt != null) d.textContent = txt
  parent.append(d)
  return d
}
const size = (el, at, w) => {
  el.style.left = at + '%'
  if (w != null) el.style.width = w + '%'
}
export function wave(c, buf, color, dim = 1) {
  const g = c.getContext('2d')
  g.clearRect(0, 0, c.width, c.height)
  g.fillStyle = color
  g.globalAlpha = dim
  const l = buf.getChannelData(0),
    r = buf.getChannelData(buf.numberOfChannels - 1)
  for (let x = 0; x < c.width; x++) {
    let v = 0
    for (
      let j = Math.floor((x * buf.length) / c.width);
      j < Math.floor(((x + 1) * buf.length) / c.width);
      j++
    )
      v = Math.max(v, Math.abs(l[j]), Math.abs(r[j]))
    const h = Math.min(c.height, Math.max(1, v * c.height * 1.27))
    g.fillRect(x, (c.height - h) / 2, 1, h)
  }
}
export function buildTimeline(api) {
  let zoom = 1,
    area,
    head,
    drag = null,
    range,
    cache = new WeakMap()
  const lanes = $('lanes'),
    sc = $('scroll')
  const percent = (ms) => 2 + (96 * (ms - range.start)) / (range.end - range.start)
  const at = (x) => range.start + (((x - area.left) / area.width - 0.02) / 0.96) * (range.end - range.start)
  const move = (ms, follow = false) => {
    if (!head) return
    const pos = percent(ms)
    size(head, pos)
    const x = (pos / 100) * lanes.clientWidth
    if (follow && zoom > 1 && (x < sc.scrollLeft || x > sc.scrollLeft + sc.clientWidth - 5))
      sc.scrollLeft = x - 50
  }
  function draw() {
    const { p, buffers, sel, j, time } = api.get()
    if (!drag) range = BattleCue.span(p)
    lanes.style.width = zoom * 100 + '%'
    lanes.replaceChildren()
    const names = $('labels')
    names.replaceChildren()
    div(names, 'units', 'TRACK  /  ms')
    const ruler = div(lanes, 'ruler'),
      width = lanes.clientWidth
    const step =
      [10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000, 30000, 60000].find(
        (t) => (t * width) / (range.end - range.start) > 51,
      ) || 60000
    for (let t = Math.ceil(range.start / step) * step; t < range.end; t += step) {
      const r = document.createElement('span')
      r.textContent = t
      if ((percent(t) * width) / 100 < width - 31) {
        size(r, percent(t))
        ruler.append(r)
      }
      size(div(lanes, 'grid'), percent(t))
    }
    const rows = {}
    for (const k of tracks) {
      const a = p.shots[j][k],
        c = colors[k],
        sound = sounds.includes(k)
      const l = div(names, 'label' + (k === sel ? ' active' : '') + (a.enabled ? '' : ' off'))
      l.style.setProperty('--c', c)
      const label = document.createElement('button')
      label.innerHTML = icon(k) + labels[k]
      label.onclick = () => api.pick(k, j)
      l.append(label)
      if (k !== 'hit') {
        const mute = document.createElement('button')
        mute.className = 'mute'
        mute.setAttribute('aria-label', labels[k] + (a.enabled ? 'をオフ' : 'をオン'))
        mute.title = mute.ariaLabel
        mute.innerHTML = icon(!a.enabled ? 'muted' : sound ? 'vol' : 'eye')
        mute.onclick = () => api.toggle(k)
        l.append(mute)
      }
      const row = (rows[k] = div(lanes, 'lane' + (k === sel ? ' active' : '')))
      row.style.setProperty('--c', c)
      row.dataset.k = k
    }
    for (const [idx, s] of p.shots.entries()) {
      if (idx === j) size(div(lanes, 'marker'), percent(s.hit.ms))
      for (const k of tracks) {
        const row = rows[k],
          e = s[k],
          sound = sounds.includes(k),
          on = sel === k && idx === j
        let t = e.ms,
          len = e.len,
          txt = ''
        if (sound) {
          t -= e.anchorMs
          len = p.assets[k].lengthMs
        }
        if (k === 'actor') {
          len = Math.max(0, s.hit.ms - e.ms) + 300
          txt = p.assets.actor.title
        }
        if (k === 'fx') {
          const a = p.assets[api.get().view === 'node' ? 'node' : 'image']
          t -= anchor(a)
          len = a.ms.reduce((s, n) => s + n, 0)
          txt = a.title
        }
        if (k === 'stop') txt = len + ' ms'
        if (k === 'shake') txt = e.px + ' px'
        if (k === 'damage') txt = String(e.value)
        if (len > 0) {
          const block = div(row, 'block' + (on ? ' selected' : ''))
          block.dataset.idx = idx
          block.style.opacity = !e.enabled ? 0.22 : idx === j ? 1 : 0.46
          size(block, percent(t), Math.min(100 - percent(t), percent(t + len) - percent(t)))
          if (sound) {
            const buf = buffers[k],
              canvas = document.createElement('canvas')
            canvas.width = 660
            canvas.height = 42
            if (!cache.has(buf)) {
              const base = document.createElement('canvas')
              base.width = 660
              base.height = 42
              wave(base, buf, colors[k])
              cache.set(buf, base)
            }
            canvas.getContext('2d').drawImage(cache.get(buf), 0, 0)
            block.append(canvas)
          } else {
            const label = document.createElement('span')
            label.textContent = txt
            block.append(label)
          }
        }
        const pin = document.createElement('button')
        row.append(pin)
        pin.className = 'pin' + (on ? ' selected' : '')
        pin.dataset.idx = idx
        pin.style.opacity = e.enabled ? 1 : 0.45
        pin.title = labels[k] + ' ' + e.ms + ' ms'
        pin.ariaLabel = pin.title
        size(pin, percent(e.ms))
        pin.onclick = (ev) => {
          if (ev.detail === 0) api.pick(k, idx)
        }
        if (k === 'hit' && idx === j) {
          const badge = div(row, 'hitlabel', e.ms + ' ms')
          if (percent(e.ms) > 78) badge.style.right = 100 - percent(e.ms) + 2 + '%'
          else size(badge, percent(e.ms) + 2)
        }
      }
    }
    head = div(lanes, 'playhead')
    move(time)
  }
  lanes.onpointerdown = (ev) => {
    if (ev.button !== 0 || drag) return
    const row = ev.target.closest('.lane'),
      target = ev.target.closest('[data-idx]')
    area = lanes.getBoundingClientRect()
    const x = at(ev.clientX)
    lanes.setPointerCapture(ev.pointerId)
    if (target && row) {
      const k = row.dataset.k,
        j = Number(target.dataset.idx)
      const ms = api.get().p.shots[j][k].ms
      drag = { k, j, delta: ms - x, x, changed: false }
      api.pick(k, j)
    } else {
      drag = { seek: true }
      api.seek(clamp(x, range.start, range.end))
    }
  }
  lanes.onpointermove = (ev) => {
    if (!drag) return
    const t = at(ev.clientX)
    if (drag.seek) return api.seek(clamp(t, range.start, range.end))
    if (!drag.changed && Math.abs(t - drag.x) < 0.5) return
    if (!drag.changed) api.remember()
    drag.changed = true
    const step = api.step()
    api.change(Math.round((t + drag.delta) / step) * step, true)
  }
  lanes.onpointerup =
    lanes.onpointercancel =
    lanes.onlostpointercapture =
      () => {
        if (!drag) return
        const changed = drag.changed
        drag = null
        if (changed) api.done()
      }
  function setZoom(z) {
    zoom = clamp(z, 1, 128)
    $('out').disabled = zoom === 1
    $('in').disabled = zoom === 128
    draw()
    sc.scrollLeft = (percent(api.get().time) * lanes.clientWidth) / 100 - sc.clientWidth / 2
  }
  $('out').disabled = true
  $('out').onclick = () => setZoom(zoom / 2)
  $('in').onclick = () => setZoom(zoom * 2)
  return { draw, move, reset: () => setZoom(1) }
}
