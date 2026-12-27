import { History } from './history.js';
import { cols, rows, names, render, mask, tile, initial } from './terrain-model.js';
import { $, dialog } from './workspace.js';
import { makeCanvas, frame, track } from './motion.js';
import { download } from './export.js';

export function installTiles(api) {
    $('workbuttons').insertAdjacentHTML('beforeend', '<button id="tileLab">背景・マップ</button>');
    const dlg = dialog(
        'tileDialog',
        '背景とマップ素材',
        `
    <div id="terrain"></div>
    <canvas id="mapView" width="288" height="160"></canvas>
    <div class="line"><button id="mapUndo">戻す</button><button id="mapRedo">進む</button><button id="mapClear">草原で埋める</button>
    <select id="day" aria-label="時間帯"><option>昼</option><option>夕方</option><option>夜</option></select>
    <select id="weather" aria-label="天候"><option>晴れ</option><option>雨</option><option>雪</option></select><button id="scrollTest">多重スクロール</button></div>
    <p id="tileHint">ドラッグで配置、右クリックで地形を拾います。上下左右の境界が自動でつながります。「選択コマ」は現在の絵を16px角に縮小して配置します。</p>
    <div class="line"><button class="primary" id="mapBuild">8コマの背景を作成</button><button id="mapUpdate">背景を更新</button><button id="atlasSave">タイルセット PNG</button><button id="layoutSave">配置 JSON</button></div>
    <p>タイルセットは1マス16px。列は上1・右2・下4・左8の接続値の合計、行は素材順です。8コマを縦に収録します。</p><p id="mapMsg"></p>`,
    );
    let m, im, k, timer, id, drag;
    const edits = new History(60);
    const v = $('mapView');
    function paint() {
        v.getContext('2d').drawImage(render(m, k, im), 0, 0);
        $('mapUndo').disabled = !edits.past.length;
        $('mapRedo').disabled = !edits.future.length;
    }
    function pick(n) {
        id = n;
        Array.from($('terrain').children).forEach((b, i) => (b.ariaPressed = String(i === id)));
    }
    function remember() {
        edits.record([...m.cells]);
    }
    function change(e) {
        const b = v.getBoundingClientRect(),
            x = Math.floor(((e.clientX - b.x) / b.width) * cols),
            y = Math.floor(((e.clientY - b.y) / b.height) * rows);
        if (x < 0 || x >= cols || y < 0 || y >= rows) return;
        const i = x + y * cols;
        if (e.button === 2) {
            pick(m.cells[i]);
            return;
        }
        if (drag === undefined) return;
        const prev = drag === -1 ? i : drag,
            px = prev % cols,
            py = Math.floor(prev / cols);
        const dist = Math.max(1, Math.abs(px - x), Math.abs(py - y));
        for (let a = 0; a <= dist; a++)
            m.cells[Math.round(px + ((x - px) * a) / dist) + cols * Math.round(py + ((y - py) * a) / dist)] =
                id;
        drag = i;
        paint();
    }
    v.oncontextmenu = (e) => e.preventDefault();
    v.onpointerdown = (e) => {
        if (m.scroll) return;
        if (e.button === 0) {
            remember();
            drag = -1;
            v.setPointerCapture(e.pointerId);
        }
        change(e);
    };
    v.onpointermove = (e) => {
        if (drag !== undefined) change(e);
    };
    v.onlostpointercapture = () => (drag = undefined);
    $('mapUndo').onclick = () => {
        m.cells = edits.move(m.cells);
        paint();
    };
    $('mapRedo').onclick = () => {
        m.cells = edits.move(m.cells, true);
        paint();
    };
    $('mapClear').onclick = () => {
        remember();
        m.cells.fill(0);
        paint();
    };
    $('day').onchange = $('weather').onchange = () => {
        m.day = $('day').selectedIndex;
        m.weather = $('weather').selectedIndex;
        paint();
    };
    function setScroll(on) {
        m.scroll = on;
        $('scrollTest').ariaPressed = String(on);
        $('scrollTest').textContent = on ? 'マップに戻る' : '多重スクロール';
        $('tileHint').hidden = on;
        $('terrain').hidden = on;
        $('mapBuild').textContent = on ? 'スクロールを8コマで作成' : '8コマの背景を作成';
        paint();
    }
    $('scrollTest').onclick = () => setScroll(!m.scroll);
    $('tileLab').onclick = () => {
        api.pause();
        const l = api.current();
        m = structuredClone(l.terrain || initial());
        im = l.terrain && l.texture ? l.texture : api.selected().image;
        k = 0;
        edits.clear();
        drag = undefined;
        $('mapUpdate').disabled = !l.terrain;
        $('day').selectedIndex = m.day;
        $('weather').selectedIndex = m.weather;
        $('terrain').replaceChildren(
            ...names.map((s, i) => {
                const b = document.createElement('button'),
                    c = makeCanvas(16, 16);
                b.dataset.terrain = i;
                tile(c.getContext('2d'), 0, 0, i, 15, 0, im, m.theme);
                b.append(c, s);
                b.onclick = () => pick(i);
                return b;
            }),
        );
        pick(1);
        setScroll(!!m.scroll);
        dlg.showModal();
        timer = setInterval(() => {
            k = (k + 1) % 8;
            paint();
        }, 150);
    };
    dlg.addEventListener('close', () => clearInterval(timer));
    function build(update) {
        const l = track(
            '背景',
            Array.from({ length: 8 }, (_, i) => frame(render(m, i, im), 150)),
        );
        l.terrain = m;
        l.texture = im;
        if (update) {
            try {
                api.regenerate(l);
            } catch (e) {
                $('mapMsg').textContent = e.message;
                return;
            }
        } else api.replace({ w: 288, h: 160, title: '背景', layers: [l], loop: true, cols: 4 });
        dlg.close();
        $('animateMode').click();
        $('play').click();
    }
    $('mapBuild').onclick = () => build(false);
    $('mapUpdate').onclick = () => build(true);
    $('layoutSave').onclick = () => {
        const spec = {
            ...m,
            cols,
            rows,
            names,
            tileSize: 16,
            frames: 8,
            ms: 150,
            variants: m.cells.map((v, i) => v * 16 + mask(m.cells, i)),
        };
        download(new Blob([JSON.stringify(spec)]), 'map.json');
    };
    $('atlasSave').onclick = () => {
        const c = makeCanvas(256, 16 * names.length * 8),
            g = c.getContext('2d');
        g.imageSmoothingEnabled = false;
        for (let t = 0; t < 8; t++)
            for (let n = 0; n < names.length; n++)
                for (let b = 0; b < 16; b++) tile(g, b * 16, (t * names.length + n) * 16, n, b, t, im);
        c.toBlob((blob) => download(blob, 'tiles.png'));
    };
}
