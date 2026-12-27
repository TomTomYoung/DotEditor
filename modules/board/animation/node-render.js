import { trajectory } from './trajectories.js';
import { drawPlume } from './node-plume.js';
import { plan, validateGraph } from './node-model.js';
import { spells, spellFrame } from './spells.js';

const { PI, sin, cos, min, max, abs, round, hypot } = Math;
const tau = PI * 2,
    rad = (a) => (a * PI) / 180;
const limit = (v, lo, hi) => min(hi, max(lo, v));
const lerp = (x, y, t) => x + (y - x) * t;
const sequence = (n, fn) => Array.from({ length: limit(round(n), 1, 4096) }, (_, i) => fn(i));
function numeric(n) {
    if (!Number.isFinite(n)) throw Error('有限の数値を指定してください');
    return n;
}
function mix(a, b, t) {
    const hex = (c, i) => parseInt(c.slice(i, i + 2) || 'ff', 16);
    return (
        '#' +
        [1, 3, 5, 7]
            .map((i) =>
                round(lerp(hex(a, i), hex(b, i), limit(t, 0, 1)))
                    .toString(16)
                    .padStart(2, '0'),
            )
            .join('')
    );
}
function calculate(v) {
    const a = v.A,
        b = v.B;
    switch (v.演算) {
        case '乗算':
            return a * b;
        case '加算':
            return a + b;
        case '減算':
            return a - b;
        case '除算':
            return a / b;
        case '余り':
            return a % b;
        case '累乗':
            return a ** b;
        case '最小':
            return min(a, b);
        case '最大':
            return max(a, b);
        case '正弦':
            return sin(a);
        case '余弦':
            return cos(a);
        case '絶対値':
            return abs(a);
    }
}
function scriptStep(state, n, spec, v, job, createSketch, i) {
    state.inputs = v;
    state.outputs = Object.create(null);
    const ports = (canvas, rgba) => {
        function input(key, type) {
            if (spec.inputs[key]?.type !== type) throw Error('入力を確認してください　' + key);
            return state.inputs[key];
        }
        function emit(key, type, value) {
            if (spec.outputs[key] !== type || key === '画像') throw Error('出力を確認してください　' + key);
            state.outputs[key] = value;
        }
        const item = (key, j) => input(key, 'points')[j] ?? [0, 0, 0];
        return {
            inNumber: (k) => input(k, 'number'),
            inColor: (k) => input(k, 'color'),
            inFlag: (k) => input(k, 'flag'),
            inX: (k) => input(k, 'vector')[0],
            inY: (k) => input(k, 'vector')[1],
            pointCount: (k) => input(k, 'points').length,
            pointX: (k, j) => item(k, j)[0],
            pointY: (k, j) => item(k, j)[1],
            pointSize: (k, j) => item(k, j)[2] ?? 1,
            listSize: (k) => input(k, 'list').length,
            listValue: (k, j) => input(k, 'list')[j] ?? 0,
            inImage(k, x = 0, y = 0, w = canvas().width, h = canvas().height) {
                canvas().getContext('2d').drawImage(input(k, 'image'), x, y, w, h);
            },
            outNumber: (k, x) => emit(k, 'number', numeric(x)),
            outVector: (k, x, y) => emit(k, 'vector', [numeric(x), numeric(y)]),
            outFlag: (k, v) => emit(k, 'flag', !!v),
            outColor: (k, ...args) => emit(k, 'color', rgba(...args)),
            outPoint(k, x, y, size = 1) {
                const points = state.outputs[k] || [];
                if (points.length >= 4096) throw Error('点群は4096点までです');
                points.push([numeric(x), numeric(y), numeric(size)]);
                emit(k, 'points', points);
            },
            outList(k, values) {
                if (!Array.isArray(values) || values.length > 4096)
                    throw Error('4096個以内の数値の配列を指定してください');
                emit(k, 'list', values.map(numeric));
            },
            outImage(k) {
                const image = state.buffer(k);
                image.drawImage(canvas(), 0, 0);
                emit(k, 'image', image.canvas);
            },
        };
    };
    if (!state.program) {
        const { w, h, fps, count, seed } = job.graph;
        state.program = createSketch(
            {
                recipe: { w, h, fps, count, seed, code: n.code },
                inputs: () => state.inputs,
                burst: job.burst,
            },
            ports,
        );
    }
    const ctx = state.program.step(i);
    state.outputs.画像 = ctx.canvas;
    for (const [key, type] of Object.entries(spec.outputs)) {
        if (Object.hasOwn(state.outputs, key)) continue;
        if (type === 'points' || type === 'list') state.outputs[key] = [];
        else if (type === 'image') state.outputs[key] = state.buffer(key).canvas;
        else
            throw Error(
                'コマ ' + (i + 1) + ' の「' + key + '」が未出力です。draw() 内で毎回出力してください',
            );
    }
    return state.outputs;
}
function drawSymbol(g, shape, r) {
    g.beginPath();
    switch (shape) {
        case '円':
            g.arc(0, 0, r, 0, tau);
            break;
        case 'リング':
            g.arc(0, 0, r, 0, tau);
            g.lineWidth = max(0.7, r * 0.13);
            g.stroke();
            return;
        case '四角':
            g.rect(-r, -r, 2 * r, 2 * r);
            break;
        case '十字':
            g.rect(-r, -r * 0.23, r * 2, r * 0.46);
            g.rect(-r * 0.23, -r, r * 0.46, r * 2);
            break;
        default: {
            const m = shape === '星' ? 8 : 4;
            for (let k = 0; k < m; k++) {
                const a = (k * tau) / m,
                    d = m === 8 && k % 2 ? r * 0.26 : r;
                g.lineTo(d * cos(a), d * sin(a));
            }
            g.closePath();
        }
    }
    g.fill();
}
function evaluate(n, v, i, job, state, spec, createSketch) {
    const { w, h, fps, seed, count } = job.graph;
    let randomState = (seed + Math.imul(v.種 || 0, 7331)) >>> 0;
    const random = () => (randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0) / 4294967296;
    const pts = (点群) => ({ 点群 }),
        angle = rad(v.角度 || 0);
    switch (n.kind) {
        case 'plume': {
            const ctx = state.buffer('main');
            drawPlume(ctx, v, seed, i / max(1, count - 1));
            return { 画像: ctx.canvas };
        }
        case 'spell': {
            const spec = spells.find((s) => s.name === v.素材);
            const t = v.自動再生 ? i / count : v.進行度;
            const layers = spellFrame(spec, limit(Math.floor(t * 24), 0, 23), job);
            const images = {};
            for (const key of ['画像', '背面', '本体', '前面']) {
                const ctx = state.buffer(key);
                const d = limit(v.大きさ, 1, 4096);
                ctx.imageSmoothingEnabled = false;
                const selected =
                    key === '画像'
                        ? layers
                        : key === '背面'
                          ? [layers[0]]
                          : key === '本体'
                            ? [layers[1]]
                            : layers.slice(2);
                for (const layer of selected) ctx.drawImage(layer, (w - d) / 2, (h - d) / 2, d, d);
                images[key] = ctx.canvas;
            }
            return images;
        }
        case 'script':
            return scriptStep(state, n, spec, v, job, createSketch, i);
        case 'time':
            return {
                周期: i / count,
                進行度: i / max(1, count - 1),
                秒: i / fps,
                コマ: i,
                角度: (360 * i) / count,
            };
        case 'value':
        case 'color':
        case 'output':
            return v;
        case 'wave':
            return { 値: v.中心 + v.振幅 * sin(tau * (v.周期 * v.周波数 + v.位相)) };
        case 'math':
            return { 値: numeric(calculate(v)) };
        case 'compare':
            return {
                結果: v.条件 === 'より大きい' ? v.A > v.B : v.条件 === 'より小さい' ? v.A < v.B : v.A === v.B,
            };
        case 'choose':
            return { 値: v.条件 ? v.オン : v.オフ };
        case 'mix':
            return { 色: mix(v.始点, v.終点, v.割合) };
        case 'vector':
            return { 位置: [v.X, v.Y] };
        case 'split':
            return { X: v.位置[0], Y: v.位置[1], 長さ: hypot(...v.位置) };
        case 'random':
            return { 数列: sequence(v.個数, () => lerp(v.最小, v.最大, random())) };
        case 'course':
            return pts(trajectory(v.軌道, v.周期, v.個数));
        case 'ring':
            return pts(
                sequence(v.個数, (k) => {
                    const a = angle + (k * tau) / max(1, round(v.個数));
                    return [v.中心[0] + v.半径 * cos(a), v.中心[1] + v.半径 * sin(a), 1];
                }),
            );
        case 'scatter':
            return pts(
                sequence(v.個数, () => {
                    const a = tau * random(),
                        r = v.半径 * Math.sqrt(random());
                    return [r * cos(a), r * sin(a), 1];
                }),
            );
        case 'grid': {
            const x = limit(round(v.列), 1, 64),
                y = limit(round(v.行), 1, 64);
            return pts(
                sequence(x * y, (k) => [
                    ((k % x) - (x - 1) / 2) * v.間隔[0],
                    (Math.floor(k / x) - (y - 1) / 2) * v.間隔[1],
                    1,
                ]),
            );
        }
        case 'line':
            return pts(
                sequence(v.個数, (k) => [
                    ...v.始点.map((x, j) => lerp(x, v.終点[j], k / max(1, round(v.個数) - 1))),
                    1,
                ]),
            );
        case 'join':
            return pts([...v.点群A, ...v.点群B]);
        case 'transform':
            return pts(
                v.点群.map(([x, y, s]) => [
                    v.移動[0] + v.倍率 * (x * cos(angle) - y * sin(angle)),
                    v.移動[1] + v.倍率 * (x * sin(angle) + y * cos(angle)),
                    s,
                ]),
            );
        case 'warp':
            return pts(
                v.点群.map(([x, y, s], k) => [
                    x + v.強さ * cos(k * v.周波数 + v.位相 * tau),
                    y + v.強さ * sin(k * v.周波数 + v.位相 * tau),
                    s,
                ]),
            );
        case 'scale':
            return pts(v.点群.map(([x, y, s], k) => [x, y, s * (v.倍率列[k % v.倍率列.length] ?? 1)]));
    }
    const g = state.buffer('main');
    g.translate(w / 2, h / 2);
    g.imageSmoothingEnabled = false;
    if (v.色) {
        g.strokeStyle = g.fillStyle = g.shadowColor = v.色;
        g.shadowBlur = limit(v.発光, 0, 64);
    }
    switch (n.kind) {
        case 'paint':
        case 'instance':
            for (const [x, y, s] of v.点群) {
                g.save();
                g.translate(x, y);
                g.rotate(angle);
                if (n.kind === 'paint') drawSymbol(g, v.形, limit((s * v.直径) / 2, 0, 4096));
                else {
                    const d = limit(v.幅 * s, 0, 4096),
                        height = (d * h) / w;
                    g.drawImage(v.原画, -d / 2, -height / 2, d, height);
                }
                g.restore();
            }
            break;
        case 'path':
            g.beginPath();
            g.lineJoin = 'round';
            g.lineWidth = limit(v.太さ, 0.1, 100);
            v.点群.forEach(([x, y]) => g.lineTo(x, y));
            if (v.閉じる) g.closePath();
            g.stroke();
            break;
        case 'burst': {
            if (v.進行度 < 0 || v.進行度 > 1) break;
            const k = min(14, Math.floor(15 * v.進行度)),
                d = v.大きさ;
            g.drawImage(job.burst, (k % 5) * 128, Math.floor(k / 5) * 128, 128, 128, -d / 2, -d / 2, d, d);
            break;
        }
        case 'blend':
            g.drawImage(v.背景, -w / 2, -h / 2);
            g.globalCompositeOperation = {
                加算: 'lighter',
                通常: 'source-over',
                スクリーン: 'screen',
                乗算: 'multiply',
                マスク: 'destination-in',
            }[v.方法];
            g.globalAlpha = limit(v.不透明度, 0, 1);
            g.drawImage(v.前景, -w / 2, -h / 2);
            break;
        case 'move':
            g.translate(...v.移動);
            g.rotate(angle);
            g.scale(v.倍率, v.倍率);
            g.globalAlpha = limit(v.不透明度, 0, 1);
            g.drawImage(v.画像, -w / 2, -h / 2);
            break;
    }
    return { 画像: g.canvas };
}

