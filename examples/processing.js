import { entry, image, add, project, rng, ink, ivory } from './kit.js';
import { icon } from './basics.js';
import { rgb, nearest, processPixels } from '../modules/board/animation/pixel-ops.js';
const menus = [
    ['減色', '輝度2値 4階調 RGB各2ビット 指定8色 輪郭保護8色'],
    ['ディザ', '市松2値 Bayer4×4 水平誤差拡散 Floyd–Steinberg ランダム閾値'],
    ['輪郭', '外側4近傍 内側4近傍 内外二重線 斜めを含む8近傍 右下の落ち影'],
    ['陰影', '左上光源 上端ハイライト 高さグラデーション 左右の面分け 斜めの反射帯'],
    ['AA除去', '不透明度128で2値化 半透明を不透明化 不透明画素のみ 隣接色で補間 近傍多数決'],
    ['孤立点除去', '4近傍の孤立点 8近傍の孤立点 2画素以下の島 周囲1画素以下の突起 穴埋めと孤立点除去'],
    ['パレット交換', '赤青交換 寒色の階調 暖色の階調 明暗の反転 2色インデックス交換'],
    ['回転・拡縮', '時計回り90度 左右反転 斜め45度 最近傍2倍 縦方向を半分'],
    ['ノイズ', '輝度ノイズ RGB独立ノイズ 白黒の斑点 走査線の乱れ ブロック状のムラ'],
    ['タイル化', '縦横反復 左右鏡像 千鳥配置 四方回転 上下鏡像'],
];
const themes = [20, 77, 70, 32, 83];
const palette = ['#16192e', '#405179', '#3876aa', '#99cfe0', '#b86541', '#ffdd78', '#57ae57', '#fff4cd'];
const n = 64,
    points = (f) => {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) f(x, y, (x + y * n) * 4);
    };
