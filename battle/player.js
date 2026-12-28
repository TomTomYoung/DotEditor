// BattleCue v1. The editor and Phaser use the same renderer and clock.
// All times are milliseconds on the project clock, including during hit stops.
;(function (root) {
  'use strict'
  const audio = ['voice', 'wind', 'impact'],
    visual = ['stage', 'actor', 'foe', 'image', 'node']
  const sat = (x) => Math.max(0, Math.min(1, x)),
    total = (a) => a.ms.reduce((s, x) => s + x, 0)
  const peak = (a) => a.ms.slice(0, a.peak).reduce((s, x) => s + x, 0)
  function frame(a, local) {
    if (local < 0) return -1
    for (let i = 0; i < a.ms.length; i++) {
      local -= a.ms[i]
      if (local < -0.000001) return i
    }
    return -1
  }
  // Use a union: two stops at the same instant must not double the freeze.
  function holds(p) {
    const spans = []
    for (const s of p.shots
      .map((s) => s.stop)
      .filter((s) => s.enabled && s.len)
      .sort((a, b) => a.ms - b.ms)) {
      const end = s.ms + s.len,
        prev = spans.at(-1)
      if (prev && s.ms <= prev[1]) prev[1] = Math.max(prev[1], end)
      else spans.push([s.ms, end])
    }
    return spans
  }
  function clock(p) {
    const spans = holds(p)
    const time = (t) => t - spans.reduce((sum, [l, r]) => sum + Math.max(0, Math.min(r, t) - l), 0)
    return (t, ref) => time(t) - time(ref)
  }
  function span(p) {
    let start = 0,
      end = p.durationMs
    const freeze = holds(p).reduce((sum, [l, r]) => sum + r - l, 0)
    for (const s of p.shots) {
      for (const k of audio) {
        const a = s[k]
        if (!a.enabled) continue
        start = Math.min(start, a.ms - a.anchorMs)
        end = Math.max(end, a.ms - a.anchorMs + p.assets[k].lengthMs)
      }
      for (const k of ['node', 'image'])
        if (s.fx.enabled) {
          const a = p.assets[k]
          start = Math.min(start, s.fx.ms - peak(a))
          end = Math.max(end, s.fx.ms + total(a) - peak(a) + freeze)
        }
      for (const k of ['shake', 'damage', 'stop']) if (s[k].enabled) end = Math.max(end, s[k].ms + s[k].len)
      end = Math.max(end, s.hit.ms + 410 + freeze, s.actor.ms + 410 + freeze)
    }
    return { start: Math.floor(start), end: Math.ceil(end) }
  }
  function schedule(ctx, p, buffers, base, from, rate = 1, out = ctx.destination) {
    const list = []
    for (const [index, s] of p.shots.entries())
      for (const k of audio) {
        const c = s[k],
          b = buffers[k],
          startMs = c.ms - c.anchorMs
        if (!c.enabled || !c.level || !b || from >= startMs + b.duration * 1000) continue
        const src = ctx.createBufferSource(),
          gain = ctx.createGain()
        src.buffer = b
        src.playbackRate.value = rate
        gain.gain.value = c.level / 100
        src.connect(gain).connect(out)
        const when = base + Math.max(0, startMs - from) / (1000 * rate),
          off = Math.max(0, from - startMs) / 1000
        src.onended = () => {
          src.disconnect()
          gain.disconnect()
        }
        src.start(when, off)
        list.push({ src, when, off, k, index })
      }
    return list
  }
  function draw(ctx, p, bank, t, variant = 'image') {
    const a = p.assets,
      dt = clock(p),
      q = p.shots
    const W = 384,
      H = 164
    ctx.save()
    ctx.setTransform(ctx.canvas.width / W, 0, 0, ctx.canvas.height / H, 0, 0)
    ctx.imageSmoothingEnabled = false
    ctx.fillStyle = '#211d3d'
    ctx.fillRect(0, 0, W, H)
    const sprite = (k, i, x, y, w, h, foot = false) => {
      if (i < 0 || !bank[k]) return
      const m = a[k],
        sx = (i % m.cols) * m.width,
        sy = Math.floor(i / m.cols) * m.height
      ctx.drawImage(
        bank[k],
        sx,
        sy,
        m.width,
        m.height,
        Math.round(x - w / 2),
        Math.round(y - h * (foot ? 1 : 0.5)),
        Math.round(w),
        Math.round(h),
      )
    }
    let dx = 0,
      dy = 0,
      recoil = 0,
      flash = 0
    for (const s of q) {
      const { shake: b, hit } = s,
        u = t - b.ms,
        h = dt(t, hit.ms)
      if (b.enabled && u >= 0 && u < b.len) {
        const d = b.px * (1 - u / b.len)
        dx += d * Math.sin(u * 0.19)
        dy += d * 0.6 * Math.cos(u * 0.24)
      }
      if (hit.enabled && t >= hit.ms && h < 250) {
        recoil = Math.max(recoil, Math.sin(Math.PI * sat(h / 250)) * (1 - h / 300))
        flash = Math.max(flash, 1 - sat(h / 62))
      }
    }
    ctx.translate(Math.round(dx), Math.round(dy))
    sprite('stage', frame(a.stage, Math.max(t, 0) % total(a.stage)), 192, 82, 384, 164)
    const shadow = (x, w) => {
      ctx.fillStyle = '#0d0b24aa'
      ctx.beginPath()
      ctx.ellipse(x, 137, w, 6, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    const target = 265 + recoil * 13
    shadow(target, 39)
    ctx.save()
    ctx.translate(target, 138)
    ctx.rotate(recoil * 0.12)
    if (flash) ctx.filter = 'brightness(' + (1 + flash * 1.5) + ')'
    sprite('foe', frame(a.foe, Math.max(0, t) % total(a.foe)), 0, 0, 106, 88, true)
    ctx.restore()
    const active = q.filter((s) => s.actor.enabled && s.actor.ms <= t).sort((a, b) => a.hit.ms - b.hit.ms)
    const action = active.find((s) => s.hit.ms >= t) || active.at(-1)
    let x = 97,
      y = 139,
      idx = 0
    if (action) {
      const s = action,
        at = Math.max(s.actor.ms, s.hit.ms),
        before = t < at
      const progress = before ? sat(dt(t, s.actor.ms) / Math.max(1, dt(at, s.actor.ms))) : 1
      const past = before ? 0 : dt(t, at),
        ret = sat((past - 100) / 285)
      const v = Math.pow(sat((progress - 0.22) / 0.78), 1.65) * (1 - ret * ret * (3 - 2 * ret))
      x += (265 - s.actor.reach - x) * v
      y -= Math.sin(ret * Math.PI) * 6 + Math.sin(progress * Math.PI) * 4
      const m = a.actor,
        mark = peak(m)
      const local = before ? progress * mark : mark + past
      idx = frame(m, local)
      if (idx < 0) idx = 0
      if (before && v > 0.15) {
        ctx.fillStyle = '#fff3c581'
        for (let j = 0; j < 5; j++)
          ctx.fillRect(x - 41 - ((j * 13) % 22), 93 + j * 7, Math.ceil(22 * v + j), 1)
      }
    }
    shadow(x, 33)
    if (q.some((s) => s.actor.enabled)) sprite('actor', idx, x, y, 159, 116, true)
    const shown = []
    for (const s of q) {
      const m = a[variant],
        offset = dt(t, s.fx.ms)
      // A stop just before the impact must never reveal the hit frame early.
      const local = peak(m) + (t < s.fx.ms ? Math.min(-0.001, offset) : offset),
        i = frame(m, local)
      shown.push(i)
      if (s.fx.enabled && i >= 0) {
        const w = s.fx.size
        sprite(variant, i, 238, 88, w, (w * m.height) / m.width)
      }
    }
    for (const [j, s] of q.entries()) {
      const d = s.damage,
        u = t - d.ms
      if (!d.enabled || u < 0 || u >= d.len) continue
      const ratio = u / d.len,
        py = 43 - 16 * Math.sin(Math.PI * ratio) - (j % 2) * 12
      ctx.save()
      ctx.globalAlpha = sat((1 - ratio) * 4)
      ctx.translate(target + 12, py)
      ctx.font = 'italic 900 22px monospace'
      ctx.textAlign = 'center'
      ctx.lineJoin = 'round'
      ctx.lineWidth = 4
      ctx.strokeStyle = '#331525'
      ctx.strokeText(d.value, 0, 0)
      ctx.fillStyle = '#ff8a32'
      ctx.fillText(d.value, 0, 1)
      ctx.fillStyle = '#fff2a3'
      ctx.fillText(d.value, 0, -1)
      ctx.restore()
    }
    ctx.restore()
    return { actor: idx, fx: shown, x }
  }
  // The same time value drives both panels. Never submit impact audio from a frame callback.
  function transport({ ctx, project, buffers, render, onEnd, onHit }) {
    let active = false,
      job,
      revision = 0,
      nodes = [],
      base,
      from,
      rate,
      until,
      last,
      audible
    function stop() {
      revision++
      active = false
      cancelAnimationFrame(job)
      for (const { src } of nodes) {
        try {
          src.stop()
        } catch {}
      }
      nodes = []
    }
    function tick() {
      if (!active) return
      const now = audible ? ctx.currentTime : performance.now() / 1000
      const t = Math.min(until, from + Math.max(0, now - base) * rate * 1000)
      if (now >= base) {
        for (const [i, s] of project.shots.entries())
          if (s.hit.enabled && last < s.hit.ms && t >= s.hit.ms) onHit?.(i, t, s.hit.ms)
        last = t
      }
      render(t)
      if (t >= until) {
        stop()
        onEnd?.()
      } else job = requestAnimationFrame(tick)
    }
    async function play(start, speed = 1, sound = true) {
      stop()
      const id = revision
      audible = sound && !!ctx
      if (audible && ctx.state !== 'running') await ctx.resume()
      if (id !== revision) return
      const range = span(project)
      from = start ?? range.start
      last = from - 0.001
      rate = speed
      until = range.end
      base = audible ? ctx.currentTime + 0.045 : performance.now() / 1000
      if (audible) nodes = schedule(ctx, project, buffers, base, from, rate)
      active = true
      tick()
    }
    return {
      play,
      stop,
      get active() {
        return active
      },
    }
  }
  function preload(scene, dir = '', key = 'cue') {
    const load = scene.load
    load.json(key, dir + 'show.json')
    for (const k of visual) load.image(key + '-' + k, dir + 'media/' + k + '.png')
    for (const k of audio) load.audio(key + '-' + k, dir + 'media/' + k + '.wav')
  }
  function create(scene, { key = 'cue', x = 384, y = 164, variant = 'image', onHit, onEnd } = {}) {
    const p = scene.cache.json.get(key),
      bank = {},
      buffers = {}
    for (const k of visual) bank[k] = scene.textures.get(key + '-' + k).getSourceImage()
    for (const k of audio) buffers[k] = scene.cache.audio.get(key + '-' + k)
    const texid = key + '-canvas-' + Phaser.Utils.String.UUID()
    const canvas = scene.textures.createCanvas(texid, 768, 328)
    const sprite = scene.add.image(x, y, texid)
    let mode = variant,
      time = p.shots[0].hit.ms
    function render(t) {
      time = t
      draw(canvas.context, p, bank, t, mode)
      canvas.refresh()
    }
    const ctl = transport({ ctx: scene.sound.context, project: p, buffers, render, onHit, onEnd })
    render(time)
    const stop = () => ctl.stop()
    const dispose = () => {
      stop()
      scene.events.off('pause', stop)
      scene.events.off('sleep', stop)
      scene.events.off('shutdown', dispose)
      sprite.destroy()
      scene.textures.remove(texid)
    }
    scene.events.on('pause', stop)
    scene.events.on('sleep', stop)
    scene.events.once('shutdown', dispose)
    return {
      sprite,
      project: p,
      play: ctl.play,
      stop,
      seek: (t) => {
        stop()
        render(t)
      },
      variant: (v) => {
        mode = v
        render(time)
      },
      destroy: dispose,
    }
  }
  root.BattleCue = { draw, schedule, transport, preload, create, clock, span, frame, peak }
})(globalThis)
