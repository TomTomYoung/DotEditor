import { makeCanvas } from './motion.js';
export const motions = [
    '待機',
    '歩行',
    '走行',
    '剣攻撃',
    '被弾',
    '転倒・死亡',
    'ジャンプ',
    '格闘攻撃',
    '射撃',
    '魔法',
    '防御',
    '喜び',
];
export const names = ['頭', '髪', '胴体', '左腕', '右腕', '左脚', '右脚', '武器'];
export const directions = ['正面', '右', '背面', '左', '右下', '右上', '左上', '左下'];
export const palette = ['#4053ac', '#f78e4b', '#42b593', '#dd5571', '#2a345e'];

export function validRig(r) {
    if (
        !r ||
        ![4, 8].includes(r.dirs) ||
        !Number.isInteger(r.move) ||
        !motions[r.move] ||
        (r.build != null && (!Number.isInteger(r.build) || r.build < 0 || r.build > 4)) ||
        !Array.isArray(r.parts) ||
        r.parts.length !== 8 ||
        !Array.isArray(r.keys) ||
        r.keys.length !== 4
    )
        return false;
    return (
        r.parts.every(
            (p) =>
                p &&
                /^#[a-f0-9]{6}$/i.test(p.c) &&
                Number.isInteger(p.style) &&
                p.style >= 0 &&
                p.style <= 2 &&
                (!p.image ||
                    (p.image.length === 32 * 32 * 4 &&
                        Array.isArray(p.image) &&
                        p.image.every(Number.isFinite))),
        ) &&
        r.keys.every(
            (k) =>
                Array.isArray(k) &&
                k.length === 8 &&
                k.every((v) => Number.isInteger(v) && Math.abs(v) <= 180),
        )
    );
}
export function newRig() {
    return {
        dirs: 4,
        move: 1,
        parts: ['#ffd7ad', '#354b87', '#db5657', '#ef7b67', '#ef7b67', '#373c60', '#373c60', '#fae1a0'].map(
            (c) => ({ c, style: 0 }),
        ),
        keys: Array.from({ length: 4 }, () => Array(8).fill(0)),
    };
}
const sprites = new WeakMap();
export function paint(r, d, f, guide = false) {
    const c = makeCanvas(66, 84),
        g = c.getContext('2d');
    const side = d === 1 || d === 3,
        back = [2, 5, 6].includes(d),
        diag = d >= 4;
    const wave = [0, 1, 0, -1][f],
        run = r.move === 2,
        walk = run || r.move === 1;
    const bob = walk ? Math.abs(wave) * (run ? 4 : 2) : r.move === 0 && f === 2 ? 1 : 0;
    const swing = walk ? wave * (run ? 42 : 22) : 0;
    const action = {
        0: [0, 2, 5, 2],
        3: [20, 115, -78, -30],
        4: [0, -55, -16, 0],
        5: [0, 18, 45, 15],
        6: [28, -78, -52, 18],
        7: [32, 15, -90, -40],
        8: [-40, -78, -87, -76],
        9: [-5, -145, -85, -68],
        10: [-30, -64, -70, -50],
        11: [-22, -144, -158, -52],
    }[r.move];
    const hit = action?.[f] || 0;
    const lift = { 6: [0, 8, 15, 5], 11: [0, 4, 8, 0] }[r.move]?.[f] || 0;
    const [sx, sy] = [
        [1, 1],
        [0.85, 0.84],
        [1.18, 0.92],
        [0.84, 1],
        [1.2, 0.8],
    ][r.build || 0];
    const fall = r.move === 5 ? [0, 20, 55, 90][f] : 0;
    const offset = r.move === 4 ? [0, -16, -8, 0][f] : 0;
    const ink = '#191936';
    function rect(x, y, w, h, color) {
        g.fillStyle = color;
        g.fillRect(x, y, w, h);
    }
    function box(x, y, w, h, color) {
        rect(x, y, w, h, ink);
        rect(x + 2, y + 2, w - 4, h - 4, color);
    }
    function joint(i, x, y, angle, fn, child) {
        const p = r.parts[i];
        g.save();
        g.translate(x, y);
        g.rotate(((angle + r.keys[f][i]) * Math.PI) / 180);
        if (p.image) {
            if (!sprites.has(p.image)) {
                const im = makeCanvas(32, 32);
                im.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(p.image), 32, 32), 0, 0);
                sprites.set(p.image, im);
            }
            g.drawImage(sprites.get(p.image), -16, i < 2 ? -27 : i === 7 ? -29 : -4);
        } else fn(p.c, p.style);
        if (child) child();
        if (guide) {
            rect(-2, -2, 5, 5, ink);
            rect(-1, -1, 3, 3, '#47ffb5');
        }
        g.restore();
    }
    g.imageSmoothingEnabled = false;
    g.translate(33, 79);
    if (lift) {
        rect(-10, 0, 20, 2, '#1e203255');
        g.translate(0, -lift);
    }
    g.scale(
        sx * (r.move >= 6 || r.move === 3 ? 0.81 : 1),
        sy * (r.move === 6 ? 0.77 : r.move === 11 ? 0.88 : 1),
    );
    if ([3, 6, 7].includes(d)) g.scale(-1, 1);
    if (fall) {
        g.translate(-Math.round(fall / 3), 0);
        g.rotate((fall * Math.PI) / 180);
        g.scale(0.8, 0.8);
    }
    g.translate(0, -22);
    for (const a of [-1, 1]) {
        const theta = a * (swing + (r.move === 6 ? [12, 25, 41, 14][f] : 0)),
            dx = side ? 0 : a * 6;
        const dy = walk && wave * a > 0 ? (run ? 6 : 3) : 0;
        joint(a === 1 ? 5 : 6, dx, -dy, theta, (col, style) => {
            const len = Math.round((r.move === 6 && lift ? 16 : 22) / Math.cos((theta * Math.PI) / 180));
            box(-5, 0, 10, len - 2, col);
            box(-5, len - 8, side ? 15 : 12, 8, style === 0 ? '#593640' : style === 1 ? col : '#deae50');
        });
    }
    joint(
        2,
        0,
        -bob,
        offset + (run ? 8 : 0) + (r.move === 7 ? [0, -8, 14, 6][f] : 0),
        (col, style) => {
            box(-11, -23, 22, 25, col);
            rect(-7, -21, 14, 3, '#ffd680');
            rect(-10, -5, 20, 4, ink);
            rect(-2, -5, 5, 4, '#fad979');
            if (style === 1) box(-14, -3, 28, 10, col);
            if (style === 2) rect(-8, -18, 16, 10, '#afb8d8');
        },
        () => {
            const arm = (a) =>
                joint(
                    a === 1 ? 3 : 4,
                    (side ? 3 : 12) * a,
                    -19,
                    -a * swing +
                        (a === 1
                            ? hit
                            : r.move === 11
                              ? -hit
                              : r.move === 10
                                ? -54
                                : r.move === 8
                                  ? -60
                                  : 0) -
                        a * 6,
                    (col, style) => {
                        box(-5, -2, 10, style === 2 ? 20 : 14, col);
                        box(-4, 12, 9, 9, style === 1 ? '#71525e' : '#ffcb98');
                    },
                    a === 1
                        ? () =>
                              joint(7, 2, 18, r.move === 3 ? [0, -94, 166, 121][f] : 15, (col, style) => {
                                  if (r.move === 7 || r.move === 11) return;
                                  if (r.move === 8) {
                                      box(-4, -4, 9, 18, '#616882');
                                      rect(2, -5, 7, 5, ink);
                                      if (f === 2) {
                                          rect(-3, 14, 6, 5, '#fff493');
                                          rect(-6, 15, 12, 2, '#ff9950');
                                      }
                                      return;
                                  }
                                  if (r.move === 9) {
                                      const size = [2, 5, 9, 4][f];
                                      for (let i = -size; i <= size; i++) {
                                          const dx = Math.floor(Math.sqrt(size * size - i * i));
                                          rect(-dx, i + 4, 2 * dx + 1, 1, '#6bf3dc');
                                      }
                                      rect(-2, 2, 4, 4, '#ffffff');
                                      return;
                                  }
                                  if (r.move === 10) {
                                      box(-11, -11, 22, 21, '#4170af');
                                      rect(-2, -10, 4, 18, col);
                                      rect(-9, -4, 18, 4, col);
                                      return;
                                  }
                                  if (style === 2) return;
                                  box(-3, -22, 6, 23, col);
                                  box(-7, -5, 14, 6, '#bc7147');
                                  if (style === 1) box(-7, -22, 14, 10, col);
                              })
                        : null,
                );
            arm(-1);
            joint(
                0,
                0,
                -21,
                0,
                (skin, style) => {
                    box(-15, -27, 30, 26, skin);
                    if (!back) {
                        for (const x of side ? [9] : diag ? [-3, 9] : [-8, 6]) {
                            rect(x, -14, 4, 7, ink);
                            rect(x, -14, 2, 2, '#fff');
                        }
                        rect(side ? 11 : diag ? 3 : -2, -5, 4, 2, '#b45353');
                        if (style === 1) rect(-12, -7, 24, 2, '#f59182');
                        if (style === 2) rect(-13, -16, 26, 4, ink);
                    }
                },
                () =>
                    joint(1, 0, 0, 0, (hair, style) => {
                        box(-17, -32, 34, 15, hair);
                        rect(-12, -35, 24, 5, ink);
                        rect(-10, -33, 20, 6, hair);
                        rect(-10, -28, 12, 3, '#ffffff55');
                        rect(-17, -22, side ? 16 : 6, style === 1 ? 28 : 17, hair);
                        if (!side) rect(12, -22, 5, style === 1 ? 28 : 17, hair);
                        if (back) rect(-14, -22, 28, 20, hair);
                        if (style === 2) box(-23, -26, 10, 16, hair);
                    }),
            );
            arm(1);
        },
    );
    return c;
}