export function renderGraph(job, createSketch) {
    const graph = (job.graph = validateGraph(job.graph));
    const { active, links, specs } = plan(graph);
    const { w, h, count } = graph;
    let pixels = 0;
    const states = new Map(
        active.map((n) => {
            const cache = new Map();
            return [
                n.id,
                {
                    buffer(key) {
                        if (!cache.has(key)) {
                            if ((pixels += w * h) > 24000000)
                                throw Error('中間画像が多すぎます。サイズを下げてください');
                            cache.set(
                                key,
                                new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true }),
                            );
                        }
                        const g = cache.get(key);
                        g.reset();
                        return g;
                    },
                },
            ];
        }),
    );
    const frames = [];
    // Only the bundled, frame-independent effect recipes opt into a single-frame poster.
    // Stateful sketches always run in order from the start.
    const still = Number.isInteger(job.posterFrame) && job.posterFrame >= 0 && job.posterFrame < count;
    const first = still ? job.posterFrame : 0;
    const end = still ? first + 1 : count;
    for (let i = first; i < end; i++) {
        const output = new Map();
        for (const n of active) {
            const spec = specs.get(n.id);
            try {
                const values = { ...n.values };
                for (const [key, port] of Object.entries(spec.inputs)) {
                    const link = links.get(n.id).get(key);
                    if (link) values[key] = output.get(link[0])[link[1]];
                    if (values[key] === undefined) values[key] = port.fallback;
                    if (values[key] === undefined) throw Error('「' + key + '」を接続してください');
                    if (port.type === 'number') numeric(values[key]);
                }
                const value = evaluate(n, values, i, job, states.get(n.id), spec, createSketch);
                if (value.点群?.length > 4096) throw Error('点群は4096点までです');
                output.set(n.id, value);
            } catch (e) {
                throw Error(spec.name + ' #' + n.id + '　' + e.message);
            }
        }
        const image = output.get(active.at(-1).id).画像;
        frames.push(image.getContext('2d').getImageData(0, 0, w, h));
        if (i === 0 && job.preview) self.postMessage({ preview: frames[0] });
    }
    return { frames, graph };
}
