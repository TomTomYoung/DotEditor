// All positions are relative to the centre of a 128px cell. The seeded
// particles have stable identities, so seeking and exporting give the same art.
import { makeCanvas, frame, track } from './motion.js';
const { sin, cos, PI, sqrt, floor, abs, max, min, pow } = Math,
    tau = 2 * PI;
const clamp = (x) => max(0, min(1, x));
const phase = (t, a, b) => clamp((t - a) / (b - a));
const ease = (x) => 1 - (1 - clamp(x)) ** 3;
const env = (t, a, b, c, d) => phase(t, a, b) * (1 - phase(t, c, d));
const mix = (a, b, t) => a + (b - a) * t;
const white = '#fffef1';
function rnd(i, j = 0) {
    let x = Math.imul(i + 983, 374761393) ^ Math.imul(j + 89, 668265263);
    x = Math.imul(x ^ (x >>> 13), 1274126177);
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
function local(g, x, y, angle, alpha, fn) {
    if (alpha <= 0) return;
    g.save();
    g.globalAlpha *= clamp(alpha);
    g.translate(x, y);
    g.rotate(angle);
    fn();
    g.restore();
}
function path(g, points, color, width = 0, alpha = 1) {
    if (!points.length || alpha <= 0) return;
    const a = g.globalAlpha;
    g.globalAlpha *= clamp(alpha);
    g.beginPath();
    g.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) g.lineTo(...points[i]);
    if (width) {
        g.strokeStyle = color;
        g.lineWidth = width;
        g.stroke();
    } else {
        g.fillStyle = color;
        g.fill();
    }
    g.globalAlpha = a;
}
function orb(g, x, y, r, color, alpha = 1, ry = r) {
    if (r <= 0 || ry <= 0 || alpha <= 0) return;
    const a = g.globalAlpha;
    g.globalAlpha *= clamp(alpha);
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, r, ry, 0, 0, tau);
    g.fill();
    g.globalAlpha = a;
}
function halo(g, x, y, r, color, amount = 1, ry = r) {
    if (r <= 0 || ry <= 0 || amount <= 0) return;
    local(g, x, y, 0, amount, () => {
        g.scale(1, ry / r);
        const c = g.createRadialGradient(0, 0, 0, 0, 0, r);
        c.addColorStop(0, color);
        c.addColorStop(0.35, color + '92');
        c.addColorStop(1, color + '00');
        g.fillStyle = c;
        g.fillRect(-r, -r, 2 * r, 2 * r);
    });
}
function ring(g, x, y, r, ry, color, width = 1, alpha = 1, from = 0, to = tau) {
    if (r <= 0 || ry <= 0 || alpha <= 0 || width <= 0) return;
    const a = g.globalAlpha;
    g.globalAlpha *= clamp(alpha);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.ellipse(x, y, r, ry, 0, from, to);
    g.stroke();
    g.globalAlpha = a;
}
function star(g, x, y, r, color, angle = 0, alpha = 1) {
    if (r <= 0.3) return;
    local(g, x, y, angle, alpha, () => {
        halo(g, 0, 0, r * 1.2, color, 0.66);
        for (const [s, c] of [
            [1, color],
            [0.72, white],
        ]) {
            path(
                g,
                [
                    [0, -r * s],
                    [r * 0.16 * s, -r * 0.15 * s],
                    [r * 0.8 * s, 0],
                    [r * 0.16 * s, r * 0.15 * s],
                    [0, r * s],
                    [-r * 0.16 * s, r * 0.15 * s],
                    [-r * 0.8 * s, 0],
                    [-r * 0.16 * s, -r * 0.15 * s],
                ],
                c,
            );
        }
    });
}
function facet(g, x, y, w, h, a, c, d, opacity = 1) {
    local(g, x, y, a, opacity, () => {
        path(
            g,
            [
                [0, -h],
                [w, 0],
                [0, h],
                [-w, 0],
            ],
            c,
        );
        path(
            g,
            [
                [0, -h],
                [w, 0],
                [0, h],
            ],
            d,
        );
        path(
            g,
            [
                [0, -h],
                [-w, 0],
                [0, h * 0.12],
            ],
            white,
            0,
            0.75,
        );
    });
}
function burst(g, x, y, u, r, count, colors, gravity = 0, flat = 1) {
    if (u <= 0 || u >= 1) return;
    for (let i = 0; i < count; i++) {
        const a = rnd(i, 4) * tau,
            d = (0.32 + 0.68 * rnd(i)) * r,
            life = clamp(u / (0.56 + 0.44 * rnd(i, 2)));
        const at = (t) => [
            x + d * cos(a) * (1 - (1 - t) ** 2),
            y + flat * d * sin(a) * (1 - (1 - t) ** 2) + gravity * t * t,
        ];
        const [xx, yy] = at(life),
            c = colors[i % colors.length];
        path(
            g,
            [at(max(0, life - 0.025 - rnd(i, 6) * 0.12)), [xx, yy]],
            c,
            0.6 + 1.6 * rnd(i, 1),
            1 - life ** 2,
        );
        if (i % 4 === 0) star(g, xx, yy, 4 * (1 - life), c, a);
    }
}
function streak(g, x, y, a, len, w, pal, amount = 1) {
    local(g, x, y, a, amount, () => {
        for (let i = 0; i < pal.length; i++) {
            let r = w * pow(0.48, i);
            path(
                g,
                [
                    [-len, 0],
                    [-0.2 * len, -r],
                    [len, 0],
                    [0.15 * len, r],
                ],
                pal[i],
            );
        }
    });
}
function prop(g, atlas, id, x, y, size, angle, alpha) {
    local(g, x, y, angle, alpha, () => {
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(atlas, (id % 2) * 192, floor(id / 2) * 192, 192, 192, -size / 2, -size / 2, size, size);
    });
}
const blue = ['#284cff', '#179bff', '#63edff', white];
const gold = ['#ff5611', '#ffa125', '#ffe85a', white];
const violet = ['#6121eb', '#ae55ff', '#ff9afd', white];
const mint = ['#09ac83', '#46ffc5', '#c7ff79', white];

