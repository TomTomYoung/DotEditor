import { compileSketch } from './sketch-language.js';
import { renderGraph } from './node-render.js';

const { PI, sin, cos, floor, min, max, round, sqrt } = Math;
const TAU = 2 * PI,
    clamp = (n, lo = 0, hi = 1) => max(lo, min(n, hi)),
    lerp = (a, b, u) => a + (b - a) * u;
function generator(seed) {
    let state = seed >>> 0;
    return () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 4294967296;
    };
}
// Smoothly interpolated lattice noise with independent random and noise seeds.
function field(seed) {
    const rand = generator(seed);
    const table = Float32Array.from({ length: 4096 }, rand);
    function sample(x, y, z) {
        const X = floor(x),
            Y = floor(y),
            Z = floor(z);
        const f = (t) => t * t * (3 - 2 * t),
            u = f(x - X),
            v = f(y - Y);
        const row = (i) => lerp(table[i & 4095], table[(i + 1) & 4095], u);
        const plane = (i) => lerp(row(i), row(i + 37), v);
        const i = X + 37 * Y + 733 * Z;
        return lerp(plane(i), plane(i + 733), f(z - Z));
    }
    return (x, y = 0, z = 0) =>
        sample(x, y, z) * 0.65 + sample(2 * x, 2 * y, 2 * z) * 0.25 + sample(4 * x, 4 * y, 4 * z) * 0.1;
}
function rgba(r, g, b, a = 255) {
    if (typeof r === 'string' && /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(r)) {
        if (g === undefined) return r;
        return r.slice(0, 7) + channel(g);
    }
    if (b === undefined) {
        a = g ?? 255;
        g = b = r;
    }
    return '#' + [r, g, b, a].map(channel).join('');
}
function channel(x) {
    if (!Number.isFinite(x)) throw Error('色に数値か #rrggbb を指定してください');
    return round(clamp(x, 0, 255))
        .toString(16)
        .padStart(2, '0');
}
function channels(c) {
    c = rgba(c);
    return [1, 3, 5, 7].map((i) => parseInt(c.slice(i, i + 2) || 'ff', 16));
}
function check(w, h, count, fps) {
    if (
        ![w, h, count].every(Number.isInteger) ||
        w < 1 ||
        h < 1 ||
        w > 1024 ||
        h > 1024 ||
        count < 1 ||
        count > 300 ||
        !Number.isFinite(fps) ||
        fps < 1 ||
        fps > 120
    )
        throw Error('幅・高さは 1〜1024、コマ数は 1〜300、fps は 1〜120 です');
    if (w * h * count > 16000000) throw Error('合計 1600 万画素以内にしてください');
}

