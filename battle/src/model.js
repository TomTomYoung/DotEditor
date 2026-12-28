export const labels = {
  actor: 'キャラの動き',
  fx: 'エフェクト',
  voice: '掛け声',
  wind: '風切り音',
  hit: '命中',
  impact: '命中音',
  stop: 'ヒットストップ',
  shake: '画面振動',
  damage: 'ダメージ表示',
}
export const tracks = Object.keys(labels),
  sounds = ['voice', 'wind', 'impact']
export const keys = ['stage', 'actor', 'foe', 'image', 'node', ...sounds]
export const types = { 命中: 'hit', 効果音: 'impact', 画面振動: 'shake', ダメージ表示: 'damage' }
export const names = ['木刀', '鉄パイプ', '素手', '魔法'],
  ids = ['wood', 'pipe', 'fist', 'magic']
export const clamp = (v, l, h) => Math.max(l, Math.min(h, v))
export const anchor = (a) => a.ms.slice(0, a.peak).reduce((s, x) => s + x, 0)
export function sample(i, assets) {
  const t = [400, 520, 280, 760][i],
    name = names[i]
  const shot = {
    name,
    layer: 0,
    actor: { ms: [65, 45, 42, 65][i], reach: [84, 88, 57, 138][i] },
    fx: { ms: t, size: [120, 122, 103, 158][i] },
    hit: { ms: t },
    stop: { ms: t, len: [72, 106, 52, 94][i] },
    shake: { ms: t, len: 150, px: [4, 6, 3, 5][i] },
    damage: { ms: t + 64, value: [128, 216, 86, 352][i], len: 510 },
  }
  for (const k of sounds)
    shot[k] = {
      ms: k === 'impact' ? t : k === 'wind' ? t - [136, 180, 90, 365][i] : [52, 42, 40, 104][i],
      level: { impact: 76, voice: 48, wind: 45 }[k],
      anchorMs: k === 'impact' ? assets.impact.onsetMs : 0,
    }
  for (const k of tracks) shot[k].enabled = true
  return {
    format: 'battle-cue',
    version: 1,
    id: ids[i],
    title: name,
    assets,
    shots: [shot],
    durationMs: [1300, 2200, 1100, 2360][i],
  }
}
export function shift(s, ms, link) {
  const delta = ms - s.hit.ms
  if (link)
    for (const k of ['fx', 'impact', 'stop', 'shake', 'damage']) s[k].ms = clamp(s[k].ms + delta, 0, 120000)
  s.hit.ms = ms
}
export function events(data, base) {
  const list = Array.isArray(data) ? data : data?.events
  if (!Array.isArray(list) || !list.length || list.length > 1024)
    throw Error('DotEditorの events.json か clip.json を指定してください')
  const matches = list.filter((e) => e?.type === '命中')
  if (!matches.length || matches.length > 64) throw Error('命中を1～64件含むデータにしてください')
  for (const e of list)
    if (
      !e ||
      !Object.hasOwn(types, e.type) ||
      !Number.isFinite(e.ms) ||
      e.ms < 0 ||
      e.ms > 120000 ||
      (e.frame != null && (!Number.isInteger(e.frame) || e.frame < 0 || e.frame > 100000)) ||
      (e.layer != null && (!Number.isInteger(e.layer) || e.layer < 0))
    )
      throw Error('イベントの種類・ms・frame・layer を確認してください')
  const sync = data.format === 'AIMusic-sync-1'
  if (
    sync &&
    (!Number.isFinite(data.strikeMs) ||
      data.strikeMs < 0 ||
      (data.index != null && !Number.isInteger(Number(data.index))))
  )
    throw Error('音源内の打点が不正です')
  const shots = matches.map((e, index) => {
    const s = structuredClone(base)
    s.layer = e.layer ?? 0
    s.name = String(e.name || '命中 ' + (index + 1)).slice(0, 60)
    for (const k of tracks) s[k].ms = clamp(e.ms + (s[k].ms - base.hit.ms), 0, 120000)
    s.hit.ms = s.fx.ms = s.stop.ms = s.impact.ms = s.shake.ms = e.ms
    s.damage.ms = Math.min(120000, e.ms + 64)
    s.origin = {}
    for (const [type, k] of Object.entries(types)) {
      const nth = matches.slice(0, index).filter((f) => (f.layer ?? 0) === s.layer).length
      const row = list.filter((r) => (r.layer ?? 0) === s.layer && r.type === type)[nth]
      if (row) {
        s[k].ms = row.ms
        s[k].enabled = true
        s.origin[k] = { frame: row.frame, ms: row.ms }
      }
    }
    if (sync && index === Number(data.index || 0)) s.impact.anchorMs = data.strikeMs
    return s
  })
  return shots.sort((a, b) => a.hit.ms - b.hit.ms)
}
export function check(p) {
  const fail = (msg) => {
    throw Error('演出JSONを確認してください。' + msg)
  }
  if (
    p?.format !== 'battle-cue' ||
    p.version !== 1 ||
    !Array.isArray(p.shots) ||
    p.shots.length < 1 ||
    p.shots.length > 64 ||
    !ids.includes(p.id) ||
    typeof p.title !== 'string' ||
    !p.assets
  )
    fail('形式・版・命中数')
  const range = (n, lo, hi) => Number.isFinite(n) && n >= lo && n <= hi
  if (!range(p.durationMs, 1, 180000)) fail('長さ')
  for (const k of keys) {
    const a = p.assets[k]
    if (
      !a ||
      typeof a.title !== 'string' ||
      a.file !== 'media/' + k + (sounds.includes(k) ? '.wav' : '.png') ||
      (a.src && a.src !== 'edit/' + k + (sounds.includes(k) ? '.nodes.json' : '.dot.json')) ||
      (a.graph && a.graph !== 'edit/' + k + '.nodes.json')
    )
      fail(k)
    if (!sounds.includes(k) && !a.src) fail(k)
    if (sounds.includes(k)) {
      if (!range(a.lengthMs, 0.01, 30000) || !range(a.onsetMs, 0, a.lengthMs)) fail(k)
    } else if (
      !Array.isArray(a.ms) ||
      !a.ms.length ||
      a.ms.length > 600 ||
      !a.ms.every((x) => range(x, 1, 180000)) ||
      !Number.isInteger(a.peak) ||
      !range(a.peak, 0, a.ms.length - 1) ||
      ![a.width, a.height, a.cols].every((x) => Number.isInteger(x) && range(x, 1, 8192))
    )
      fail(k)
  }
  for (const s of p.shots) {
    if (!s || !Number.isInteger(s.layer) || s.layer < 0 || typeof s.name !== 'string') fail('レイヤー')
    for (const k of tracks) {
      const e = s[k]
      if (!e || !range(e.ms, 0, 120000) || typeof e.enabled !== 'boolean') fail(k)
      if (sounds.includes(k) && (!range(e.level, 0, 150) || !range(e.anchorMs, 0, p.assets[k].lengthMs)))
        fail(k)
      if (['stop', 'damage', 'shake'].includes(k) && !range(e.len, 0, 5000)) fail(k)
    }
    if (
      !range(s.damage.value, 0, 999999) ||
      !range(s.fx.size, 10, 400) ||
      !range(s.shake.px, 0, 30) ||
      !range(s.actor.reach, 10, 220)
    )
      fail('演出の数値')
  }
  return p
}