// Sweep the head and tail independently. Three offset bands leave a hollow crescent.
function crescent([back, g, dust], t) {
    const u = phase(t, 0.04, 0.74),
        a = env(t, 0, 0.16, 0.52, 0.81);
    const start = -2.85 + 4.85 * phase(u, 0.35, 1) ** 1.55,
        end = -2.85 + 4.85 * ease(u * 1.54);
    local(g, -3, 3, -0.69, a, () => {
        for (let j = 0; j < 4; j++) {
            const outer = [],
                inner = [];
            for (let k = 0; k <= 55; k++) {
                const f = k / 55,
                    b = mix(start, end, f),
                    w = sin(f * PI) ** 0.75 * (1 + 0.32 * f);
                const point = (r) => [cos(b) * r, sin(b) * r * 0.63];
                outer.push(point(51 + (j === 0 ? 4 : 0) * w));
                inner.push(point(51 - [22, 16, 10, 4][j] * w));
            }
            path(g, outer.concat(inner.reverse()), blue[j]);
        }
        for (let j = 0; j < 3; j++)
            ring(
                g,
                0,
                0,
                56 - j * 10,
                35 - j * 6,
                blue[2],
                1 - j * 0.22,
                0.86,
                start + j * 0.23,
                max(start + j * 0.23, end - 0.3 * j),
            );
        star(g, 51 * cos(end), 32 * sin(end), 13, '#33cfff', end);
    });
    halo(back, 0, 0, 54, '#0877ff', a * 0.55);
    const hit = env(t, 0.17, 0.24, 0.29, 0.56);
    streak(dust, 1, 1, -0.66, 62, 4, blue, hit);
    star(dust, 1, 1, 23 * hit, '#87faff', 0.28);
    burst(dust, 2, 2, phase(t, 0.2, 0.93), 60, 33, blue, 8, 0.85);
}
function cross([b, g, d], t) {
    const red = ['#970538', '#ff185c', '#ff9f51', white];
    for (let j = 0; j < 2; j++) {
        const u = phase(t, 0.03 + j * 0.21, 0.62 + j * 0.21),
            a = env(u, 0, 0.2, 0.39, 1);
        local(g, 0, 0, j ? 0.77 : -0.77, a, () => {
            const x = -64 + 128 * ease(u * 2.6);
            for (let k = 0; k < 13; k++) {
                const y = (rnd(k, j) - 0.5) * 25;
                path(
                    g,
                    [
                        [x - 110 * rnd(k, 5), y],
                        [x, y * 0.32],
                    ],
                    red[k % 3],
                    rnd(k, 7) * 2,
                    0.7,
                );
            }
            streak(g, min(0, x), 0, 0, min(68, x + 64), 10 * (1 - u * u), red);
            star(g, x, 0, 13, '#ff3341', 0.5);
        });
    }
    const a = env(t, 0.23, 0.31, 0.39, 0.8);
    halo(b, 0, 0, 52, '#ec002d', a);
    for (let i = 0; i < 11; i++) streak(d, 0, 0, i * 2.4, 36 * rnd(i) * a, 2 * a, red);
    ring(b, 0, 0, 50 * ease(phase(t, 0.31, 0.72)), 44 * ease(phase(t, 0.31, 0.72)), '#ff435a', 2 * a, a);
    star(d, 0, 0, 26 * a, '#ffce89', 0.12);
    burst(d, 0, 0, phase(t, 0.29, 0.96), 61, 53, red, 15);
}
function lightning([b, g, d], t, i) {
    const u = phase(t, 0.09, 0.27),
        a = env(t, 0.04, 0.2, 0.39, 0.76);
    const flicker = i === 8 || i === 12 ? 0.52 : 1;
    const seed = floor(i / 3);
    const pts = [[8, -57]];
    for (let k = 1; k < 10; k++)
        pts.push([sin(k * 2.1 + seed) * 7 + (rnd(k, seed + 18) - 0.5) * 25, -57 + k * 9.2]);
    pts.push([0, 35]);
    const drawBolt = (list, w) => {
        for (const [sz, c, opacity] of [
            [9, '#6035ff', 0.36],
            [4.8, '#996bff', 0.9],
            [2.45, '#ffed67', 1],
            [1.15, white, 1],
        ])
            path(g, list, c, w * sz, opacity * a * flicker);
    };
    for (let k = 1; k < 10 * u; k += 2) {
        const branch = [pts[k]],
            dir = k % 4 === 1 ? 1 : -1;
        for (let n = 1; n < 6; n++)
            branch.push([pts[k][0] + dir * (n * 6 + rnd(n, k) * 9), pts[k][1] + n * 5 + rnd(n, seed) * 10]);
        drawBolt(branch, 0.38);
    }
    drawBolt(pts.slice(0, 1 + Math.ceil(10 * u)), 1.35);
    halo(b, 0, -9, 34, '#6422ff', a, 56);
    halo(b, 0, 33, 46, '#ffc33b', a, 13);
    const h = env(t, 0.22, 0.27, 0.37, 0.73);
    star(d, 0, 34, h * 27, '#ffd400', 0.02);
    streak(d, 0, 35, 0, 53, 6, gold, h);
    const r = ease(phase(t, 0.22, 0.89)) * 53;
    ring(b, 0, 35, r, r * 0.22, '#fbb7ff', 2 * (1 - t), h);
    burst(d, 0, 32, phase(t, 0.21, 0.96), 61, 45, gold, 8, 0.6);
}
function ice([b, g, d], t) {
    const f = env(t, 0.07, 0.21, 0.62, 0.86);
    halo(b, 0, 23, 53, '#008fff', f, 22);
    for (let i = 0; i < 4; i++) ring(b, 0, 36, 45 - i * 5, 13 - i * 1.5, blue[i], 1, f);
    const pillars = [
        [-27, -0.5, 43, 8],
        [28, 0.46, 48, 10],
        [-16, -0.24, 65, 11],
        [14, 0.3, 69, 10],
        [0, 0, 88, 14],
    ];
    pillars.forEach(([x, angle, h, w], j) => {
        const k = ease(phase(t, 0.04 + j * 0.05, 0.31 + j * 0.05)),
            s = phase(t, 0.56 + j * 0.02, 0.8 + j * 0.02);
        local(g, x, 36, angle, 1 - s, () => {
            const len = h * k * (1 - 0.3 * s);
            if (len <= 2) return;
            g.scale(k, k);
            const peak = [0, -len],
                l = [-w, -len * 0.72],
                r = [w, -len * 0.66],
                m = [w * 0.28, -len * 0.54],
                foot = [0, 3];
            path(g, [l, peak, r, [w * 0.75, -2], foot, [-w * 0.6, -2]], '#2aa6fb');
            path(g, [l, m, foot, [-w * 0.6, -2]], '#2960d9');
            path(g, [m, peak, r, [w * 0.75, -2], foot], '#5edfff');
            path(g, [peak, l, m], '#c0fcff');
            path(g, [r, m, peak], white);
            path(g, [m, [w * 0.75, -2], foot], '#2396ff');
            path(g, [l, peak, r, [w * 0.75, -2]], white, 1.2);
            path(g, [l, m, foot], '#bbfaff', 1);
            if (t > 0.48)
                path(g, [l, [4, -len * 0.48], [-4, -len * 0.35], [w * 0.72, -len * 0.26]], white, 1.2);
            star(g, 0, -len, 4 + 3 * sin(j + 25 * t), '#c4fcff');
        });
    });
    const u = phase(t, 0.54, 0.98);
    for (let i = 0; i < 49; i++) {
        const x = (rnd(i) - 0.5) * (42 + 69 * ease(u)),
            y = 22 - rnd(i, 2) * 56 - 36 * u + 57 * u * u;
        if (i < 20 && t < 0.6) star(d, x, y, 5 * rnd(i, 7) * f, '#7effff', 0.2 + t);
        if (u > 0)
            facet(
                d,
                x,
                y,
                (1 + 3 * rnd(i)) * (1 - u),
                8 * (1 - u),
                u * 8 + i,
                '#98faff',
                '#3661e5',
                1 - u * u,
            );
    }
}
// Advected noise controls the temperature bands in a rising flame.
function noise(x, y) {
    const i = floor(x),
        j = floor(y),
        a = x - i,
        b = y - j;
    return mix(mix(rnd(i, j), rnd(i + 1, j), a), mix(rnd(i, j + 1), rnd(i + 1, j + 1), a), b);
}
function fire([b, g, d], t) {
    const a = env(t, 0, 0.17, 0.5, 0.98),
        height = 86 * ease(phase(t, 0, 0.47)),
        y0 = 44 - 52 * phase(t, 0.65, 1);
    halo(b, 0, -1, 52, '#ff3406', a * 0.7, 58);
    const pal = ['#ba183b', '#ff3810', '#ff7210', '#ffb41b', '#fff65f', '#fffcd9'];
    const pixels = g.createImageData(128, 128);
    const colors = pal.map((c) => parseInt(c.slice(1), 16));
    for (let y = 0; y < 128; y++)
        for (let x = 0; x < 128; x++) {
            const z = (y0 + 64 - y) / max(1, height),
                r = x - 64;
            if (z < -0.08 || z > 1.2) continue;
            const nx = (r + sin(z * 10 - t * 20) * z * 11) / 10,
                ny = z * 4 - t * 8;
            const heat =
                1.3 -
                z * 0.78 -
                abs(nx) * (0.35 + 0.08 * z) -
                pow(abs(r) / 39, 4) * 0.75 +
                (noise(nx * 0.72, ny) - 0.5) * 1.09 +
                (noise(nx * 2, ny * 2) - 0.5) * 0.42 +
                (noise(nx * 4, ny * 5) - 0.5) * 0.22;
            if (heat < 0.08) continue;
            const offset = (x + y * 128) * 4,
                c = colors[min(5, floor(heat * 5.3))];
            pixels.data[offset] = c >> 16;
            pixels.data[offset + 1] = (c >> 8) & 255;
            pixels.data[offset + 2] = c & 255;
            pixels.data[offset + 3] =
                255 * a * clamp((1.2 - z) * 6) * clamp((z + 0.08 - abs(r) * 0.003) * 12) * clamp(heat * 5);
        }
    g.putImageData(pixels, 0, 0);
    halo(d, 0, y0 - 3, 46, '#ff9a16', a, 10);
    for (let i = 0; i < 63; i++) {
        const u = (t * 1.58 + rnd(i)) % 1,
            x = sin(i * 7 + u * 3) * (0.3 + rnd(i, 2)) * (18 + u * 25);
        streak(
            d,
            x,
            42 - 99 * u,
            -1.5 + 0.25 * sin(i),
            rnd(i) * 5 + 1,
            rnd(i, 3) * 1.4 + 0.55,
            gold,
            a * sin(u * PI),
        );
    }
}
function water([b, g, d], t) {
    const u = phase(t, 0.06, 0.89),
        v = sin(PI * u) ** 0.8,
        f = env(t, 0, 0.12, 0.71, 0.99);
    for (let i = 0; i < 4; i++) {
        const r = phase(t, i * 0.1, 0.81 + i * 0.06) * 56;
        ring(b, 0, 27, r, r * 0.32, blue[i], 1.5, f * (1 - r / 58));
    }
    halo(b, 0, 18, 54, '#028dff', f, 33);
    for (let j = 0; j < 2; j++) {
        const edge = [],
            bottom = [];
        for (let k = 0; k <= 70; k++) {
            const a = PI * (j + k / 70),
                r = 14 + 34 * ease(u);
            const h = (25 + 22 * pow(0.5 + 0.5 * cos(7 * a + 0.8), 4) + sin(3 * a) * 7) * v;
            edge.push([cos(a) * r, 25 + sin(a) * r * 0.29 - h]);
            bottom.push([cos(a) * r * 0.71, 28 + sin(a) * r * 0.21]);
        }
        path(g, edge.concat(bottom.reverse()), j ? '#156ada' : '#2fcfff', 0, f * 0.85);
        path(g, edge, '#0dafff', 6, f);
        path(g, edge, '#77faff', 3.1, f);
        path(g, edge, white, 1, f);
        for (let k = 1; k < 69; k += 4) path(g, [edge[k], bottom[70 - k]], '#a2faff', 1, 0.48 * f);
    }
    for (let i = 0; i < 43; i++) {
        const w = phase(t, 0.04 + rnd(i, 9) * 0.25, 0.78 + rnd(i, 11) * 0.21);
        const x = (rnd(i) - 0.5) * (26 + 86 * ease(w)),
            y = 26 - (28 + 54 * rnd(i, 8)) * 4 * w * (1 - w);
        const r = (1.1 + 2.7 * rnd(i, 1)) * sin(w * PI);
        local(d, x, y, -0.1 + x * 0.02, 1, () => {
            orb(d, 0, 0, r, '#1182ff', 1, r * 1.5);
            orb(d, 0, -r * 0.3, 0.73 * r, '#54f3ff', 1, r);
            orb(d, -0.15 * r, -r * 0.7, r * 0.48, white);
        });
    }
}
function wind([b, g, d], t) {
    const f = env(t, 0, 0.23, 0.68, 0.985);
    halo(b, 0, -4, 42, '#18b893', f * 0.54, 54);
    for (let j = 0; j < 10; j++) {
        const edge = [],
            lower = [];
        for (let k = 0; k <= 42; k++) {
            const n = k / 42,
                v = (j + n * 1.45) / 11.5,
                ang = 18 * t + v * 23 + j * 0.38;
            const r = (8 + 42 * v) * (0.55 + 0.45 * f),
                x = sin(7 * v - 8 * t) * 7 + r * cos(ang),
                y = 42 - 82 * v + sin(ang) * r * 0.31;
            edge.push([x, y]);
            lower.push([x, y + (3 + j * 0.42) * sin(n * PI)]);
        }
        path(g, edge.concat(lower.reverse()), j % 2 ? '#3bdec9' : '#94fa81', 0, 0.8 * f);
        path(g, edge, j % 2 ? white : '#c1ffae', 1.3, f);
    }
    for (let i = 0; i < 36; i++) {
        const u = (rnd(i) + 1.12 * t) % 1,
            ang = i + u * 13,
            x = (18 + u * 38) * cos(ang),
            y = 50 - u * 92 + 8 * sin(ang);
        local(d, x, y, ang + 1, f * sin(u * PI), () => {
            const h = 2 + 4 * rnd(i, 2);
            path(
                d,
                [
                    [-h, 0],
                    [0, -h * 0.52],
                    [h, 0],
                    [0, h * 0.35],
                ],
                i % 3 ? '#7fee3b' : '#f8e85b',
            );
            path(
                d,
                [
                    [-h, 0],
                    [0, -h * 0.52],
                    [h, 0],
                ],
                '#e3ffd1',
            );
        });
    }
}
function meteor([b, g, d, blast], t, i, assets) {
    const u = phase(t, 0, 0.5),
        a = env(t, 0, 0.09, 0.46, 0.54);
    const point = (p) => [-36 + 48 * p, -36 + 63 * p * p];
    const [x, y] = point(u);
    for (let k = 28; k >= 0; k--) {
        const v = k / 28,
            [xx, yy] = point(max(0, u - v * 0.55));
        const r = 18 * (1 - v * 0.86),
            dx = sin(k + 18 * t) * r * 0.6;
        halo(b, xx, yy, r * 1.8, '#ff3300', a * 0.52);
        orb(b, xx + dx, yy, r, gold[floor(2.4 * (1 - v))], a * (1 - v * 0.72));
        if (k % 2 === 0) streak(d, xx + sin(k) * 23, yy + cos(k) * 17, 0.97, 7, 1.8, gold, a);
    }
    prop(g, assets.icons, 2, x, y, 47, t * 6.3, a);
    const j = i - 10;
    if (j >= 0 && j < 15) {
        local(blast, 7, 14, 0, env(t, 0.4, 0.48, 0.82, 1), () => {
            blast.imageSmoothingEnabled = false;
            blast.drawImage(assets.burst, (j % 5) * 128, floor(j / 5) * 128, 128, 128, -50, -50, 100, 100);
        });
    }
    burst(d, 7, 26, phase(t, 0.46, 1), 57, 47, gold, 9, 0.71);
    const r = phase(t, 0.44, 0.82) * 55;
    ring(d, 6, 32, r, r * 0.26, '#ffce66', 2, 1 - r / 55);
}
function seal(g, x, y, r, tilt, a, color, alpha, points = 6) {
    local(g, x, y, 0, alpha, () => {
        g.scale(1, tilt);
        g.rotate(a);
        const pos = (k, m) => [cos(k) * m, sin(k) * m];
        for (const s of [1, 0.94, 0.75]) ring(g, 0, 0, r * s, r * s, color, 1.2);
        for (let j = 0; j < points * 4; j++) {
            local(g, ...pos((j * PI) / (points * 2), r * 0.845), (j * PI) / (points * 2), 1, () => {
                if (j % 2)
                    path(
                        g,
                        [
                            [-2, -2],
                            [2, 0],
                            [-2, 2],
                        ],
                        color,
                        1.2,
                    );
                else {
                    path(
                        g,
                        [
                            [-3, 0],
                            [3, 0],
                        ],
                        white,
                        1.6,
                    );
                    path(
                        g,
                        [
                            [0, -2],
                            [0, 2],
                        ],
                        color,
                        1,
                    );
                }
            });
        }
        for (let n = 0; n < points; n++) {
            const angle = (tau * n) / points;
            path(g, [pos(angle, 0.73 * r), pos(angle + (tau * 2) / points, 0.73 * r)], color, 1.15);
            orb(g, ...pos(angle, 0.74 * r), 1.9, white);
        }
    });
}
function heal([b, g, d], t) {
    const f = env(t, 0, 0.22, 0.67, 1);
    seal(b, 0, 33, 43, 0.31, 2 * t, '#6fffaa', f);
    halo(b, 0, 8, 35, '#00e77d', f, 49);
    for (let j = 0; j < 14; j++) {
        const x = cos(j * 2.3) * 31,
            h = (20 + 67 * rnd(j)) * f;
        streak(b, x, 33 - h / 2, PI / 2, h / 2, 1.4, mint, f * (0.5 + 0.5 * sin(j + t * 10)));
    }
    for (let k = 0; k < 2; k++) {
        const edge = [],
            inside = [];
        for (let i = 0; i <= 60; i++) {
            const s = i / 60,
                y = 35 - 79 * s,
                q = k * PI + s * 6 + 8 * t,
                r = 31 + 6 * sin(4 * s);
            edge.push([r * sin(q), y + cos(q) * 6]);
            inside.push([(r - 4) * sin(q), y + cos(q) * 6 + 4 * sin(s * PI)]);
        }
        path(g, edge.concat(inside.reverse()), k ? '#4fffc8' : '#a4fa40', 0, 0.75 * f);
        path(g, edge, '#ddffbe', 1.2, f);
    }
    for (let i = 0; i < 19; i++) {
        const u = (t * 1.2 + rnd(i, 3)) % 1,
            x = 42 * sin(7 * i + u * 0.9),
            y = 40 - 87 * u;
        star(d, x, y, 6 * sin(u * PI) * f, '#d0ff65', 0.12);
    }
    for (let i = 0; i < 5; i++) {
        const u = phase(t, 0.04 + i * 0.087, 0.72 + i * 0.067),
            x = [0, 23, -24, 11, -10][i],
            y = 27 - 64 * u;
        local(d, x, y, 0, sin(PI * u), () => {
            const r = (i ? 6.2 : 12) * sin(PI * u) ** 0.48;
            halo(d, 0, 0, r * 2.4, '#26ef8a');
            for (const [w, c] of [
                [r + 1.3, '#07d471'],
                [r, '#a6ff99'],
                [r * 0.78, white],
            ]) {
                d.fillStyle = c;
                d.fillRect(-w / 3, -w, (2 * w) / 3, w * 2);
                d.fillRect(-w, -w / 3, w * 2, (w * 2) / 3);
            }
        });
    }
}
function shield([b, g, d], t) {
    const f = env(t, 0, 0.23, 0.74, 1),
        r = (0.32 + 0.68 * ease(t * 4)) * 46;
    halo(b, 0, 1, 60, '#0879fe', 0.66 * f);
    orb(b, 0, 0, r, '#153586', 0.4 * f);
    const strike = phase(t, 0.33, 0.88);
    // Map the hex lattice from the tangent plane onto the sphere.
    for (let y = -3; y <= 3; y++)
        for (let x = -3; x <= 3; x++) {
            const xx = x * 16 + (y % 2) * 8,
                yy = y * 13.87,
                h = Math.hypot(xx, yy);
            if (h > 52) continue;
            const verts = [];
            for (let n = 0; n <= 6; n++) {
                const a = (tau * n) / 6 + PI / 6,
                    x0 = xx + cos(a) * 9.25,
                    y0 = yy + sin(a) * 9.25;
                const dist = Math.max(0.0001, Math.hypot(x0, y0));
                const scale = (r * sin(dist / 42)) / dist;
                verts.push([x0 * scale, y0 * scale]);
            }
            const wave = clamp(1 - abs(Math.hypot(xx + 16, yy + 14) - strike * 90) / 16);
            const m = env(t, h / 400, 0.13 + h / 400, 0.72 + h / 370, 0.86 + h / 400);
            path(g, verts, wave > 0.45 ? '#adffff' : '#267aff', 0, m * (0.17 + wave * 0.68));
            path(g, verts, '#4feaff', 1 + 1.5 * wave, m * 0.84);
        }
    for (const [s, color, w] of [
        [1.02, '#416bff', 3],
        [1, '#a0fbff', 2],
        [0.95, '#46dcff', 1],
    ]) {
        ring(g, 0, 0, r * s, r * s, color, w, f);
    }
    ring(d, 0, 0, r - 3, r - 3, white, 2.2, f, 3.54 + t, 4.42 + t);
    const a = env(t, 0.25, 0.36, 0.4, 0.62);
    streak(d, -32, -32, 0.79, 34, 5, blue, a);
    star(d, -15, -13, 22 * a, '#aaeaff', 0.3);
    burst(d, -15, -13, phase(t, 0.34, 0.85), 42, 25, blue, 5);
}
function poison([b, g, d], t, i, assets) {
    const f = env(t, 0, 0.2, 0.64, 1);
    for (let k = 0; k < 26; k++) {
        const u = (rnd(k) + t * 0.87) % 1,
            x = sin(u * 6 + k * 13) * (12 + 29 * rnd(k, 2)),
            y = 32 - 67 * u;
        const r = (9 + 11 * rnd(k, 3)) * sin(u * PI);
        halo(b, x, y, r * 1.6, k % 2 ? '#aa25ff' : '#52078d', f * 0.85);
    }
    const u = phase(t, 0.08, 0.85);
    const y = 26 - 38 * ease(u * 2.3) + 4 * sin(t * 10);
    prop(
        g,
        assets.icons,
        1,
        0,
        y,
        71 * (0.5 + 0.5 * ease(u * 3)),
        0.06 * sin(8 * t),
        env(t, 0.06, 0.26, 0.64, 0.87),
    );
    for (let k = 0; k < 21; k++) {
        const s = (t * 1.36 + rnd(k, 9)) % 1,
            x = (k % 2 ? 1 : -1) * (23 + 23 * rnd(k) + sin(k * 16 + s * 3) * 6),
            yy = 43 - 91 * s;
        const r = (2 + 6 * rnd(k, 11)) * sin(s * PI) ** 0.4;
        const c = k % 3 ? '#b160ff' : '#9dff38';
        orb(d, x, yy, r, c, 0.24 * f);
        ring(d, x, yy, r, r, c, 1.1, f);
        orb(d, x - r * 0.32, yy - r * 0.42, r * 0.22, white, f);
    }
    ring(b, 0, 33, 35, 8, '#73fa3e', 1.2, f);
    for (let k = 0; k < 9; k++)
        orb(d, cos(k * 7) * 28, 32 + sin(k) * 5, (1 + sin(k + t * 20)) * 2, '#b4ff44', f);
}
function rebirth([b, g, d], t, i, assets) {
    const a = env(t, 0.03, 0.22, 0.68, 1),
        h = phase(t, 0.36, 0.9);
    halo(b, 0, 14, 39, '#ffbf2a', a, 52);
    for (let j = 0; j < 17; j++) {
        const x = (rnd(j, 5) - 0.5) * 85,
            y = 28 - (20 + 54 * rnd(j, 4)) * h;
        streak(b, x, y, PI / 2, 30 * a, rnd(j) * 3, gold, a * 0.74);
    }
    for (let k = 0; k < 3; k++) {
        const u = phase(t, 0.21 + k * 0.08, 0.76 + k * 0.08);
        ring(b, 0, 37 - 21 * u, 45 * ease(u), 9 * ease(u), '#ffe78a', 1.6, sin(u * PI));
    }
    for (let j of [-1, 1]) {
        for (let n = 0; n < 7; n++) {
            const u = phase(t, 0.31 + n * 0.021, 0.69 + n * 0.023),
                ang = (0.32 + 0.117 * n) * u;
            const x = j * (9 + (1 - n * 0.095) * 31 * ease(u)),
                y = 20 - (36 - n * 5) * ease(u) - 11 * sin(ang);
            local(g, x, y, 0, sin(PI * u) * 0.86, () => {
                g.scale(j, 1);
                prop(g, assets.icons, 3, 0, 0, 39 - n * 2, 0.18 * n - 0.51, 1);
            });
        }
    }
    const x = -11 * sin(7 * t),
        y = -44 + 79 * phase(t, 0, 0.55) - 62 * ease(phase(t, 0.56, 1));
    prop(d, assets.icons, 3, x, y, 48 + 9 * cos(6 * t), -0.5 + 0.64 * sin(11 * t), a);
    star(d, 0, 24, 27 * env(t, 0.43, 0.54, 0.59, 0.76), '#fffcb9');
    for (let k = 0; k < 28; k++) {
        const u = (rnd(k, 5) + t) % 1;
        star(
            d,
            sin(k * 21 + u * 2) * 44,
            45 - u * 95,
            (3 + rnd(k, 6) * 4) * sin(PI * u) * a,
            '#fff5a3',
            0.05,
        );
    }
}
function sword([b, g, d], t, i, assets) {
    const f = env(t, 0.01, 0.15, 0.76, 0.99),
        descent = phase(t, 0.2, 0.42) ** 2;
    const y = -18 + 19 * descent;
    halo(b, 0, -5, 43, '#ffaf13', f, 57);
    seal(b, 0, 40, 48, 0.28, t * 2, '#ffd644', env(t, 0.23, 0.42, 0.74, 0.98));
    for (let j = 0; j < 9; j++) {
        const x = 24 * sin(j * 4),
            h = env(t, 0.18 + rnd(j) * 0.18, 0.47, 0.51 + rnd(j) * 0.1, 0.91);
        streak(b, x, -3, PI / 2, 53, 1.8, gold, h * 0.85);
    }
    prop(g, assets.icons, 0, 0, y, 78 + 7 * descent, 0, f);
    star(d, 0, y - 15, 9 + 3 * sin(20 * t), '#5be9ff', 0.4, f);
    const hit = env(t, 0.37, 0.43, 0.49, 0.74);
    star(d, 0, 37, 28 * hit, '#ffdf33', 0.2);
    streak(d, 0, 39, 0, 57, 8, gold, hit);
    for (let k = 0; k < 44; k++) {
        const u = phase(t, 0.39, 0.77 + 0.21 * rnd(k)),
            x = (rnd(k, 2) - 0.5) * 110 * ease(u),
            yy = 39 - 4 * u * (1 - u) * rnd(k, 9) * 80;
        streak(d, x, yy, 1.58 + x / 110, 7 * (1 - u), 1.6, gold, sin(PI * u));
    }
}
function blossom([b, g, d], t) {
    const f = env(t, 0, 0.21, 0.64, 1);
    halo(b, 0, 0, 49, '#fc4998', 0.55 * f);
    for (let k = 0; k < 3; k++)
        local(b, 0, 0, -0.56 + k * 0.24, f, () => {
            const a = k * 2 + t * 5;
            ring(b, 0, 0, 52 - k * 4, 24 + k * 6, '#fe5f9d', 2, 0.8, a, a + PI * 1.4);
            ring(b, 0, 0, 54 - k * 4, 26 + k * 6, '#ffd7ef', 1, 0.96, a, a + PI * 0.95);
        });
    function petal(c, x, y, r, a, color, opacity = 1, fold = 1) {
        local(c, x, y, a, opacity, () => {
            c.scale(r * fold, r);
            path(
                c,
                [
                    [0, 0],
                    [-0.4, -0.45],
                    [-0.37, -0.86],
                    [-0.16, -1],
                    [0, -0.83],
                    [0.18, -1],
                    [0.39, -0.8],
                    [0.38, -0.48],
                ],
                color,
            );
            path(
                c,
                [
                    [0, 0],
                    [0.06, -0.68],
                    [0.18, -1],
                    [0.39, -0.8],
                    [0.38, -0.48],
                ],
                '#ffcde5',
                0,
                0.9,
            );
            path(
                c,
                [
                    [0, 0],
                    [-0.25, -0.37],
                    [0, -0.68],
                    [0.06, -0.34],
                ],
                '#fff6cd',
                0,
                0.82,
            );
        });
    }
    const s = env(t, 0.13, 0.35, 0.52, 0.75);
    for (let i = 0; i < 5; i++) petal(g, 0, 0, (21 + 11 * s) * s, t * 2 + (i * tau) / 5, '#ff79ae', s);
    for (let i = 0; i < 40; i++) {
        const v = phase(t, 0.28 + 0.14 * rnd(i), 0.83 + 0.17 * rnd(i)),
            a = i * 2.4 + v * 2 + 3 * t;
        const dist = 52 * (1 - ease(t * 3.1)) + 14 + 37 * ease(v);
        const x = cos(a) * dist,
            y = sin(a) * dist * 0.84 - x * 0.28;
        const alpha = env(t, 0, 0.19, 0.75, 0.995);
        petal(i % 3 ? b : d, x, y, 5 + 9 * rnd(i, 6), a + 9 * t, '#ff5494', alpha, sin(11 * t + i));
        if (i % 3 === 0) star(d, x, y, 4 * alpha, '#fcbbf3', a);
    }
    star(d, 0, 0, 13 * s, '#fff6ba', t);
}
function gate([b, g, d], t) {
    const a = env(t, 0.01, 0.25, 0.78, 1),
        r = 54 * ease(phase(t, 0, 0.32)) * (1 - phase(t, 0.77, 1) ** 2);
    halo(b, 0, 0, 57, '#039cad', a * 0.51);
    orb(b, 0, 0, r * 0.72, '#052650', a * 0.81);
    seal(g, 0, 0, r, 1, t * 1.33, '#4bfffa', a);
    seal(g, 0, 0, r * 0.68, 1, -2.1 * t, '#ffc755', a, 8);
    for (let k = 0; k < 8; k++) {
        const h = t * 1.33 + (k * PI) / 4,
            x = cos(h) * r * 0.93,
            y = sin(h) * r * 0.93;
        facet(d, x, y, 3, 6, h + PI / 2, '#fff685', '#ff801e', a);
    }
    for (let k = 0; k < 40; k++) {
        const u = (t * 1.5 + rnd(k)) % 1,
            v = k * 11.74 + 4 * t + u;
        const r0 = 33 * (1 - u);
        orb(b, r0 * cos(v), r0 * sin(v), 0.7 + 0.9 * rnd(k, 9), '#a7fbff', sin(u * PI) * a);
    }
    const q = env(t, 0.13, 0.39, 0.64, 0.93);
    halo(d, 0, 0, 17 * q, '#68fff6', q, 49);
    streak(d, 0, 0, PI / 2, 58 * q, 4, blue, q);
    star(d, 0, 0, 19 * q, '#b6ffff', t * PI);
}
function voidStar([b, g, d], t) {
    const f = env(t, 0, 0.25, 0.68, 1),
        size = 15 * f;
    halo(b, 0, 0, 58, '#6320d9', f * 0.8);
    for (let n = 0; n < 63; n++) {
        const u = (t * 1.5 + rnd(n)) % 1,
            r = 55 - 43 * u,
            a = n * 2 + 2 * t + u ** 3 * 3;
        const pts = [];
        for (let i = 0; i < 8; i++) {
            const az = a - 0.05 * i * u,
                r0 = r + i * 0.5;
            pts.push([r0 * cos(az), r0 * sin(az) * 0.89]);
        }
        path(b, pts, violet[n % 4], 0.4 + 0.86 * rnd(n, 8), sin(u * PI) * f);
    }
    for (let j = 0; j < 9; j++) {
        const a = 9 * t + j * 2.4,
            r = size * (1 + j * 0.075);
        ring(b, 0, 0, r, r, violet[j % 4], 1.6, f, a, a + 4.2);
    }
    halo(g, 0, 0, 30 * f, '#fa79ff', f);
    orb(g, 0, 0, size, '#080015');
    ring(g, 0, 0, size, size, '#ffd1ff', 1.6, f);
    local(d, 0, 0, -0.38 + 0.16 * sin(6 * t), f, () => {
        for (let k = 0; k < 14; k++) {
            const r = (26 + 1.98 * k) * f,
                a = (t * (6 - k * 0.2) + k * 2.4) % tau;
            ring(d, 0, 0, r, r * 0.26, violet[k % 4], 1.3, 0.8, a, a + 1.95);
            ring(d, 0, 0, r, r * 0.26, k % 2 ? '#c055ff' : '#ff92ce', 1.5, 0.42, 0, PI);
        }
        star(d, 39 * f, 0, 9 * f, '#ff9fe0', t);
    });
    const last = env(t, 0.75, 0.86, 0.88, 1);
    streak(d, 0, 0, 0, 55 * last, 4, violet, last);
    star(d, 0, 0, 18 * last, '#ffefff', 0.15);
}
export const spells = [
    ['moon', '蒼月斬', '青い残光', '三日月の刃', '斬撃の火花', crescent, 8],
    ['cross', '紅蓮十字', '衝撃波', '二連斬り', '交差の閃光', cross, 9],
    ['bolt', '天雷', '地面の反射', '枝分かれする雷', '着弾の火花', lightning, 7],
    ['ice', '氷晶破', '氷の波紋', '氷の柱', '砕けた結晶', ice, 13],
    ['fire', '火柱', '熱気', '炎の流れ', '火の粉', fire, 11],
    ['water', '水の王冠', '水面の波紋', '水の壁', '水滴', water, 10],
    ['wind', '木枯らし', '風の光', 'つむじ風', '舞い上がる葉', wind, 9],
    ['meteor', '隕石落下', '炎の尾', '隕石', '火花と衝撃波', meteor, 9],
    ['heal', '治癒', '光の泉', '光の螺旋', '回復の光', heal, 12],
    ['guard', '魔法障壁', '防壁の光', '六角形の結界', '着弾の光', shield, 9],
    ['poison', '猛毒', '毒霧', '魔物の髑髏', '毒の泡', poison, 10],
    ['rise', '蘇生', '光の柱', '両翼', '天使の羽根', rebirth, 13],
    ['sword', '聖剣降臨', '召喚陣', '聖剣', '地面の火花', sword, 11],
    ['sakura', '桜吹雪', '花の渦', '桜の花', '散る花びら', blossom, 10],
    ['gate', '星の門', '星の渦', '二重魔法陣', '星の光', gate, 12],
    ['void', '重力崩壊', '吸い込まれる星', '重力の核', '光の円盤', voidStar, 12],
].map(([id, name, back, core, front, draw, peak]) => ({
    id,
    name,
    names: id === 'meteor' ? [back, core, front, '着弾の爆発'] : [back, core, front],
    draw,
    peak,
}));

