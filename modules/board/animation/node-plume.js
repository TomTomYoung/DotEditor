import { field } from './sketch-noise.js';

const { min, max, round, floor } = Math;
const clamp = (x, hi = 1) => min(hi, max(0, x));
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((x, i) => round(x + t * (b[i] - x)));

// A short colour ramp keeps tiny sprites legible on both light and dark backgrounds.
function palette(smoke, fire) {
    const dark = rgb(smoke),
        bright = rgb(fire);
    const embers = bright.map((v) => round(v * 0.56));
    const gold = bright.map((v) => min(255, round(2.38 * v + 19)));
    return [
        ...[0.44, 0.64, 0.83, 1, 1.18, 1.42].map((f) => dark.map((v) => min(255, round(f * v)))),
        mix(dark, embers, 0.65),
        embers,
        bright,
        mix(bright, gold, 0.56),
        gold,
        mix(gold, [255, 255, 243], 0.46),
        mix(gold, [255, 255, 252], 0.8),
        [255, 255, 255],
    ];
}

// Rasterize the union of projected puffs first. Noise and palette lookup then run
// once per covered pixel, regardless of the number of overlapping emitters.
export function drawPlume(ctx, v, seed, time) {
    const { width: w, height: h } = ctx.canvas;
    const opacity = clamp(v.濃度);
    if (!opacity || !v.点群.length) return;
    const colors = palette(v.煙色, v.炎色);
    const noise = field(seed);
    const depth = new Float32Array(w * h).fill(-1);
    const heat = new Float32Array(w * h);
    const shade = new Float32Array(w * h);
    const image = ctx.createImageData(w, h);
    const pixels = image.data;
    let work = 0;
    const rough = clamp(v.乱れ, 2);
    v.点群.forEach(([dx, dy, s], i) => {
        const r = clamp(v.半径 * s, 4096);
        if (r < 0.35) return;
        const x = dx + w / 2 - 0.5,
            y = dy + h / 2 - 0.5,
            extent = r * 1.25;
        const left = max(0, Math.ceil(x - extent)),
            right = min(w - 1, floor(x + extent));
        const top = max(0, Math.ceil(y - extent)),
            bottom = min(h - 1, floor(y + extent));
        if (left > right || top > bottom) return;
        work += (right - left + 1) * (bottom - top + 1);
        if (work > 16000000) throw Error('炎の点数か半径を減らしてください');
        const temperatures = v.熱量列;
        const energy = clamp((temperatures.length ? temperatures[i % temperatures.length] : 1) * v.熱量, 3);
        for (let j = top; j <= bottom; j++) {
            const b = (j - y) / r;
            for (let k = left; k <= right; k++) {
                const a = (k - x) / r,
                    d = 1 - a * a - b * b;
                const p = j * w + k;
                if (d <= depth[p] || d < -0.55) continue;
                depth[p] = d;
                heat[p] = energy;
                shade[p] = 0.38 * d - 0.29 * b - 0.16 * a;
            }
        }
    });
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const i = y * w + x,
                d = depth[i];
            if (d < -0.55) continue;
            const cloud = noise(x * 0.081, y * 0.081 + time * 3, time * 3.7) - 0.5;
            const fleck = noise(x * 0.315 + 17, y * 0.315 + time * 9, 40 + time * 6) - 0.5;
            const texture = rough * (cloud + 0.52 * fleck);
            const surface = d + texture * 1.44 - (1 - clamp(heat[i] * 2)) * 0.16;
            if (surface <= 0) continue;
            const temp = heat[i] * (0.65 + 0.43 * d + texture * 1.46);
            const light = shade[i] + 0.85 * texture;
            const index =
                temp < 0.31
                    ? floor(clamp(2.55 + light * 5 + temp * 3, 5))
                    : floor(clamp(6 + (temp - 0.31) * 8.9, 13));
            const c = colors[index];
            const k = i * 4;
            pixels[k] = c[0];
            pixels[k + 1] = c[1];
            pixels[k + 2] = c[2];
            pixels[k + 3] =
                255 * opacity * clamp(0.34 + surface * 3.1) * (index < 6 ? 0.6 + surface * 0.28 : 1);
        }
    }
    ctx.putImageData(image, 0, 0);
}
