export const paths = ['波状射線', '放物線', '螺旋', '降雨', '噴出', '双環', '放射', '十字', '竜巻', '結界'];
export function trajectory(kind, t, n) {
    n = Math.max(1, Math.min(256, Math.round(n)));
    const sin = (x) => Math.sin(x * 2 * Math.PI),
        cos = (x) => Math.cos(x * 2 * Math.PI);
    return Array.from({ length: n }, (_, i) => {
        const u = i / n,
            a = t + u,
            b = a % 1,
            dx = 2 * u - 1,
            z = 1 - u * 0.75,
            alt = i % 2 ? -1 : 1;
        switch (kind) {
            case paths[0]:
                return [(102 * dx) / 2, 12 * sin(t + u * 1.5) * cos(u / 2), 0.4 + 0.7 * b];
            case paths[1]: {
                const q = Math.max(0, Math.min(1, 1.4 * t - u * 0.4));
                return [q * 98 - 49, 37 - q * (1 - q) * 298, z];
            }
            case paths[2]:
                return [48 * u * cos(u * 1.6 + t), 48 * u * sin(u * 1.6 + t), 0.45 + u * 0.6];
            case paths[3]:
                return [45 * dx - 10 * (b - 0.5), 99 * ((t + i * 0.618) % 1) - 50, z];
            case paths[4]:
                return [alt * 49 * b * (0.45 + u * 0.55), 41 - 310 * b * (1 - b), 1.25 - b];
            case paths[5]:
                return [
                    42 * cos(u * 2 + t),
                    26 * sin(u * 2 + t) + alt * 18 * cos(u * 2 + t),
                    0.8 + 0.3 * sin(a),
                ];
            case paths[6]:
                return [50 * t * cos(u), 50 * t * sin(u), 1.25 - t * 0.8];
            case paths[7]: {
                const d = 49 * dx;
                return [d * cos(t * 0.5 + (i % 2) / 4), d * sin(t * 0.5 + (i % 2) / 4), 0.6 + 0.5 * cos(u)];
            }
            case paths[8]:
                return [(10 + u * 36) * cos(t + u * 3), 43 - u * 86 + 6 * sin(t + u * 3), 0.4 + u];
            case paths[9]: {
                const th = Math.floor(u * 6) / 6 + t / 6,
                    q = (u * 6) % 1;
                return [
                    45 * ((1 - q) * cos(th) + q * cos(th + 1 / 6)),
                    45 * ((1 - q) * sin(th) + q * sin(th + 1 / 6)),
                    i % (n / 6) === 0 ? 1.3 : 0.6,
                ];
            }
            default:
                throw Error('未知の軌道');
        }
    });
}
