import { entry, project, full, cos, sin, ivory } from './kit.js';
import { trajectory, paths } from '../modules/board/animation/trajectories.js';
import { renderGraph } from '../modules/board/animation/node-render.js';
import { makeNode } from '../modules/board/animation/node-model.js';
const types = [
    [
        '炎・燃焼',
        'ff5728',
        'ffdd5c',
        '火炎放射 火球 紅蓮の渦 火雨 間欠炎 双火輪 爆炎 十字火 炎の竜巻 火囲い',
        '菱形',
    ],
    ['水・液体', '2386ee', '67f8ee', '水流弾 水玉 水の渦 驟雨 噴水 双潮 飛沫 水十字 水柱 水鏡', 'リング'],
    [
        '風・竜巻',
        '1cbc9c',
        'd5ffba',
        '風刃 風弾 旋風 木枯らし 吹き上げ 双つむじ 突風 交差風 竜巻 風の盾',
        '円',
    ],
    ['土・岩石', 'a55742', 'ffc18f', '地割れ 投石 流砂 落石 隆起 岩の衛星 破砕 地の亀裂 砂塵 岩壁', '四角'],
    ['光・聖', 'f99336', 'fff9aa', '光条 聖弾 銀河 星降り 暁 聖輪 閃光 聖十字 光柱 聖域', '星'],
    [
        '闇・呪術',
        '694abd',
        'd586ff',
        '闇の波動 呪弾 奈落 黒雨 冥府の手 呪縛 暗黒爆発 逆十字 闇の柱 魔封陣',
        '菱形',
    ],
    [
        '毒・腐食',
        '55902e',
        'c1ed44',
        '酸の噴射 毒瓶 蝕む霧 酸性雨 毒泉 双蛇 毒破裂 腐食の刻印 瘴気 毒の檻',
        '円',
    ],
    [
        '回復・蘇生',
        '27bf84',
        'bdfad8',
        '治癒の波 命の滴 癒しの螺旋 恵みの雨 蘇生 双翼 全体回復 救急 治癒の柱 浄化の結界',
        '十字',
    ],
    [
        '強化・弱体',
        'd44963',
        'ffc490',
        '士気上昇 加護の矢 素早さ上昇 速度低下 攻撃強化 連携強化 能力解除 封印 防御強化 弱体耐性',
        '菱形',
    ],
    [
        '防御・障壁',
        '3968e1',
        '9ccfff',
        '偏向波 迎撃 防護螺旋 反射片 防壁展開 二重盾 弾き返し 交差盾 風圧防御 六角障壁',
        '四角',
    ],
    [
        '召喚・転移',
        'ab50db',
        'fabaf7',
        '空間の歪み 座標跳躍 転移口 召喚片 精霊召喚 双門 帰還 交差門 異界通路 召喚陣',
        'リング',
    ],
    [
        'レーザー・機械',
        'dc2759',
        '59fbff',
        '曲射レーザー 擲弾 追尾光線 衛星砲 ブースター 電子軌道 機雷 交差レーザー 磁場 電磁障壁',
        '十字',
    ],
];
const counts = [22, 18, 26, 16, 19, 22, 16, 12, 32, 36];
function graphFor(name, g, k, col, hi, shape) {
    const nodes = [],
        links = [];
    function node(kind, x, y, values = {}, inputs = {}) {
        const id = nodes.length + 1;
        nodes.push(makeNode(id, kind, x, y, values));
        for (let [input, [from, output]] of Object.entries(inputs)) links.push([from, output, id, input]);
        return id;
    }
    const time = node('time', 0, 50),
        course = node('course', 210, 50, { 軌道: paths[k], 個数: counts[k] }, { 周期: [time, '周期'] });
    let pts = course;
    if ([2, 5, 6].includes(g))
        pts = node(
            'warp',
            430,
            30,
            { 強さ: [4, 7, 3][[2, 5, 6].indexOf(g)], 周波数: 0.46 },
            { 点群: [course, '点群'], 位相: [time, '周期'] },
        );
    if ([3, 7, 8].includes(g)) {
        const rand = node('random', 220, 320, { 個数: counts[k], 最小: 0.35, 最大: 1.4, 種: g + 1 });
        pts = node('scale', 440, 50, {}, { 点群: [course, '点群'], 倍率列: [rand, '数列'] });
    }
    const input = { 点群: [pts, '点群'] };
    let back;
    if (g === 0) back = node('plume', 670, 0, { 炎色: col, 半径: 7, 熱量: 1.2 }, input);
    else if ([3, 4, 6].includes(k) || [1, 4, 6, 7].includes(g))
        back = node('paint', 670, 0, { 形: g === 1 ? 'リング' : shape, 色: col, 直径: 13, 発光: 6 }, input);
    else
        back = node(
            'path',
            670,
            0,
            { 色: col, 太さ: g === 11 ? 4 : 2, 閉じる: k === 9 || g === 10, 発光: 5 },
            input,
        );
    const front = node(
        'paint',
        670,
        340,
        { 形: shape, 色: hi, 発光: 3, 直径: g === 7 ? 10 : 6 },
        { ...input, ...(g === 7 ? {} : { 角度: [time, '角度'] }) },
    );
    const blend = node(
        'blend',
        920,
        110,
        { 方法: g === 3 ? '通常' : '加算' },
        { 背景: [back, '画像'], 前景: [front, '画像'] },
    );
    node('output', 1140, 110, {}, { 画像: [blend, '画像'] });
    return { name, version: 1, w: 128, h: 128, count: 16, fps: 20, seed: g * 10 + k + 1, nodes, links };
}
function motif({ l, e, r, star, poly, box }, g, x, y, z, t, col, hi) {
    const a = sin(t),
        b = cos(t);
    switch (g) {
        case 0:
            poly(col, x - z, y, x + z * a, y - 3 * z, x + z, y, x, y + z);
            e(x, y, z * 0.57, z, hi);
            break;
        case 1:
            e(x, y, z, z, col);
            e(x - 1, y - 1, z * 0.7, z * 0.6, hi);
            r(x - 2, y - 2, 2, 2, ivory);
            break;
        case 2:
            for (let j = 0; j < 6; j++)
                l(
                    x - 6 + j * 2,
                    y + 3 * sin(t + j * 0.08),
                    x - 4 + j * 2,
                    y + 3 * sin(t + (j + 1) * 0.08),
                    j < 4 ? col : hi,
                    2,
                );
            break;
        case 3:
            poly(col, x - z, y, x, y - z * 1.7, x + z, y - z, x + z, y + z, x - z, y + z);
            l(x - z, y, x, y - z, hi, 2);
            break;
        case 4:
            star(x, y, z * 1.8, col);
            star(x, y, z, ivory);
            break;
        case 5:
            poly(col, x, y - z * 2, x + z, y, x, y + z * 2, x - z, y);
            star(x, y, z * 0.6, hi);
            break;
        case 6:
            e(x, y, z, 1.2 * z, col);
            e(x + z, y + z, z * 0.7, z * 0.7, hi);
            e(x - 1, y - 1, 1, 1, ivory);
            break;
        case 7:
            r(x - z, y - 1, z * 2, 3, col);
            r(x - 1, y - z, 3, z * 2, hi);
            star(x, y, 2, ivory);
            break;
        case 8:
            for (let j of [-1, 1]) l(x, y - z, x + j * z, y + z, hi, 2);
            r(x - 1, y, 3, z * 2, col);
            break;
        case 9:
            box(x - z, y - z, z * 2 + 1, z * 2 + 1, col, hi, ivory);
            break;
        case 10:
            for (let j = 0; j < 4; j++) {
                const q = j / 4 + t;
                l(
                    x + z * cos(q),
                    y + z * sin(q),
                    x + z * cos(q + 0.25),
                    y + z * sin(q + 0.25),
                    j % 2 ? hi : col,
                    2,
                );
            }
            break;
        case 11:
            l(x - z * b, y - z * a, x + z * b, y + z * a, col, 4);
            l(x - z * b + 1, y - z * a + 1, x + z * b + 1, y + z * a + 1, hi, 2);
    }
}
export function fxFrame(d, g, k, t, layer = 1) {
    const [, base, bright] = types[g],
        col = '#' + base,
        hi = '#' + bright;
    let prev;
    trajectory(paths[k], t, counts[k]).forEach(([dx, dy, z], i) => {
        const x = 64 + dx,
            y = 64 + dy;
        if (layer === 0) {
            d.e(x, y, 9 * z, 8 * z, col + '33');
            if (prev && [0, 1, 2, 8, 9].includes(k)) d.l(...prev, x, y, col, 2);
            prev = [x, y];
        } else if (layer === 1) motif(d, g, x, y, Math.max(2, Math.round(5 * z)), t + i * 0.07, col, hi);
        else if (i % 3 === 0) d.star(x + sin(t + i) * 6, y - 8 * cos(t + i * 0.73), 2, ivory);
    });
}
export const effects = types.flatMap(([category, base, bright, labels, shape], g) =>
    labels.split(' ').flatMap((label, k) =>
        [false, true].map((node) => {
            const key = 'fx-' + g + '-' + k + '-',
                name = label + (node ? '・ノード' : '・画像');
            return entry(
                key + (node ? 'node' : 'image'),
                name,
                'エフェクト',
                category,
                paths[k] +
                    'に' +
                    counts[k] +
                    '点を配置。' +
                    (node
                        ? '「軌道を描く」の個数を変え、発光と合成方法を調整します。'
                        : '背面に軌跡、中央に粒、前面に閃きを描きます。各層16コマ、50ms間隔。'),
                (thumbnail = false) => {
                    const p = project(name, 128);
                    p.cols = 4;
                    if (node) {
                        const { graph, frames } = renderGraph({
                            posterFrame: thumbnail ? 5 : undefined,
                            graph: graphFor(label, g, k, '#' + base, '#' + bright, shape),
                        });
                        const l = full(p, label, frames.length, 50, ({ c }, i) =>
                            c.putImageData(frames[i], 0, 0),
                        );
                        l.graph = graph;
                    } else
                        ['軌跡', '本体', '閃き'].forEach((title, j) =>
                            full(p, title, 16, 50, (d, i, t) => fxFrame(d, g, k, t, j)),
                        );
                    return p;
                },
                {
                    links: [
                        [node ? '対の画像版を見る' : '対のノード版を見る', key + (node ? 'image' : 'node')],
                    ],
                    start: 250,
                },
            );
        }),
    ),
);