function createSketch(job, ports) {
    const { recipe: r, burst } = job;
    const vars = {
        PI,
        TWO_PI: TAU,
        TAU,
        HALF_PI: PI / 2,
        QUARTER_PI: PI / 4,
        CLOSE: 1,
        CORNER: 0,
        CENTER: 1,
        ADD: 'lighter',
        BLEND: 'source-over',
        SCREEN: 'screen',
        MULTIPLY: 'multiply',
        frameCount: 0,
        frameIndex: 0,
        progress: 0,
        phase: 0,
        seed: r.seed,
        totalFrames: r.count,
    };
    let g,
        rand = generator(r.seed),
        noise = field(r.seed),
        stack = [],
        drawing = false,
        shape = false;
    let style = { stroke: true, fill: true, rectMode: 0, ellipseMode: 1 };
    const controls = new Map();
    function setSize(w, h) {
        if (drawing) throw Error('size() は setup() で指定します');
        if (ports && g) return;
        check(w, h, r.count, r.fps);
        r.w = vars.width = w;
        r.h = vars.height = h;
        g = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true });
        g.fillStyle = 'white';
        g.strokeStyle = 'black';
        g.lineCap = 'round';
        g.lineJoin = 'round';
        g.imageSmoothingEnabled = false;
    }
    setSize(r.w, r.h);
    function control(key, type, value, lo, hi, step) {
        if (controls.has(key) && !ports) return controls.get(key).value;
        if (
            typeof key !== 'string' ||
            !key.trim() ||
            key.length > 24 ||
            (controls.size >= 12 && !controls.has(key))
        )
            throw Error('パラメータ名は 1〜24 文字、最大 12 項目です');
        const params = ports ? job.inputs() : r.values;
        const input = Object.hasOwn(params, key) ? params[key] : value;
        if (type === 'range') {
            if (![lo, hi, step, value].every(Number.isFinite) || lo >= hi || step <= 0)
                throw Error('param の範囲を確認してください');
            value = clamp(Number.isFinite(input) ? input : value, lo, hi);
        } else {
            if (typeof input === 'string' && /^#[0-9a-f]{6}$/i.test(input)) value = input;
            if (!/^#[0-9a-f]{6}$/i.test(value)) throw Error('picker の色は #rrggbb で指定してください');
        }
        controls.set(key, { key, type, value, lo, hi, step });
        return value;
    }
    function push() {
        if (stack.length > 128) throw Error('push() が多すぎます');
        stack.push({ ...style });
        g.save();
    }
    function pop() {
        if (!stack.length) throw Error('対応する push() がありません');
        style = stack.pop();
        g.restore();
    }
    function paint() {
        if (style.fill) g.fill();
        if (style.stroke) g.stroke();
    }
    function ellipse(x, y, w, h = w, start = 0, end = TAU) {
        if (!style.ellipseMode) {
            x += w / 2;
            y += h / 2;
        }
        g.beginPath();
        g.ellipse(x, y, Math.abs(w / 2), Math.abs(h / 2), 0, start, end);
        paint();
    }
    function poly(x, y, ...rest) {
        g.beginPath();
        g.moveTo(x, y);
        for (let i = 0; i < rest.length; i += 2) g.lineTo(rest[i], rest[i + 1]);
        g.closePath();
        paint();
    }
    function clear() {
        g.save();
        g.resetTransform();
        g.clearRect(0, 0, r.w, r.h);
        g.restore();
    }
    const api = {
        size: setSize,
        createCanvas: setSize,
        frameRate(fps) {
            if (fps === undefined) return r.fps;
            if (ports) return;
            if (drawing) throw Error('frameRate は setup() で指定します');
            check(r.w, r.h, r.count, fps);
            r.fps = fps;
        },
        millis: () => (vars.frameIndex * 1000) / r.fps,
        param: (key, v, lo, hi, step = 1) => control(key, 'range', v, lo, hi, step),
        picker: (key, v) => control(key, 'color', v),
        randomSeed: (n) => {
            rand = generator(n);
        },
        noiseSeed: (n) => {
            noise = field(n);
        },
        random: (a, b) => (a === undefined ? rand() : b === undefined ? rand() * a : lerp(a, b, rand())),
        noise: (...args) => noise(...args),
        cos,
        sin,
        ceil: Math.ceil,
        round,
        floor,
        min,
        max,
        sqrt,
        abs: Math.abs,
        pow: Math.pow,
        log: Math.log,
        exp: Math.exp,
        tan: Math.tan,
        atan2: Math.atan2,
        atan: Math.atan,
        acos: Math.acos,
        asin: Math.asin,
        radians: (a) => (a * PI) / 180,
        degrees: (a) => (a * 180) / PI,
        sq: (a) => a * a,
        float: Number,
        int: Math.trunc,
        constrain: clamp,
        lerp,
        norm: (x, a, b) => (x - a) / (b - a),
        map: (x, a, b, c, d) => lerp(c, d, (x - a) / (b - a)),
        dist: (x, y, u, v) => Math.hypot(x - u, y - v),
        mag: Math.hypot,
        color: rgba,
        lerpColor(a, b, t) {
            const c = channels(b);
            return rgba(...channels(a).map((v, i) => lerp(v, c[i], clamp(t))));
        },
        clear,
        background(...args) {
            clear();
            g.save();
            g.resetTransform();
            g.globalCompositeOperation = 'source-over';
            g.shadowBlur = 0;
            g.fillStyle = rgba(...args);
            g.fillRect(0, 0, r.w, r.h);
            g.restore();
        },
        fill(...args) {
            style.fill = true;
            g.fillStyle = rgba(...args);
        },
        stroke(...args) {
            style.stroke = true;
            g.strokeStyle = rgba(...args);
        },
        noFill() {
            style.fill = false;
        },
        noStroke() {
            style.stroke = false;
        },
        strokeWeight(w) {
            g.lineWidth = clamp(w, 0.01, 4096);
        },
        blendMode(mode) {
            g.globalCompositeOperation = mode;
        },
        glow(c, blur = 0) {
            g.shadowColor = rgba(c);
            g.shadowBlur = clamp(blur, 0, 64);
        },
        translate: (x, y) => g.translate(x, y),
        rotate: (a) => g.rotate(a),
        scale: (x, y = x) => g.scale(x, y),
        resetMatrix: () => g.resetTransform(),
        push,
        pop,
        pushMatrix: push,
        popMatrix: pop,
        rectMode: (m) => {
            style.rectMode = m;
        },
        ellipseMode: (m) => {
            style.ellipseMode = m;
        },
        ellipse,
        circle: (x, y, d) => ellipse(x, y, d, d),
        arc: ellipse,
        triangle: poly,
        quad: poly,
        rect(x, y, w, h = w, radius = 0) {
            if (style.rectMode) {
                x -= w / 2;
                y -= h / 2;
            }
            g.beginPath();
            if (radius > 0) g.roundRect(x, y, w, h, radius);
            else g.rect(x, y, w, h);
            paint();
        },
        point(x, y) {
            if (!style.stroke) return;
            g.save();
            g.fillStyle = g.strokeStyle;
            if (g.lineWidth <= 1) g.fillRect(floor(x), floor(y), 1, 1);
            else {
                g.beginPath();
                g.arc(x, y, g.lineWidth / 2, 0, TAU);
                g.fill();
            }
            g.restore();
        },
        line(x, y, u, v) {
            if (!style.stroke) return;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(u, v);
            g.stroke();
        },
        bezier(x, y, ...args) {
            if (!style.stroke) return;
            g.beginPath();
            g.moveTo(x, y);
            g.bezierCurveTo(...args);
            g.stroke();
        },
        beginShape() {
            g.beginPath();
            shape = false;
        },
        vertex(x, y) {
            if (!shape) g.moveTo(x, y);
            else g.lineTo(x, y);
            shape = true;
        },
        bezierVertex: (...args) => g.bezierCurveTo(...args),
        endShape(close) {
            if (close) g.closePath();
            paint();
        },
        explosion(x, y, d, t = vars.progress) {
            if (t < 0 || t > 1) return;
            const n = min(14, floor(t * 15));
            g.drawImage(burst, (n % 5) * 128, floor(n / 5) * 128, 128, 128, x - d / 2, y - d / 2, d, d);
        },
    };
    if (ports)
        Object.assign(
            api,
            ports(() => g.canvas, rgba),
        );
    const draw = compileSketch(r.code, api, vars);
    drawing = true;
    function balanced() {
        if (stack.length) throw Error('push() と pop() の数をそろえてください');
    }
    balanced();
    function step(i) {
        Object.assign(vars, {
            frameIndex: i,
            frameCount: i + 1,
            phase: i / r.count,
            progress: i / max(1, r.count - 1),
            deltaTime: 1000 / r.fps,
        });
        g.resetTransform();
        draw();
        balanced();
        return g;
    }
    return { step, controls };
}
function render(job) {
    const r = job.recipe,
        frames = [];
    const { step, controls } = createSketch(job);
    for (let i = 0; i < r.count; i++) {
        const g = step(i);
        frames.push(g.getImageData(0, 0, r.w, r.h));
        if (i === 0 && job.preview) self.postMessage({ preview: frames[0], fields: [...controls.values()] });
    }
    const fields = [...controls.values()];
    // Only save overrides. Changing a default literal in the sketch should
    // affect the next run when its control has never been touched.
    r.values = Object.fromEntries(
        fields.filter((f) => Object.hasOwn(r.values, f.key)).map((f) => [f.key, f.value]),
    );
    return { frames, fields, recipe: r };
}

self.onmessage = ({ data }) => {
    try {
        const result = data.graph ? renderGraph(data, createSketch) : render(data);
        self.postMessage(
            result,
            result.frames.map((f) => f.data.buffer),
        );
    } catch (e) {
        self.postMessage({ error: e.message });
    } finally {
        data.burst?.close();
        data.icons?.close();
    }
};
