export const rgb = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
export function targets(x, y, w, h, sym) {
    const a = [[x, y]];
    if (sym === 'x' || sym === 'xy') a.push([w - x - 1, y]);
    if (sym === 'y' || sym === 'xy') a.push([x, h - y - 1]);
    if (sym === 'xy' || sym === 'r') a.push([w - 1 - x, h - 1 - y]);
    if (sym === 'r') {
        const d = Math.round((w - h) / 2);
        a.push([w - 1 - y - d, x - d], [y + d, h - 1 - x + d]);
    }
    return a;
}
export function nearest(data, i, colors) {
    let best = Infinity,
        result;
    for (const c of colors) {
        const cost = 2 * (c[0] - data[i]) ** 2 + 4 * (c[1] - data[i + 1]) ** 2 + (c[2] - data[i + 2]) ** 2;
        if (cost < best) {
            best = cost;
            result = c;
        }
    }
    return result;
}
export function fill(data, w, h, x, y, col) {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const pixels = new Uint32Array(data.buffer, data.byteOffset, w * h);
    const value = new Uint32Array(new Uint8Array([...col, 255]).buffer)[0];
    const start = x + w * y,
        old = pixels[start];
    if (old === value) return;
    const q = [start];
    pixels[start] = value;
    function visit(j) {
        if (pixels[j] === old) {
            pixels[j] = value;
            q.push(j);
        }
    }
    while (q.length) {
        const j = q.pop();
        if (j % w) visit(j - 1);
        if (j % w < w - 1) visit(j + 1);
        if (j >= w) visit(j - w);
        if (j < w * (h - 1)) visit(j + w);
    }
}
export function processPixels(
    data,
    w,
    h,
    { op, from, to, colors, light = [-1, -1], protect = false, clean = false },
) {
    const src = data.slice();
    const has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(x + y * w) * 4 + 3] > 0;
    const same = (i, c) => src[i] === c[0] && src[i + 1] === c[1] && src[i + 2] === c[2];
    const cache = new Map();
    for (let y = 0, i = 0; y < h; y++)
        for (let x = 0; x < w; x++, i += 4) {
            const solid = src[i + 3] > 0;
            if (op === 'replace' || op === 'index') {
                if (solid && same(i, from)) data.set(to, i);
                else if (op === 'index' && solid && same(i, to)) data.set(from, i);
                continue;
            }
            const sides = +has(x - 1, y) + has(x + 1, y) + has(x, y - 1) + has(x, y + 1);
            if (op === 'out' && !solid && sides) {
                data.set([...to, 255], i);
                continue;
            }
            if (!solid) continue;
            if (op === 'in' && sides < 4) data.set(to, i);
            if (op === 'edge' && sides < 4 && same(i, from)) data.set(to, i);
            if (op === 'shade') {
                const [dx, dy] = light;
                const value = (+has(x - dx, y - dy) - has(x + dx, y + dy)) * 42;
                for (let k = 0; k < 3; k++) data[i + k] += value;
            }
            if (op === 'reduce') {
                if (
                    clean &&
                    !sides &&
                    !has(x - 1, y - 1) &&
                    !has(x - 1, y + 1) &&
                    !has(x + 1, y - 1) &&
                    !has(x + 1, y + 1)
                ) {
                    data[i + 3] = 0;
                    continue;
                }
                if (protect && sides < 4) continue;
                const key = (src[i] << 16) | (src[i + 1] << 8) | src[i + 2];
                if (!cache.has(key)) {
                    if (cache.size > 65535) cache.clear();
                    cache.set(key, nearest(src, i, colors));
                }
                data.set(cache.get(key), i);
            }
        }
}
