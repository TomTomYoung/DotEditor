import { makeCanvas, track, frame } from './motion.js';
import { preparePaintedStrike } from './painted-strikes.js';

// The first ten tiles on each row are the main paintings. The last two are
// separate painted components (smoke, embers, crystal chips, sparks, etc.).
const families = [
    [
        'explosions',
        ['衝撃波', '爆炎', '火の粉'],
        [
            ['bloom', '紅蓮の火球', '中心から膨らみ、煙に変わる', 12],
            ['corona', '環状爆発', '爆心が抜け、外周まで燃え抜く', 14],
            ['geyser', '地雷噴火', '土塊を巻き上げる火柱', 13],
            ['cap', '大爆煙', '幹が伸びて煙の傘が広がる', 18],
            ['spike', '閃光爆破', '白い閃光から放射状に炸裂', 9],
            ['jet', '噴進爆風', '右へ突き抜ける爆風', 13],
            ['soot', '黒煙爆発', '噴煙の割れ目に赤い火が走る', 15],
            ['cascade', '三連誘爆', '左下から奥へ連続点火', 21],
            ['drill', '螺旋爆炎', '火を巻き上げる上昇流', 17],
            ['sun', '日輪爆破', '圧縮した光が二重に破裂', 17],
        ],
    ],
    [
        'lightning',
        ['放電', '雷光', '火花'],
        [
            ['fork', '紫電落とし', '枝分かれして地面を撃つ', 10],
            ['rail', '雷走', '左端から走る横放電', 11],
            ['ball', '球雷', '帯電した球から外へ飛び火', 16],
            ['twin', '双雷', '左右の雷が一点に落ちる', 14],
            ['loop', '雷輪', '環を一周して再放電', 17],
            ['root', '逆さ稲妻', '根元から枝先へ駆け上がる', 12],
            ['rain', '雷雲招来', '雲の下を順に落雷が移動', 19],
            ['coil', '螺旋雷柱', '二筋の電流が絡んで昇る', 14],
            ['nova', '金雷八方', '中心から八方へ走る金の雷', 10],
            ['bars', '雷牢', '上下の輪を雷の格子で結ぶ', 18],
        ],
    ],
    [
        'frost',
        ['冷気', '氷晶', '氷片'],
        [
            ['fan', '氷槍扇', '中央から扇状に立ち上がる', 17],
            ['drop', '氷柱墜落', '空中で凍結してから落下', 17],
            ['flake', '六花結晶', '六本の枝を伸ばして回転', 19],
            ['globe', '凍結核', '結氷した球体が砕け散る', 19],
            ['wall', '氷壁', '端から順にせり上がる五本柱', 20],
            ['twister', '雪嵐', '雪と破片を吸い上げる渦', 16],
            ['breath', '氷結吐息', '冷気の塊が右へ広がる', 15],
            ['wreath', '氷輪', '氷の穂先が環を描いて開く', 18],
            ['burst', '氷晶爆砕', '破片が放射状に飛び散る', 11],
            ['surf', '凍波', '氷の波が地表を走る', 16],
        ],
    ],
    [
        'slash',
        ['残像', '刃の軌跡', '切っ先'],
        [
            ['azure', '蒼月斬り', '左上から右下へ振り抜く', 12],
            ['quick', '居合一閃', '水平に抜き、遅れて光る', 9],
            ['cross', '紅十字', '逆方向の二太刀が交差', 19],
            ['claws', '紫爪三連', '三本の爪が時間差で走る', 18],
            ['orbit', '旋風斬', '一周して刃先が追いつく', 19],
            ['jade', '翠の逆袈裟', '右上へ跳ね上がる曲線', 12],
            ['cleave', '真っ向斬り', '上から一直線に両断', 11],
            ['swallow', '燕二段', '上段と下段を往復', 20],
            ['flurry', '乱れ桜', '四方向から連続で斬り込む', 23],
            ['fang', '双牙挟み', '二つの弧が両脇から迫る', 14],
        ],
    ],
    [
        'impact',
        ['衝撃波', '打点', '飛散物'],
        [
            ['jab', '打ち込み', '一点を圧縮して弾き返す', 9],
            ['hook', '横打ち', '左から滑り込み右へ弾く', 12],
            ['upper', '打ち上げ', '下から曲線を描いて打ち上げる', 13],
            ['smash', '岩盤砕き', '真下へ打ち込み岩が跳ねる', 14],
            ['triple', '三点連打', '左右と頭上で三度弾ける', 20],
            ['heavy', '会心打', '一瞬止めて赤い衝撃を放つ', 13],
            ['block', '盾受け', '盾がのけぞり火花を返す', 14],
            ['daze', '気絶星', '衝撃の後を三つの星が巡る', 18],
            ['press', '挟み潰し', '両側から押し込み中心で衝突', 14],
            ['stomp', '震踏', '踏み込んだ足元から土煙が広がる', 15],
        ],
    ],
];
export const pictures = Object.fromEntries(
    families.map(([key, layers, items], row) => [
        key,
        items.map(([id, name, hint, peak], index) => ({
            key,
            id,
            name,
            hint,
            peak,
            row,
            index,
            layers,
            w: 128,
            h: 128,
            count: 48,
            fps: row < 3 ? 30 : 60,
        })),
    ]),
);

const { PI, sin, cos, hypot, atan2, abs, floor, round, min, max } = Math;
const tau = PI * 2,
    sat = (x) => max(0, min(1, x)),
    phase = (t, a, b) => sat((t - a) / (b - a)),
    ease = (x) => 1 - (1 - sat(x)) ** 3;
const bell = (x, c, w) => sat(1 - abs(x - c) / w),
    period = (x) => x - floor(x);
