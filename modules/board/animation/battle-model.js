import { makeCanvas, timing } from './motion.js';
export const labels = [
    '火花',
    '剣閃',
    '飛翔体',
    '光輪・閃光',
    '破片',
    '炎',
    '煙',
    '水しぶき',
    '毒霧',
    '波紋',
    '衝撃波',
    '画像の歪み',
];
export const events = ['命中', '効果音', '画面振動', 'ダメージ表示'];

export const count = 24,
    step = 40;
export const fields = {
    amount: [1, 160, 45, '粒子数'],
    power: [1, 100, 58, '初速'],
    gravity: [-80, 120, 45, '重力'],
    spread: [1, 360, 280, '拡散角'],
    life: [2, 24, 18, '寿命'],
    originX: [0, 128, 64, '発生 X'],
    originY: [0, 128, 64, '発生 Y'],
    bloom: [0, 24, 7, '発光'],
};
export function renderFX(opts, im, k) {
    let seed = 799;
    const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
    const c = makeCanvas(128, 128),
        g = c.getContext('2d'),
        t = k / (count - 1);
    const { kind, color, power, amount, spread, life, gravity, originX: x, originY: y, bloom } = opts;
    if (t === 1) return c;
    g.imageSmoothingEnabled = false;
    g.translate(x, y);
    g.shadowColor = g.strokeStyle = g.fillStyle = color;
    g.shadowBlur = bloom;
    g.globalAlpha = Math.min(1, (1 - t) * 3);
    if ([1, 2, 3, 9, 10].includes(kind)) {
        for (let n = 0; n < Math.min(amount, 10); n++) {
            const u = t - n * 0.025;
            if (u < 0) continue;
            const r = power * (1 - (1 - u) ** 2),
                a = u * Math.PI * 1.5;
            g.globalAlpha = (1 - n / 10) * (1 - u) ** 1.3;
            g.strokeStyle = n ? color : '#ffffed';
            g.lineWidth = Math.max(1, (1 - u) * (kind === 10 ? 10 : 4));
            g.beginPath();
            if (kind === 1) g.arc(0, 0, power * 0.72, a - 1.1, a + 0.5);
            else if (kind === 2) {
                g.moveTo(-power + 2 * u * power, -30 * Math.sin(u * Math.PI));
                g.lineTo(-power + 2 * u * power + 10, -29 * Math.sin(u * Math.PI));
            } else if (kind === 9) g.ellipse(0, 0, r, r * 0.42, 0, 0, 2 * Math.PI);
            else g.arc(0, 0, r, 0, 2 * Math.PI);
            g.stroke();
        }
        if (kind === 3 && k < 5) {
            g.globalAlpha = (5 - k) / 6;
            g.fillStyle = 'white';
            g.fillRect(-x, -y, 128, 128);
        }
    } else if (kind === 11) {
        for (let i = 0; i < 128; i++) {
            const dx = Math.sin(i / 8 - t * 14) * power * (1 - t) * 0.25;
            g.drawImage(
                im,
                0,
                (i * im.height) / 128,
                im.width,
                im.height / 128,
                Math.round(dx) - 64,
                i - 64,
                128,
                1,
            );
        }
    } else {
        const mist = kind === 5 || kind === 6 || kind === 8;
        for (let i = 0; i < amount; i++) {
            const angle = ((random() - 0.5) * spread * Math.PI) / 180 - Math.PI / 2,
                speed = power * (0.18 + random() * 0.92);
            const u = (k - random() * (mist ? 11 : 3)) / life,
                drift = random() * 6.28,
                scale = 1 + random() * 3;
            if (u < 0 || u >= 1) continue;
            const a = Math.cos(angle) * speed * u,
                b = Math.sin(angle) * speed * u + gravity * u * u;
            g.globalAlpha = (1 - u) * (mist ? 0.58 : 1) * Math.min(1, (1 - t) * 5);
            if (kind === 4) {
                const grid = Math.ceil(Math.sqrt(amount)),
                    ix = i % grid,
                    iy = Math.floor(i / grid);
                g.save();
                g.translate(((ix + 0.5) * 72) / grid - 36 + a, ((iy + 0.5) * 72) / grid - 36 + b);
                g.rotate(u * drift * 2);
                g.drawImage(
                    im,
                    (ix * im.width) / grid,
                    (iy * im.height) / grid,
                    im.width / grid,
                    im.height / grid,
                    -36 / grid,
                    -36 / grid,
                    72 / grid,
                    72 / grid,
                );
                g.restore();
            } else if (mist) {
                const fire = kind === 5;
                g.fillStyle = fire && u < 0.27 ? '#fff8bc' : color;
                g.beginPath();
                g.arc(
                    a * 0.48 + Math.sin(drift + u * 7) * 7,
                    -speed * u + gravity * u * u * 0.2,
                    scale * (fire ? 4 - 3 * u : 1 + 4 * u),
                    0,
                    2 * Math.PI,
                );
                g.fill();
            } else {
                g.lineWidth = scale;
                g.strokeStyle = i % 5 ? color : '#fff';
                g.beginPath();
                g.moveTo(a, b);
                g.lineTo(a * 0.85, b - (Math.sin(angle) * speed + 2 * gravity * u) * 0.11);
                g.stroke();
            }
        }
    }
    return c;
}
export function eventList(p) {
    return p.layers
        .flatMap((l, i) => {
            const c = timing(l.frames);
            return !l.visible
                ? []
                : (l.cues || [])
                      .filter((e) => e.frame < c.starts.length)
                      .map((e) => ({ layer: i, name: l.name, ...e, ms: l.start + c.starts[e.frame] }));
        })
        .sort((a, b) => a.ms - b.ms);
}
export function validFX(l) {
    return (
        l.fx &&
        Number.isInteger(l.fx.kind) &&
        !!labels[l.fx.kind] &&
        /^#[a-f0-9]{6}$/i.test(l.fx.color) &&
        Object.entries(fields).every(
            ([id, [min, max]]) => Number.isInteger(l.fx[id]) && l.fx[id] >= min && l.fx[id] <= max,
        ) &&
        Array.isArray(l.cues) &&
        l.cues.length === 4 &&
        l.cues.every(
            (e, i) => e?.type === events[i] && Number.isInteger(e.frame) && e.frame >= 0 && e.frame < 24,
        )
    );
}
