import { makeCanvas, frame, track } from '../modules/board/animation/motion.js';
export const tau = Math.PI * 2,
    sin = (t) => Math.sin(t * tau),
    cos = (t) => Math.cos(t * tau),
    round = Math.round;
export const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n));
export function rng(seed = 42) {
    return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export const ink = '#16192e',
    ivory = '#fff4cd';
export function image(w, h, paint) {
    const im = makeCanvas(w, h),
        c = im.getContext('2d');
    c.imageSmoothingEnabled = false;
    const r = (x, y, w, h, col) => {
        c.fillStyle = col;
        c.fillRect(round(x), round(y), round(w), round(h));
    };
    function l(x, y, X, Y, col, b = 1) {
        const n = Math.ceil(Math.max(1, Math.abs(x - X), Math.abs(y - Y)));
        for (let i = 0; i <= n; i++) r(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, b, b, col);
    }
    function e(x, y, a, b, col) {
        a = round(a);
        b = round(b);
        for (let i = -b; i <= b; i++) {
            const q = round(a * Math.sqrt(1 - (i / (b + 0.25)) ** 2));
            r(x - q, y + i, 2 * q + 1, 1, col);
        }
    }
    function box(x, y, w, h, col, edge = ink, hi) {
        r(x, y, w, h, edge);
        r(x + 1, y + 1, w - 2, h - 2, col);
        if (hi) {
            r(x + 1, y + 1, w - 2, 1, hi);
            r(x + 1, y + 1, 1, h - 2, hi);
        }
    }
    function poly(col, ...p) {
        const ys = p.filter((_, i) => i % 2);
        for (let y = Math.ceil(Math.min(...ys)); y <= Math.max(...ys); y++) {
            let xs = [];
            for (let i = 0; i < p.length; i += 2) {
                let j = (i + 2) % p.length;
                if (p[i + 1] > y != p[j + 1] > y)
                    xs.push(p[i] + ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]));
            }
            xs.sort((a, b) => a - b);
            for (let i = 0; i < xs.length; i += 2) r(xs[i], y, xs[i + 1] - xs[i] + 1, 1, col);
        }
    }
    function text(s, x, y, size, col = ivory, align = 'center') {
        c.font = '900 ' + size + 'px sans-serif';
        c.fillStyle = col;
        c.textAlign = align;
        c.fillText(s, round(x), round(y));
    }
    function star(x, y, s, col = ivory) {
        l(x - s, y, x + s, y, col);
        l(x, y - s, x, y + s, col);
        if (s > 2) r(x - 1, y - 1, 3, 3, col);
    }
    paint({ c, r, l, e, box, poly, text, star, w, h, im });
    return im;
}
export function project(title, w, h = w) {
    return { title, w, h, layers: [], loop: true, cols: 6 };
}
export function add(p, name, w, h, x, y, n, ms, draw) {
    // A thumbnail needs the poses at one instant, but not all of the artwork.
    const sample = p.posterIndex == null ? null : Math.min(p.posterIndex, n - 1);
    const still = sample == null ? null : image(w, h, (d) => draw(d, sample, sample / n));
    const layer = track(
        name,
        seq(n, (i, t) => frame(still || image(w, h, (d) => draw(d, i, t)), ms)),
    );
    layer.base.x = x + (w - p.w) / 2;
    layer.base.y = y + (h - p.h) / 2;
    layer.hold = true;
    p.layers.push(layer);
    return layer;
}
export function full(p, name, n, ms, draw) {
    return add(p, name, p.w, p.h, 0, 0, n, ms, draw);
}
export function repeat(layer, n) {
    const frames = layer.frames;
    layer.frames = seq(n, (i) => ({ ...frames[i % frames.length] }));
    return layer;
}
export function isolate(p, i) {
    const layer = p.layers[i];
    if (!layer) throw Error('該当する部品がありません');
    const im = layer.frames[0].image;
    layer.base.x = 0;
    layer.base.y = 0;
    layer.start = 0;
    layer.visible = true;
    for (const f of layer.frames)
        if (f.key) {
            f.key.x = 0;
            f.key.y = 0;
        }
    return { ...p, title: p.title + '・' + layer.name, w: im.width, h: im.height, layers: [layer] };
}
export const entry = (id, name, group, category, help, build, extra = {}) => ({
    id,
    name,
    group,
    category,
    help,
    build,
    ...extra,
});
