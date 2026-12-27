import { makeCanvas } from './motion.js';
export const names = ['草原', '水面', '溶岩', '石畳', '木', '壁', '屋根', '窓', '扉', '選択コマ'];
const palette = [
    '#79b95c',
    '#2583b8',
    '#de5031',
    '#ba9b77',
    '#2b7847',
    '#efc893',
    '#b54645',
    '#447dc0',
    '#805343',
    '#aaaabd',
];
export const cols = 18,
    rows = 10;
export function mask(cells, i) {
    const id = cells[i],
        x = i % cols;
    return (
        (cells[i - cols] === id ? 1 : 0) |
        (x < cols - 1 && cells[i + 1] === id ? 2 : 0) |
        (cells[i + cols] === id ? 4 : 0) |
        (x && cells[i - 1] === id ? 8 : 0)
    );
}
export function isMap(m) {
    return (
        m &&
        Array.isArray(m.cells) &&
        m.cells.length === cols * rows &&
        (m.theme == null || (Number.isInteger(m.theme) && m.theme >= 0 && m.theme < 8)) &&
        m.cells.every((i) => Number.isInteger(i) && names[i]) &&
        [m.day, m.weather].every((i) => [0, 1, 2].includes(i))
    );
}
export function initial() {
    const cells = Array.from({ length: cols * rows }, (_, i) => {
        const x = i % cols,
            y = Math.floor(i / cols);
        if ((y === 7 && x > 3) || (x === 11 && y >= 5)) return 3;
        if (Math.abs(x - 3 - Math.round(Math.sin(y * 0.8))) < 2) return 1;
        if (x >= 9 && x <= 13 && y > 0 && y <= 4)
            return y <= 2 ? 6 : x === 11 ? 8 : y === 3 && x % 2 === 0 ? 7 : 5;
        return (i * 43) % 13 < 2 ? 4 : 0;
    });
    return { cells, weather: 0, day: 0 };
}
const themes = [
    ['#79b95c', '#2583b8', '#de5031', '#ba9b77', '#efc893', '#b54645'],
    ['#488765', '#268ba0', '#d9ae63', '#bd9955', '#5b685e', '#728354'],
    ['#c1e1ec', '#517dae', '#a8ccda', '#9eb3ce', '#7587a5', '#426789'],
    ['#eec576', '#30aaa3', '#c46132', '#d29b5b', '#a75f3c', '#cb8738'],
    ['#393442', '#306081', '#cd4828', '#6e6270', '#49404c', '#6c3851'],
    ['#638966', '#32769a', '#b45747', '#9997a0', '#c8baaa', '#526888'],
    ['#222f4d', '#2aafbc', '#aa397a', '#4b6080', '#3b425c', '#60498b'],
    ['#283b3e', '#315264', '#8c2c3a', '#636062', '#454253', '#453542'],
];
export function tile(g, x, y, id, edges, k, im, theme = 0) {
    const swatch = themes[theme] || themes[0];
    g.save();
    g.translate(x, y);
    g.beginPath();
    g.rect(0, 0, 16, 16);
    g.clip();
    const r = (x, y, w, h, color) => {
        const ix = [0, 1, 2, 3, 5, 6].indexOf(palette.indexOf(color));
        g.fillStyle = ix < 0 ? color : swatch[ix];
        g.fillRect(x, y, w, h);
    };
    const s = Math.round(Math.sin((k * Math.PI) / 4));
    r(0, 0, 16, 16, palette[id === 4 || id === 9 ? 0 : id]);
    if (id === 9) g.drawImage(im, 0, 0, 16, 16);
    if (id === 0)
        for (let n = 0; n < 6; n++) {
            const x = ((n * 7) % 12) + 2,
                y = ((n * 5) % 13) + 2;
            r(x, y, 2, 1, '#528e4b');
            r(x + s, y - 1, 1, 1, '#c0de77');
        }
    if (id === 1 || id === 2)
        for (let n = 0; n < 3; n++) {
            const x = (k * 2 + n * 5) % 16;
            for (const dx of [0, -16]) {
                r(x + dx, 2 + n * 5, 5, 1, id === 2 ? '#ffce4a' : '#86e7fa');
                r(x + dx + 2, 3 + n * 5, 4, 1, id === 2 ? '#982535' : '#286094');
            }
        }
    if (id === 3 || id === 5)
        for (let i = 0; i < 16; i += 4) {
            r(0, i, 16, 1, '#62413560');
            r(i % 8, i, 1, 4, '#62413570');
            r(8 + (i % 8), i, 1, 4, '#62413560');
            r(1, i + 1, 13, 1, '#fff3cc55');
        }
    if (id === 4) {
        r(3, 12, 11, 3, '#437741');
        r(6, 8, 4, 7, '#664936');
        r(7, 11, 1, 4, '#ce9045');
        r(1, 6, 14, 6, '#194247');
        r(3, 3, 10, 7, '#277453');
        r(4 + s, 1, 8, 7, '#3b9852');
        r(5 + s, 2, 5, 2, '#a2d965');
        r(3, 7, 5, 2, '#72ba53');
    }
    if (id === 6)
        for (let i = 0; i < 16; i += 4) {
            r(0, i, 16, 1, '#7c3546');
            r(0, i + 1, 16, 1, '#e17650');
            for (let x = 0; x < 16; x += 4) r(x, i, 1, 4, '#832f3955');
        }
    if (id === 7) {
        r(0, 0, 16, 16, palette[5]);
        r(1, 1, 14, 14, '#58372b');
        r(3, 3, 10, 10, '#97e5f1');
        r(3, 7, 10, 2, '#93533b');
        r(7, 3, 2, 10, '#93533b');
        r(0, 14, 16, 2, '#814731');
    }
    if (id === 8) {
        r(0, 0, 16, 16, palette[5]);
        r(2, 0, 12, 16, '#563039');
        r(4, 0, 8, 16, '#995432');
        r(5, 0, 1, 16, '#c57946');
        if (!(edges & 4)) r(9, 4, 2, 2, '#f3cb6e');
    }
    if (id <= 3 || id === 5 || id === 6)
        for (let i = 0; i < 4; i++) {
            if (!(edges & (1 << i))) {
                const shore = id === 1 || id === 2;
                r(0, 0, 16, shore ? 2 : 1, shore ? '#b99958' : '#26313c55');
                if (shore) {
                    r(0, 2, 16, 1, id === 1 ? '#9edfe4' : '#fbd54f');
                    r(4 + s, 3, 5, 1, '#ffffff60');
                }
            }
            g.translate(16, 0);
            g.rotate(Math.PI / 2);
        }
    g.restore();
}
export function render(m, k, im) {
    const c = makeCanvas(288, 160),
        g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    if (m.scroll) {
        g.fillStyle = '#9fd9fa';
        g.fillRect(0, 0, 288, 160);
        for (let j = 0; j < 3; j++) {
            const shift = k * (j + 1) * 9;
            g.fillStyle = ['#a7bbcf', '#578993', '#3c6972'][j];
            for (let x = -72 - shift; x <= 360; x += 72) {
                g.beginPath();
                g.moveTo(x - 14, 150);
                g.lineTo(x + 36, 19 + j * 26);
                g.lineTo(x + 94, 150);
                g.fill();
            }
        }
    }
    m.cells.forEach((id, i) => {
        if (m.scroll && i < cols * 7) return;
        const x = ((i % cols) * 16 - (m.scroll ? k * 36 : 0) + 288) % 288,
            y = Math.floor(i / cols) * 16;
        tile(g, x, y, id, mask(m.cells, i), k, im, m.theme);
        if (x > 272) tile(g, x - 288, y, id, mask(m.cells, i), k, im, m.theme);
    });
    if (m.day) {
        g.fillStyle = m.day === 1 ? '#f45d244a' : '#0c104e92';
        g.fillRect(0, 0, 288, 160);
        if (m.day === 2 && !m.scroll)
            m.cells.forEach((id, i) => {
                if (id === 7) {
                    g.fillStyle = '#ffcc68';
                    for (const x of [3, 9])
                        for (const y of [3, 9])
                            g.fillRect((i % cols) * 16 + x, Math.floor(i / cols) * 16 + y, 4, 4);
                }
            });
    }
    if (m.weather) {
        const rain = m.weather === 1;
        g.fillStyle = rain ? '#ccdfffaa' : '#fff';
        for (let i = 0; i < 115; i++) {
            const x = (i * 113 + Math.round(Math.sin((k * Math.PI) / 4 + i) * 4) + 288) % 288;
            const y = (i * 43 + k * (rain ? 20 : 5)) % (rain ? 160 : 40);
            g.fillRect(x, y + (rain ? 0 : (i % 4) * 40), rain ? 1 : 2, rain ? 5 : 2);
        }
    }
    return c;
}