// Feather only the last few pixels of the cell. The guard band prevents
// atlas sampling from pulling neighbouring particles into the current frame.
const mask = () => {
    const c = makeCanvas(128, 128),
        g = c.getContext('2d');
    const ramp = g.createLinearGradient(0, 0, 128, 0);
    for (const [stop, alpha] of [
        [0, 0],
        [2, 0],
        [8, 1],
        [120, 1],
        [126, 0],
        [128, 0],
    ])
        ramp.addColorStop(stop / 128, 'rgba(0,0,0,' + alpha + ')');
    g.fillStyle = ramp;
    g.fillRect(0, 0, 128, 128);
    g.globalCompositeOperation = 'destination-in';
    g.translate(128, 0);
    g.rotate(PI / 2);
    g.fillRect(0, 0, 128, 128);
    return c;
};
let border;
export function spellFrame(spec, i, assets) {
    border ??= mask();
    const contexts = spec.names.map(() => {
        const g = makeCanvas(128, 128).getContext('2d', { willReadFrequently: true });
        g.translate(64, 64);
        g.lineJoin = 'round';
        return g;
    });
    spec.draw(contexts, (i + 0.5) / 24, i, assets);
    return contexts.map((g) => {
        g.globalCompositeOperation = 'destination-in';
        g.drawImage(border, -64, -64);
        g.globalCompositeOperation = 'source-over';
        g.resetTransform();
        return g.canvas;
    });
}
export function spellProject(spec, assets) {
    const layers = spec.names.map((name) => track(name, []));
    for (let i = 0; i < 24; i++)
        spellFrame(spec, i, assets).forEach((c, n) => layers[n].frames.push(frame(c, 50)));
    return { title: spec.name, w: 128, h: 128, cols: 6, loop: true, layers };
}