const random = rng;
function source(g, k) {
    return image(n, n, ({ c, r }) => {
        const size = g === 7 && k === 3 ? 28 : g === 9 ? 27 : 48;
        c.imageSmoothingEnabled = g === 4;
        const sprite = icon(themes[k], g === 4 ? 24 : size);
        c.drawImage(sprite, (n - size) / 2, (n - size) / 2, size, size);
        if (g === 0 || g === 1) {
            const gradient = c.createLinearGradient(0, 0, 64, 0);
            gradient.addColorStop(0, ink);
            gradient.addColorStop(1, ivory);
            r(2, 57, 60, 5, gradient);
        }
        if (g === 5) {
            const rand = random(54);
            for (let i = 0; i < 66; i++) r(3 + rand() * 57, 3 + rand() * 57, i % 5 ? 1 : 2, 1, ivory);
        }
    });
}
function transform(src, g, k) {
    const out = image(n, n, ({ c }) => c.drawImage(src, 0, 0)),
        c = out.getContext('2d');
    if (g === 7 || g === 9) {
        c.clearRect(0, 0, n, n);
        if (g === 7) {
            c.translate(32, 32);
            if (k === 0 || k === 2) c.rotate(k === 0 ? Math.PI / 2 : Math.PI / 4);
            else c.scale(...[null, [-1, 1], null, [2, 2], [1, 0.5]][k]);
            c.drawImage(src, -32, -32);
        } else
            for (let y = 0; y < 2; y++)
                for (let x = -1; x < 3; x++) {
                    c.save();
                    c.translate(x * 32 + 16 + (k === 2 && y ? 16 : 0), y * 32 + 16);
                    if (k === 1 && x % 2) c.scale(-1, 1);
                    if (k === 3) c.rotate(((y * 2 + x) * Math.PI) / 2);
                    if (k === 4 && y) c.scale(1, -1);
                    c.drawImage(src, 16, 16, 32, 32, -16, -16, 32, 32);
                    c.restore();
                }
        return out;
    }
    const im = c.getImageData(0, 0, n, n),
        data = im.data,
        original = data.slice(),
        rand = random(234);
    const offsets = [-4, 4, -256, 256, -260, -252, 252, 260];
    const lum = (i) => 0.3 * original[i] + 0.59 * original[i + 1] + 0.11 * original[i + 2];
    const err = new Float32Array(4096);
    const colors = palette.map(rgb);
    function apply(op, options = {}) {
        processPixels(data, n, n, { op, to: rgb('#ffcb53'), colors, ...options });
    }
    if (g === 0 && k >= 3) apply('reduce', { protect: k === 4 });
    if (g === 2 && k <= 2) {
        if (k !== 0) apply('in');
        if (k !== 1) apply('out', { to: rgb('#9d57e2') });
    }
    if (g === 3 && !k) apply('shade');
    if (g === 6 && k === 4) {
        const freq = new Map();
        points((x, y, i) => {
            if (original[i + 3]) {
                let key = original.slice(i, i + 3).join(',');
                freq.set(key, 1 + (freq.get(key) || 0));
            }
        });
        const [from, to] = [...freq.keys()]
            .sort((a, b) => freq.get(b) - freq.get(a))
            .map((s) => s.split(',').map(Number));
        apply('index', { from, to });
    }
    const jitter = Array.from({ length: n }, () => Math.round((rand() - 0.5) * 8));
    points((x, y, i) => {
        const live = original[i + 3],
            v = lum(i),
            neighbors = offsets.map((d) => i + d).filter((j) => original[j + 3]);
        const solid = (value) => data.set([value, value, value], i);
        if (g === 2 && k >= 3 && !live && (k === 3 ? neighbors.length : original[i - 2 * 256 - 8 + 3]))
            data.set([239, 113, 103, 255], i);
        if (g === 4 && k === 4) data[i + 3] = neighbors.length >= 5 ? 255 : 0;
        if (g === 5 && k === 4 && !live && neighbors.length >= 6)
            data.set([...nearest(original, neighbors[0], colors), 255], i);
        if (g === 8 && k === 3) {
            const xx = x + jitter[y];
            if (xx >= 0 && xx < n) data.set(original.slice((y * n + xx) * 4, (y * n + xx) * 4 + 4), i);
            return;
        }
        if (!live) return;
        switch (g) {
            case 0:
                if (k === 0) solid(v > 128 ? 255 : 0);
                if (k === 1) solid(Math.round(v / 85) * 85);
                if (k === 2) for (let j = i; j < i + 3; j++) data[j] = Math.round(original[j] / 85) * 85;
                break;
            case 1: {
                const threshold = [
                    (x + y) % 2 ? 65 : 190,
                    8 + [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(x % 4) + 4 * (y % 4)] * 16,
                    128,
                    128,
                    rand() * 255,
                ][k];
                const value = v + err[i / 4],
                    q = value > threshold ? 255 : 0;
                solid(q);
                if (k === 2 && x < 63) err[i / 4 + 1] += value - q;
                if (k === 3)
                    for (const [dx, dy, weight] of [
                        [1, 0, 7],
                        [-1, 1, 3],
                        [0, 1, 5],
                        [1, 1, 1],
                    ])
                        if (x + dx >= 0 && x + dx < n && y + dy < n)
                            err[i / 4 + dx + dy * n] += ((value - q) * weight) / 16;
                break;
            }
            case 3:
                if (k > 0)
                    for (let j = i; j < i + 3; j++)
                        data[j] += [
                            0,
                            original[i - 253] ? 0 : 92,
                            65 - y * 2,
                            x < 32 ? 35 : -35,
                            Math.abs(x + y - 52) < 5 ? 80 : -12,
                        ][k];
                break;
            case 4:
                if (k < 3) data[i + 3] = live >= [128, 1, 255][k] ? 255 : 0;
                if (k === 3 && live < 255) {
                    const ref = neighbors.find((j) => original[j + 3] === 255);
                    if (ref != null) data.set(original.slice(ref, ref + 4), i);
                    else data[i + 3] = 0;
                }
                break;
            case 5:
                if (
                    k === 0
                        ? !offsets.slice(0, 4).some((j) => original[i + j + 3])
                        : k === 2
                          ? neighbors.length <= 1 &&
                            neighbors.every((j) => offsets.every((d) => j + d === i || !original[j + d + 3]))
                          : neighbors.length <= (k === 3 ? 1 : 0)
                )
                    data[i + 3] = 0;
                break;
            case 6:
                if (!k) data.set([original[i + 2], original[i + 1], original[i]], i);
                else if (k <= 2)
                    data.set(colors[(k === 1 ? [0, 1, 2, 3] : [0, 4, 5, 7])[Math.floor(v / 64)]], i);
                else if (k === 3) for (let j = i; j < i + 3; j++) data[j] = 255 - original[j];
                break;
            case 8: {
                const noise = 100 * (rand() - 0.5);
                if (k === 2 && rand() < 0.12) solid(noise > 0 ? 255 : 0);
                else if (k !== 2)
                    for (let j = i; j < i + 3; j++)
                        data[j] +=
                            k === 4
                                ? jitter[(x >> 3) + 8 * (y >> 3)] * 16
                                : k === 1
                                  ? 100 * (rand() - 0.5)
                                  : noise;
            }
        }
    });
    c.putImageData(im, 0, 0);
    return out;
}
export const processing = menus.flatMap(([category, list], g) =>
    list.split(' ').map((name, k) =>
        entry(
            'process-' + g + '-' + k,
            name,
            '画像加工',
            category,
            '左が元絵、右が「' +
                name +
                '」の処理結果。どちらも64×64pxです。比較する側をクリックすると、その画像だけを編集できます。',
            () => {
                const src = source(g, k),
                    out = transform(src, g, k),
                    p = project(name, 136, 64);
                p.palette = palette.slice();
                add(p, '元絵', 64, 64, 0, 0, 1, 100, ({ c }) => c.drawImage(src, 0, 0));
                add(p, '加工結果', 64, 64, 72, 0, 1, 100, ({ c }) => c.drawImage(out, 0, 0));
                return p;
            },
        ),
    ),
);
