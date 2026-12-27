import { entry, project, add, full, image, seq, sin, cos, round, rng, ink, ivory } from './kit.js';
import { actors } from './cast.js';
import { icon } from './basics.js';
import { objectArt } from './objects.js';
import { fxFrame } from './effects.js';
import { newRig, paint } from '../modules/board/animation/actor-model.js';
const G = '#ffc863',
    R = '#ee5246',
    K = '#5be8dd',
    B = '#384772',
    M = '#7289a8',
    D = '#202941',
    V = '#aa7cec';
const N = 48,
    ms = 90;
function backdrop(p, a, b) {
    full(p, '空と遠景', 1, ms, ({ r, c }) => {
        let g = c.createLinearGradient(0, 0, 0, p.h);
        g.addColorStop(0, a);
        g.addColorStop(1, b);
        r(0, 0, p.w, p.h, g);
    });
}
function scenery(p, name, draw) {
    return full(p, name, 1, ms, draw);
}
function loop(p, name, draw) {
    return full(p, name, N, ms, draw);
}
function part(p, name, x, y, w, h, draw) {
    return add(p, name, w, h, x, y, N, ms, draw);
}
function moving(l, fn) {
    l.frames.forEach((f, i) => {
        const [x, y] = fn(i, i / N);
        f.key = { ...l.base, x: l.base.x + round(x), y: l.base.y + round(y) };
    });
    return l;
}
function glow(d, x, y, size, color, alpha = 0.6) {
    const { c, r } = d;
    const g = c.createRadialGradient(x, y, 0, x, y, size);
    g.addColorStop(0, color);
    g.addColorStop(1, color + '00');
    c.save();
    c.globalAlpha = alpha;
    r(x - size, y - size, size * 2, size * 2, g);
    c.restore();
}
function prop(p, name, j, x, y, size, phase = (i) => i % 12) {
    return part(p, name, x, y, size, size, ({ c }, i) => {
        const k = phase(i);
        c.drawImage(
            image(64, 64, (d) => objectArt(j, d, k, k / 12)),
            0,
            0,
            size,
            size,
        );
    });
}
function effect(p, name, g, k, x, y, size, start, duration) {
    return part(p, name, x, y, size, size, ({ c }, i) => {
        let q = (i - start) / duration;
        if (q < 0 || q >= 1) return;
        c.drawImage(
            image(128, 128, (d) => {
                for (let j = 0; j < 3; j++) fxFrame(d, g, k, q, j);
            }),
            0,
            0,
            size,
            size,
        );
    });
}
function person(p, name, x, y, col, move, facing = 1) {
    const rig = newRig();
    rig.parts[2].c = rig.parts[3].c = col;
    rig.parts[1].c = col;
    rig.parts[1].style = facing === 3 ? 1 : 0;
    return part(p, name, x, y, 66, 84, ({ c, e }, i) => {
        const [m, f] = move(i);
        rig.move = m;
        rig.parts[7].style = m === 3 ? 0 : 2;
        e(32, 80, 20, 3, '#11133688');
        c.drawImage(paint(rig, facing, f), 0, 0);
    });
}
function stars(p) {
    const rand = rng(68);
    scenery(p, '星明かり', ({ r, star }) =>
        seq(140, (j) => {
            let x = rand() * 320,
                y = rand() * 125;
            if (j % 11) r(x, y, 1, 1, '#c2dcfa');
            else star(x, y, 2);
        }),
    );
}
async function rain(p) {
    const sprite = await actors();
    backdrop(p, '#25294e', '#8499bb');
    scenery(p, '団地の外廊下', ({ box, r, e, l }) => {
        const rand = rng();
        for (let x = -30; x < 326; x += 125) {
            box(x, 9, 120, 105, '#414e74', ink, M);
            for (let y = 14; y < 107; y += 23) {
                for (let j = 0; j < 5; j++) {
                    let X = x + 6 + 22 * j;
                    box(X, y, 16, 15, rand() > 0.45 ? '#fac575' : D, ink, M);
                    r(X + 7, y, 1, 15, B);
                    r(X, y + 7, 16, 1, B);
                }
                r(x - 1, y + 16, 122, 5, D);
                r(x - 1, y + 16, 122, 1, M);
                for (let j = 0; j < 22; j++) r(x + j * 5, y + 9, 1, 7, B);
            }
        }
        r(0, 110, 320, 70, '#36486a');
        for (let j = 0; j < 60; j++) {
            let x = rand() * 320;
            e(x, 107, 9, 7, '#1c354a');
            e(x, 103, 6, 5, '#336055');
            r(x, 119 + rand() * 53, rand() * 14, 1, M);
        }
        for (let y = 114; y < 180; y += 18) l(0, y, 320, y, B);
    });
    loop(p, '水たまりと雨紋', ({ e, r }, i, t) => {
        for (const [x, y] of [
            [54, 151],
            [211, 135],
            [275, 162],
        ]) {
            e(x, y, 35, 5, '#263955');
            r(x - 26 + 4 * sin(t), y, 34, 1, '#9ab1d8');
            for (let j = 0; j < 4; j++) {
                let s = (t * 4 + j * 0.4) % 1;
                e(x + 13 * j - 20, y + (j % 3) - 1, s * 7, 2 * s, '#bacde5');
                e(x + 13 * j - 20, y + (j % 3) - 1, s * 6, 1.6 * s, '#354765');
            }
        }
    });
    for (const x of [18, 245]) {
        add(p, '街灯', 59, 111, x, 22, 1, ms, (d) => {
            let { r, box, poly } = d;
            r(11, 8, 5, 98, ink);
            box(6, 98, 15, 10, ink);
            r(12, 8, 31, 4, ink);
            box(29, 9, 20, 9, G, ink, ivory);
            poly('#ffef9726', 31, 18, 47, 18, 58, 108, 0, 108);
            glow(d, 39, 15, 19, G);
        });
    }
    const pos = (i, t) => [133 - 100 * cos(t), 0];
    moving(
        part(p, '澪の帰り道', 0, 83, 48, 66, ({ c, e }, i) => {
            e(24, 61, 19, 4, '#1c253a88');
            c.drawImage(sprite(1, i < 24 ? 1 : 3, i % 4, 48, 61), 0, 0);
        }),
        pos,
    );
    moving(
        part(p, '蛇の目傘', -13, 60, 76, 56, ({ r, l, e, poly }, i, t) => {
            const y = 26 + 2 * sin(t * 12);
            r(37, y, 2, 28, ink);
            poly(ink, 2, y + 2, 17, y - 14, 38, y - 20, 59, y - 14, 74, y + 2);
            for (let j = 0; j < 6; j++) {
                poly(j % 2 ? '#b53048' : '#ec5a51', 38, y - 19, 3 + j * 12, y, 14 + j * 12, y);
                e(9 + j * 12, y, 6, 2, j % 2 ? '#b53048' : '#ec5a51');
                l(38, y - 19, 4 + j * 12, y, '#ffa685');
            }
            r(37, y - 22, 3, 5, ink);
        }),
        pos,
    );
    loop(p, '雨脚', ({ l }, i) =>
        seq(124, (j) => {
            let x = (j * 117 + 320 - 20 * (i % 8)) % 320,
                y = (j * 71 + 15 * i) % 180;
            l(x, y, x - 3, y + 9, '#c4e0ff80');
        }),
    ).overlay = true;
}
function arena(p, dusk) {
    backdrop(p, dusk ? '#261f46' : '#152747', dusk ? '#df7751' : '#7466af');
    stars(p);
    scenery(p, '山並みと石畳', ({ poly, r, e, box }) => {
        e(252, 38, 23, 23, dusk ? G : ivory);
        for (let k = 0; k < 3; k++)
            for (let j = -1; j < 7; j++) {
                let x = j * 56 + 25 * k;
                poly(
                    ['#625280', '#3f395f', D][k],
                    x - 30,
                    144,
                    x + 28,
                    41 + 24 * k + 18 * sin(j * 0.7),
                    x + 87,
                    144,
                );
            }
        for (let y = 140; y < 180; y += 10)
            for (let x = -20; x < 320; x += 32) box(x + (y % 20 ? 16 : 0), y, 33, 11, B, D, '#8187a3');
        r(0, 137, 320, 4, M);
        r(0, 138, 320, 2, ivory);
    });
}
function dragon(p) {
    arena(p, true);
    part(p, '巨竜・翼と尾', 146, 5, 174, 145, ({ l, e, poly }, i, t) => {
        const a = 11 * sin(t * 2);
        for (let j = 0; j < 22; j++) {
            const u = j / 22;
            e(
                98 + 62 * u,
                100 + 24 * sin(u * 0.55) - u * (20 + 5 * sin(t * 2)),
                13 - 11 * u,
                10 - 8 * u,
                '#6f344b',
            );
        }
        poly(ink, 63, 95, 94, 27, 159, 11 + a, 129, 44 + a, 150, 73 + a, 99, 63, 117, 102);
        poly('#872f47', 66, 91, 96, 29, 153, 14 + a, 124, 43 + a, 144, 69 + a, 96, 60, 109, 95);
        for (let [x, y] of [
            [150, 14],
            [142, 68],
            [110, 95],
        ])
            l(95, 30, x, y + a, '#e9674b', 3);
        e(86, 95, 40, 34, ink);
        e(85, 93, 39, 33, '#983a43');
        e(75, 94, 25, 28, '#ec6b42');
        e(68, 101, 16, 25, '#f5ad63');
        for (let j = 0; j < 5; j++) l(51, 89 + j * 6, 76, 91 + j * 6, '#af5041', 2);
        for (let x of [53, 99]) {
            e(x, 121, 14, 10, '#91374a');
            for (let j = 0; j < 3; j++)
                poly(ivory, x - 15 + 7 * j, 125, x - 24 + 7 * j, 131, x - 7 + 7 * j, 131);
        }
    });
    moving(
        part(p, '巨竜・顎と角', 132, 39, 96, 69, ({ box, r, l, poly, e }, i) => {
            for (let j = 0; j < 3; j++) poly(G, 43 + j * 12, 23, 66 + 12 * j, 1 + j * 3, 53 + 10 * j, 32);
            e(56, 35, 29, 22, ink);
            e(56, 33, 28, 21, '#bc4643');
            box(8, 32, 48, 17, '#de5948', ink, '#ff9872');
            box(14, 47 + (i >= 10 && i < 30 ? 10 : 1), 44, 9, '#903448');
            for (let x = 16; x < 48; x += 9) poly(ivory, x, 47, x + 3, 54, x + 6, 47);
            e(41, 29, 9, 5, ink);
            e(40, 29, 7, 3, G);
            r(38, 26, 2, 7, ink);
            l(32, 28, 55, 19, ink, 3);
            e(17, 37, 2, 2, ink);
        }),
        (_, t) => [4 * sin(t), 3 * cos(t * 2)],
    );
    moving(
        person(p, '盾の騎士', 29, 59, '#7c95be', (i) =>
            i < 12 ? [1, i % 4] : i < 28 ? [10, 2] : i < 40 ? [3, Math.floor((i - 28) / 3)] : [0, 1],
        ),
        (i) => [i < 12 ? i * 3 : i < 28 ? 36 : i < 40 ? 36 + 36 * sin((i - 28) / 24) : 36 - (i - 40) * 4, 0],
    );
    part(p, '火炎の息', 79, 71, 85, 60, (d, i, t) => {
        if (i < 10 || i >= 29) return;
        for (let j = 0; j < 46; j++) {
            let q = (t * 7 + j * 0.381) % 1,
                x = 76 - 72 * q,
                y = 22 + 13 * q + 13 * sin(j * 0.4) * q;
            d.e(x, y, 8 - q * 3, 6, q > 0.75 ? R : '#ff872d');
            d.e(x + 2, y, 4, 3, G);
        }
    });
    effect(p, '剣の閃き', 4, 6, 85, 52, 112, 33, 11);
}
function duel(p) {
    arena(p, false);
    for (const side of [0, 1]) {
        const x = side ? 222 : 32;
        part(p, side ? '月の陣' : '太陽の陣', x - 26, 108, 116, 56, ({ e, l, star }, i, t) => {
            const col = side ? K : G;
            e(58, 28, 54, 14, col + '44');
            for (let j = 0; j < 8; j++) {
                const a = t + j / 8,
                    b = a + 3 / 8;
                let X = 58 + 49 * cos(a),
                    Y = 28 + 13 * sin(a);
                l(X, Y, 58 + 49 * cos(b), 28 + 13 * sin(b), col);
                star(X, Y, 2);
            }
        });
        person(
            p,
            side ? '月術師' : '火術師',
            x,
            58,
            side ? V : R,
            (i) => [9, Math.floor(i / 4) % 4],
            side ? 3 : 1,
        );
        moving(
            part(p, side ? '氷の弾' : '炎の弾', side ? 203 : 78, 55, 42, 42, (d, i, t) => {
                const col = side ? K : G;
                if (i > 30) return;
                glow(d, 20, 20, 20, col);
                d.e(20, 20, 5 + i / 4, 5 + i / 4, col);
                d.star(20, 20, 8 + 5 * sin(t * 5));
            }),
            (i) => [(side ? -1 : 1) * Math.min(62, Math.max(0, i - 14) * 4), 0],
        );
    }
    effect(p, '相殺・光輪', 4, 9, 90, 6, 140, 28, 14);
    effect(p, '散開する火花', 10, 6, 91, 6, 138, 30, 17);
}
function fleet(p) {
    backdrop(p, '#0c102a', '#2d2759');
    for (let k = 0; k < 2; k++)
        loop(p, k ? '近い星群' : '遠い星群', ({ r }, i, t) =>
            seq(98, (j) =>
                r((j * 153 + 960 - 320 * (1 + k) * t) % 320, (j * 71) % 180, k ? 2 : 1, 1, k ? ivory : M),
            ),
        );
    add(p, '環状惑星', 148, 124, 164, -24, 1, ms, ({ e, l }) => {
        e(72, 62, 46, 46, '#425792');
        e(65, 55, 40, 39, '#418db3');
        for (let j = 0; j < 16; j++) l(10, 90 + j * 0.3, 134, 27 + j * 0.3, '#c8dded55');
        e(58, 45, 26, 9, '#82d1d455');
    });
    for (let j = 0; j < 6; j++) {
        let right = j > 2,
            w = j % 3 === 1 ? 67 : 40,
            x = right ? 218 + j * 3 : 11 + j * 15,
            y = 12 + (j % 3) * 52,
            im = icon(83, w);
        moving(
            part(p, '戦闘艦 ' + (j + 1), x, y, w, w, ({ c, r }, i) => {
                if (j === 4 && i > 26 && i < 43) return;
                if (right) {
                    c.translate(w, 0);
                    c.scale(-1, 1);
                }
                c.drawImage(im, 0, 0);
                r(0, w / 2 - 1, (i % 3) + 8, 3, right ? R : K);
            }),
            (_, t) => [13 * cos(t + j * 0.2), 8 * sin(t * 2 + j * 0.4)],
        );
    }
    loop(p, '艦砲とレーザー', ({ l }, i, t) => {
        for (let j = 0; j < 7; j++) {
            let q = (t * 3 + j * 0.63) % 1,
                x = j % 2 ? 238 - 140 * q : 75 + 129 * q,
                y = 41 + (j % 3) * 52 + 10 * sin(q);
            l(x, y, x + 29, y - 4, j % 2 ? R : K, 3);
            l(x, y + 1, x + 29, y - 3, ivory);
        }
    });
    effect(p, '被弾・誘爆', 0, 6, 195, 30, 118, 22, 19);
}
function sea(p) {
    backdrop(p, '#176789', '#081731');
    loop(p, '潮流と光の筋', ({ poly, l }, i, t) => {
        for (let j = 0; j < 7; j++) {
            const x = j * 57 + 12 * sin(t);
            poly('#78e8ed13', x, 0, x + 14, 0, x - 28, 147, x - 78, 147);
        }
        for (let j = 0; j < 40; j++) {
            let x = (j * 37 + 320 * t) % 320,
                y = 23 + ((j * 73) % 131);
            l(x, y, x + 7, y + 1, '#98dbf16e');
        }
    });
    scenery(p, '海底の岩礁', ({ e, l }) => {
        const rand = rng(6);
        for (let j = 0; j < 75; j++) {
            let x = j * 5,
                y = 168 + rand() * 12;
            e(x, y, 10, 15, '#102339');
            e(x, y - 10, 9, 6, '#205268');
            if (j % 4 === 0)
                for (let k = 0; k < 4; k++)
                    l(x, y, x + rand() * 13 - 6, y - 39 * rand(), k % 2 ? R : '#3f9a9b', 2);
        }
    });
    const im = icon(89, 86);
    moving(
        part(p, '小型潜水艇', 33, 29, 86, 86, ({ c }) => c.drawImage(im, 0, 0)),
        (_, t) => [39 - 36 * cos(t), 16 * sin(t)],
    );
    moving(
        part(p, '探照灯', 108, 50, 122, 61, ({ poly }) => poly('#fffdd745', 0, 27, 119, 2, 119, 58, 0, 36)),
        (_, t) => [39 - 36 * cos(t), 16 * sin(t)],
    ).overlay = true;
    loop(p, '排気の泡', ({ e }, i, t) =>
        seq(12, (j, u) => {
            let q = (t * 2 + u) % 1,
                x = 78 - 36 * cos(t - q * 0.3) - 22 * q + 3 * sin(u * 3);
            e(x, 77 - 75 * q, 3, 3, '#a4edec77');
            e(x - 1, 76 - 75 * q, 1, 1, ivory);
        }),
    );
    for (let j = 0; j < 4; j++)
        part(p, '発光クラゲ ' + (j + 1), 188 + (j % 2) * 52, 14 + j * 28, 50, 63, (d, i, t) => {
            const y = 20 + 9 * sin(t * 2 + j * 0.35);
            glow(d, 25, y, 22, K);
            for (let x = 15; x < 37; x += 5)
                for (let n = 0; n < 22; n++) d.r(x + 3 * sin(n / 18 + t * 2), y + n, 1, 2, K);
            d.e(25, y, 14 + 2 * cos(t * 2), 9, '#8debe9ba');
            d.e(21, y - 4, 6, 2, ivory);
        });
}
function fight(p) {
    backdrop(p, '#252557', '#ea804b');
    scenery(p, '屋上リング', ({ r, box, l }) => {
        const rand = rng(831);
        for (let x = 0; x < 320; x += 16) {
            let h = rand() * 64;
            r(x, 45 + h, 16, 107, B);
            for (let j = 0; j < 6; j++)
                r(x + 3 + (j % 2) * 7, 52 + h + Math.floor(j / 2) * 10, 3, 5, rand() > 0.6 ? G : D);
        }
        r(0, 145, 320, 35, D);
        for (let y of [78, 100, 122, 144]) r(0, y, 320, 3, ink);
        for (let x = 4; x < 320; x += 52) box(x, 70, 6, 76, D, ink, M);
        for (let x = 0; x < 320; x += 27) l(x, 147, x + (x - 160) * 0.3, 179, B);
    });
    const hit = (i) => i >= 10 && i < 40 && (i - 10) % 10 < 4;
    const action = (i) =>
        i < 8 ? [2, i % 4] : i < 40 ? [7, hit(i) ? 2 : (i + 2) % 10 < 6 ? 3 : 1] : [0, i % 4];
    moving(person(p, '赤・三段突き', 63, 66, R, action), (i) => [
        i < 8 ? i * 5 : i < 40 ? 40 : 40 - (i - 40) * 5,
        0,
    ]);
    moving(
        person(
            p,
            '青・のけ反り',
            153,
            66,
            '#589cdc',
            (i) => (hit(i) ? [4, 1] : i > 31 && i < 41 ? [5, Math.min(3, i - 32)] : [0, i % 4]),
            3,
        ),
        (i) => [hit(i) ? 6 : 0, 0],
    );
    loop(p, 'ヒットストップと火花', ({ star, l }, i) => {
        if (hit(i)) {
            star(159, 105, 19, G);
            star(159, 105, 11);
            seq(9, (_, u) =>
                l(159 + 8 * cos(u), 105 + 8 * sin(u), 159 + 27 * cos(u), 105 + 27 * sin(u), G, 2),
            );
        }
    });
    loop(p, '体力と連撃数', ({ box, r, text }, i) => {
        const hits = [10, 20, 30].filter((j) => i >= j).length;
        for (let x of [12, 174]) {
            box(x, 9, 134, 12, B);
            r(x + 2, 11, 130 - (x > 12 ? hits * 32 : 0), 8, x > 12 ? K : R);
        }
        text('VS', 160, 20, 13);
        if (hits && i < 42) text(hits + ' HIT', 66, 53, 17, G);
    });
}
function maze(p) {
    const map = [
        '####################',
        '#....#........#....#',
        '#.##.#.######.#.##.#',
        '#.##.#...#..#...##.#',
        '#.##.###.#..###.##.#',
        '#..................#',
        '###.####..###.####.#',
        '#...#..#..#...#....#',
        '#.###..#..#.###.##.#',
        '#......#..#.....#..#',
        '####################',
    ];
    scenery(p, '地下の石室・床と壁', ({ r, box }) => {
        r(0, 0, 320, 180, ink);
        map.forEach((row, y) =>
            [...row].forEach((ch, x) => {
                let X = x * 16,
                    Y = y * 16;
                box(X, Y, 17, 17, '#52445a', '#322d41', '#635976');
                if (ch === '#') {
                    box(X, Y, 17, 17, '#3e4557', ink, M);
                    box(X, Y, 17, 11, '#62667e', D, '#9296a8');
                    r(X + 8, Y + 11, 1, 5, ink);
                } else r(X + 3, Y + 11, 3, 1, '#75617b');
            }),
        );
    });
    for (let x of [36, 140, 231]) {
        part(p, '松明の光', x - 29, 22, 88, 88, (d, i, t) =>
            glow(d, 44, 44, 41 + 2 * sin(t * 8), G, 0.41),
        ).overlay = true;
        prop(p, '壁の松明', 2, x, 47, 32);
    }
    part(p, '飛び出す棘', 113, 79, 37, 20, ({ poly }, i) => {
        const z = i < 14 || i > 31 ? 13 : 3;
        for (let x = 1; x <= 28; x += 9) poly(ivory, x, 17, x + 4, 17 - z, x + 8, 17);
    });
    prop(p, '鍵付き宝箱', 0, 249, 65, 35, (i) => (i < 20 || i >= 37 ? 0 : Math.min(6, i - 20, 37 - i)));
    moving(
        part(p, '探索者', 28, 68, 23, 30, ({ c }, i) => {
            const rig = newRig();
            rig.parts[7].style = 2;
            c.drawImage(paint(rig, i < 27 ? 1 : 3, i % 4), 0, 0, 23, 30);
        }),
        (i) => [Math.min(202, 10 * i, 10 * (48 - i)), 0],
    );
    effect(p, '開錠', 4, 6, 239, 45, 54, 23, 12);
}
function tofu(p) {
    backdrop(p, '#547582', '#bce8db');
    scenery(p, '豆腐工場・配管', ({ box, r, text }) => {
        for (let y of [14, 32, 76]) {
            box(0, y, 320, 9, M, D, ivory);
            for (let x = 9; x < 320; x += 53) box(x, y - 2, 6, 13, B, D, ivory);
        }
        box(214, 19, 84, 36, '#274768', ink, K);
        text('ひなた豆腐', 256, 42, 14);
        r(0, 145, 320, 35, D);
    });
    loop(p, 'ベルトと歯車', ({ r, box, e, l }, i, t) => {
        box(0, 123, 320, 32, M, ink, ivory);
        for (let x = 0; x < 320; x += 32) {
            e(x + 12, 139, 12, 12, B);
            l(x + 12, 139, x + 12 + 9 * cos(t * 4), 139 + 9 * sin(t * 4), ivory, 2);
        }
        for (let x = -16; x < 320; x += 16) r(x + ((i * 4) % 16), 122, 10, 4, D);
    });
    part(p, 'プレス機', 89, 0, 82, 115, ({ box, r }, i) => {
        const y = 42 + 44 * Math.max(0, Math.min(1, (i - 7) / 7, (32 - i) / 7));
        box(32, 0, 18, y, M, ink, ivory);
        box(5, y, 72, 15, B, ink, M);
        for (let x = 10; x < 74; x += 12) r(x, y + 5, 6, 5, G);
    });
    prop(p, '排気ファン', 21, 16, 22, 46);
    part(p, '豆乳の注ぎ口', 16, 40, 62, 89, ({ box, r, e }, i) => {
        box(18, 5, 20, 29, B, ink, ivory);
        box(14, 23, 28, 11, M);
        if (i < 11 || i >= 42) {
            r(23, 34, 9, 40, ivory);
            e(28, 76, 24, 4, '#fffdeb');
        }
    });
    for (let j = -1; j < 3; j++)
        moving(
            part(p, '豆腐 ' + (j + 2), 12 + 106 * j, 82, 78, 42, ({ box, r, e }, i) => {
                const x = 51 + 106 * j + (212 * i) / N,
                    compression =
                        Math.max(0, 1 - Math.abs(x - 130) / 41) *
                        Math.max(0, Math.min(1, (i - 6) / 7, (32 - i) / 7)),
                    h = 31 - 14 * compression,
                    w = 48 + 17 * compression;
                box(39 - w / 2, 39 - h, w, h, '#ffebbb', '#af895c', ivory);
                r(40 - w / 2, 40 - h, w - 2, 7, '#ffffea');
                for (let k = 0; k < 5; k++) e(22 + 8 * k, 36 - h / 3 + (k % 2), 1, 1, '#e1be8a');
            }),
            (_, t) => [212 * t, 0],
        );
    part(p, '水しぶき', 80, 79, 105, 48, ({ e }, i) => {
        for (let j = 0; j < 12; j++) {
            let u = (i - 11 - (j % 4)) / 13;
            if (u >= 0 && u < 1) e(50 + (j % 2 ? 1 : -1) * (21 + 30 * u), 38 - 90 * u * (1 - u), 2, 3, K);
        }
    });
}
function hospital(p) {
    backdrop(p, '#101627', '#363354');
    scenery(p, '廃病院・病室と廊下', ({ r, box, c }) => {
        const rand = rng(80);
        for (let y = 0; y < 180; y += 12)
            for (let x = 0; x < 320; x += 12)
                box(x, y, 13, 13, rand() > 0.5 ? '#53656a' : '#425762', D, '#778588');
        for (let x of [3, 84, 165, 246]) {
            box(x, 3, 71, 68, B, ink, M);
            r(x + 4, 10, 63, 54, '#374653');
            for (let j of [7, 38]) c.drawImage(icon(60, 28), x + j, 21);
            r(x + 22, 61, 23, 11, '#41565f');
            box(x, 125, 74, 60, D, ink, M);
            r(x + 15, 124, 22, 14, '#425762');
        }
        r(0, 0, 320, 180, '#0e102a92');
    });
    for (let j = 0; j < 3; j++)
        part(p, '切れかけた蛍光灯', j * 101, 48, 101, 89, (d, i) => {
            if ((i + j * 3) % 14 < 3 || (i > 31 && i < 39)) return;
            glow(d, 51, 44, 44, '#b5f5e4', 0.48);
            d.r(38, 17, 26, 3, '#c4e5ea');
        });
    moving(
        part(p, '白い影', 221, 57, 32, 42, ({ c }, i) => {
            c.globalAlpha = i > 15 && i < 36 ? 0.78 : 0.08;
            c.drawImage(icon(56, 32), 0, 0);
        }),
        (i) => [-Math.min(54, i * 2), i % 23],
    );
    moving(
        part(p, '夜の見回り', 22, 79, 25, 34, ({ c }, i) => {
            const rig = newRig();
            rig.parts[7].style = 2;
            c.drawImage(paint(rig, i < 24 ? 1 : 3, i % 4), 0, 0, 25, 34);
        }),
        (i) => [Math.min(i, 48 - i) * 5, 0],
    );
    moving(
        part(p, '懐中電灯', 41, 68, 87, 65, ({ poly }) => poly('#ffe5a444', 0, 27, 86, 0, 86, 64, 0, 31)),
        (i) => [Math.min(i, 48 - i) * 5 + (i < 24 ? 0 : -96), 0],
    ).frames.forEach((f, i) => {
        if (i >= 24) f.key.angle = 180;
    });
}
const scenes = [
    ['rain', '雨の団地', '水たまり・街灯・雨脚を重ね、傘と澪の歩行に同じ移動キーを置きます。', rain],
    [
        'dragon',
        '騎士と巨大竜',
        '巨竜の顎が開いたら炎を放射。騎士は盾で受け、踏み込んで斬り返します。',
        dragon,
    ],
    ['duel', '魔法使いの決闘', '魔法陣と詠唱を重ね、両側から飛ぶ術がぶつかった瞬間に光輪を出します。', duel],
    ['fleet', '宇宙艦隊戦', '星群を2段階の速度で流し、交差するレーザーと被弾の時刻を合わせます。', fleet],
    ['sea', '深海探索', '潮流・探照灯・浮上する泡の向きを分け、クラゲを順番に発光させます。', sea],
    ['fight', '格闘ゲーム', '拳が届く瞬間に両者のポーズを4コマ止め、火花と連撃表示を重ねます。', fight],
    ['maze', '地下迷宮', '石室の床に棘を配置し、引っ込んだ間に探索者が通過。宝箱を開けて戻ります。', maze],
    [
        'tofu',
        '豆腐工場',
        'ベルトに乗った豆腐を押し、厚みを減らして横に広げます。押した瞬間に水を散らします。',
        tofu,
    ],
    [
        'hospital',
        '廃病院の夜',
        '蛍光灯を時間差で明滅させ、見回りに合わせて白い影の不透明度を変えます。',
        hospital,
    ],
];
export const demos = scenes.map(([id, name, help, build]) =>
    entry(
        id,
        name,
        '情景デモ',
        '複合アニメ',
        help,
        async (thumbnail = false) => {
            const p = project(name, 320, 180);
            if (thumbnail) p.posterIndex = 18;
            p.cols = 8;
            await build(p);
            return p;
        },
        {
            poster: 18 * ms,
            chapters: [
                ['開始', 0],
                ['中盤', ms * 20],
                ['終盤', ms * 35],
            ],
        },
    ),
);
