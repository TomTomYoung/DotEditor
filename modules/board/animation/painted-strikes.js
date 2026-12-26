import { quickGroups } from './node-examples.js';
import { quickPoses } from './quick-strikes.js';
import { makeCanvas } from './motion.js';

// Keep the two sets in lockstep when comparing them on the practice target.
// Only the timing and labels are shared. The painted version reads no graph pixels.
const moves = [
    ['flash', 'crescent', 'upswing', 'cleave', 'swallow', 'orbit', 'twin', 'thrust', 'cross', 'hook'],
    ['jab', 'repel', 'drive', 'hammer', 'crush', 'uppercut', 'parry', 'one-two', 'split', 'pulse'],
];
export const paintedStrikes = Object.fromEntries(
    ['quickSlash', 'quickHit'].map((key, row) => [
        key,
        quickGroups[key].map(({ name, w, h, count, fps }, index) => {
            const [peak, hint, hold, , , early] = quickPoses[name];
            return {
                key,
                row,
                index,
                name,
                w,
                h,
                count,
                fps,
                peak,
                hint: moves[row][index] === 'hook' ? '紫の鎌が内側へ巻き込む' : hint,
                hold,
                early,
                stroke: moves[row][index],
                layers: row ? ['衝撃の余波', '打点', '火花と破片'] : ['刃の残光', '筆の軌跡', '刃先の光'],
            };
        }),
    ]),
);

const { min, max, round, abs, atan2, hypot, PI } = Math;
const clamp = (n) => min(1, max(0, n));
const out = (t) => 1 - (1 - clamp(t)) ** 2;
const fade = (t) => 1 - clamp(t) ** 2;
const ctx = () => makeCanvas(128, 128).getContext('2d', { willReadFrequently: true });

// Unwrap the painted paths. u orders the pixels from root to tip, band
// distinguishes strokes that cross or return to the same part of the tile.
function path(id, x, y) {
    switch (id) {
        case 'flash':
        case 'thrust':
            return [x, y];
        case 'crescent':
            return [atan2(y, x + 51), hypot(x + 51, y)];
        case 'upswing':
            return [x - y, x + y];
        case 'cleave':
            return [y, x];
        case 'swallow':
            return [y < 0 ? x - 47 : 47 - x, y, y < 0 ? 0 : 1];
        case 'orbit':
            return [atan2(-x, y), hypot(x, y)];
        case 'twin':
            return [y - x, x + y, x + y < 0 ? 0 : 1];
        case 'cross':
            return [y, x, abs(x - y) < abs(x + y) ? 0 : 1];
        case 'hook':
            return [atan2(x + 10, 31 - y), hypot(x + 10, 31 - y)];
    }
}

