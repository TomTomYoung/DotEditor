import { convert } from './process-images.js';
import { $, dialog, baseColors } from './workspace.js';
import { copyImage } from './motion.js';
import { targets, fill, rgb, processPixels } from './pixel-ops.js';

export function installPixels(api) {
    const { edit, project, current, selected, notice } = api;
    $('brushes').insertAdjacentHTML(
        'beforeend',
        '<button id="bucket" title="同色領域を塗る (G)">塗りつぶし</button><button id="stamp">スタンプ</button>',
    );
    $('commands').insertAdjacentHTML(
        'afterbegin',
        `<div class="line"><label>太さ <input id="tip" type="number" min="1" max="64" value="1"></label>
    <select aria-label="対称描画" id="sym"><option value="">対称なし</option><option value="x">左右</option><option value="y">上下</option><option value="xy">上下左右</option><option value="r">90° 回転</option></select></div>
    <label title="1px のペンで曲がり角の余分なドットを省きます"><input type="checkbox" id="perfect" checked>ピクセルパーフェクト</label><button id="brushBook">ブラシ登録</button>`,
    );
    $('colors').insertAdjacentHTML(
        'beforeend',
        '<div class="line"><button id="filter">輪郭・陰影・減色</button><button id="recolor">色の置換</button></div>',
    );
    document
        .querySelector('.right .layers')
        .insertAdjacentHTML(
            'afterend',
            '<section class="pixel"><h2>原寸プレビュー<button aria-pressed="false" id="repeat">タイル</button></h2><div id="actualBox"><canvas id="actual"></canvas></div></section>',
        );
    $('repeat').onclick = () => {
        $('repeat').ariaPressed = String($('repeat').ariaPressed !== 'true');
        preview();
    };
    function preview() {
        const v = $('view'),
            c = $('actual'),
            g = c.getContext('2d');
        const n = $('repeat').ariaPressed === 'true' ? 3 : 1;
        const w = Math.min(1024, v.width * n),
            h = Math.min(1024, v.height * n);
        if (c.width !== w || c.height !== h) {
            c.width = w;
            c.height = h;
        }
        g.clearRect(0, 0, w, h);
        for (let y = 0; y < h; y += v.height) for (let x = 0; x < w; x += v.width) g.drawImage(v, x, y);
        $('actualBox').title =
            v.width +
            ' × ' +
            v.height +
            ' px' +
            (w < v.width * n || h < v.height * n ? '（先頭1024pxまで）' : '');
    }
    const dlg = dialog(
        'processing',
        '色と輪郭の編集',
        `
    <div class="row"><select id="operation"><option value="out">外側に輪郭線</option><option value="in">内側に輪郭線</option><option value="edge">指定色の輪郭だけ変更</option><option value="shade">自動陰影</option><option value="reduce">パレットに減色</option><option value="replace">同じ色を置換</option><option value="index">パレット色を全体に反映</option></select>
    <select id="scope"><option>このコマ</option><option>このレイヤー全コマ</option><option>全レイヤー・全コマ</option></select></div>
    <div class="line"><label id="fromLabel">変更前 <input type="color" id="fromInk"></label><label id="toLabel">変更後 <input type="color" id="toInk"></label>
    <label id="indexLabel">色番号 <select id="colorSlot"></select></label>
    <label id="lightLabel">光源 <select id="light"><option>左上</option><option>右上</option><option>左下</option><option>右下</option></select></label>
    <div id="reduceOptions"><label><input type="checkbox" id="protect" checked>輪郭色を保持</label><label><input type="checkbox" id="clean">孤立点を除去</label></div></div>
    <div class="pair proof"><canvas id="before"></canvas><canvas id="after"></canvas></div>
    <p id="effectNote"></p><button class="primary" id="applyPixels">適用</button>`,
    );
    const palette = () => (project().palette?.length ? project().palette : baseColors);
    function config() {
        const op = $('operation').value;
        return {
            op,
            from: rgb(op === 'index' ? $('colorSlot').value : $('fromInk').value),
            to: rgb($('toInk').value),
            light: [
                [-1, -1],
                [1, -1],
                [-1, 1],
                [1, 1],
            ][$('light').selectedIndex],
            colors: palette().map(rgb),
            protect: $('protect').checked,
            clean: $('clean').checked,
        };
    }
    function transform(im, config) {
        const copy = copyImage(im),
            g = copy.getContext('2d'),
            d = g.getImageData(0, 0, im.width, im.height);
        processPixels(d.data, im.width, im.height, config);
        g.putImageData(d, 0, 0);
        return copy;
    }
    function sampleForPreview(im) {
        if (im.width * im.height <= 262144) return im;
        const w = Math.min(im.width, 512),
            h = Math.min(im.height, 512);
        return copyImage(im, w, h);
    }
    function compare() {
        const c = config(),
            op = c.op;
        for (const [id, show] of Object.entries({
            lightLabel: op === 'shade',
            indexLabel: op === 'index',
            reduceOptions: op === 'reduce',
            toLabel: !['reduce', 'shade'].includes(op),
            fromLabel: ['replace', 'edge'].includes(op),
        }))
            $(id).hidden = !show;
        $('scope').disabled = op === 'index';
        if (op === 'index') $('scope').selectedIndex = 2;
        $('effectNote').textContent =
            op === 'index'
                ? '選択した色番号と同じRGBの画素を全コマで変更します。既存色を選ぶと両色を交換します。'
                : '左が元画像、右が適用後の選択コマです。点描の変更は元に戻せます。';
        if (selected().image.width * selected().image.height > 262144)
            $('effectNote').textContent += ' 大きい画像は中央部分を表示しています。';
        for (const id of ['before', 'after']) {
            const v = $(id),
                im = sampleForPreview(selected().image);
            v.width = im.width;
            v.height = im.height;
            v.getContext('2d').drawImage(id === 'before' ? im : transform(im, c), 0, 0);
        }
    }
    function open(op) {
        api.pause();
        $('colorSlot').replaceChildren(...palette().map((c, i) => new Option(i + 1 + '　' + c, c)));
        $('colorSlot').value = palette().includes($('ink').value) ? $('ink').value : palette()[0];
        $('fromInk').value = $('ink').value;
        $('toInk').value = op === 'replace' ? '#5493ed' : $('ink').value;
        $('operation').value = op;
        $('scope').selectedIndex = op === 'replace' ? 2 : 0;
        compare();
        dlg.showModal();
    }
    $('filter').onclick = () => open('out');
    $('recolor').onclick = () => open('replace');
    dlg.oninput = compare;
    $('applyPixels').onclick = async () => {
        const c = config(),
            scope = $('scope').selectedIndex;
        const frames =
            scope === 0
                ? [selected()]
                : scope === 1
                  ? current().frames
                  : project().layers.flatMap((l) => l.frames);
        const sources = [...new Set(frames.map((f) => f.image))];
        const controller = new AbortController();
        const cancel = () => controller.abort();
        const controls = Array.from(dlg.querySelectorAll('select,input,#applyPixels')).filter(
            (el) => !el.disabled,
        );
        controls.forEach((el) => (el.disabled = true));
        dlg.addEventListener('close', cancel, { once: true });
        try {
            const results = await convert(
                sources,
                c,
                (n, count) => ($('effectNote').textContent = n + ' / ' + count + ' 枚　閉じると中止します'),
                controller.signal,
            );
            if (!dlg.open) return;
            edit(() => {
                for (const f of frames) {
                    api.mark(f);
                    f.image = results.get(f.image);
                    delete f.shape;
                }
                if (c.op === 'index') {
                    const a = $('colorSlot').value,
                        b = $('toInk').value;
                    project().palette = palette().map((t) => (t === a ? b : t === b ? a : t));
                }
            });
            dlg.close();
            notice(frames.length + ' コマを更新しました');
        } catch (e) {
            if (!controller.signal.aborted) $('effectNote').textContent = e.message;
        } finally {
            dlg.removeEventListener('close', cancel);
            controls.forEach((el) => (el.disabled = false));
        }
    };
    const book = dialog(
        'brushShelf',
        'ブラシとスタンプ',
        `<p>選択中のコマを登録します。ブラシは透明度を活かして描画色に染め、模様は連続して敷き詰めます。最大128 × 128 pxです。</p><div class="line"><select id="brushType"><option>スタンプ</option><option>ブラシ</option><option>模様</option></select><button id="keepBrush">このコマを登録</button></div><p id="brushMsg"></p><div id="tips"></div>`,
    );
    let active;
    function list() {
        const items = project().brushes || [];
        $('tips').replaceChildren(
            ...items.map((item, i) => {
                const b = document.createElement('button'),
                    c = bitmap(item);
                b.append(c, ['スタンプ', 'ブラシ', '模様'][item.type] + ' ' + (i + 1));
                b.onclick = () => {
                    active = item;
                    book.close();
                    api.setMode('stamp');
                };
                b.title = 'クリックで使用・右クリックで削除';
                b.oncontextmenu = (e) => {
                    e.preventDefault();
                    edit(() => (project().brushes = items.filter((t) => t !== item)));
                    list();
                };
                return b;
            }),
        );
    }
    function bitmap(item) {
        const c = document.createElement('canvas');
        c.width = item.w;
        c.height = item.h;
        const g = c.getContext('2d');
        g.putImageData(new ImageData(new Uint8ClampedArray(item.pixels), item.w, item.h), 0, 0);
        if (item.type === 1) {
            g.globalCompositeOperation = 'source-in';
            g.fillStyle = $('ink').value;
            g.fillRect(0, 0, c.width, c.height);
        }
        return c;
    }
    $('keepBrush').onclick = () => {
        const im = selected().image,
            items = project().brushes || [];
        if (im.width > 128 || im.height > 128 || items.length >= 32)
            return ($('brushMsg').textContent = '128px角以内、32件までです');
        const item = {
            type: $('brushType').selectedIndex,
            w: im.width,
            h: im.height,
            pixels: Array.from(im.getContext('2d').getImageData(0, 0, im.width, im.height).data),
        };
        edit(() => (project().brushes = [...items, item]));
        list();
    };
    $('brushBook').onclick = $('stamp').onclick = () => {
        api.pause();
        list();
        $('brushMsg').textContent = '使う絵を選択します。右クリックで削除できます。';
        book.showModal();
    };
    $('bucket').onclick = () => api.setMode('bucket');
    function stroke(drag, mode, x1, y1) {
        const { x: x0, y: y0, original } = drag;
        const image = selected().image,
            w = image.width,
            h = image.height,
            g = image.getContext('2d');
        const pts = (x, y) => targets(x, y, w, h, $('sym').value);
        if (mode === 'bucket') {
            if (drag.filled) return;
            const d = g.getImageData(0, 0, w, h);
            for (const [x, y] of pts(x0, y0)) fill(d.data, w, h, x, y, rgb($('ink').value));
            g.putImageData(d, 0, 0);
            drag.filled = true;
            return;
        }
        const count = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0)),
            size = Math.max(1, Math.min(64, Math.round(+$('tip').value)));
        g.fillStyle = $('ink').value;
        for (let s = 0; s <= count; s++) {
            const x = Math.round(x0 + ((x1 - x0) * s) / count),
                y = Math.round(y0 + ((y1 - y0) * s) / count);
            if (drag.b && x === drag.b[0] && y === drag.b[1]) continue;
            if (mode === 'pen' && size === 1 && $('perfect').checked && drag.a) {
                const [ax, ay] = drag.a,
                    [bx, by] = drag.b;
                if (
                    Math.abs(ax - x) === 1 &&
                    Math.abs(ay - y) === 1 &&
                    Math.abs(ax - bx) + Math.abs(ay - by) === 1 &&
                    Math.abs(x - bx) + Math.abs(y - by) === 1
                ) {
                    for (const [u, v] of pts(bx, by)) {
                        g.clearRect(u, v, 1, 1);
                        g.drawImage(original, u, v, 1, 1, u, v, 1, 1);
                    }
                    drag.b = drag.a;
                }
            }
            drag.a = drag.b;
            drag.b = [x, y];
            for (const [u, v] of pts(x, y)) {
                const a = u - Math.floor(size / 2),
                    b = v - Math.floor(size / 2);
                if (mode === 'stamp' && active) {
                    const c = (drag.brush ??= bitmap(active));
                    if (active.type === 2) {
                        g.fillStyle = g.createPattern(c, 'repeat');
                        g.fillRect(a, b, size, size);
                    } else g.drawImage(c, u - Math.floor(c.width / 2), v - Math.floor(c.height / 2));
                } else if (mode === 'eraser') g.clearRect(a, b, size, size);
                else g.fillRect(a, b, size, size);
            }
        }
    }
    return { stroke, preview };
}
