import { entry, project, full, ivory, sin, seq } from './kit.js';
import { icon } from './basics.js';
const themes = [
    ['王国', '#211b46', '#f6c459', '#9466f3', '星の城塞', '勇者よ、橋を渡れ。', '王都の騎士'],
    ['銭湯', '#142e48', '#74dbda', '#ee665e', 'ひなた湯', 'お湯が戻りましたよ。', '三浦 澪'],
    ['宇宙', '#0a162e', '#5bc9ff', '#49ec9d', '軌道艦隊', '三番艦、出撃します。', '通信士'],
    ['森', '#19312d', '#acd968', '#ea9741', '森の番人', 'この先は獣道だ。', '森の狩人'],
    ['怪奇', '#261d2e', '#f97f91', '#b576c4', '午前二時の病棟', '……誰か、いるの？', '当直医'],
];
const groups = [
    'HP・MP・EXP',
    'コマンド',
    '会話',
    '持ち物',
    '装備',
    'スキルツリー',
    'カーソル',
    'ダメージ数字',
    '状態アイコン',
    'タイトル',
];
const hints = [
    'ゲージの現在値を幅・点灯数・円弧に変換',
    '選択中のコマンドに印を移動',
    '台詞を一文字ずつ表示',
    '持ち物と選択枠を別々に配置',
    '装備アイコンと能力値を配置',
    '習得の順に経路を点灯',
    '振り幅を変えて選択先を強調',
    '数字ごとに跳ねる時刻をずらす',
    '残り時間を周囲の点灯で表示',
    'ロゴの前に光点を重ねる',
];
export const interfaces = groups.flatMap((category, g) =>
    themes.map(([theme, bg, line, accent, logo, dialog, role], k) => {
        const name = category + '・' + theme;
        return entry(
            'ui-' + g + '-' + k,
            name,
            'ゲームUI',
            category,
            hints[g] + '。背景のベクター図形を選択して幅・高さ・色を編集できます。',
            () => {
                const p = project(name, 192, 96),
                    frame = [3 + k, 4, 186 - 2 * k, 88, 1],
                    iconId = [91, 96, 99, 95, 98][k];
                p.palette = [bg, line, accent, ivory, '#ff6a64', '#63bafa', '#a7ef98'];
                const base = full(p, 'ベクター下地', 1, 100, ({ r }) => r(...frame.slice(0, 4), bg));
                base.frames[0].shape = { values: frame, type: 0, fill: true, color: bg };
                full(p, '縁飾り', 1, 100, ({ l, r, e, star }) => {
                    switch (k) {
                        case 0:
                            for (const y of [6, 89]) r(5, y, 182, 1, line);
                            for (const x of [5, 186]) r(x, 6, 1, 84, line);
                            for (let x of [6, 185]) for (let y of [7, 88]) star(x, y, 3);
                            break;
                        case 1:
                            for (let x = 8; x < 184; x += 8) {
                                e(x, 8, 4, 3, line);
                                e(x, 6, 4, 3, bg);
                            }
                            r(8, 87, 176, 2, line);
                            break;
                        case 2:
                            for (let x of [8, 175]) for (let y of [8, 87]) r(x, y, 10, 2, line);
                            for (let j = 0; j < 6; j++) l(145 + j * 6, 5, 140 + j * 6, 10, line, 2);
                            break;
                        case 3:
                            for (let y of [9, 86]) {
                                r(8, y, 176, 1, line);
                                for (let x = 12; x < 185; x += 13) e(x, y - 1, 3, 1, line);
                            }
                            break;
                        case 4:
                            for (let x of [10, 181]) for (let y = 7; y < 90; y += 6) r(x, y, 1, 4, accent);
                            r(14, 8, 164, 1, line);
                            r(14, 87, 164, 1, line);
                    }
                });
                const sprites = new Map();
                full(p, category, 12, 110, ({ r, e, c, box, star, text, l, poly }, i, t) => {
                    const stamp = (id, x, y, size) => {
                        const key = id + '-' + size;
                        if (!sprites.has(key)) sprites.set(key, icon(id, size));
                        c.drawImage(sprites.get(key), x, y);
                    };
                    let choice = Math.floor(t * 4),
                        a = sin(t);
                    switch (g) {
                        case 0:
                            ['HP', 'MP', 'EXP'].forEach((s, j) => {
                                let y = 21 + j * 22,
                                    v = [0.75 - 0.19 * a, 0.47 + 0.2 * a, 0.24 + 0.61 * t][j],
                                    color = p.palette[4 + j];
                                if (k === 1) {
                                    const x = 43 + j * 53;
                                    text(s, x, 74, 11);
                                    seq(24, (_, u) =>
                                        e(
                                            x + 18 * sin(u),
                                            41 - 18 * sin(u + 0.25),
                                            2,
                                            2,
                                            u < v ? color : accent,
                                        ),
                                    );
                                    text(Math.floor(v * 100), x, 45, 11, color);
                                } else {
                                    text(s, 34, y + 10, 10, line);
                                    if (k === 0 || k === 4) {
                                        box(54, y, 112, 12, bg, line);
                                        r(56, y + 2, Math.round(v * 108), 8, color);
                                        if (k === 4) text(Math.floor(v * 100) + '%', 105, y + 10, 9);
                                    } else
                                        seq(12, (j) => {
                                            if (k === 2)
                                                l(
                                                    55 + j * 9,
                                                    y + 10,
                                                    59 + j * 9,
                                                    y,
                                                    j / 12 < v ? color : '#324653',
                                                    5,
                                                );
                                            else e(59 + j * 9, y + 4, 3, 4, j / 12 < v ? color : accent);
                                        });
                                }
                            });
                            break;
                        case 1:
                            ['攻撃', '特技', '道具', '防御'].forEach((s, j) => {
                                let [x, y] = [
                                    [79, 21 + j * 17],
                                    [50 + 90 * (j % 2), 30 + (j >> 1) * 34],
                                    [36 + j * 40, 48],
                                    [96 + 58 * sin(j / 4), 47 - 25 * sin(j / 4 + 0.25)],
                                    [50 + j * 26, 20 + j * 17],
                                ][k];
                                if (j === choice) box(x - 19, y - 8, 39, 17, accent, line);
                                text(s, x, y + 5, 11, j === choice ? ivory : line);
                            });
                            break;
                        case 2: {
                            const right = k === 1 || k === 4;
                            stamp(iconId, right ? 128 : 14, 23, 48);
                            const x = right ? 19 : 66;
                            text(role, x, 34, 11, line, 'left');
                            text(dialog.slice(0, i + 1), x, 56, 10, ivory, 'left');
                            if (i > 7) poly(accent, 107, 70, 119, 70, 113, 76 + a * 2);
                            break;
                        }
                        case 3: {
                            const cols = [5, 4, 6, 3, 4][k],
                                rows = k === 3 ? 2 : 3,
                                size = rows === 2 ? 28 : 20;
                            seq(cols * rows, (j) => {
                                const x = 19 + (j % cols) * Math.floor(156 / cols),
                                    y = 15 + Math.floor(j / cols) * (size + 2);
                                if (j === i % (cols * rows))
                                    box(x - 1, y - 1, size + 2, size + 2, accent, line);
                                stamp((k * 17 + j * 3) % 90, x, y, size);
                            });
                            break;
                        }
                        case 4: {
                            const x = [49, 140, 96, 54, 144][k];
                            stamp(iconId, x - 27, 20, 54);
                            seq(3, (j) => {
                                let y = 17 + 21 * j,
                                    xx = k === 2 ? (j === 1 ? 124 : 14) : x > 96 ? 28 : 96;
                                stamp([0, 10, 11][j] + k, xx, y, 18);
                                text(
                                    ['ATK', 'DEF', 'SPD'][j] + ' ' + (21 + k + j * 4),
                                    xx + 19,
                                    y + 13,
                                    10,
                                    j === i % 3 ? accent : ivory,
                                    'left',
                                );
                            });
                            break;
                        }
                        case 5: {
                            let prev = [];
                            seq(7, (j) => {
                                let x = 24 + 23 * j,
                                    y = 48;
                                if (k === 0) y += sin(j * 0.25) * 19;
                                if (k === 1) {
                                    x = 30 + Math.floor((j + 1) / 2) * 42;
                                    y += j ? (j % 2 ? 20 : -20) : 0;
                                }
                                if (k === 2) {
                                    x = 94 + 60 * sin(j / 7);
                                    y += 26 * sin(j / 7 + 0.25);
                                }
                                if (k === 3) y += j % 2 ? 18 : -18;
                                if (k === 4) {
                                    x = 96 + ((j % 3) - 1) * 48;
                                    y = 23 + Math.floor(j / 3) * 24;
                                }
                                let color = j <= t * 8 ? line : '#586179';
                                if (j) l(...prev[k === 1 && j > 1 ? j - 2 : j - 1], x, y, color, 2);
                                prev.push([x, y]);
                                e(x, y, 8, 8, bg);
                                e(x, y, 6, 6, color);
                                if (j <= t * 8) star(x, y, 3, ivory);
                            });
                            break;
                        }
                        case 6: {
                            let x = 88 + a * 7,
                                y = 48;
                            if (k === 0) poly(line, x - 13, 29, x + 17, y, x - 13, 67);
                            if (k === 1) stamp(25, x - 23, 25, 46);
                            if (k === 2)
                                for (let j of [-1, 1]) {
                                    l(x + j * 19, 31, x + j * 10, y, line, 3);
                                    l(x + j * 19, 65, x + j * 10, y, line, 3);
                                }
                            if (k === 3) stamp(71, x - 23, 25 + a * 5, 46);
                            if (k === 4) {
                                e(x, y, 20, 13, ivory);
                                e(x + 5 * a, y, 9, 12, line);
                                e(x + 5 * a, y, 4, 10, bg);
                            }
                            break;
                        }
                        case 7: {
                            let digits = ['128', '+512', '0099', '1 UP', '-666'][k];
                            [...digits].forEach((s, j) => {
                                let y = 65 - 28 * Math.max(0, sin(t - j * 0.065)),
                                    x = 96 + 22 * (j - digits.length / 2 + 0.5);
                                text(s, x + 2, y + 3, 30, accent);
                                text(s, x, y, 30, ivory);
                            });
                            break;
                        }
                        case 8:
                            stamp([11, 20, 13, 33, 51][k], 71, 23, 50);
                            seq(24, (j, u) =>
                                e(96 + 34 * sin(u), 48 - 34 * sin(u + 0.25), 2, 2, i * 2 > j ? accent : line),
                            );
                            break;
                        case 9:
                            stamp([17, 67, 83, 70, 66][k], 81, 11, 30);
                            text(logo, 97, 62, k === 4 ? 19 : 22, accent);
                            text(logo, 95, 60, k === 4 ? 19 : 22, ivory);
                            star(29 + t * 134, 42 + a * 7, 3, line);
                            if (i < 9) text('PRESS START', 96, 79, 10, line);
                    }
                });
                return p;
            },
            { start: 550 },
        );
    }),
);