function blade(spec, pixels) {
    const { stroke, peak, hold, count } = spec;
    const parts = [];
    for (const p of pixels) {
        const [u, v, k = 0] = path(stroke, p.x, p.y);
        if (stroke === 'cross' && k === 1 && abs(p.x - p.y) < 10 && abs(p.y) < 10) {
            // Cover the shared white centre on the first pass too.
            (parts[0] ??= { lo: Infinity, hi: -Infinity, points: [], widths: [] }).points.push({
                ...p,
                u,
                v,
            });
        }
        const part = (parts[k] ??= { lo: Infinity, hi: -Infinity, points: [], widths: [] });
        part.lo = min(part.lo, u);
        part.hi = max(part.hi, u);
        p.u = u;
        p.v = v;
        part.points.push(p);
    }
    // Span at each station along the stroke. Taper the moving head and
    // erode from the two banks as the tail catches it.
    for (const part of parts) {
        for (const p of part.points) {
            p.u = (p.u - part.lo) / max(0.001, part.hi - part.lo);
            const bin = round(39 * p.u);
            const span = (part.widths[bin] ??= [Infinity, -Infinity]);
            span[0] = min(span[0], p.v);
            span[1] = max(span[1], p.v);
            p.span = span;
        }
        for (const p of part.points) {
            const [a, b] = p.span;
            p.edge = abs(2 * p.v - a - b) / (b - a + 1);
        }
    }
    const buffers = [ctx(), ctx(), ctx()];
    const tiles = buffers.map((g) => g.createImageData(128, 128));
    const offset = stroke === 'twin' ? 1 : stroke === 'swallow' ? 3 : stroke === 'cross' ? 4 : 0;
    return (layers, i) => {
        const q = clamp((i - peak - hold) / (count - 1 - peak - hold));
        for (const tile of tiles) tile.data.fill(0);
        for (const [k, part] of parts.entries()) {
            const start = k === 1 ? offset : 0;
            const end =
                parts.length === 1 || k === 1 ? peak : stroke === 'cross' ? spec.early : peak - offset;
            const h = clamp((i - start + 0.7) / (end - start + 0.7));
            if (!h) continue;
            const head = h * (1.52 - 0.52 * h);
            const exit = parts.length === 2 && k === 0 ? clamp(q * 1.36) : q;
            const tail = exit * (1.2 - 0.2 * exit);
            const width = 1 - 0.95 * exit ** 1.35;
            for (const { u, edge, color, j } of part.points) {
                const reach = head - u;
                if (reach < 0) continue;
                const tip = h === 1 ? 1 : clamp(12 * reach - 1.35 * edge + 0.22);
                const bank = clamp(9 * (width - edge) + 1);
                const sweep = clamp(7 * (u - tail) + 1 - 2 * edge * min(exit * 6, 1));
                const opacity = bank * tip * sweep * fade(exit);
                const glint = clamp(1 - abs(reach - 0.07) / 0.135) * (1 - exit);
                // Dry brush edges linger one step behind the cutting edge.
                const trace =
                    0.32 * tip * fade(exit) * clamp(5 * (u - tail + 0.29)) * clamp(exit * 12) * (1 - opacity);
                if (trace > 0) {
                    tiles[0].data.set(color, j);
                    tiles[0].data[j + 3] = round(color[3] * trace);
                }
                if (!opacity) continue;
                const d = tiles[1].data;
                d.set(color, j);
                d[j + 3] = round(color[3] * opacity);
                if (glint > 0) {
                    const light = tiles[2].data;
                    light[j] = light[j + 1] = light[j + 2] = 255;
                    light[j + 3] = round((165 * glint * opacity * color[3]) / 255);
                }
            }
        }
        tiles.forEach((tile, n) => {
            buffers[n].putImageData(tile, 0, 0);
            layers[n].drawImage(buffers[n].canvas, -64, -64 + (n === 0 ? round(3 * q) : 0));
        });
    };
}

// The impact atlas contains actual separate pieces of paint. Keep each
// piece intact in its own local coordinates so it can spin about its centre.
function partsOf(pixels, group) {
    const pieces = [];
    for (const p of pixels) {
        const k = group(p),
            piece = (pieces[k] ??= { g: ctx(), x: 0, y: 0, m: 0 });
        piece.buf ??= piece.g.createImageData(128, 128);
        piece.buf.data.set(p.color, p.j);
        const weight = p.color[3];
        piece.m += weight;
        piece.x += p.x * weight;
        piece.y += p.y * weight;
    }
    return pieces.map(({ g, x, y, m, buf }) => {
        g.putImageData(buf, 0, 0);
        return { image: g.canvas, x: x / m, y: y / m };
    });
}

function draw(g, part, x = 0, y = 0, sx = 1, sy = sx, turn = 0, alpha = 1) {
    if (!part || alpha <= 0 || sx <= 0 || sy <= 0) return;
    g.save();
    g.translate(part.x + x, part.y + y);
    g.rotate(turn);
    g.scale(sx, sy);
    g.globalAlpha = clamp(alpha);
    g.drawImage(part.image, -64 - part.x, -64 - part.y);
    g.restore();
}

