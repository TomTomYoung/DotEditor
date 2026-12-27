import { project, add, full, repeat, rng, sin, entry, ink, ivory } from './kit.js';
import { actors } from './cast.js';
const bark = '#522c32',
    wood = '#aa5c3d',
    gold = '#f1ab59';
function pool({ r, e, l, box }) {
    const rand = rng(103);
    r(0, 0, 352, 208, '#304042');
    for (let i = 0; i < 320; i++) {
        let x = rand() * 352,
            y = rand() * 196;
        e(x, y, 9, 8, '#193643');
        e(x - 1, y - 2, 8, 7, '#24514a');
        e(x - 2, y - 5, 6, 4, '#418050');
        e(x - 3, y - 7, 4, 2, '#87ad55');
    }
    for (let x = 10; x < 344; x += 16) {
        box(x, 9, 16, 145, '#824831', bark, gold);
        r(x + 4, 13, 1, 125, wood);
        r(x + 9, 18, 1, 121, bark);
    }
    for (const y of [11, 38, 68]) {
        box(8, y, 338, 6, wood, bark, gold);
    }
    for (let x = 15; x < 345; x += 40) box(x, 7, 7, 122, wood, bark, gold);
    for (let j = 0; j < 3; j++)
        for (let x = 6; x < 346; x += 10) {
            box(x, 5 + j * 5, 11, 9, '#34405b', ink, '#72829a');
            r(x + 2, 7 + j * 5, 2, 5, '#56637b');
        }
    box(20, 51, 311, 94, '#695c59', bark, gold);
    for (let y = 52; y < 140; y += 10)
        for (let x = 21; x < 326; x += 12)
            box(x, y, 13, 11, rand() < 0.5 ? '#be9b75' : '#d5b58b', '#896656', '#f4d098');
    box(38, 59, 169, 74, '#194458', ink, '#fce3a6');
    box(42, 62, 161, 68, '#327f86', '#784b44', '#ffcf7e');
    r(46, 67, 153, 59, '#3cb9b2');
    r(46, 75, 153, 51, '#61d4c2');
    for (let i = 0; i < 150; i++) {
        let x = 47 + rand() * 140,
            y = 69 + rand() * 54;
        r(x, y, rand() * 10 + 1, 1, ['#b0f1c8', '#38adae', '#4ec7b3'][i % 3]);
    }
    for (let x = 26; x < 220; x += 9) {
        let y = 50 + rand() * 7;
        e(x, y, 10, 7, '#313548');
        e(x, y - 2, 9, 6, '#616472');
        e(x - 2, y - 5, 6, 3, '#adb39b');
    }
    for (let x of [34, 185, 208])
        for (let j = 0; j < 13; j++) {
            const X = x + rand() * 29 - 14,
                Y = 23 + rand() * 22;
            e(X, Y, 10, 10, '#19363b');
            e(X, Y - 2, 9, 9, '#326953');
            e(X - 2, Y - 5, 8, 6, '#649849');
            e(X - 4, Y - 8, 4, 3, '#bcd966');
        }
    for (let y = 139; y < 211; y += 7)
        for (let x = 9 - (y % 3) * 24; x < 345; x += 70) {
            box(
                Math.max(9, x),
                y,
                Math.min(345, x + 70) - Math.max(9, x),
                8,
                y % 2 ? wood : '#bd7446',
                bark,
                '#e59952',
            );
            for (let j = 0; j < 3; j++) r(10 + rand() * 314, y + 2 + rand() * 4, 13, 1, '#975338');
        }
    for (const x of [10, 335]) box(x, 31, 7, 177, wood, bark, gold);
    for (const x of [25, 322]) {
        e(x, 187, 14, 6, '#45253588');
        box(x - 10, 171, 22, 15, wood, bark, gold);
        for (let j = -9; j <= 9; j += 3) {
            l(x, 174, x + j, 147 + rand() * 17, '#23504a', 3);
            l(x, 172, x + j, 147 + rand() * 17, '#79b34f', 2);
        }
    }
}
function lantern({ r, e, l }, i, t) {
    l(9, 0, 9, 7, ink, 2);
    e(10, 17, 9, 13, bark);
    e(10, 16, 8, 12, '#dd4227');
    e(9, 15, 6, 10, i % 2 ? '#ffa347' : '#ffba59');
    for (let y = 9; y < 26; y += 4) r(3, y, 15, 1, '#d4423188');
    r(5, 3, 11, 3, ink);
    r(5, 27, 11, 3, ink);
    r(9 + sin(t), 30, 2, 4, gold);
}
function booth({ r, box, text }) {
    box(0, 1, 97, 88, wood, bark, gold);
    for (let x = 4; x < 95; x += 5) r(x, 2, 2, 83, '#823932');
    box(10, 4, 77, 22, '#6b3228', ink, gold);
    text('ひ な た 湯', 48, 21, 14);
    box(23, 28, 51, 57, '#291d34', bark, gold);
    for (let x of [4, 76]) {
        box(x, 29, 17, 32, '#ffc96b', bark, ivory);
        for (let i = 0; i < 4; i++) r(x, 34 + i * 7, 16, 1, bark);
        r(x + 8, 30, 1, 30, bark);
    }
    for (let y = 0; y < 4; y++) box(17, 82 + y * 4, 63, 5, wood, bark, gold);
}
function vendor({ box, r }, i) {
    box(0, 0, 34, 58, '#b82837', ink, '#ff8e68');
    box(2, 4, 30, 25, '#ffebb6', bark, ivory);
    for (let y of [7, 17])
        for (let x = 4; x < 29; x += 5) {
            box(x, y, 5, 8, ['#e64542', '#46a1bd', '#f3af48'][x % 3], bark, ivory);
            r(x, y + 8, 4, 1, '#535378');
        }
    r(22, 32, 8, 5, ink);
    r(23, 33, 4, 1, i % 3 ? '#abef58' : gold);
    box(5, 43, 24, 8, ink, bark, '#ef583b');
}
function steam({ e }, i, t) {
    for (let j = 0; j < 12; j++) {
        const a = (t + j * 0.39) % 1;
        e(
            19 + (j % 4) * 11 + sin(a + j * 0.2) * 6,
            54 - 44 * a,
            6 + 9 * a,
            3 + 9 * a,
            'rgba(246,255,239,' + 0.23 * sin(0.5 * a) + ')',
        );
    }
}
async function make() {
    const sprite = await actors(),
        p = project('ひなた湯の一日', 352, 208);
    p.cols = 12;
    full(p, '檜の露天風呂と中庭', 1, 150, pool);
    repeat(
        add(p, '湯面・柚子', 154, 60, 46, 66, 12, 150, ({ r, e, star }, i, t) => {
            for (let j = 0; j < 18; j++) {
                let x = 8 + ((j * 127) % 134),
                    y = 6 + ((j * 19) % 46);
                r(x + 4 * sin(t + j * 0.1), y, 6, 1, '#dcfff3');
                if (j % 4 === i % 4) star(x, y, 2);
            }
            for (let j = 0; j < 7; j++) {
                let x = 24 + ((j * 67) % 106) + sin(t + j * 0.3) * 3,
                    y = 10 + ((j * 39) % 41) + sin(t + j * 0.1) * 2;
                e(x, y + 2, 6, 1, '#268e95');
                e(x, y, 4, 3, '#c57b2e');
                e(x, y - 1, 3, 3, '#ffdb5f');
                r(x, y - 4, 3, 2, '#59934a');
            }
        }),
        96,
    );
    add(p, '玄関・看板', 97, 100, 226, 14, 1, 150, booth);
    repeat(
        add(p, '揺れる暖簾', 54, 36, 248, 42, 12, 150, ({ r, text }, i, t) => {
            for (let y = 0; y < 32; y++)
                for (let j = 0; j < 3; j++) {
                    const x = 2 + 17 * j + (y / 16) * sin(t + y / 95 + j * 0.09);
                    r(x, y, 16, 1, '#183059');
                    r(x + 2, y, 13, 1, '#304484');
                    r(x + 4, y, 3, 1, '#405399');
                }
            text('ゆ', 27, 24, 21);
            r(0, 0, 54, 2, gold);
        }),
        96,
    );
    repeat(add(p, '牛乳の自販機', 34, 58, 293, 108, 8, 150, vendor), 96);
    for (const [who, y, start, end] of [
        [1, 99, 224, 127],
        [0, 130, 53, 242],
    ]) {
        let layer = add(p, who ? '澪・湯加減の確認' : '悠介・巡回', 44, 60, 0, y, 96, 150, ({ c, e }, i) => {
            let moving = i < 32 || (i >= 48 && i < 80);
            let dir = moving ? (i < 32 !== !!who ? 1 : 3) : who && i < 48 ? 2 : 0;
            e(22, 55, 15, 3, '#30193077');
            c.drawImage(sprite(who, dir, moving ? i % 4 : 0, 44, 56), 0, 0);
        });
        layer.frames.forEach(
            (f, i) =>
                (f.key = {
                    ...layer.base,
                    x: layer.base.x + start + (end - start) * Math.max(0, Math.min(1, i / 32, (80 - i) / 32)),
                }),
        );
    }
    for (let j = 0; j < 3; j++)
        repeat(add(p, '湯けむり ' + (j + 1), 78, 62, 35 + j * 50, 23 + (j % 2) * 31, 24, 150, steam), 96);
    let shade = full(p, '朝・昼・夕・夜', 48, 300, ({ r }, i, t) => {
        const a = Math.max(0, sin(t - 0.34));
        r(0, 0, 352, 208, 'rgba(247,96,30,' + 0.28 * (1 - Math.min(1, Math.abs(i - 18) / 7)) + ')');
        r(0, 0, 352, 208, 'rgba(12,19,71,' + 0.63 * a + ')');
    });
    shade.overlay = true;
    for (const x of [70, 146, 216, 314]) {
        let halo = add(p, '灯り ' + x, 84, 84, x - 32, -6, 24, 600, ({ c, r }, i, t) => {
            let g = c.createRadialGradient(42, 42, 3, 42, 42, 42);
            g.addColorStop(0, '#ffc450');
            g.addColorStop(1, '#ff802000');
            c.globalAlpha = 0.13 + 0.76 * Math.max(0, sin(t - 0.34));
            r(0, 0, 84, 84, g);
        });
        halo.blend = 'lighter';
        halo.overlay = true;
        repeat(add(p, '提灯 ' + x, 21, 34, x, 18, 8, 150, lantern), 96);
    }
    return p;
}
export const hinata = entry(
    'hinata',
    'ひなた湯の一日',
    '情景デモ',
    '湯けむり団地',
    '床と湯船を描き、悠介と澪に移動キーを設定。湯面は12コマ、湯けむりは24コマで循環し、日が暮れると提灯の光を加算します。',
    make,
    { chapters: ['朝', '昼', '夕', '夜'].map((s, i) => [s, [0, 2400, 5400, 8100][i]]) },
);
