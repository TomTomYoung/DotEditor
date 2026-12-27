import { paths } from './trajectories.js';
import { tokenize } from './sketch-language.js';
import { spells } from './spells.js';

export const types = {
    number: ['数値', '#b7c5dc'],
    vector: ['ベクトル', '#a58bff'],
    color: ['色', '#ffd265'],
    points: ['点群', '#55ddb4'],
    image: ['画像', '#68c7ff'],
    flag: ['真偽', '#ff8daf'],
    list: ['数列', '#ff975c'],
};
const num = (value = 0, min = -10000, max = 10000, step = 0.1) => ({ type: 'number', value, min, max, step });
const count = (v, max = 2048) => num(v, 1, max, 1);
const color = (value = '#69edff') => ({ type: 'color', value });
const vec = (x = 0, y = 0) => ({ type: 'vector', value: [x, y] });
const flag = (value = false) => ({ type: 'flag', value });
const choice = (...options) => ({ type: 'option', options, value: options[0] });
const points = { type: 'points' },
    image = { type: 'image' },
    list = { type: 'list' };
const node = (name, category, inputs, outputs) => ({ name, category, inputs, outputs });
const P = { 点群: 'points' },
    I = { 画像: 'image' },
    N = { 値: 'number' };
export const categories = {
    入力: '#3b647d',
    計算: '#65558a',
    ジオメトリ: '#28685d',
    描画: '#815331',
    合成: '#874564',
    コード: '#4c5791',
    出力: '#784147',
};
export const library = {
    time: node(
        'シーン時間',
        '入力',
        {},
        { 周期: 'number', 進行度: 'number', 秒: 'number', コマ: 'number', 角度: 'number' },
    ),
    value: node('数値', '入力', { 値: num(1) }, N),
    color: node('色', '入力', { 色: color('#ff9761') }, { 色: 'color' }),
    vector: node('ベクトル', '入力', { X: num(), Y: num() }, { 位置: 'vector' }),
    random: node(
        '乱数列',
        '入力',
        { 個数: count(48), 最小: num(), 最大: num(1), 種: num(0, 0, 1000000, 1) },
        { 数列: 'list' },
    ),
    math: node(
        '数式',
        '計算',
        {
            演算: choice(
                '乗算',
                '加算',
                '減算',
                '除算',
                '累乗',
                '最小',
                '最大',
                '余り',
                '正弦',
                '余弦',
                '絶対値',
            ),
            A: num(1),
            B: num(2),
        },
        N,
    ),
    wave: node('波形', '計算', { 周期: num(), 周波数: num(2), 振幅: num(6), 中心: num(12), 位相: num() }, N),
    compare: node(
        '比較',
        '計算',
        { A: num(), 条件: choice('より大きい', 'より小さい', '等しい'), B: num(0.5) },
        { 結果: 'flag' },
    ),
    choose: node('切り替え', '計算', { 条件: flag(), オン: num(1), オフ: num(0) }, N),
    mix: node(
        '色の補間',
        '計算',
        { 始点: color('#2cefff'), 終点: color('#fd51bd'), 割合: num(0.5, 0, 1, 0.01) },
        { 色: 'color' },
    ),
    split: node('ベクトル分離', '計算', { 位置: vec() }, { X: 'number', Y: 'number', 長さ: 'number' }),
    course: node(
        '軌道を描く',
        'ジオメトリ',
        { 軌道: choice(...paths), 周期: num(0, 0, 1, 0.01), 個数: count(24, 256) },
        P,
    ),
    ring: node('円周に配置', 'ジオメトリ', { 個数: count(12), 半径: num(42), 角度: num(), 中心: vec() }, P),
    grid: node('格子', 'ジオメトリ', { 列: count(9, 64), 行: count(9, 64), 間隔: vec(11, 11) }, P),
    line: node('直線', 'ジオメトリ', { 始点: vec(-50, 0), 終点: vec(50, 0), 個数: count(20) }, P),
    scatter: node('点を散布', 'ジオメトリ', { 個数: count(72), 半径: num(52), 種: num(0, 0, 1000000, 1) }, P),
    transform: node(
        '点を変形',
        'ジオメトリ',
        { 点群: points, 移動: vec(), 倍率: num(1, -100, 100, 0.01), 角度: num() },
        P,
    ),
    warp: node('ゆらぎ', 'ジオメトリ', { 点群: points, 強さ: num(6), 周波数: num(0.7), 位相: num() }, P),
    join: node('点群を結合', 'ジオメトリ', { 点群A: points, 点群B: points }, P),
    scale: node('サイズを設定', 'ジオメトリ', { 点群: points, 倍率列: list }, P),
    paint: node(
        '点に図形を配置',
        '描画',
        {
            点群: points,
            色: color(),
            直径: num(9, 0, 4096, 0.5),
            形: choice('星', '円', '菱形', '四角', '十字', 'リング'),
            角度: num(),
            発光: num(5, 0, 64, 0.5),
        },
        I,
    ),
    path: node(
        '点を結ぶ',
        '描画',
        {
            点群: points,
            色: color('#708cff'),
            太さ: num(1.4, 0.1, 100, 0.1),
            閉じる: flag(true),
            発光: num(4, 0, 64, 0.5),
        },
        I,
    ),
    instance: node(
        '点に画像を配置',
        '描画',
        { 点群: points, 原画: image, 幅: num(24, 0, 4096, 1), 角度: num() },
        I,
    ),
    plume: node(
        '炎と煙を描画',
        '描画',
        {
            点群: points,
            熱量列: { ...list, fallback: [] },
            半径: num(12, 0, 1024, 0.5),
            炎色: color('#ff510d'),
            煙色: color('#53495c'),
            熱量: num(1, 0, 3, 0.05),
            乱れ: num(1, 0, 2, 0.01),
            濃度: num(1, 0, 1, 0.05),
        },
        I,
    ),
    burst: node('爆発シート', '描画', { 進行度: num(0.36, 0, 1, 0.01), 大きさ: num(94, 0, 4096, 1) }, I),
    spell: node(
        'エフェクト素材',
        '描画',
        {
            素材: choice(...spells.map((s) => s.name)),
            自動再生: flag(true),
            進行度: num(0.4, 0, 1, 0.01),
            大きさ: num(128, 1, 4096, 1),
        },
        { 画像: 'image', 背面: 'image', 本体: 'image', 前面: 'image' },
    ),
    blend: node(
        '画像を合成',
        '合成',
        {
            背景: image,
            前景: image,
            方法: choice('加算', '通常', 'スクリーン', '乗算', 'マスク'),
            不透明度: num(1, 0, 1, 0.01),
        },
        I,
    ),
    move: node(
        '画像を変形',
        '合成',
        {
            画像: image,
            移動: vec(),
            倍率: num(1, -100, 100, 0.01),
            角度: num(),
            不透明度: num(1, 0, 1, 0.01),
        },
        I,
    ),
    script: node('スクリプト', 'コード', {}, I),
    output: node('エフェクト出力', '出力', { 画像: image }, {}),
};
const outputCalls = {
    outNumber: 'number',
    outPoint: 'points',
    outVector: 'vector',
    outColor: 'color',
    outImage: 'image',
    outFlag: 'flag',
    outList: 'list',
};
const inputCalls = {
    inNumber: 'number',
    inColor: 'color',
    inX: 'vector',
    inY: 'vector',
    inFlag: 'flag',
    pointCount: 'points',
    pointX: 'points',
    pointY: 'points',
    pointSize: 'points',
    inImage: 'image',
    listSize: 'list',
    listValue: 'list',
    param: 'number',
    picker: 'color',
};
const inputsByType = { number: num(), color: color(), flag: flag(), vector: vec(), points, image, list };
export const defaultScript = `// 点群、色、数値を別々の端子に出す
void draw() {
  clear();
  float r = inNumber("半径");
  for (int i=0; i<10; i++) {
    float a = TWO_PI*(phase+i/10);
    outPoint("軌道", r*cos(a), r*sin(a));
  }
  outColor("光", #56EFFF);
  outNumber("大きさ", 7+3*sin(TWO_PI*phase));
}`;