function impact(spec, pixels, original) {
    const { stroke, peak, hold, count } = spec;
    const center = { image: original, x: 0, y: 0 };
    const split = {
        repel: ({ r }) => Number(r > 25),
        drive: ({ x }) => Number(x < -6),
        hammer: ({ x, y }) => (abs(x) < 9 + (31 - y) * 0.46 ? 0 : x < 0 ? 1 : 2),
        uppercut: ({ x, y }) => (abs(x) < max(0, (46 - y) * 0.22) ? 0 : x < 0 ? 1 : 2),
        parry: ({ x, y }) => Math.floor(clamp((atan2(y - 43, x + 40) + 1.57) / 1.58) * 4.99),
        'one-two': ({ x, y }) => Number(x - y > 0),
        split: ({ x, y, r }) => (r < 14 ? 0 : 1 + Number(x > 0) + 2 * Number(y > 0)),
        pulse: ({ x, y }) => (abs(x) + 1.4 * abs(y) < 25 ? 0 : 1 + Number(x > 0)),
    };

    const pieces = partsOf(
        pixels,
        split[stroke] ?? (({ x, y }) => Math.floor(((atan2(y, x) + PI) * 4) / PI) % 8),
    );
    const halo = ctx();
    halo.drawImage(original, 0, 0);
    halo.globalCompositeOperation = 'source-in';
    halo.fillStyle = 'white';
    halo.fillRect(0, 0, 128, 128);
    const white = { ...center, image: halo.canvas };
    return ([back, body, front], i) => {
        const a = clamp((i + 0.4) / (peak + 0.4));
        const q = clamp((i - peak - hold) / (count - 1 - peak - hold)),
            e = out(q);
        const s = out(a),
            strength = fade(q),
            blink = clamp(1 - 4 * q);

        // Make the attack meet its pivot, hold for the hit, and transfer
        // its momentum to the separate fragments on release.
        if (stroke === 'one-two') {
            const t = clamp((i + 0.5) / (spec.early + 0.5)),
                u = clamp((i - spec.early) / (peak - spec.early));
            const v = out(clamp((i - peak + 3) / 3));
            draw(
                back,
                pieces[0],
                12 * (1 - t) - 7 * e,
                -10 * (1 - t) + 4 * e,
                t * (1 - 0.28 * u - 0.68 * e),
                t * (1 - 0.28 * u - 0.68 * e),
                -0.24 * e,
                (1 - 0.32 * u) * fade(q * 1.5),
            );
            draw(
                body,
                pieces[1],
                -18 * (1 - v) + 8 * e,
                15 * (1 - v) - 5 * e,
                v * (1 - 0.82 * e),
                v * (1 - 0.82 * e),
                0.3 * e,
                strength,
            );
            if (v === 1) draw(front, pieces[1], 0, 0, 1 + 0.14 * e, 1 + 0.14 * e, 0, 0.48 * blink);
            return;
        }
        if (stroke === 'split' || stroke === 'parry') {
            const fan = stroke === 'parry';
            pieces.forEach((p, k) => {
                const x = p.x + (fan ? 40 : 0),
                    y = p.y - (fan ? 43 : 0);
                const sign = k % 2 ? -1 : 1;
                const expand = fan ? 0.18 : 0.58;
                const t = (s - 1) * 0.79 + expand * e;
                const size = (0.25 + 0.75 * s) * (1 - 0.83 * q);
                if (!fan && k === 0) draw(body, p, 0, 0, s * blink);
                else
                    draw(
                        k % 2 ? front : back,
                        p,
                        x * t + sign * 3 * q,
                        y * t + (fan ? 5 : 17) * q * q,
                        size,
                        size,
                        sign * e * (fan ? 0.23 : 1.63),
                        strength,
                    );
            });
            if (fan) draw(body, white, 0, 0, 1, 1, 0, 0.42 * blink * s ** 8);
            return;
        }
        if (stroke === 'repel' || stroke === 'pulse') {
            const ring = stroke === 'repel';
            draw(body, pieces[0], 0, 0, s * blink, s * blink, ring ? 0.8 * e : 0);
            const scale = s * (1 + (ring ? 0.29 : 0.07) * e);
            for (let k = 1; k < pieces.length; k++) {
                draw(
                    back,
                    pieces[k],
                    ring ? 0 : (k === 1 ? -4 : 4) * e,
                    0,
                    scale,
                    ring ? scale : s * (1 - 0.84 * e),
                    ring ? 0.76 * e : 0,
                    (1 - 0.58 * q) * strength,
                );
            }
            draw(front, white, 0, 0, 1, 1, 0, 0.33 * s ** 9 * blink);
            return;
        }
        if (stroke === 'drive') {
            draw(
                back,
                pieces[1],
                -7 * (1 - s) + 42 * e,
                0,
                0.86 + 0.14 * s - 0.48 * e,
                s * (1 - 0.91 * e),
                0,
                fade(q * 1.25),
            );
            draw(
                body,
                pieces[0],
                -47 * (1 - s) + 14 * e,
                0,
                s * (1 - 0.61 * e),
                s * (1 - 0.86 * e),
                0,
                strength,
            );
        } else if (stroke === 'hammer' || stroke === 'uppercut') {
            const up = stroke === 'uppercut',
                cy = up ? 39 : 27,
                direction = up ? -1 : 1;
            const sx = s * (1 + (up ? -0.77 : 0.17) * e),
                sy = (0.36 + 0.64 * s) * (1 - (up ? 0.64 : 0.93) * e);
            if (q === 0) {
                draw(body, center, 0, (1 - sy) * cy - 30 * (1 - s) * direction, sx, sy, 0, s);
            } else {
                const main = pieces[0];
                draw(body, main, 0, (1 - sy) * (cy - main.y) - (up ? 43 : 0) * e, sx, sy, 0, fade(1.3 * q));
                for (const k of [1, 2]) {
                    const sign = k === 1 ? -1 : 1;
                    draw(
                        back,
                        pieces[k],
                        sign * (up ? 21 : 25) * e,
                        (up ? -34 : -11) * e + 9 * q * q,
                        1 - 0.75 * q,
                        1 - 0.9 * q,
                        sign * 0.53 * e,
                        strength,
                    );
                }
            }
        } else {
            const big = stroke === 'crush';
            if (q === 0) draw(body, center, 0, 0, s, s, (1 - s) * -0.31);
            else {
                draw(body, center, 0, 0, 1 - 0.83 * e, 1 - 0.83 * e, 0.27 * e, clamp(1 - 2.5 * q));
                pieces.forEach((p, k) => {
                    const dist = hypot(p.x, p.y) || 1;
                    const fly = (big ? 30 : 34) * e;
                    const size = 1 - 0.92 * e;
                    draw(
                        back,
                        p,
                        (p.x / dist) * fly,
                        (p.y / dist) * fly,
                        size,
                        size,
                        (k % 2 ? 1 : -1) * q * 0.54,
                        strength,
                    );
                });
            }
        }
        draw(front, white, 0, 0, 1, 1, 0, 0.29 * blink * s ** 16);
    };
}

export function preparePaintedStrike(original, spec) {
    const source = original.getContext('2d').getImageData(0, 0, 128, 128).data;
    const pixels = [];
    for (let j = 0; j < source.length; j += 4) {
        if (!source[j + 3]) continue;
        const x = ((j / 4) % 128) - 64,
            y = Math.floor(j / 512) - 64;
        pixels.push({ j, x, y, r: hypot(x, y), color: source.subarray(j, j + 4) });
    }
    const animate = spec.row === 0 ? blade(spec, pixels) : impact(spec, pixels, original);
    return { spec, original, animate };
}