const ramp = (t, a, b, c, d) => phase(t, a, b) * (1 - phase(t, c, d));
function rand(n, k = 0) {
    let v = Math.imul(1531 + n, 374761393) ^ Math.imul(k + 400, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
}
function surface(w = 128, h = 128) {
    const g = makeCanvas(w, h).getContext('2d', { willReadFrequently: true });
    g.imageSmoothingEnabled = false;
    return g;
}
function tile(sheet, row, col) {
    const g = surface();
    g.drawImage(sheet, col * 128, row * 128, 128, 128, 0, 0, 128, 128);
    return g.canvas;
}
// Signed distance along a stroke, branch or wave. Separate limbs have
// different ignition times. Coordinates are local to the painted tile.
function arrival(id, x, y, r, a) {
    const right = (x + 50) / 100,
        down = (y + 50) / 100,
        up = 1 - down;
    const diagonal = (x + y + 86) / 172,
        rising = (x - y + 86) / 172;
    const radial = r / 55,
        angle = period(a / tau + 0.25);
    switch (id) {
        case 'geyser':
        case 'drill':
        case 'root':
        case 'coil':
        case 'twister':
            return up;
        case 'cap':
            return 0.77 * up + (0.23 * abs(x)) / 50;
        case 'jet':
        case 'rail':
        case 'quick':
        case 'hook':
        case 'breath':
            return right;
        case 'soot':
            return 0.58 * radial + 0.42 * up;
        case 'cascade':
            return (rising < 0.3 ? 0 : rising < 0.54 ? 0.34 : 0.67) + 0.32 * radial;
        case 'fork':
        case 'cleave':
        case 'drop':
            return down;
        case 'twin':
            return 0.76 * down + (x > 0 ? 0.22 : 0);
        case 'loop':
        case 'orbit':
            return angle;
        case 'rain':
            return y < 0 ? 0.07 * down : 0.22 + 0.31 * right + 0.47 * max(0, y / 42);
        case 'bars':
            return 0.74 * down + (0.25 * abs(x)) / 40;
        case 'fan':
            return 0.73 * up + (0.25 * abs(x)) / 49;
        case 'wall':
            return (0.48 * floor(sat(right) * 5)) / 4 + 0.52 * sat((32 - y) / 64);
        case 'wreath':
            return 0.55 * radial + 0.43 * angle;
        case 'surf':
            return 0.65 * right + 0.35 * up;
        case 'azure':
            return diagonal;
        case 'cross':
            return abs(x - y) < abs(x + y) ? 0.44 * diagonal : 0.57 + 0.43 * rising;
        case 'claws':
            return 0.24 * (x + y < -17 ? 0 : x + y > 16 ? 2 : 1) + 0.52 * (1 - rising);
        case 'jade':
            return rising;
        case 'swallow':
            return y < 4 - 0.42 * x ? 0.42 * right : 0.56 + 0.44 * (1 - right);
        case 'flurry': {
            const lane = abs(x - y) < 12 ? 0 : abs(x + y) < 9 ? 3 : abs(y) < 13 ? 1 : 2;
            return 0.231 * lane + 0.3 * [diagonal, 1 - right, down, rising][lane];
        }
        case 'fang':
            return x < 0 ? down : up;
        case 'upper':
            return 0.28 * right + 0.72 * up;
        case 'smash':
            return hypot(x, y - 23) / 64;
        case 'triple':
            return y < -1
                ? 0.65 + (0.32 * hypot(x, y + 20)) / 26
                : (0.32 * hypot(abs(x) - 22, y - 17)) / 26 + (x > 0 ? 0.32 : 0);
        case 'block':
            return hypot(x + 9, y) / 60;
        case 'press':
            return 1 - abs(x) / 50;
        case 'stomp':
            return hypot(x, y * 1.5) / 55;
        default:
            return radial;
    }
}
// Subdivide the actual pixels into irregular rigid fragments once, so chips
// keep the painted facets and outlines while they tumble on their own paths.
function fracture(pixels, seed) {
    const seeds = Array.from({ length: 28 }, (_, i) => {
        const angle = i * 2.39996,
            r = 10 * Math.sqrt(i);
        return { x: cos(angle) * r, y: sin(angle) * r, points: [], i };
    });
    for (const p of pixels) {
        let best = Infinity,
            selected;
        for (const s of seeds) {
            const d = (s.x - p.x) ** 2 + (s.y - p.y) ** 2;
            if (d < best) {
                best = d;
                selected = s;
            }
        }
        selected.points.push(p);
    }
    return seeds
        .filter((s) => s.points.length)
        .map(({ points, i }) => {
            const xs = points.map((p) => p.x),
                ys = points.map((p) => p.y);
            const x = min(...xs),
                y = min(...ys),
                w = max(...xs) - x + 1,
                h = max(...ys) - y + 1;
            const g = surface(w, h),
                pic = g.createImageData(w, h);
            for (const p of points) pic.data.set(p.color, 4 * ((p.y - y) * w + p.x - x));
            g.putImageData(pic, 0, 0);
            const cx = x + w / 2,
                cy = y + h / 2,
                angle = atan2(cy, cx) + 0.36 * (rand(i, seed) - 0.5);
            const speed = 14 + rand(i, seed + 1) * 30,
                depth = rand(i, seed + 2) - 0.5;
            return {
                image: g.canvas,
                x: cx,
                y: cy,
                vx: speed * cos(angle),
                vy: speed * sin(angle) - 24,
                z: depth,
                spin: 6 * (rand(i, seed + 3) - 0.5),
            };
        });
}
export function preparePicture(sheet, spec) {
    const { row, index, id } = spec;
    const original = tile(sheet, row, index);
    if (spec.stroke) return preparePaintedStrike(original, spec);
    const source = original.getContext('2d').getImageData(0, 0, 128, 128).data;
    const pixels = [],
        g = surface(),
        buffer = g.createImageData(128, 128);
    for (let j = 0; j < source.length; j += 4) {
        if (!source[j + 3]) continue;
        const x = ((j / 4) % 128) - 64,
            y = floor(j / 512) - 64,
            r = hypot(x, y),
            a = atan2(y, x);
        const distance = arrival(id, x, y, r, a);
        const noise =
            0.5 +
            0.2 * sin(0.31 * x + 0.12 * y) +
            0.15 * cos(0.39 * y - 0.22 * x) +
            0.15 * (rand(floor(x / 3), floor(y / 3)) - 0.5);
        const roughness = row === 0 ? 0.18 : row === 1 ? 0.09 : row === 2 ? 0.055 : 0.012;
        const u = sat(distance + (noise - 0.5) * roughness);
        pixels.push({ x, y, r, a, u, noise, color: source.subarray(j, j + 4), j });
    }
    const bits =
        row === 2 || (row === 4 && [3, 9].includes(index)) ? fracture(pixels, 25 * row + index) : null;
    const stars = id === 'daze' ? separateStars(pixels) : null;
    const tips = [];
    if (row === 3)
        for (let k = 0; k < 48; k++) {
            let best = -Infinity;
            for (const p of pixels) {
                const score = p.color[0] + p.color[1] + p.color[2] - 12000 * abs(p.u - k / 47);
                if (score > best) {
                    best = score;
                    tips[k] = p;
                }
            }
        }
    return {
        spec,
        original,
        pixels,
        bits,
        tips,
        stars,
        g,
        buffer,
        extra: [tile(sheet, row, 10), tile(sheet, row, 11)],
    };
}
function sprite(g, src, x = 0, y = 0, s = 1, angle = 0, alpha = 1, sy = s) {
    if (alpha <= 0.005 || abs(s) < 0.002 || abs(sy) < 0.002) return;
    g.save();
    g.translate(round(x), round(y));
    if (angle) g.rotate(angle);
    g.scale(s, sy);
    g.globalAlpha = sat(alpha);
    g.drawImage(src, -src.width / 2, -src.height / 2);
    g.restore();
}
function streak(g, x, y, dx, dy, width, color, alpha) {
    if (alpha <= 0) return;
    g.globalAlpha = sat(alpha);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(round(x), round(y));
    g.lineTo(round(x + dx), round(y + dy));
    g.stroke();
    g.globalAlpha = 1;
}
function pulse(g, x, y, r, flat, color, alpha, width = 1.4) {
    if (r < 1 || alpha <= 0) return;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.globalAlpha = sat(alpha);
    g.beginPath();
    g.ellipse(x, y, r, r * flat, 0, 0, tau);
    g.stroke();
    g.globalAlpha = 1;
}
function flare(g, x, y, r, color, level = 1) {
    if (r < 1 || level <= 0) return;
    g.save();
    g.translate(x, y);
    for (let k = 4; k > 0; k--) {
        const a = (r * k) / 4;
        g.globalAlpha = sat(level * (k === 1 ? 1 : 0.46 / k));
        g.fillStyle = k === 1 ? '#ffffff' : color;
        g.beginPath();
        g.arc(0, 0, a, 0, tau);
        g.fill();
    }
    streak(g, -r * 1.35, 0, r * 2.7, 0, 1.4, '#fffbea', level);
    streak(g, 0, -r, 0, r * 2, 1, '#fff', level);
    g.restore();
}
function shards(g, art, u, dx = 0, dy = 0) {
    for (const b of art.bits) {
        const depth = 1 / (1 - b.z * u * 0.9),
            t = u * (1 + b.z * 0.36);
        const size = (1 - phase(t, 0.28, 1) * 0.78) * depth;
        sprite(
            g,
            b.image,
            dx + (b.x + b.vx * t) * depth,
            dy + (b.y + b.vy * t + 42 * t * t) * depth,
            size,
            b.spin * t,
            1 - phase(u, 0.28 + b.z * 0.27, 0.99),
            size * cos(t * b.spin * 1.35),
        );
    }
}
// Advance an opaque painted front, then remove pixels from the trailing edge.
// At full exposure no recolouring is applied to the original.
function reveal(art, head = 1, tail = -1, light = 0, erode = 0, hot = false) {
    const { buffer, pixels, g, original } = art;
    if (head >= 1.1 && tail < -0.1 && !light && !erode) return original;
    const d = buffer.data;
    d.fill(0);
    for (const p of pixels) {
        const { j, u, noise, color: c } = p;
        const front = head - u,
            back = u - tail;
        if (front < -0.01 || back < 0) continue;
        const burn = noise * 0.63 + 0.37 * u - erode;
        if (erode > 0 && burn < 0) continue;
        const rim = front < 0.085 ? 1 - front / 0.085 : back < 0.04 ? 0.55 : 0;
        const f = sat(light + rim * 0.86);
        if (hot && erode > 0) {
            const heat = sat((burn - 0.045) * 4.2);
            d[j] = 64 + (c[0] - 64) * heat;
            d[j + 1] = 42 + (c[1] - 42) * heat;
            d[j + 2] = 68 + (c[2] - 68) * heat;
        } else {
            d[j] = c[0] + (255 - c[0]) * f;
            d[j + 1] = c[1] + (255 - c[1]) * f;
            d[j + 2] = c[2] + (255 - c[2]) * f;
        }
        d[j + 3] = c[3] * sat(front * 30 + 1) * sat(back * 28) * sat(burn * 13);
    }
    g.putImageData(buffer, 0, 0);
    return g.canvas;
}

function explosion([back, body, front], art, t, p) {
    const k = art.spec.index;
    // Position of the detonator, including surface charges and the three fuses.
    const x = k === 5 ? -36 : k === 7 ? -34 : 0,
        y = [0, 0, 40, 40, 0, 0, 7, 31, 43, 0][k];
    const grow = phase(t, 0, p),
        cool = phase(t, p, 1);
    const smoke = k === 6,
        floorShot = [2, 3, 8].includes(k);
    const burst = k === 9 ? 0.14 : 0;
    const eye =
        k === 7
            ? [
                  [x, y],
                  [-12, 10],
                  [17, -15],
              ]
            : [[x, y]];
    for (const [n, [xx, yy]] of eye.entries()) {
        const a = phase(t, n * 0.131 + burst, n * 0.131 + burst + 0.39);
        const shock = 53 * ease(a);
        if (floorShot || [1, 4, 9].includes(k)) {
            pulse(
                back,
                xx * (1 - a),
                yy * (1 - a * 0.24),
                shock,
                floorShot ? 0.21 : 1,
                '#ff962d',
                0.74 * (1 - a),
                3 - 2 * a,
            );
            pulse(
                back,
                xx * (1 - a),
                yy * (1 - a * 0.24),
                shock * 0.82,
                floorShot ? 0.21 : 1,
                '#fff6a6',
                0.62 * (1 - a),
            );
        } else flare(back, xx, yy, 32 * bell(a, 0.4, 0.42), '#ff9425', 0.85);
        flare(front, xx, yy, 23 * bell(t, n * 0.131 + burst + 0.056, 0.105), '#ffab20', 0.95);
    }
    // Billows rise more slowly than the ballistic sparks. Keep the larger
    // smoke puffs behind the burning silhouette while the centre burns out.
    for (let i = 0; i < (smoke ? 13 : 8); i++) {
        const a = (tau * i) / 8 + rand(i, 9),
            age = phase(t, 0.16 + 0.4 * rand(i, k + 1), 1);
        const r = ease(age) * (14 + rand(i, 6) * 18),
            z = rand(i, 3);
        const dx = k === 5 ? -28 + 27 * age : k === 7 ? eye[i % 3][0] : 0;
        const lift = k === 3 ? 42 : k === 8 ? 47 : k === 6 ? 24 : k === 7 ? 18 : 27;
        const baseY = k === 7 ? eye[i % 3][1] : floorShot ? 25 : y * 0.3;
        sprite(
            back,
            art.extra[0],
            dx + cos(a) * r,
            baseY + sin(a) * r * 0.68 - age * lift,
            (0.14 + z * 0.36) * ease(age * 1.95),
            a + 0.8 * age,
            (smoke ? 0.92 : 0.68) * ramp(age, 0, 0.13, 0.47, 0.99),
        );
    }
    const launch = ease(phase(t, burst, p));
    const push = 1 + 0.1 * sin(PI * cool);
    let sx = launch * push,
        sy = sx,
        dx = 0,
        dy = -cool * (smoke ? 12 : 6),
        angle = 0,
        head = 1.2;
    switch (k) {
        case 0:
            sx *= 1 + 0.04 * sin(25 * t);
            sy *= 1 - 0.03 * sin(25 * t);
            break;
        case 1:
            angle = 0.9 * (grow - 1) + cool * 0.32;
            sx = sy = (0.14 + 0.86 * launch) * push;
            break;
        case 2:
        case 3:
        case 8:
            head = 1.13 * grow;
            sy = 0.52 + 0.48 * launch;
            sx = 0.5 + 0.5 * launch;
            dy += 42 * (1 - sy);
            if (k === 3) sx *= 0.64 + 0.36 * ease(phase(t, 0.14, p));
            if (k === 8) dx = 3 * sin(t * 19);
            break;
        case 4:
            sx = sy = push * ease(phase(t, 0.025, p));
            angle = -0.19 * (1 - launch);
            break;
        case 5:
            sx = 0.18 + 0.82 * launch;
            sy = 0.22 + 0.78 * launch;
            dx = -40 * (1 - launch) + cool * 16;
            head = 1.12 * grow;
            break;
        case 6:
            sy = launch * (1 + cool * 0.16);
            dy -= cool * 4;
            break;
        case 7:
            sx = sy = 0.9 + 0.1 * grow;
            head = 1.14 * grow;
            break;
        case 9:
            if (t < burst) {
                sprite(body, art.original, 0, 0, 0.44 - (0.25 * t) / burst, -2 * t, 1);
                flare(front, 0, 0, 11, '#ffce3a');
            } else {
                sx = sy = (0.16 + 0.84 * launch) * push;
                angle = 0.16 * (launch - 1);
            }
            break;
    }
    const hot = bell(t, burst + 0.086, 0.12) * 0.8;
    sprite(
        body,
        reveal(art, head, -1, hot, phase(cool, 0.1, 1) * 0.93, true),
        dx,
        dy,
        sx,
        angle,
        1 - phase(cool, 0.42, 0.98),
        sy,
    );
    if (k === 1) pulse(front, 0, 0, 14 * grow + 39 * cool, 1, '#ffdf6e', bell(t, 0.32, 0.35));
    if (k === 9) pulse(front, 0, 0, 58 * ease(phase(t, 0.28, 0.82)), 0.32, '#fff2ac', bell(t, 0.48, 0.27), 2);
    if (k === 4 || k === 9) flare(front, 0, 0, 27 * bell(t, p, 0.18), '#ffe244');
    for (let i = 0; i < 32; i++) {
        const [xx, yy] = eye[i % eye.length],
            age = phase(t, burst + (i % eye.length) * 0.131 + rand(i, k) * 0.12, 0.77 + 0.23 * rand(i, 18));
        const a = floorShot ? -PI * rand(i, 5) : k === 5 ? (rand(i, k) - 0.5) * 1.85 : tau * rand(i, k + 12);
        const speed = (floorShot || k === 5 ? 92 : 62) * (0.46 + 0.54 * rand(i, 7)),
            r = speed * (1 - (1 - age) ** 2);
        const px = xx + r * cos(a),
            py = yy + r * sin(a) + age ** 2 * (floorShot ? 44 : 18);
        const visible = ramp(age, 0, 0.12, 0.51, 0.99) * ramp(t, 0, 0.11, 0.8, 1);
        const trail = t < p + 0.12 ? back : front;
        if (i % 4 === 0) sprite(trail, art.extra[1], px, py, 0.14 * (1 - age * 0.82), a + PI / 4, visible);
        else
            streak(
                trail,
                px,
                py,
                -cos(a) * (1 - age) * 6,
                -sin(a) * (1 - age) * 6,
                1 + rand(i, 1),
                i % 3 ? '#ffb22e' : '#fffaae',
                visible,
            );
    }
}
function electric([back, body, front], art, t, p) {
    const k = art.spec.index;
    const x = [0, 42, 0, 0, 0, 0, 0, 0, 0, 0][k],
        y = [44, 0, 0, 36, 0, 43, 37, 41, 0, 34][k];
    const charge = phase(t, 0, p),
        late = phase(t, p, 1),
        wave = sin(28 * t),
        full = 1 - phase(t, 0.62, 1);
    const gold = k === 6 || k === 8,
        hue = gold ? '#ffbf32' : k === 9 ? '#b579ff' : '#4ccbff';
    const flashes = bell(t, p, 0.079) + 0.89 * bell(t, p + 0.19, 0.052) + 0.65 * bell(t, 0.764, 0.065);
    const flicker = 0.79 + 0.21 * cos(62 * t + k);
    const idle = k === 2 || k === 4 || k === 8;
    const end = phase(t, 0.68, 0.98);
    let turn = 0,
        size = 1,
        sx = 1,
        dx = 0,
        dy = 0;
    if (idle) {
        size = (0.18 + 0.82 * ease(charge)) * (1 + 0.04 * wave + 0.07 * late);
        turn = k === 2 ? 3.6 * t : k === 4 ? -0.8 * t : 0.2 * late;
        pulse(back, 0, 0, 56 * ease(phase(t, p * 0.44, p + 0.32)), 1, hue, full * 0.6 * flicker);
    } else {
        const u = phase(t, p - 0.05, p + 0.46);
        pulse(back, x * (1 - u * 0.22), y, 42 * ease(u), 0.23, hue, 1 - u);
        if (k === 1) dx = -7 * (1 - charge) + 6 * late;
        if (k === 3) sx = 0.76 + 0.24 * ease(charge);
        if (k === 7) sx = 1 + sin(t * 31) * 0.15;
        if (k === 9) {
            sx = 0.3 + 0.7 * ease(charge);
            pulse(back, 0, -36, 35 * sx, 0.25, hue, full * 0.7);
        }
    }
    const fade = phase(t, 0.56, 0.98);
    const head = 1.11 * charge;
    const tail = k === 6 ? -0.2 : 1.14 * end - 0.1;
    const alpha = full * (0.62 * flicker + 0.31 * sat(flashes) + 0.25);
    const lit = reveal(art, head, tail, 0.28 * flashes);
    // Repeated return strokes travel back through the ionised channel.
    if (t > p && k !== 6) {
        const revisit = period((t - p) * 5.3);
        sprite(
            back,
            lit,
            dx + (revisit - 0.5) * 13,
            dy,
            size * sx,
            turn + 0.05,
            full * 0.38 * (1 - revisit),
            size,
        );
    }
    sprite(body, lit, dx, dy, size * sx, turn, alpha, size);
    if (k === 6) {
        for (let i = 0; i < 3; i++) {
            const q = phase(t, 0.23 + 0.14 * i, 0.38 + 0.14 * i);
            flare(front, -30 + i * 30, 34, 14 * sin(q * PI), hue);
        }
    } else if (k === 4 || k === 7) {
        for (let i = 0; i < 2; i++) {
            const a = tau * (1.7 * t + i / 2);
            sprite(
                front,
                art.extra[0],
                cos(a) * (k === 4 ? 39 : 17),
                k === 4 ? sin(a) * 38 : 43 - period(1.95 * t + i / 2) * 86,
                0.21 + 0.14 * flashes,
                a,
                full,
            );
        }
    } else flare(front, x, y, 18 * flashes, hue);
    for (let i = 0; i < 14; i++) {
        const a = tau * rand(i, k + 1),
            age = phase(t, rand(i, k + 18) * 0.57, 0.82 + 0.18 * rand(i, 14));
        const radius = idle ? 22 + 34 * age : 10 + 28 * age;
        const px = x * (1 - age * 0.24) + radius * cos(a),
            py = y * 0.52 + radius * sin(a);
        const spark = bell(period(t * 3.6 + rand(i, 17)), 0.5, 0.32);
        sprite(
            i % 3 ? back : front,
            art.extra[i % 2],
            px,
            py,
            0.12 + 0.17 * spark,
            a + 0.3 * wave,
            full * phase(age, 0, 0.12) * spark,
        );
    }
    if (k === 5 || k === 0 || k === 1 || k === 3) {
        const u = k === 5 ? 1 - charge : charge;
        sprite(
            front,
            art.extra[0],
            k === 1 ? u * 92 - 46 : 0,
            k === 1 ? 0 : u * 88 - 44,
            0.27 + 0.13 * flashes,
            0,
            sat(1.3 - charge) * full,
        );
    }
}
function frost([back, body, front], art, t, p) {
    const k = art.spec.index;
    const ground = [0, 4, 5, 9].includes(k),
        floorY = k === 4 ? 29 : k === 9 ? 26 : 43;
    const grow = phase(t, 0, p),
        bloom = ease(grow),
        impact = k === 1 ? 0.55 : k === 8 ? 0.35 : k === 6 ? 0.58 : 0.64;
    const travel = phase(t, impact, 1);
    let x = 0,
        y = 0,
        s = 1,
        rot = 0,
        head = 1.14 * grow;
    if (ground) pulse(back, 0, floorY, 54 * bloom, 0.2, '#73f4ff', ramp(t, 0, 0.14, 0.55, 0.82), 2);
    switch (k) {
        case 1:
            y = -17 * (1 - bloom) + 20 * phase(t, p, impact) ** 2;
            s = 0.61 + 0.39 * bloom;
            break;
        case 2:
            rot = 1.35 * (t - p);
            s = 0.3 + 0.7 * bloom;
            break;
        case 3:
            rot = 0.32 * (t - p);
            s = 0.18 + 0.82 * bloom;
            break;
        case 5:
            x = 4 * sin(17 * t);
            break;
        case 6:
            x = -13 * (1 - bloom) + 10 * phase(t, p, impact);
            break;
        case 7:
            s = 0.56 + 0.44 * bloom;
            rot = -1.6 * (t - p);
            break;
        case 8:
            s = 0.12 + 0.88 * bloom;
            head = 1.15;
            break;
        case 9:
            x = -10 * (1 - bloom);
            break;
    }
    for (let i = 0; i < 9; i++) {
        const age = phase(t, 0.38 * rand(i, k), 0.82 + 0.18 * rand(i, 16)),
            a = tau * rand(i, 13) + 0.56 * age;
        const r = (0.43 + 0.5 * rand(i, 0)) * 48 * ease(age);
        sprite(
            back,
            art.extra[1],
            k === 6 ? age * 80 - 42 : cos(a) * r,
            ground ? floorY - 8 * age : sin(a) * r,
            0.19 + 0.23 * age,
            a,
            0.49 * sin(PI * age),
        );
    }
    if (t <= impact) {
        sprite(body, reveal(art, head, -1, 0.42 * bell(t, impact, 0.044)), x, y, s, rot);
        // A narrow highlight sweeps over the facets before the break.
        const q = phase(t, p - 0.02, impact);
        if (q > 0 && q < 1) {
            body.save();
            body.globalCompositeOperation = 'source-atop';
            body.fillStyle = '#f8ffffa6';
            body.rotate(0.37);
            body.fillRect(round(q * 130) - 65, -70, 6, 140);
            body.restore();
        }
    } else {
        body.save();
        body.translate(x, y);
        body.rotate(rot);
        shards(body, art, ease(travel * 0.68));
        body.restore();
    }
    for (let i = 0; i < 24; i++) {
        const age = phase(t, 0.44 * rand(i, 32), 0.75 + 0.25 * rand(i, 11));
        const a = (tau * i) / 24 + (k === 5 ? 11 : 1.5) * age;
        const r = k === 5 ? 6 + 41 * age : 16 + 38 * age;
        const dx = k === 6 ? age * 108 - 54 : r * cos(a);
        const dy = k === 5 ? 48 - age * 100 : k === 6 ? sin(a) * 22 : sin(a) * r;
        const alpha = sin(PI * age) * (0.6 + 0.4 * sin(22 * age + i));
        if (i % 3 === 0) sprite(front, art.extra[0], dx, dy, 0.063 + 0.094 * rand(i, 7), a, alpha);
        else flare(front, dx, dy, (3 + 4 * rand(i, 9)) * alpha, '#9ceaff', alpha);
    }
    flare(
        front,
        k === 6 ? 32 : 0,
        ground ? floorY : k === 1 ? 44 : 0,
        23 * bell(t, impact, 0.076),
        '#8eeeff',
    );
}

function cut([back, body, front], art, t, p) {
    const k = art.spec.index;
    const hue = [
        '#5be6ff',
        '#ffda36',
        '#ff5830',
        '#d767ff',
        '#39eacf',
        '#92ff55',
        '#317eff',
        '#ffbf33',
        '#ff67cb',
        '#659cff',
    ][k];
    // Traverse the actual edge of the blade. The brightest source pixels
    // around the current cutting front supply origins for glints and sparks.
    const travel = phase(t, 0, p);
    const head = 1.09 * travel;
    const tail = 1.35 * phase(t, p * 0.8, 0.86) - 0.16;
    const late = phase(t, p, 1);
    const rot = k === 4 ? 1.4 * (t - p) : 0;
    const x = k === 1 ? late * 8 : 0,
        y = k === 6 ? late * 10 : 0;
    const w = k === 9 ? 1.14 - travel * 0.14 - late * 0.55 : 1;
    const ghost = reveal(art, head, tail - 0.14);
    const a = 1 - phase(t, p, 0.86);
    sprite(back, ghost, x - 6 * late, y + 7 * late, w * 1.05, rot - 0.055, 0.4 * a, 1.03);
    const img = reveal(art, head, tail, 0.33 * bell(t, p, 0.072));
    sprite(body, img, x, y, w, rot, 1 - phase(t, p + 0.05, 0.83), 1);
    if (k === 1) flare(front, 0, 0, 12 * bell(t, 0.42, 0.13), hue);
    if (k === 2 || k === 8 || k === 9) flare(front, 0, 0, 19 * bell(t, p, 0.105), hue);
    for (let i = 0; i < 34; i++) {
        const start = p * (0.02 + 0.9 * rand(i, k)),
            age = phase(t, start, start + 0.33 + 0.25 * rand(i, 7));
        if (age <= 0 || age >= 1) continue;
        const b = art.tips[floor((48 * start) / p)];
        if (!b) continue;
        const angle = tau * rand(i, 22),
            length = (8 + 19 * rand(i, 8)) * age;
        const ax = b.x + length * cos(angle),
            ay = b.y + length * sin(angle) + 9 * age * age;
        if (i % 4 === 0) sprite(front, art.extra[0], ax, ay, 0.07 + 0.095 * (1 - age), angle, 1 - age);
        else streak(front, ax, ay, 5 * cos(angle) * (1 - age), 5 * sin(angle) * (1 - age), 1.2, hue, 1 - age);
    }
    if (travel < 1) {
        const tip = art.tips[floor(travel * 48)];
        if (tip) sprite(front, art.extra[0], tip.x, tip.y, 0.3, rot, 0.94);
    }
    if (k === 5 || k === 0 || k === 7 || k === 3) {
        const d = k === 0 ? 0.98 : k === 3 ? -0.27 : 0;
        sprite(back, art.extra[1], -3, late * 16, 1.05, d, 0.54 * bell(t, p + 0.14, 0.21));
    }
    // Slowly falling flecks remain beyond the short, sharp stroke.
    for (let i = 0; i < 11; i++) {
        const u = phase(t, p + 0.17 * rand(i, k), 0.82 + 0.18 * rand(i, 8)),
            b = art.tips[i * 4 + 3];
        if (b) flare(front, b.x + sin(i) * u * 13, b.y + u * u * 21, 4 * sin(u * PI), hue, 0.8);
    }
}
// Three gold stars orbit on a tilted ellipse. Keep the white speed trails
// on the original orbit plane and spin each star about its own centre.
function separateStars(pixels) {
    const centers = [
        [-2, -22],
        [32, 4],
        [-31, 19],
    ];
    const shapes = centers.map(() => surface()),
        orbit = surface();
    const targets = [...shapes, orbit],
        buffers = targets.map((g) => g.createImageData(128, 128));
    for (const { x, y, j, color } of pixels) {
        const which = centers.findIndex(([cx, cy]) => hypot(x - cx, y - cy) < 16);
        buffers[which < 0 ? 3 : which].data.set(color, j);
    }
    targets.forEach((g, i) => g.putImageData(buffers[i], 0, 0));
    return { centers, orbit: orbit.canvas, shapes: shapes.map((g) => g.canvas) };
}
function dizzy([back, body, front], art, t, p) {
    const { centers, orbit, shapes } = art.stars;
    const grow = ease(t / 0.18),
        alpha = 1 - phase(t, 0.68, 0.98),
        turn = (t - p) * tau * 1.33;
    const y0 = 6 - 16 * ease(t * 0.92);
    sprite(back, orbit, 0, y0, grow, 0, alpha * (0.55 + 0.35 * cos(5 * turn)));
    for (const [i, [x, y]] of centers.entries()) {
        const a = atan2((y + 0.24 * x) / 24, x / 39) + turn;
        const px = 39 * cos(a) * grow,
            py = 24 * sin(a) * grow - 0.24 * px + y0;
        const scale = grow * (0.98 + 0.19 * sin(a));
        body.save();
        body.translate(px, py);
        body.rotate(turn * 0.6);
        body.scale(scale, scale);
        body.globalAlpha = alpha;
        body.drawImage(shapes[i], -64 - x, -64 - y);
        body.restore();
        flare(front, px, py, 10 * max(0, cos(3 * a)) ** 4, '#ffda35', alpha);
    }
}
function hit([back, body, front], art, t, p) {
    const k = art.spec.index;
    const [x, y] = [
        [0, 0],
        [31, 0],
        [11, -22],
        [0, 21],
        [0, -18],
        [0, 4],
        [-8, 0],
        [0, 0],
        [0, 0],
        [0, 9],
    ][k];
    const ground = k === 3 || k === 9,
        heavy = k === 5 || ground;
    const gold = k === 6 ? '#63dfff' : k === 5 ? '#ff3041' : '#ffb929';
    const charge = phase(t, 0, p),
        q = phase(t, p, 1);
    const power = ease(charge);
    const targets =
        k === 4
            ? [
                  [-20, 14, 0.09],
                  [20, 14, 0.24],
                  [0, -17, p],
              ]
            : [[x, y, p]];
    for (const [cx, cy, start] of targets) {
        const j = phase(t, start - 0.1, start + 0.32);
        pulse(
            back,
            cx * (1 - j * 0.4),
            cy,
            55 * ease(j),
            ground ? 0.28 : 1,
            gold,
            ramp(j, 0, 0.1, 0.24, 1),
            3 - 2 * j,
        );
        if (k !== 7) flare(front, cx, cy, 15 * bell(t, start, 0.082), gold, 0.9);
    }
    let sx = 0.14 + 0.86 * power,
        sy = sx,
        dx = 0,
        dy = 0,
        rot = 0,
        head = 1.11 * charge,
        alpha = 1 - phase(q, 0.14, 0.71);
    switch (k) {
        case 0:
            dx = -14 * (1 - charge) + q * 8;
            sy *= 1 + 0.12 * bell(t, p, 0.115);
            break;
        case 1:
            dx = -27 * (1 - charge) + q * 16;
            sy = 1;
            break;
        case 2:
            dy = 20 * (1 - power) - q * 17;
            rot = -0.15 * (1 - power);
            break;
        case 3:
        case 9:
            sx = power;
            sy = 0.38 + 0.62 * power;
            dy = (1 - sy) * 22;
            break;
        case 4:
            sx = sy = 1;
            head = 1.17 * charge;
            break;
        case 5:
            sx = sy = charge < 0.48 ? 0.21 : 0.6 + 0.4 * ease((charge - 0.48) * 2);
            rot = 0.035 * sin(76 * t);
            break;
        case 6:
            dx = 9 * bell(t, p + 0.05, 0.11);
            sx = 1 - 0.22 * bell(t, p + 0.045, 0.098);
            sy = 1;
            head = 1.2 * ease(charge);
            break;
        case 7:
            dizzy([back, body, front], art, t, p);
            return;
        case 8:
            sx = 1.15 - 0.15 * power - 0.26 * bell(t, p + 0.07, 0.1);
            sy = 0.58 + 0.42 * power;
            break;
    }
    if (ground && q > 0.14) shards(body, art, phase(q, 0.14, 0.98));
    else {
        if ([1, 2, 8].includes(k))
            sprite(back, art.original, dx - 4, dy + 4, sx * 1.12, rot, 0.26 * bell(t, p, 0.21), sy * 0.94);
        sprite(
            body,
            reveal(art, head, -1, 0.36 * bell(t, p, 0.054), ground ? 0 : phase(q, 0.24, 0.87) * 0.8),
            dx,
            dy,
            sx,
            rot,
            ground ? 1 : alpha,
            sy,
        );
    }
    for (let i = 0; i < (heavy ? 30 : 21); i++) {
        const [cx, cy, start] = targets[i % targets.length];
        const u = phase(t, start - 0.064 + 0.08 * rand(i, k + 4), 0.71 + 0.29 * rand(i, k + 6));
        if (u <= 0 || u >= 1) continue;
        const angle = ground
            ? -PI * rand(i, 4)
            : k === 1
              ? PI + 2.9 * (rand(i, 7) - 0.5)
              : k === 2
                ? PI / 2 + 2.1 * (rand(i, 2) - 0.5)
                : tau * rand(i, 5);
        const speed = (ground ? 87 : 61) * (0.48 + 0.56 * rand(i, 39));
        const r = u * speed * (1.9 - 0.95 * u),
            vx = cos(angle),
            vy = sin(angle);
        const px = cx + r * vx,
            py = cy + r * vy + (ground ? 69 : 16) * u * u;
        const alpha = ramp(u, 0, 0.08, 0.38, 1);
        const sparks = u < 0.19 ? back : front;
        if (ground && i % 2 === 0)
            sprite(sparks, art.extra[0], px, py, 0.06 + 0.15 * rand(i, 7), angle + u * 4, alpha);
        else if (ground && i % 3 === 0)
            sprite(back, art.extra[1], px * 0.72, 24 - u * 23, 0.1 + 0.31 * ease(u), angle, 0.75 * alpha);
        else {
            streak(sparks, px, py, -vx * 12 * (1 - u), -vy * 12 * (1 - u), 2.1 * (1 - u) + 0.7, gold, alpha);
            streak(sparks, px, py, -vx * 4 * (1 - u), -vy * 4 * (1 - u), 1, '#fff', alpha);
        }
    }
}
const animation = [explosion, electric, frost, cut, hit];
let feather;
function edgeMask() {
    const g = surface(),
        pixels = g.createImageData(128, 128);
    for (let y = 0; y < 128; y++)
        for (let x = 0; x < 128; x++) {
            const d = min(x, y, 127 - x, 127 - y);
            pixels.data[(y * 128 + x) * 4 + 3] = round(255 * phase(d, 1, 10));
        }
    g.putImageData(pixels, 0, 0);
    return g.canvas;
}
function paint(contexts, art, i) {
    for (const g of contexts) {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, 128, 128);
        g.translate(64, 64);
    }
    const { row, peak, count } = art.spec;
    if (i === count - 1) return;
    if (art.animate) art.animate(contexts, i);
    else animation[row](contexts, art, i / (count - 1), peak / (count - 1));
    // Fade escaping particles before the tile boundary, keeping adjacent cells clean.
    feather ??= edgeMask();
    for (const g of contexts) {
        g.save();
        g.globalCompositeOperation = 'destination-in';
        g.drawImage(feather, -64, -64);
        g.restore();
    }
}
// Preview and editing share the same painter, irrespective of seek order.
export function picturePreview(art) {
    const layers = [surface(), surface(), surface()];
    return (i) => {
        paint(layers, art, i);
        const g = surface();
        for (const layer of layers) g.drawImage(layer.canvas, 0, 0);
        return g.canvas;
    };
}
export function pictureProject(art) {
    const spec = art.spec;
    const ms = (i) => round((i * 1000) / spec.fps);
    const layers = spec.layers.map((name) => track(name, []));
    for (let i = 0; i < spec.count; i++) {
        const contexts = layers.map(() => surface());
        paint(contexts, art, i);
        contexts.forEach((g, j) => {
            g.setTransform(1, 0, 0, 1, 0, 0);
            layers[j].frames.push(frame(g.canvas, ms(i + 1) - ms(i)));
        });
    }
    const source = track('原画', [frame(art.original, ms(1))]);
    source.visible = false;
    source.hold = true;
    return { title: spec.name, w: 128, h: 128, cols: 8, loop: true, layers: [source, ...layers] };
}
