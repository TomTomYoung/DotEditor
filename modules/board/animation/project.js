import { isMap } from './terrain-model.js';
import { validFX } from './battle-model.js';
import { validRig } from './actor-model.js';
import { makeCanvas, frame, track, identity, copyImage } from './motion.js';
import { validateSketch } from './sketch.js';
import { validateGraph } from './node-model.js';
import { detectGrid, sliceImageGrid, classifySliceTransparency } from './grid.js';

const $ = (id) => document.getElementById(id);
export function integer(n, min = 1, max = 4096) {
    if (!Number.isInteger(n) || n < min || n > max)
        throw Error(min + '〜' + max + ' の整数で指定してください');
    return n;
}
function checkSize(w, h, n = 1) {
    integer(w, 1, 16384);
    integer(h, 1, 16384);
    integer(n, 1, 2000);
    if (w * h * n > 32000000) throw Error('合計3200万画素以内の素材を選んでください');
}
export async function readImage(src) {
    const img = new Image();
    img.src = src;
    await img.decode();
    checkSize(img.width, img.height);
    return img;
}
function split(image, cells, ms) {
    return cells.map(({ rect: { w, h, x, y } }) => {
        const c = makeCanvas(w, h);
        c.getContext('2d').drawImage(image, x, y, w, h, 0, 0, w, h);
        return frame(c, ms);
    });
}
export function sample(image, chain = false) {
    const { slices } = sliceImageGrid({
        imageWidth: image.width,
        imageHeight: image.height,
        tileWidth: 128,
        tileHeight: 128,
    });
    const frames = split(image, slices, 50);
    const single = { title: '爆発', w: 128, h: 128, loop: true, cols: 5, layers: [track('爆発', frames)] };
    if (!chain) return single;
    const layers = [
        [-51, -17, 75, 0],
        [47, 17, 87, 160],
        [0, -5, 112, 320],
    ].map(([x, y, scale, start], n) => {
        const layer = track(
            '爆発 ' + (n + 1),
            frames.map((f) => ({ ...f })),
        );
        Object.assign(layer, { start, blend: 'lighter', glow: 4 });
        Object.assign(layer.base, { x, y, scale });
        layer.frames[0].key = { ...layer.base };
        layer.frames[14].key = { ...layer.base, y: y - 14, angle: n === 1 ? -25 : 16, alpha: 40 };
        return layer;
    });
    return { title: '連鎖爆発', w: 224, h: 192, cols: 6, layers, loop: true };
}
export function serialize(p) {
    const indices = new Map(),
        images = [];
    function encode(im) {
        if (!im) return undefined;
        if (!indices.has(im)) {
            const src = im.toDataURL('image/png');
            if (!src.startsWith('data:image/png')) throw Error('画像が大きすぎます');
            indices.set(im, images.length);
            images.push(src);
        }
        return indices.get(im);
    }
    const layers = p.layers.map((l) => ({
        ...l,
        texture: encode(l.texture),
        frames: l.frames.map((f) => ({ ...f, image: encode(f.image), underlay: encode(f.underlay) })),
    }));
    if (
        images.length > 12000 ||
        Array.from(indices.keys()).reduce((total, im) => total + im.width * im.height, 0) > 64000000
    )
        throw Error('画像数または総画素数が上限を超えています。');
    return JSON.stringify({ ...p, format: 'DotEditor.motion', version: 1, layers, images });
}
function checkPose(v) {
    const result = identity();
    for (const k of Object.keys(result)) {
        if (!Number.isFinite(v?.[k]) || Math.abs(v[k]) > 10000) throw Error('変形の値が不正です');
        result[k] = v[k];
    }
    if (result.scale < 1 || result.alpha < 0 || result.alpha > 100) throw Error('倍率・不透明度が不正です');
    return result;
}
export async function restore(file) {
    if (file.size > 150000000) throw Error('プロジェクトの容量が大きすぎます');
    const p = JSON.parse(await file.text());
    if (
        p.format !== 'DotEditor.motion' ||
        p.version !== 1 ||
        !Array.isArray(p.layers) ||
        !Array.isArray(p.images)
    )
        throw Error('DotEditor のアニメーション保存データを選んでください');
    integer(p.layers.length, 1, 256);
    integer(p.images.length, 1, 12000);
    const images = [];
    let area = 0;
    for (const url of p.images) {
        if (typeof url !== 'string' || !url.startsWith('data:image/png;base64,'))
            throw Error('PNG データが不正です');
        const img = await readImage(url);
        area += img.width * img.height;
        if (area > 64000000) throw Error('画像の合計が6400万画素を超えています');
        images.push(copyImage(img));
    }
    const layers = p.layers.map((l) => {
        if (!Array.isArray(l.frames) || !['source-over', 'lighter', 'screen', 'multiply'].includes(l.blend))
            throw Error('レイヤーの形式が不正です');
        integer(l.frames.length, 1, 2000);
        const frames = l.frames.map((f) => ({
            image: images[integer(f.image, 0, images.length - 1)],
            ...(f.underlay != null ? { underlay: images[integer(f.underlay, 0, images.length - 1)] } : {}),
            ms: integer(f.ms, 1, 60000),
            ...(f.shape &&
            [0, 1, 2].includes(f.shape.type) &&
            /^#[a-f0-9]{6}$/i.test(f.shape.color) &&
            Array.isArray(f.shape.values) &&
            f.shape.values.length === 5 &&
            f.shape.values.every(Number.isFinite)
                ? { shape: f.shape }
                : {}),
            key: f.key ? checkPose(f.key) : null,
        }));
        if (
            frames.some(
                (f) =>
                    f.underlay &&
                    (f.underlay.width !== f.image.width || f.underlay.height !== f.image.height),
            )
        )
            throw Error('手描きの元画像の寸法が一致しません。');
        return {
            name: String(l.name).slice(0, 80),
            ...(isMap(l.terrain)
                ? {
                      terrain: l.terrain,
                      texture:
                          l.texture == null ? undefined : images[integer(l.texture, 0, images.length - 1)],
                  }
                : {}),
            ...(validFX(l)
                ? {
                      fx: l.fx,
                      cues: l.cues,
                      texture:
                          l.texture == null ? undefined : images[integer(l.texture, 0, images.length - 1)],
                  }
                : {}),
            ...(validRig(l.rig) ? { rig: l.rig } : {}),
            ...(l.graph
                ? { graph: validateGraph(l.graph) }
                : l.sketch
                  ? { sketch: validateSketch(l.sketch) }
                  : {}),
            frames,
            visible: !!l.visible,
            hold: !!l.hold,
            base: checkPose(l.base),
            blend: l.blend,
            start: integer(l.start, 0, 60000),
            glow: integer(l.glow, 0, 50),
            trail: integer(l.trail, 0, 8),
        };
    });
    return {
        brushes: Array.isArray(p.brushes)
            ? p.brushes
                  .slice(0, 32)
                  .filter(
                      (b) =>
                          b &&
                          [0, 1, 2].includes(b.type) &&
                          Number.isInteger(b.w) &&
                          Number.isInteger(b.h) &&
                          b.w > 0 &&
                          b.w <= 128 &&
                          b.h > 0 &&
                          b.h <= 128 &&
                          Array.isArray(b.pixels) &&
                          b.pixels.length === 4 * b.w * b.h,
                  )
            : [],
        ...(Array.isArray(p.palette)
            ? {
                  palette: p.palette
                      .slice(0, 256)
                      .filter((c) => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)),
              }
            : {}),
        title: String(p.title).slice(0, 64),
        w: integer(p.w),
        h: integer(p.h),
        cols: integer(p.cols, 1, 2000),
        loop: !!p.loop,
        layers,
    };
}
export function setupImport({ commit, replace }) {
    const dlg = $('openDialog'),
        error = dlg.querySelector('.error');
    let images = [],
        pixels,
        cells,
        cols,
        name,
        ticket = 0;
    function open(target = 'new') {
        $('target').value = target;
        $('openTitle').textContent = {
            layer: 'レイヤーを追加',
            append: 'コマを追加',
            new: '素材・プロジェクトを開く',
        }[target];
        $('files').value = '';
        $('source').hidden = true;
        error.textContent = '';
        $('apply').disabled = true;
        $('skip').checked = false;
        dlg.showModal();
    }
    function preview() {
        const image = images[0];
        if (!image) return;
        const w = image.width,
            h = image.height,
            kind = $('kind').value;
        $('gridOptions').hidden = kind !== 'sheet';
        const scale = Math.min(1, 800 / w, 500 / h),
            c = $('sheet');
        c.width = Math.max(1, Math.round(w * scale));
        c.height = Math.max(1, Math.round(h * scale));
        const ctx = c.getContext('2d');
        ctx.drawImage(image, 0, 0, c.width, c.height);
        $('apply').disabled = true;
        error.textContent = '';
        $('splitInfo').textContent = '';
        try {
            let fw = w,
                fh = h,
                count = images.length;
            cols = Math.ceil(Math.sqrt(count));
            if (kind === 'sheet') {
                const numbers = ['cellW', 'cellH', 'marginX', 'marginY', 'gapX', 'gapY'].map((id, i) =>
                    integer($(id).valueAsNumber, i < 2 ? 1 : 0, 8192),
                );
                const [a, b, mx, my, gx, gy] = numbers;
                const counts = $('gridMode').value === 'count';
                fw = counts ? (w - 2 * mx + gx) / a - gx : a;
                fh = counts ? (h - 2 * my + gy) / b - gy : b;
                if (!Number.isInteger(fw) || !Number.isInteger(fh) || fw < 1 || fh < 1)
                    throw Error('割り切れません。列数・行数か余白を調整してください');
                const nx = Math.floor((w - 2 * mx + gx) / (fw + gx)),
                    ny = Math.floor((h - 2 * my + gy) / (fh + gy));
                if (nx < 1 || ny < 1) throw Error('コマが画像に収まりません');
                checkSize(fw, fh, nx * ny);
                const options = {
                    imageWidth: w,
                    imageHeight: h,
                    tileWidth: fw,
                    tileHeight: fh,
                    spacingX: gx,
                    spacingY: gy,
                    offsetX: mx,
                    offsetY: my,
                    columns: nx,
                    rows: ny,
                };
                cols = nx;
                cells = sliceImageGrid(options).slices;
                if ($('skip').checked && !pixels) {
                    const c = copyImage(image);
                    pixels = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
                }
                if ($('skip').checked)
                    cells = classifySliceTransparency(cells, { ...options, pixels }).filter(
                        (s) => !s.transparent,
                    );
                count = cells.length;
                if (!count) throw Error('透明でないコマがありません');
                ctx.strokeStyle = '#ffaf55';
                for (const { rect: r } of cells)
                    ctx.strokeRect(r.x * scale + 0.5, r.y * scale + 0.5, r.w * scale - 1, r.h * scale - 1);
                $('splitInfo').textContent = nx + ' 列 × ' + ny + ' 行　';
                if ((w - 2 * mx + gx) % (fw + gx) || (h - 2 * my + gy) % (fh + gy))
                    $('splitInfo').textContent += '端の余りは除外　';
            } else if (kind === 'sequence') {
                fw = Math.max(...images.map((im) => im.width));
                fh = Math.max(...images.map((im) => im.height));
            }
            integer(fw);
            integer(fh);
            checkSize(fw, fh, count);
            $('splitInfo').textContent += fw + ' × ' + fh + ' px　' + count + ' コマ';
            $('apply').disabled = false;
        } catch (e) {
            error.textContent = e.message;
        }
    }
    function gridLabels() {
        const count = $('gridMode').value === 'count';
        $('labelW').textContent = count ? '列数' : '幅';
        $('labelH').textContent = count ? '行数' : '高さ';
    }
    function detect() {
        const img = images[0];
        [$('cellW').value, $('cellH').value] =
            img.width === 264 && img.height === 10416 ? [66, 84] : detectGrid(img.width, img.height, pixels);
        for (const id of ['marginX', 'marginY', 'gapX', 'gapY']) $(id).value = 0;
        $('gridMode').value = 'size';
        gridLabels();
        preview();
    }
    function show(list, title) {
        name = title;
        images = list;
        const single = images.length === 1;
        $('source').hidden = false;
        $('fileName').textContent = single ? name : name + ' ほか ' + (images.length - 1) + ' 枚（番号順）';
        $('kind').value = single ? 'sheet' : 'sequence';
        $('kind').disabled = !single;
        $('kind').querySelector('[value=sequence]').disabled = single;
        if (single) {
            if (images[0].width === 264 && images[0].height === 10416) {
                pixels = null;
                detect();
                return;
            }
            const c = copyImage(images[0]);
            pixels = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
            detect();
        } else preview();
    }
    async function read(input) {
        const files = Array.from(input).sort((a, b) => a.name.localeCompare(b.name, 'ja', { numeric: true }));
        if (!files.length) return;
        const run = ++ticket;
        $('source').hidden = true;
        $('apply').disabled = true;
        error.textContent = '読み込み中…';
        try {
            if (files.length === 1 && /\.json$/i.test(files[0].name)) {
                const p = await restore(files[0]);
                if (run !== ticket) return;
                dlg.close();
                replace(p);
                return;
            }
            integer(files.length, 1, 2000);
            const list = [];
            let area = 0;
            for (const f of files) {
                if (!/\.(png|webp|jpe?g)$/i.test(f.name)) throw Error('PNG・WebP・JPEG を選んでください');
                const url = URL.createObjectURL(f);
                try {
                    const img = await readImage(url);
                    if (run !== ticket) return;
                    area += img.width * img.height;
                    if (area > 32000000) throw Error('素材が大きすぎます');
                    list.push(img);
                } finally {
                    URL.revokeObjectURL(url);
                }
            }
            show(list, files[0].name.replace(/\.[^.]+$/, ''));
        } catch (e) {
            if (run === ticket) error.textContent = e.message;
        }
    }
    dlg.onclose = () => {
        ticket++;
        images = [];
        pixels = null;
        cells = null;
    };
    $('files').onchange = (e) => read(e.target.files);
    window.addEventListener('dragover', (e) => {
        if (e.dataTransfer.types.includes('Files')) e.preventDefault();
    });
    window.addEventListener('drop', (e) => {
        if (!e.dataTransfer.files.length) return;
        e.preventDefault();
        if (!dlg.open) {
            if (document.querySelector('dialog[open]')) return;
            open();
        }
        read(e.dataTransfer.files);
    });
    $('gridMode').onchange = () => {
        const img = images[0];
        for (const [size, axis, margin, gap] of [
            ['cellW', img.width, 'marginX', 'gapX'],
            ['cellH', img.height, 'marginY', 'gapY'],
        ]) {
            const g = +$(gap).value,
                available = axis - 2 * $(margin).value + g,
                old = +$(size).value;
            $(size).value = Math.max(
                1,
                Math.floor($('gridMode').value === 'count' ? available / (old + g) : available / old - g),
            );
        }
        gridLabels();
        preview();
    };
    $('detect').onclick = detect;
    $('kind').onchange = preview;
    $('gridOptions').oninput = (e) => {
        if (e.target.id !== 'gridMode') preview();
    };
    $('apply').onclick = async () => {
        const run = ++ticket;
        const controls = Array.from(dlg.querySelectorAll('input,select,button:not([data-close])')).filter(
            (el) => !el.disabled,
        );
        controls.forEach((el) => (el.disabled = true));
        try {
            const ms = integer($('interval').valueAsNumber, 1, 60000);
            const sheet = $('kind').value === 'sheet';
            const items = sheet ? cells : images,
                frames = [];
            for (let i = 0; i < items.length; i += 32) {
                const chunk = items.slice(i, i + 32);
                frames.push(
                    ...(sheet ? split(images[0], chunk, ms) : chunk.map((im) => frame(copyImage(im), ms))),
                );
                if (frames.length < items.length) {
                    error.textContent = frames.length + ' / ' + items.length + ' コマを分割中…';
                    await new Promise((r) => setTimeout(r, 0));
                    if (run !== ticket || !dlg.open) return;
                }
            }
            commit(track(name.slice(0, 80), frames), cols, $('target').value);
            dlg.close();
        } catch (e) {
            error.textContent = e.message;
        } finally {
            controls.forEach((el) => (el.disabled = false));
        }
    };
    return { open, show };
}
