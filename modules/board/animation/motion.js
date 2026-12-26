// Milliseconds throughout. The duration walk in DQ1Editor/tileset-animation
// is indexed once per edit so scrubbing, playback and export share a clock.
export const identity = () => ({ x: 0, y: 0, scale: 100, angle: 0, alpha: 100 });
export const frame = (image, ms = 50) => ({ image, ms, key: null });
export const track = (name, frames) => ({
    name,
    frames,
    start: 0,
    visible: true,
    hold: false,
    blend: 'source-over',
    glow: 0,
    trail: 0,
    base: identity(),
});
export function timing(frames) {
    const starts = [],
        keys = [];
    let length = 0;
    frames.forEach((f, i) => {
        starts.push(length);
        if (f.key) keys.push({ t: length, value: f.key });
        length += f.ms;
    });
    return { starts, length, keys };
}
export function frameIndex(starts, t) {
    let lo = 0,
        hi = starts.length;
    while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (starts[mid] <= t) lo = mid + 1;
        else hi = mid;
    }
    return lo - 1;
}
export function pose(layer, clock, t) {
    const keys = clock.keys;
    if (!keys.length) return layer.base;
    // Before the first explicit key, interpolate from the initial pose.
    let left = { t: 0, value: layer.base };
    for (const right of keys) {
        if (t < right.t) {
            if (right.t === left.t) return right.value;
            const mix = Math.max(0, (t - left.t) / (right.t - left.t));
            const value = {};
            for (const k of Object.keys(layer.base))
                value[k] = left.value[k] + mix * (right.value[k] - left.value[k]);
            return value;
        }
        left = right;
    }
    return left.value;
}
export function timeline(project) {
    const clocks = project.layers.map((l) => timing(l.frames));
    const end = Math.max(...project.layers.map((l, i) => l.start + clocks[i].length));
    return { clocks, end };
}
// Take every exposure boundary, even when different layers start off-beat.
// Subdivide moving poses only. A static 15-frame sheet stays at 15 frames.
export function exposures(project, line) {
    const points = new Set([0, line.end]);
    // Individual APNG delays are encoded in 16 bits.
    const limit = 5000;
    function mark(t) {
        if (points.size > limit)
            throw Error('書き出しは5000コマまでです。再生時間またはキーの間隔を短くしてください');
        points.add(t);
    }
    project.layers.forEach((l, i) => {
        if (!l.visible) return;
        const c = line.clocks[i];
        mark(l.start + c.length);
        let previous = 0;
        for (const key of c.keys) {
            const steps = Math.ceil((key.t - previous) / 34);
            for (let s = 1; s < steps; s++)
                mark(l.start + previous + Math.round(((key.t - previous) * s) / steps));
            previous = key.t;
        }
        c.starts.forEach((t) => mark(l.start + t));
    });
    const sorted = [...points].sort((a, b) => a - b);
    const cuts = [];
    for (let i = 0; i < sorted.length - 1; i++) {
        for (let t = sorted[i]; t < sorted[i + 1]; t += 60000)
            cuts.push({ t, ms: Math.min(60000, sorted[i + 1] - t) });
    }
    return cuts;
}
// Browsers extend GIF delays below 20 ms. Merge adjacent exposures
// before encoding, keeping the start and end of the entire effect.
export function gifExposures(cuts) {
    const merged = [];
    for (const c of cuts) {
        const last = merged.at(-1);
        if (last && last.ms < 20) last.ms += c.ms;
        else merged.push({ ...c });
    }
    if (merged.length > 1 && merged.at(-1).ms < 20) {
        const tail = merged.pop();
        merged.at(-1).ms += tail.ms;
    }
    return merged;
}
export function makeCanvas(w, h) {
    if (typeof document === 'undefined') return new OffscreenCanvas(w, h);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
}
export function copyImage(image, w = image.width, h = image.height) {
    const c = makeCanvas(w, h),
        ctx = c.getContext('2d');
    ctx.drawImage(image, Math.floor((w - image.width) / 2), Math.floor((h - image.height) / 2));
    return c;
}
function stamp(ctx, l, clock, i, local, gain) {
    const image = l.frames[i].image,
        v = pose(l, clock, local);
    ctx.save();
    ctx.globalCompositeOperation = l.blend;
    ctx.globalAlpha = (gain * v.alpha) / 100;
    ctx.translate(ctx.canvas.width / 2 + v.x, ctx.canvas.height / 2 + v.y);
    ctx.rotate((v.angle * Math.PI) / 180);
    ctx.scale(v.scale / 100, v.scale / 100);
    if (l.glow) {
        ctx.shadowBlur = l.glow;
        ctx.shadowColor = '#ffb13e';
    }
    ctx.drawImage(image, -image.width / 2, -image.height / 2);
    ctx.restore();
}
export function composite(ctx, project, line, t, onion = -1) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.imageSmoothingEnabled = false;
    project.layers.forEach((l, n) => {
        const c = line.clocks[n],
            local = t - l.start;
        if (!l.visible || local < 0 || (!l.hold && local >= c.length)) return;
        const i = frameIndex(c.starts, local);
        for (let j = Math.min(i, l.trail); j > 0; j--) stamp(ctx, l, c, i - j, c.starts[i - j], 0.48 ** j);
        stamp(ctx, l, c, i, local, 1);
        if (n === onion)
            for (const p of [i - 1, i + 1]) if (l.frames[p]) stamp(ctx, l, c, p, c.starts[p], 0.26);
    });
}
