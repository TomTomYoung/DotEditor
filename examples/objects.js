import { entry, project, full, seq, cos, sin, ink, ivory } from './kit.js';
import { icon } from './basics.js';
const labels = [
    '宝箱 城門 松明 水車 風車 噴水 煙突 転移門 跳ね橋 吊り鐘 旗 王冠の台座 毒沼 水晶柱 振り子 看板 鍛冶の炉 落とし穴 回転刃 魔導書',
    '揺れる暖簾 換気扇 湯けむり 自動販売機 洗濯機 ネオンサイン 踏切 エレベーター 信号機 自動ドア ポスト 電子レンジ テレビ 扇風機 蛇口 コーヒー 雨傘 レコード 警告灯 シャッター',
    '警備ドローン レーダー 培養槽 認証ゲート ワープ装置 ホログラム 反応炉 プラズマ砲 タービン ロボットアーム 充電器 転送ベルト 酸素タンク 監視眼 通信アンテナ 衛星 パワーセル 防護壁 重力装置 脱出ポッド',
];
const B = '#445680',
    M = '#8babc5',
    W = '#985237',
    G = '#ffbf48',
    R = '#f05255',
    K = '#55eadb',
    D = '#243255',
    V = '#b486fc';
export function objectArt(index, { e, l, r, box, c, poly, star, text }, i, t) {
    const a = sin(t),
        b = cos(t),
        s = (1 - b) / 2,
        h = Math.round(26 * s),
        flash = i % 6 < 3 ? G : R;
    const disk = (x, y, z, col, center) => {
        e(x, y, z, z, ink);
        e(x, y, z - 2, z - 2, col);
        if (center) e(x, y, z - 5, z - 5, center);
    };
    const fan = (x, y, n, size, col, off = 0) => {
        seq(n, (_, u) => {
            const ang = t + u + off,
                X = x + cos(ang) * size,
                Y = y + sin(ang) * size;
            l(x, y, X, Y, ink, 4);
            l(x + 1, y + 1, X + 1, Y + 1, col, 2);
            e(X, Y, 3, 3, col);
        });
        disk(x, y, 6, G);
    };
    const cabinet = (col = B) => box(12, 6, 40, 52, col, ink, M);
    const bubbles = (x, y, width, col) =>
        seq(9, (j, u) => {
            let f = (t + u) % 1;
            e(x + width * sin(u * 4 + f * 0.2), y - 30 * f, 1 + 2 * f, 2 + 2 * f, col);
        });
    const lamp = (x, y, col) => {
        e(x, y, 7, 7, col + '35');
        e(x, y, 4, 4, col);
        e(x - 1, y - 1, 2, 2, ivory);
    };
    const oval = (x, y, w, h, col) => {
        e(x, y, w, h, col);
        e(x, y, w - 3, h - 2, D);
    };
    const fire = (x, y, z) => {
        for (let j = 0; j < 7; j++) {
            const q = (t + j * 0.33) % 1;
            let X = x + ((j - 3) * z) / 5 + sin(q) * 3;
            e(X, y - q * z, z / 4, 3 + z / 3, R);
            e(X, y + 2 - q * z * 0.72, z / 5, 2 + z / 5, G);
        }
        e(x, y, 4, 7, ivory);
    };
    const doors = (col, width) => {
        cabinet();
        box(15, 10, 34, 45, D);
        for (let x of [16, 48 - width]) box(x, 12, width, 42, col, ink, ivory);
    };
    const stamp = (id, x, y, size) => c.drawImage(icon(id, size), x, y);
    switch (index) {
        case 0:
            box(9, 33, 46, 22, W, ink, G);
            box(9, 21 - h * 0.52, 46, 14, W, ink, G);
            r(28, 29 - h * 0.52, 9, 8, G);
            if (h > 10) star(30, 27, 5, G);
            break;
        case 1:
            cabinet(W);
            r(17, 11, 30, 42, ink);
            for (let x = 17; x < 47; x += 5) r(x, 11, 3, 41 - h, M);
            r(17, 45 - h, 30, 4, W);
            break;
        case 2:
            box(28, 28, 8, 33, W);
            box(22, 29, 20, 6, B);
            fire(32, 24, 15);
            break;
        case 3:
            disk(31, 32, 27, W, D);
            fan(31, 32, 10, 22, G);
            for (let j = 0; j < 9; j++) r((j * 8 + i * 2) % 56, 54 + (j % 3) * 2, 7, 2, K);
            break;
        case 4:
            poly(ivory, 20, 60, 29, 21, 36, 21, 44, 60);
            box(28, 44, 9, 16, W);
            fan(31, 26, 4, 22, W);
            break;
        case 5:
            e(31, 48, 28, 10, M);
            e(31, 47, 25, 7, K);
            box(28, 23, 8, 24, B);
            seq(18, (j, u) => {
                let d = (t + u) % 1;
                e(32 + (j % 2 ? 21 : -21) * d, 22 + 76 * d * d - 51 * d, 2, 3, ivory);
            });
            break;
        case 6:
            box(20, 33, 23, 27, W);
            box(17, 31, 29, 6, R);
            bubbles(31, 32, 6, '#abbccbaa');
            break;
        case 7:
            oval(32, 32, 20, 29, V);
            seq(10, (_, u) => star(32 + 17 * sin(u + t), 32 + 24 * cos(u + t), 2, K));
            break;
        case 8:
            box(4, 40, 56, 14, B);
            r(9, 34, 45, 20, D);
            l(9, 38, 12 + 41 * s, 7 + 31 * s, W, 6);
            l(9, 8, 12 + 41 * s, 7 + 31 * s, G);
            break;
        case 9:
            l(31, 4, 31 + 9 * a, 19, W, 3);
            e(32 + 14 * a, 46, 6, 6, W);
            e(32 + 9 * a, 32, 16, 17, G);
            box(11 + 9 * a, 40, 42, 7, G);
            break;
        case 10:
            r(12, 4, 4, 56, W);
            for (let j = 0; j < 40; j++) {
                let y = 10 + (sin(t - j / 36) * j) / 7;
                r(16 + j, y, 1, 22, R);
                r(16 + j, y + 9, 1, 4, G);
            }
            break;
        case 11:
            box(12, 43, 40, 13, B);
            stamp(17, 13, 2 + 5 * a, 38);
            star(48, 17, 3 + 2 * a);
            break;
        case 12:
            e(32, 47, 30, 11, '#326548');
            bubbles(32, 48, 23, '#abeb49');
            break;
        case 13:
            stamp(77, 4, 4, 56);
            star(28 + 6 * a, 30 + 16 * b, 4, K);
            break;
        case 14:
            stamp(66, 3, 1, 56);
            l(31, 34, 31 + a * 8, 48, G, 2);
            e(32 + a * 8, 48, 4, 4, G);
            break;
        case 15:
            box(6, 4, 5, 56, W);
            box(7, 8, 50, 5, W);
            for (let x of [20, 46]) l(x, 11, x + a * 5, 26, G, 2);
            box(12 + a * 5, 25, 42, 23, W, ink, G);
            text('INN', 33 + a * 5, 41, 13);
            break;
        case 16:
            cabinet(W);
            box(17, 19, 30, 31, D);
            fire(32, 43, 17);
            break;
        case 17:
            box(3, 16, 58, 32, W);
            e(32, 32, 2 + h, 2 + h * 0.45, ink);
            break;
        case 18:
            disk(31, 32, 21, M);
            fan(31, 32, 8, 24, ivory);
            break;
        case 19:
            box(5, 14, 54, 36, W);
            box(7, 15, 24, 32, ivory);
            box(32, 15, 24, 32, ivory);
            for (let y = 19; y < 44; y += 5) r(12, y, 14, 1, W);
            poly(G, 31, 16, 52 - 40 * s, 6 + 6 * b, 52 - 40 * s, 39, 31, 46);
            break;
        case 20:
            r(4, 6, 56, 4, W);
            for (let y = 10; y < 48; y++)
                for (let j = 0; j < 3; j++) r(6 + j * 18 + sin(y / 60 + t) * 3, y, 17, 1, B);
            text('ゆ', 32, 37, 24);
            break;
        case 21:
            box(5, 5, 54, 54, M);
            disk(32, 32, 24, D);
            fan(32, 32, 5, 17, M);
            break;
        case 22:
            stamp(67, 3, 17, 47);
            bubbles(31, 38, 14, '#e2ffff99');
            break;
        case 23:
            cabinet(R);
            box(15, 9, 34, 26, ivory);
            seq(10, (j) => box(17 + (j % 5) * 6, 12 + Math.floor(j / 5) * 11, 5, 9, [K, G, R][j % 3]));
            box(18, 46, 28, 8, D);
            lamp(41, 39, flash);
            break;
        case 24:
            cabinet(M);
            disk(32, 35, 17, D, B);
            e(32 + 7 * a, 35 + 7 * b, 6, 5, K);
            r(18, 11, 12, 4, D);
            break;
        case 25:
            box(3, 14, 58, 35, D, B, flash);
            text('OPEN', 32, 39, 17, i % 5 ? K : B);
            break;
        case 26:
            r(10, 14, 5, 45, G);
            l(4, 9, 20, 23, G, 3);
            l(4, 23, 20, 9, G, 3);
            l(11, 47, 18 + 38 * s, 8 + 39 * s, R, 5);
            lamp(13, 31, flash);
            break;
        case 27:
            doors(M, 16 - h / 2);
            text(String(1 + Math.floor(8 * s)), 32, 10, 10, G);
            break;
        case 28:
            box(22, 4, 20, 55, D);
            [R, G, K].forEach((col, j) => lamp(32, 15 + j * 16, Math.floor(i / 4) === j ? col : B));
            break;
        case 29:
            doors('#588bab', 16 - h / 2);
            r(4, 4, 56, 8, M);
            break;
        case 30:
            box(15, 12, 34, 40, R);
            r(21, 18, 21, 5, D);
            box(20, 18 - h / 2, 23, 6 + h / 2, ivory);
            text('〒', 32, 43, 17);
            break;
        case 31:
            box(4, 13, 56, 38, M);
            box(7, 16, 38, 30, D);
            e(25, 36, 14, 4, ivory);
            box(12 + 11 * s, 24, 13, 10, G);
            lamp(52, 21, flash);
            break;
        case 32:
            stamp(61, 0, 0, 64);
            for (let y = 23; y < 41; y += 3) r(10, y, 25, 1, (i + y) % 4 ? K : ivory);
            break;
        case 33:
            r(29, 28, 6, 29, M);
            r(16, 56, 32, 4, B);
            disk(32, 25, 22, D);
            fan(32, 25, 3, 15, K);
            break;
        case 34:
            box(10, 13, 10, 40, M);
            box(11, 10, 34, 9, M);
            box(36, 13, 9, 12, M);
            e(40, 27 + 29 * t, 3, 4, K);
            break;
        case 35:
            disk(48, 40, 11, ivory, D);
            box(10, 30, 36, 25, ivory);
            e(28, 30, 18, 4, W);
            bubbles(28, 30, 6, '#ffedcd88');
            break;
        case 36:
            l(32, 17, 32, 54, W, 3);
            e(32, 25, 6 + 20 * s, 17, R);
            c.clearRect(5, 27, 54, 18);
            r(32, 27, 3, 26, W);
            break;
        case 37:
            disk(32, 32, 28, B, ink);
            disk(32, 32, 10, R);
            l(32 + 11 * a, 32 + 11 * b, 32 + 24 * a, 32 + 24 * b, M, 2);
            l(55, 4, 45, 31, G, 3);
            break;
        case 38:
            box(9, 44, 46, 12, D);
            e(32, 31, 18, 18, R);
            r(14, 31, 37, 12, R);
            lamp(32 + 13 * a, 29, flash);
            break;
        case 39:
            cabinet();
            r(16, 10, 32, 44, D);
            for (let y = 10; y < 49 - h; y += 4) box(16, y, 32, 5, M);
            break;
        case 40:
            for (let x of [9, 46]) {
                r(x, 16 + a * 4, 7, 20, M);
                r(x - 6, 16 + a * 4, 20, 2, K);
            }
            box(14, 25 + a * 4, 36, 16, B);
            lamp(32, 34 + a * 4, R);
            break;
        case 41:
            disk(32, 32, 28, D);
            oval(32, 32, 16, 16, B);
            l(32, 32, 32 + 25 * a, 32 + 25 * b, K, 2);
            lamp(21, 26, s > 0.45 ? K : B);
            break;
        case 42:
            cabinet();
            box(15, 11, 34, 38, '#177577');
            e(32, 29 + a * 4, 9, 12, '#74c993');
            bubbles(32, 48, 12, K);
            break;
        case 43:
            for (let x of [5, 48]) box(x, 6, 11, 51, B);
            for (let j = 0; j < 4; j++) r(15, 9 + j * 12 + a * 4, 34, 2, i % 6 ? K : R);
            break;
        case 44:
            disk(32, 32, 29, D);
            seq(4, (j) => oval(32, 32, 6 + ((j * 6 + i) % 22), 6 + ((j * 6 + i) % 22), K));
            break;
        case 45:
            box(9, 49, 46, 9, B);
            stamp(99, 12, 5 + 3 * a, 40);
            for (let y = i % 4; y < 48; y += 4) r(10, y, 44, 2, '#3cccea99');
            break;
        case 46:
            disk(32, 32, 29, B, D);
            seq(3, (_, u) => oval(32, 32, 11 + 12 * Math.abs(sin(t + u)), 20, K));
            lamp(32, 32, G);
            break;
        case 47:
            box(5, 16, 17, 34, B);
            box(18, 21, 25, 18, M);
            r(21, 28, 23, 4, K);
            lamp(43 + 13 * t, 30, K);
            break;
        case 48:
            disk(32, 32, 28, B, D);
            fan(31, 32, 12, 21, M);
            break;
        case 49:
            box(4, 48, 28, 10, B);
            l(12, 47, 26, 15, M, 6);
            l(26, 15, 48, 24 + a * 11, B, 6);
            disk(29, 18, 8, G);
            box(45, 23 + a * 11, 10, 14, K);
            break;
        case 50:
            box(15, 8, 34, 49, B);
            r(24, 4, 15, 5, M);
            for (let j = 0; j < i / 2; j++) r(20, 47 - j * 6, 24, 4, K);
            break;
        case 51:
            box(2, 39, 60, 16, B);
            seq(5, (j) => disk(9 + j * 11, 47, 5, M));
            box(((i * 5) % 60) - 5, 21, 17, 18, G, ink, ivory);
            break;
        case 52:
            box(18, 12, 27, 44, M);
            box(23, 5, 14, 10, B);
            disk(31, 26, 10, D);
            l(31, 26, 31 + a * 7, 22, R, 2);
            text('O₂', 31, 49, 12, B);
            break;
        case 53:
            oval(32, 32, 29, 17, B);
            disk(32 + 11 * a, 32, 13, K, ink);
            star(30 + 11 * a, 30, 3);
            break;
        case 54:
            box(18, 48, 28, 8, M);
            l(31, 50, 21, 18, B, 4);
            l(31, 50, 43, 18, B, 4);
            e(32, 21, 17, 7, M);
            oval(32, 21, 6 + 23 * t, 4 + 14 * t, K);
            break;
        case 55:
            disk(31, 31, 16, B);
            for (let d of [-1, 1]) {
                l(31, 31, 31 + 24 * a * d, 31 + 24 * b * d, M, 2);
                box(26 + 23 * a * d, 24 + 23 * b * d, 12, 15, K);
            }
            break;
        case 56:
            box(19, 6, 26, 51, D);
            for (let j = 0; j < 6; j++) r(23, 10 + j * 7, 18, 4, (j + i) % 6 < 3 ? K : B);
            star(33, 15 + h, 5);
            break;
        case 57:
            e(32, 45, 28, 13, B);
            oval(32, 32, 28, 26, K);
            for (let y = 14; y < 48; y += 6) r(12, y + (i % 6), 40, 2, '#67edff88');
            break;
        case 58:
            for (let y of [6, 50]) box(9, y, 46, 9, M);
            poly(V, 19, 31 + a * 8, 32, 19 + a * 8, 45, 31 + a * 8, 32, 43 + a * 8);
            oval(32, 32, 28, 7, K);
            break;
        case 59:
            e(32, 34, 17, 24, M);
            e(32, 28, 14, 12, D);
            r(18, 20, 29, 3 + h * 0.6, B);
            lamp(32, 49, flash);
    }
}
export const objects = labels.flatMap((list, g) =>
    list.split(' ').map((name, k) => {
        let i = g * 20 + k;
        return entry(
            'object-' + i,
            name,
            '動く小物',
            ['ファンタジー', '現代', 'SF'][g],
            name +
                'の基準位置を決め、12コマを100msずつ並べます。' +
                (['湯けむり', '煙突', '培養槽', 'コーヒー', '毒沼'].includes(name)
                    ? '粒ごとに開始位置をずらし、上端で循環します。'
                    : '1コマ目と折り返しの7コマ目を比較して動きの幅を調整できます。'),
            () => {
                const p = project(name, 64);
                full(p, name, 12, 100, (d, iFrame, t) => objectArt(i, d, iFrame, t));
                return p;
            },
        );
    }),
);