// Ports are declared by literal names, including those inside a conditional.
// Editing one port preserves every other link with the same name and type.
export function scriptPorts(code) {
    const inputs = Object.create(null),
        outputs = Object.assign(Object.create(null), I);
    const tokens = tokenize(code);
    for (let i = 0; i < tokens.length - 2; i++) {
        const { value: fn, line } = tokens[i];
        const out = Object.hasOwn(outputCalls, fn);
        if ((!out && !Object.hasOwn(inputCalls, fn)) || tokens[i + 1].value !== '(') continue;
        const word = tokens[i + 2].value;
        if (!/^("[^"\\]{1,24}"|'[^'\\]{1,24}')$/.test(word)) {
            if (fn === 'param' || fn === 'picker') continue;
            throw Error(line + ' 行目　端子名は引用符で囲んだ1〜24文字にしてください');
        }
        const key = word.slice(1, -1);
        if (!key.trim() || ['__proto__', 'constructor', 'prototype'].includes(key) || (out && key === '画像'))
            throw Error(line + ' 行目　別の端子名を使ってください');
        const type = (out ? outputCalls : inputCalls)[fn];
        if (out) {
            if (outputs[key] && outputs[key] !== type) throw Error(key + ' の出力型が重複しています');
            outputs[key] = type;
        } else {
            if (inputs[key] && inputs[key].type !== type) throw Error(key + ' の入力型が重複しています');
            if (inputs[key]) continue;
            let info = inputsByType[type];
            if (fn === 'param' || fn === 'picker') {
                const values = [];
                let k = i + 3;
                while (tokens[k]?.value === ',') {
                    k++;
                    let v = tokens[k++]?.value;
                    if (v === '-') v = '-' + tokens[k++]?.value;
                    values.push(v);
                }
                if (tokens[k]?.value !== ')') continue;
                if (fn === 'picker') {
                    const hex = values[0]?.replace(/["']/g, '');
                    if (!/^#[a-f\d]{6}$/i.test(hex)) continue;
                    info = color(hex);
                } else {
                    const [v, lo, hi, step = 1] = values.map(Number);
                    if (![v, lo, hi, step].every(Number.isFinite) || lo >= hi || step <= 0) continue;
                    info = num(v, lo, hi, step);
                }
            }
            inputs[key] = info;
        }
    }
    if (Object.keys(inputs).length > 24 || Object.keys(outputs).length > 24)
        throw Error('入出力は各24端子までです');
    return { ...library.script, inputs, outputs };
}
export const schema = (n) => (n.kind === 'script' ? scriptPorts(n.code) : library[n.kind]);
export function makeNode(id, kind, x, y, values = {}, code = defaultScript) {
    const n = { id, kind, x, y, values: {} };
    if (kind === 'script') n.code = code;
    for (const [k, s] of Object.entries(schema(n).inputs)) {
        if (s.value !== undefined) n.values[k] = Object.hasOwn(values, k) ? values[k] : s.value;
    }
    if (kind === 'script' && code === defaultScript && !Object.hasOwn(values, '半径')) n.values.半径 = 40;
    return n;
}
function validateValue(s, v) {
    switch (s.type) {
        case 'option':
            return s.options.includes(v);
        case 'number':
            return Number.isFinite(v) && v >= s.min && v <= s.max;
        case 'color':
            return typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
        case 'vector':
            return Array.isArray(v) && v.length === 2 && v.every(Number.isFinite);
        case 'flag':
            return typeof v === 'boolean';
        default:
            return false;
    }
}
export function plan(graph) {
    const nodes = new Map(graph.nodes.map((n) => [n.id, n]));
    const specs = new Map(graph.nodes.map((n) => [n.id, schema(n)]));
    const links = new Map(graph.nodes.map((n) => [n.id, new Map()]));
    for (const link of graph.links) {
        if (!Array.isArray(link) || link.length !== 4) throw Error('接続データが不正です');
        const [a, from, b, to] = link,
            source = specs.get(a)?.outputs,
            inputs = specs.get(b)?.inputs;
        if (
            !source ||
            !inputs ||
            typeof from !== 'string' ||
            typeof to !== 'string' ||
            !Object.hasOwn(source, from) ||
            !Object.hasOwn(inputs, to)
        )
            throw Error('接続先の端子が見つかりません');
        const kind = source[from],
            expected = inputs[to].type;
        if (kind !== expected)
            throw Error(types[kind][0] + ' → ' + (types[expected]?.[0] || '設定') + ' は接続できません');
        if (links.get(b).has(to)) throw Error('入力は1本ずつ接続してください');
        links.get(b).set(to, [a, from]);
    }
    const order = [],
        seen = new Set(),
        stack = new Set();
    function visit(id) {
        if (stack.has(id)) throw Error('循環する接続はできません');
        if (seen.has(id)) return;
        stack.add(id);
        for (const [a] of links.get(id).values()) visit(a);
        stack.delete(id);
        seen.add(id);
        order.push(nodes.get(id));
    }
    const sinks = graph.nodes.filter((n) => n.kind === 'output');
    if (sinks.length !== 1) throw Error('エフェクト出力は1つ必要です');
    visit(sinks[0].id);
    const active = order.slice();
    for (const n of graph.nodes) visit(n.id);
    return { active, links, specs };
}
export function validateGraph(g) {
    if (
        !g ||
        g.version !== 1 ||
        typeof g.name !== 'string' ||
        g.name.length > 64 ||
        ![g.w, g.h, g.count, g.seed].every(Number.isInteger) ||
        !Number.isFinite(g.fps) ||
        g.fps < 1 ||
        g.fps > 120 ||
        g.w < 1 ||
        g.h < 1 ||
        g.w > 1024 ||
        g.h > 1024 ||
        g.count < 1 ||
        g.count > 300 ||
        g.w * g.h * g.count > 16000000 ||
        g.seed < 0 ||
        g.seed > 4294967295
    )
        throw Error('幅と高さは1〜1024、合計1600万画素、1〜300コマ、1〜120 fpsで指定してください');
    if (!Array.isArray(g.nodes) || g.nodes.length > 100 || !Array.isArray(g.links) || g.links.length > 400)
        throw Error('100ノード、400接続以内で作成してください');
    const ids = new Set();
    const nodes = g.nodes.map((n) => {
        if (
            !n ||
            !Object.hasOwn(library, n.kind) ||
            typeof n.kind !== 'string' ||
            !Number.isSafeInteger(n.id) ||
            ids.has(n.id) ||
            ![n.x, n.y].every((x) => Number.isFinite(x) && Math.abs(x) < 100000) ||
            !n.values ||
            typeof n.values !== 'object' ||
            (n.kind === 'script' && (typeof n.code !== 'string' || n.code.length > 50000))
        )
            throw Error('ノードの形式が不正です');
        ids.add(n.id);
        const clean = makeNode(n.id, n.kind, n.x, n.y, n.values, n.code);
        const { inputs } = schema(clean);
        for (const [key, v] of Object.entries(clean.values)) {
            if (!validateValue(inputs[key], v)) throw Error(key + ' の設定を確認してください');
        }
        return clean;
    });
    const graph = {
        version: 1,
        name: g.name,
        w: g.w,
        h: g.h,
        count: g.count,
        fps: g.fps,
        seed: g.seed,
        nodes,
        links: g.links,
    };
    plan(graph);
    return graph;
}
export function connect(g, link) {
    const links = g.links.filter((l) => l[2] !== link[2] || l[3] !== link[3]);
    links.push(link);
    plan({ ...g, links });
    g.links = links;
}
export function editScript(g, id, code, values = null) {
    const index = g.nodes.findIndex((n) => n.id === id),
        old = g.nodes[index];
    const next = makeNode(id, 'script', old.x, old.y, {}, code);
    const before = schema(old),
        after = schema(next);
    for (const [k, v] of Object.entries(values || old.values)) {
        if (after.inputs[k] && validateValue(after.inputs[k], v)) next.values[k] = v;
    }
    g.nodes[index] = next;
    g.links = g.links.filter(
        ([a, k, b, p]) =>
            (a !== id || before.outputs[k] === after.outputs[k]) &&
            (b !== id || before.inputs[p].type === after.inputs[p]?.type),
    );
}
