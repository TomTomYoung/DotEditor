import { entry, project, seq } from './kit.js';
import { motions, newRig, paint, directions } from '../modules/board/animation/actor-model.js';
import { track, frame } from '../modules/board/animation/motion.js';
import { names, actors } from './cast.js';
const profiles = [
    ['旅剣士', '384d94', 'db5354', 0, 0, 0],
    ['魔導師', '692e6b', '7355be', 3, 1, 1],
    ['近衛兵', '8798c0', '4469a9', 2, 0, 2],
    ['拳法家', '382d47', 'f89b4d', 1, 2, 0],
    ['狩人', '965640', '50875a', 3, 2, 0],
    ['女騎士', 'f3bf6b', '738bb3', 0, 1, 2],
    ['重戦士', '623638', '973c52', 4, 0, 2],
    ['修道士', 'ac7156', 'efe1be', 2, 0, 1],
    ['忍者', '202244', '433e6a', 1, 0, 0],
    ['海賊', '8a3247', '405e86', 2, 1, 0],
    ['会社員', '272c46', '516084', 3, 0, 2],
    ['整備士', 'e49938', '468cba', 4, 2, 0],
    ['料理人', 'f4f2de', 'f5e9ca', 0, 0, 0],
    ['郵便屋', '613c35', 'd3474d', 1, 2, 1],
    ['研究者', '52b1b0', 'dce9ee', 3, 1, 2],
    ['消防士', 'f5c540', 'd87431', 2, 0, 2],
    ['看護師', '853d48', 'e887a1', 0, 2, 1],
    ['宇宙飛行士', 'f3e8cc', '7795b1', 4, 1, 2],
    ['機械兵', '3d6d80', '497d86', 4, 0, 2],
    ['踊り子', '256984', '71d7c7', 1, 1, 1],
];
const notes = [
    '胸の上下に腕の遅れを加える',
    '接地脚を支点に逆の腕を振る',
    '重心を前へ倒し膝を高く上げる',
    '振りかぶりから刃先を水平へ',
    '衝撃で上体を反らし、元へ戻す',
    '足元を支点に90度倒す',
    '踏み切りから頂点で脚を縮める',
    '腰をひねり拳を突き出す',
    '照準を合わせて反動と発火を重ねる',
    '手を上げ光球を広げる',
    '盾で胴を覆うよう両腕を上げる',
    '両腕を広げて小さく跳ねる',
];
const chapters = (ms) => directions.slice(0, 4).map((s, i) => [s, i * 4 * ms]);
export const people = profiles.flatMap(([role, hair, cloth, build, cut, suit], i) =>
    motions.map((motion, m) => {
        const name = role + '・' + motion,
            ms = m === 2 ? 85 : m === 0 ? 220 : m === 7 ? 85 : 135;
        return entry(
            'actor-' + i + '-' + m,
            name,
            '人物',
            motion,
            notes[m] + '。4方向×4コマ。人物エディタで部品を選び、関節角度を調整できます。',
            () => {
                const rig = newRig();
                rig.build = build;
                rig.move = m;
                const set = (n, col, style) => Object.assign(rig.parts[n], { c: '#' + col, style });
                set(0, ['ffd7ad', 'dfa077', 'f6c796'][i % 3], i === 8 || i === 18 ? 2 : i % 2);
                set(1, hair, cut);
                set(2, cloth, suit);
                for (let n of [3, 4]) set(n, i % 3 === 0 ? hair : cloth, (i + suit) % 3);
                for (let n of [5, 6]) set(n, ['303956', '704653', '374565', '2b4347'][i % 4], i % 3);
                set(7, 'ffe09a', m === 3 ? 0 : 2);
                rig.keys.forEach((row, f) => {
                    let phase = [0, 1, 0, -1][f];
                    row[0] = phase * (1 + (i % 5));
                    row[1] = phase * ((i % 3) + 1);
                    row[2] = phase * ((i % 7) - 3);
                    row[3] = ((i % 5) - 2) * 3;
                    row[4] = phase * (3 + (i % 6));
                    if (m === 1 || m === 2) {
                        row[5] = phase * (i % 6);
                        row[6] = -row[5];
                    }
                });
                const p = project(name, 66, 84);
                p.cols = 4;
                p.layers.push({
                    ...track(
                        role,
                        seq(16, (k) => frame(paint(rig, k >> 2, k % 4), ms)),
                    ),
                    rig,
                });
                return p;
            },
            { chapters: chapters(ms), links: [[role + 'の次の動作', 'actor-' + i + '-' + ((m + 1) % 12)]] },
        );
    }),
);
people.push(
    ...names.map((name, i) =>
        entry(
            'onsen-' + i,
            name,
            '団地31人',
            '湯けむり団地',
            'ゲーム本編の歩行シートを正面・右・背面・左に分割。各方向4コマを140msで再生します。',
            async () => {
                const sprite = await actors(),
                    p = project(name, 66, 84);
                p.cols = 4;
                p.layers.push(
                    track(
                        '歩行',
                        seq(16, (k) => frame(sprite(i, k >> 2, k % 4), 140)),
                    ),
                );
                return p;
            },
            { chapters: chapters(140) },
        ),
    ),
);
