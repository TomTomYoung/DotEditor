import { History, snapshotProject } from './history.js';
const edits = new History();
import { installLibrary } from './library.js';
import { installTiles } from './terrain.js';
import { installBattle } from './battle.js';
import { retainEdits } from './retouch.js';
import { installActor } from './actor.js';
import { installPixels } from './pixels.js';
import { workspace, baseColors } from './workspace.js';
import {
    makeCanvas,
    copyImage,
    frame,
    track,
    gifExposures,
    frameIndex,
    pose,
    timeline,
    composite,
    exposures,
} from './motion.js';
import { restore as openMotion, sample, serialize, setupImport, readImage, integer } from './project.js';
import { installGallery } from './gallery.js';
import { installSketch } from './sketch.js';
import { installNodes } from './nodes.js';
import { download, write, formatHints } from './export.js';

const $ = (id) => document.getElementById(id);
const paths = {
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    tune: 'M3 6h6m4 0h8M3 18h10m4 0h4M9 4v4h4V4zM13 16v4h4v-4z',
    left: 'M15 5l-7 7 7 7',
    right: 'M9 5l7 7-7 7',
    nodes: 'M2 3h7v6H2zM15 15h7v6h-7zM9 6c10 0-4 12 6 12',
    code: 'M7 6 1 12l6 6m10-12 6 6-6 6M14 3l-4 18',
    close: 'M5 5l14 14M5 19 19 5',
    dice: 'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3M8 8h.2M16 8h.2M12 12h.2M8 16h.2M16 16h.2',
    home: 'M5 4v16M19 5l-9 7 9 7z',
    undo: 'M9 5 3 11l6 6M3 11h11q7 0 7 8',
    redo: 'm15 5 6 6-6 6m6-6H10q-7 0-7 8',
    save: 'M4 3h12l5 5v13H3V3h1m3 0v6h9V3M7 21v-8h10v8',
    folder: 'M3 19V5h7l2 2h9v4M3 19l3-8h16l-3 8z',
    export: 'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',
    plus: 'M12 4v16M4 12h16',
    minus: 'M4 12h16',
    copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
    trash: 'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7',
    up: 'M6 14l6-6 6 6',
    down: 'M6 10l6 6 6-6',
    move: 'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3',
    pen: 'm3 21 5-1L21 7l-4-4L4 16zM14 6l4 4',
    erase: 'm3 14 7 7h4l8-9L12 3zM7 10l9 9m-6 2h11',
    play: 'M6 4v16l13-8z',
    pause: 'M6 4h4v16H6zM14 4h4v16h-4z',
    prev: 'M6 5v14m13-14L9 12l10 7z',
    next: 'M18 5v14M5 5l10 7-10 7z',
    loop: 'M3 10V8q0-3 3-3h14m-3-3 3 3-3 3m4 6v2q0 3-3 3H4m3-3-3 3 3 3',
    onion: 'M16 12a7 7 0 1 0 0 .01M15 5a7 7 0 0 1 0 14',
    diamond: 'M12 3 21 12 12 21 3 12z',
    eye: 'M2 12q10-16 20 0-10 16-20 0M15 12a3 3 0 1 0 0 .01',
    hidden: 'M2 2l20 20M3 10l-1 2q5 8 13 6M9 5Q16 3 22 12l-2 3',
};
function icon(el, id, label = '') {
    const fill = ['play', 'pause', 'prev', 'next'].includes(id) ? 'currentColor' : 'none';
    el.innerHTML =
        '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="' +
        fill +
        '" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="' +
        paths[id] +
        '"/></svg>';
    el.dataset.i = id;
    el.classList.toggle('withText', !!label);
    if (label) el.append(label);
    else el.setAttribute('aria-label', el.title);
}
document.querySelectorAll('[data-i]').forEach((b) => icon(b, b.dataset.i, b.textContent.trim()));
for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => b.closest('dialog').close();
const view = $('view'),
    ctx = view.getContext('2d'),
    samples = $('burst');
let panX = 0,
    panY = 0;
let p,
    line,
    index = 0,
    t = 0,
    playing = false,
    ended = false,
    mode = 'move',
    zoom = 0,
    source,
    drag = null;
let version = 0,
    saved = 0,
    serial = 0,
    noticeTimeout,
    lastTime,
    request,
    initial = true;
const current = () => p.layers[index],
    clock = () => line.clocks[index];
const chosen = () => Math.max(0, frameIndex(clock().starts, t - current().start));
const selection = () => current().frames[chosen()];
const pressed = (id, on) => $(id).setAttribute('aria-pressed', String(on));
const on = (id) => $(id).getAttribute('aria-pressed') === 'true';
const fname = (project = p) => project.title.replace(/[\\/:*?"<>|]/g, '_').trim() || 'animation';
const read = (id, old) => {
    const el = $(id);
    const n = el.valueAsNumber;
    return Number.isFinite(n) ? Math.min(+el.max, Math.max(+el.min, Math.round(n))) : old;
};
function notice(s) {
    $('status').textContent = s;
    $('status').hidden = false;
    clearTimeout(noticeTimeout);
    noticeTimeout = setTimeout(() => ($('status').hidden = true), 3200);
}
function snapshot() {
    return { index, t, version, p: snapshotProject(p) };
}
function remember() {
    edits.record(snapshot());
    version = ++serial;
    initial = false;
    ended = false;
}
function restore(redo = false) {
    pause();
    ({ index, t, p, version } = edits.move(snapshot(), redo));
    ended = false;
    initial = false;
    refresh();
}
function pause() {
    playing = false;
    cancelAnimationFrame(request);
    $('play').title = '再生 (Space)';
    icon($('play'), 'play');
}
function edit(action, { align = false } = {}) {
    pause();
    const i = chosen();
    remember();
    action(i);
    line = timeline(p);
    if (align) t = current().start + clock().starts[Math.min(i, current().frames.length - 1)];
    refresh();
}
function replace(project, at = 0, selected = 0) {
    pause();
    if (p) remember();
    p = project;
    if (!p.palette?.length) p.palette = [...baseColors];
    t = at;
    index = selected;
    zoom = 0;
    mode = 'move';
    initial = true;
    ended = false;
    refresh();
}
function adjust() {
    const space = $('stage');
    const scale =
        zoom ||
        Math.max(
            0.01,
            Math.min((space.clientWidth - 36) / view.width, (space.clientHeight - 32) / view.height, 16),
        );
    $('art').style.width = Math.round(scale * view.width) + 'px';
    $('art').style.height = Math.round(scale * view.height) + 'px';
    const art = $('art');
    const clampScroll = (value, extent) =>
        Math.sign(value) * Math.min(Math.abs(value), Math.max(0, extent / 2 + 12));
    panX = zoom ? clampScroll(panX, view.width * scale - space.clientWidth) : 0;
    panY = zoom ? clampScroll(panY, view.height * scale - space.clientHeight) : 0;
    art.style.transform = 'translate(' + panX + 'px,' + panY + 'px)';
    art.style.setProperty('--cell', (scale >= 6 ? parseFloat(art.style.width) / view.width : 10) + 'px');
    const grid = scale >= 6 && $('gridToggle')?.ariaPressed === 'true' && mode !== 'move';
    art.style.setProperty('--spacing', 100 / view.width + '% ' + 100 / view.height + '%');
    art.style.setProperty(
        '--grid',
        grid
            ? 'linear-gradient(to right,#94a3b832 1px,transparent 1px),linear-gradient(to bottom,#94a3b832 1px,transparent 1px)'
            : 'none',
    );
    $('modeHint').hidden = !zoom;
    $('fit').textContent = Math.round(scale * 100) + '%';
}
function fitBox(canvas, image) {
    const g = canvas.getContext('2d');
    const s = Math.min(canvas.width / image.width, canvas.height / image.height);
    const w = Math.round(s * image.width),
        h = Math.round(s * image.height);
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.drawImage(image, Math.floor((canvas.width - w) / 2), Math.floor((canvas.height - h) / 2), w, h);
}
function render() {
    const canvas = mode === 'move' ? p : selection().image;
    const w = canvas.w ?? canvas.width,
        h = canvas.h ?? canvas.height;
    if (view.width !== w || view.height !== h) {
        view.width = w;
        view.height = h;
        adjust();
    }
    const layer = current(),
        base = layer.base;
    const aligned =
        !clock().keys.length &&
        !base.x &&
        !base.y &&
        !base.angle &&
        base.scale === 100 &&
        w === p.w &&
        h === p.h &&
        layer.visible &&
        t >= layer.start &&
        (layer.hold || t - layer.start < clock().length);
    if (mode === 'move' || aligned) composite(ctx, p, line, t, !playing && on('onion') ? index : -1);
    else {
        ctx.clearRect(0, 0, w, h);
        if (on('onion')) {
            ctx.globalAlpha = 0.25;
            for (const i of [chosen() - 1, chosen() + 1]) {
                const im = current().frames[i]?.image;
                if (im) ctx.drawImage(im, Math.floor((w - im.width) / 2), Math.floor((h - im.height) / 2));
            }
            ctx.globalAlpha = 1;
        }
        ctx.drawImage(selection().image, 0, 0);
    }
    pixels.preview();
}
function timeLabels() {
    const i = chosen(),
        l = current(),
        elapsed = t - l.start;
    $('clock').textContent = (t / 1000).toFixed(2) + ' / ' + (line.end / 1000).toFixed(2) + ' s';
    $('seek').value = t;
    $('counter').textContent =
        (elapsed < 0 ? '開始前' : elapsed >= clock().length && !l.hold ? '終了' : i + 1) +
        ' / ' +
        l.frames.length;
    const active = $('frames').children[i];
    if (active && !active.classList.contains('current')) {
        $('frames').querySelector('.current')?.classList.remove('current');
        active.classList.add('current');
        const box = $('frames').getBoundingClientRect(),
            b = active.getBoundingClientRect();
        if (b.left < box.left || b.right > box.right)
            $('frames').scrollLeft += b.left - box.left - box.width / 2 + b.width / 2;
    }
    if (document.activeElement !== $('duration')) $('duration').value = selection().ms;
}
function inspector() {
    const l = current(),
        key = selection().key;
    const v = pose(l, clock(), Math.max(0, t - l.start));
    for (const k of Object.keys(v)) if (document.activeElement !== $(k)) $(k).value = Math.round(v[k]);
    $('alphaOut').textContent = Math.round(v.alpha) + '%';
    for (const k of ['glow', 'trail', 'start', 'blend']) $(k).value = l[k];
    for (const k of ['glow', 'trail']) $(k + 'Out').textContent = l[k];
    $('hold').checked = l.hold;
    icon($('key'), 'diamond', key ? 'キー解除' : 'キー追加');
    pressed('key', !!key);
    $('keyHelp').textContent = clock().keys.length
        ? '変形を変更すると選択コマにキーが付きます。'
        : '全コマに反映中。キーを追加すると、コマごとに変形できます。';
}
function update() {
    render();
    timeLabels();
    inspector();
}
function goto(ms) {
    pause();
    initial = false;
    ended = false;
    t = Math.max(0, Math.min(line.end - 1, Math.round(ms)));
    update();
}
function jump(i) {
    const c = clock().starts;
    goto(current().start + c[(i + c.length) % c.length]);
}
// A burst can start on a blank frame. Sample the layer at intervals, caching
// the coverage of each immutable frame across inspector and timeline edits.
const coverage = new WeakMap();
function layerPoster(frames) {
    if (frames.length === 1) return frames[0].image;
    const step = Math.ceil(frames.length / 8);
    let poster = frames[0].image,
        best = -1;
    for (let i = 0; i < frames.length; i += step) {
        const image = frames[i].image;
        if (!coverage.has(image)) {
            const g = makeCanvas(16, 16).getContext('2d', { willReadFrequently: true });
            g.drawImage(image, 0, 0, 16, 16);
            const data = g.getImageData(0, 0, 16, 16).data;
            let sum = 0;
            for (let j = 3; j < data.length; j += 4) sum += data[j];
            coverage.set(image, sum);
        }
        if (coverage.get(image) > best) {
            best = coverage.get(image);
            poster = image;
        }
    }
    return poster;
}
function layerPanel() {
    $('layerCount').textContent = p.layers.length;
    const layerScroll = $('layers').scrollTop;
    $('layers').replaceChildren();
    p.layers.forEach((l, n) => {
        const div = document.createElement('div'),
            button = document.createElement('button'),
            eye = document.createElement('button');
        div.className = 'layer' + (n === index ? ' current' : '') + (l.visible ? ' show' : '');
        const label = document.createElement('span'),
            info = document.createElement('small');
        label.textContent = l.name;
        info.textContent =
            (l.graph ? 'ノード · ' : l.sketch ? '</> ' : '') + l.frames.length + ' コマ · ' + l.start + ' ms';
        label.append(info);
        const thumb = makeCanvas(64, 64);
        fitBox(thumb, layerPoster(l.frames));
        button.append(thumb, label);
        button.title = l.name + '（ダブルクリックで改名）';
        eye.title = l.visible ? '非表示にする' : '表示する';
        icon(eye, l.visible ? 'eye' : 'hidden');
        eye.onclick = () => edit(() => (l.visible = !l.visible));
        button.onclick = () => {
            if (index === n) return;
            pause();
            index = n;
            initial = false;
            if (t < l.start || t >= l.start + clock().length) t = l.start;
            refresh();
        };
        button.ondblclick = () => {
            const name = prompt('レイヤー名', l.name)?.trim();
            if (name) edit(() => (l.name = name.slice(0, 80)));
        };
        div.append(button, eye);
        $('layers').prepend(div);
    });
    $('layers').scrollTop = layerScroll;
    $('up').disabled = index === p.layers.length - 1;
    $('down').disabled = index === 0;
    $('removeLayer').disabled = p.layers.length === 1;
}
const frameThumbs = new WeakMap();
function framePanel() {
    const strip = $('frames'),
        scroll = strip.scrollLeft;
    const frames = current().frames;
    const buttons = frames.map((f, i) => {
        const btn = document.createElement('button'),
            n = document.createElement('span');
        n.textContent = String(i + 1).padStart(2, '0');
        if (f.key) {
            const diamond = document.createElement('b');
            diamond.textContent = '◆';
            n.append(diamond);
        }
        const thumb = makeCanvas(76, 76);
        if (!frameThumbs.has(f.image)) {
            const master = makeCanvas(76, 76);
            fitBox(master, f.image);
            frameThumbs.set(f.image, master);
        }
        thumb.getContext('2d').drawImage(frameThumbs.get(f.image), 0, 0);
        btn.append(n, thumb, f.ms + ' ms');
        btn.title = i + 1 + ' コマ目・ドラッグで並べ替え';
        btn.onclick = () => jump(i);
        btn.draggable = true;
        btn.ondragstart = (e) => e.dataTransfer.setData('application/x-dot-frame', String(i));
        btn.ondragover = (e) => {
            if (e.dataTransfer.types.includes('application/x-dot-frame')) {
                e.preventDefault();
                btn.classList.add('over');
            }
        };
        btn.ondragleave = () => btn.classList.remove('over');
        btn.ondrop = (e) => {
            const src = e.dataTransfer.getData('application/x-dot-frame');
            if (!src) return;
            e.preventDefault();
            btn.classList.remove('over');
            edit(() => frames.splice(i, 0, frames.splice(+src, 1)[0]));
            jump(i);
        };
        return btn;
    });
    strip.replaceChildren(...buttons);
    strip.scrollLeft = scroll;
    $('removeFrame').disabled = frames.length === 1;
    const ms = frames[0].ms;
    $('fps').value = frames.every((f) => f.ms === ms) ? Number((1000 / ms).toFixed(2)) : '';
}
function refresh() {
    line = timeline(p);
    $('showSketch').title = current().sketch
        ? 'このレイヤーのスケッチを再編集'
        : 'コードからアニメーションを生成';
    t = Math.max(0, Math.min(line.end - 1, t));
    $('seek').max = line.end - 1;
    $('title').value = p.title;
    $('size').textContent = p.w + ' × ' + p.h + ' px';
    $('undo').disabled = !edits.past.length;
    $('redo').disabled = !edits.future.length;
    pressed('loop', p.loop);
    desk.refresh();
    layerPanel();
    framePanel();
    setMode(mode);
    update();
    adjust();
}
function tick(now) {
    if (!playing) return;
    t += Math.max(0, now - lastTime) * Number($('speed').value);
    lastTime = now;
    if (t >= line.end) {
        if (p.loop) t %= line.end;
        else {
            t = line.end - 1;
            ended = true;
            pause();
        }
    }
    update();
    if (playing) request = requestAnimationFrame(tick);
}
function togglePlay() {
    if (playing) {
        pause();
        update();
        return;
    }
    setMode('move');
    if (initial || ended || t >= line.end - 1) t = 0;
    initial = ended = false;
    playing = true;
    $('play').title = '一時停止 (Space)';
    icon($('play'), 'pause');
    lastTime = performance.now();
    request = requestAnimationFrame(tick);
}
function setMode(name) {
    if (name !== 'move') pause();
    mode = name;
    compact.value = name;
    for (const k of ['move', 'pen', 'eraser', 'pick', 'bucket', 'stamp']) pressed(k, mode === k);
    $('modeHint').hidden = mode === 'move' || !zoom;
    $('modeHint').textContent = 'Shift ＋ ドラッグで表示を移動';
    adjust();
    view.style.cursor = mode === 'move' ? 'move' : 'crosshair';
    render();
}
function changeKey() {
    edit(
        (i) => {
            const f = selection();
            f.key = f.key ? null : { ...pose(current(), clock(), clock().starts[i]) };
        },
        { align: true },
    );
}
function targetPose() {
    if (!clock().keys.length) return current().base;
    return (selection().key ??= { ...pose(current(), clock(), clock().starts[chosen()]) });
}
function point(e) {
    const r = view.getBoundingClientRect();
    return [
        Math.floor(((e.clientX - r.x) * view.width) / r.width),
        Math.floor(((e.clientY - r.y) * view.height) / r.height),
    ];
}
view.onpointerdown = (e) => {
    if (drag) return;
    if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
        e.preventDefault();
        view.setPointerCapture(e.pointerId);
        drag = { id: e.pointerId, pan: true, x: e.clientX - panX, y: e.clientY - panY };
        return;
    }
    if (e.button !== 0) return;
    pause();
    const [x, y] = point(e);
    if (mode === 'pick' || e.altKey) {
        const color = ctx.getImageData(x, y, 1, 1).data;
        if (color[3]) {
            $('ink').value =
                '#' + Array.from(color.slice(0, 3), (v) => v.toString(16).padStart(2, '0')).join('');
            $('ink').dispatchEvent(new Event('input'));
        }
        setMode('pen');
        return;
    }
    view.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x, y, original: selection().image };
    if (mode !== 'move') {
        remember();
        api.mark(selection());
        delete selection().shape;
        selection().image = copyImage(selection().image);
        pixels.stroke(drag, mode, x, y);
        render();
    }
};
view.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    if (drag.pan) {
        panX = e.clientX - drag.x;
        panY = e.clientY - drag.y;
        adjust();
        return;
    }
    const [x, y] = point(e);
    if (mode === 'move') {
        if (!drag.base) {
            if (x === drag.x && y === drag.y) return;
            remember();
            t = current().start + clock().starts[chosen()];
            drag.base = { ...targetPose() };
            line = timeline(p);
        }
        const v = targetPose();
        v.x = Math.max(-8192, Math.min(8192, Math.round(drag.base.x + x - drag.x)));
        v.y = Math.max(-8192, Math.min(8192, Math.round(drag.base.y + y - drag.y)));
        inspector();
    } else {
        pixels.stroke(drag, mode, x, y);
        drag.x = x;
        drag.y = y;
    }
    render();
};
view.onlostpointercapture = () => {
    const pan = drag?.pan;
    drag = null;
    if (!pan) refresh();
};
function addFrame(blank) {
    if (current().frames.length >= 2000) return notice('1 レイヤーは 2000 コマまでです');
    const i = chosen(),
        f = selection();
    edit(() =>
        current().frames.splice(
            i + 1,
            0,
            blank
                ? frame(makeCanvas(f.image.width, f.image.height), f.ms)
                : { ...f, key: f.key && { ...f.key } },
        ),
    );
    jump(i + 1);
}
function layerMove(step) {
    edit(() => {
        const [l] = p.layers.splice(index, 1);
        index += step;
        p.layers.splice(index, 0, l);
    });
}
function checkProject(layers) {
    integer(layers.length, 1, 256);
    const imgs = new Set(
        layers.flatMap((l) => [l.texture, ...l.frames.flatMap((f) => [f.image, f.underlay])]).filter(Boolean),
    );
    if (imgs.size > 12000 || Array.from(imgs).reduce((sum, im) => sum + im.width * im.height, 0) > 64000000)
        throw Error('作品全体の画像が大きすぎます。出力サイズかコマ数を減らしてください');
}
const importer = setupImport({
    replace,
    commit: (l, cols, target) => {
        const w = Math.max(...l.frames.map((f) => f.image.width)),
            h = Math.max(...l.frames.map((f) => f.image.height));
        if (target === 'new') {
            replace({ title: l.name.slice(0, 64), w, h, loop: true, cols, layers: [l] });
            return;
        }
        checkProject([...p.layers, l]);
        if (target === 'append') {
            const dest = current().frames,
                i = dest.length;
            integer(i + l.frames.length, 1, 2000);
            edit(() => dest.push(...l.frames));
            jump(i);
        } else {
            edit(() => {
                p.layers.splice(++index, 0, l);
                t = 0;
            });
            if (w > p.w || h > p.h) notice('枠より大きな画像です。上の寸法ボタンで表示範囲を広げられます');
        }
    },
});
$('import').onclick = () => {
    pause();
    importer.open();
};
$('addLayer').onclick = () => {
    pause();
    importer.open('layer');
};
$('append').onclick = () => {
    pause();
    importer.open('append');
};
$('title').onchange = () => edit(() => (p.title = $('title').value.trim() || '無題'));
$('up').onclick = () => layerMove(1);
$('down').onclick = () => layerMove(-1);
$('cloneLayer').onclick = () => {
    if (p.layers.length >= 256) return notice('レイヤーの上限です');
    const layer = snapshot().p.layers[index];
    layer.name = (layer.name + ' 複製').slice(0, 80);
    edit(() => p.layers.splice(++index, 0, layer));
};
$('removeLayer').onclick = () =>
    edit(() => {
        p.layers.splice(index, 1);
        index = Math.max(0, index - 1);
        t = current().start;
    });
$('addFrame').onclick = () => addFrame(true);
$('cloneFrame').onclick = () => addFrame(false);
$('removeFrame').onclick = () => edit((i) => current().frames.splice(i, 1), { align: true });
$('home').onclick = () => goto(0);
$('prev').onclick = () => jump(chosen() - 1);
$('next').onclick = () => jump(chosen() + 1);
$('onion').onclick = () => {
    pause();
    pressed('onion', !on('onion'));
    render();
};
$('play').onclick = togglePlay;
$('seek').oninput = () => goto(+$('seek').value);
$('loop').onclick = () => {
    remember();
    p.loop = !p.loop;
    pressed('loop', p.loop);
    $('undo').disabled = false;
    $('redo').disabled = true;
    desk.refresh();
};
$('undo').onclick = () => restore();
$('redo').onclick = () => restore(true);
$('key').onclick = changeKey;
for (const k of ['move', 'pen', 'eraser']) $(k).onclick = () => setMode(k);
$('bg').onclick = () => {
    const a = $('art');
    a.className = { '': 'check', check: 'light', light: '' }[a.className];
};
$('fit').onclick = () => {
    zoom = 0;
    adjust();
};
for (const id of ['minus', 'plus'])
    $(id).onclick = () => {
        const s = $('art').clientWidth / view.width;
        zoom = Math.max(0.03, Math.min(60, s * (id === 'minus' ? 0.8 : 1.25)));
        adjust();
    };
new ResizeObserver(adjust).observe($('stage'));
$('help').onclick = () => {
    pause();
    $('guide').showModal();
};
let creating = false;
function dimensions(fresh) {
    pause();
    creating = fresh;
    $('resizeTitle').textContent = fresh ? '新しいアニメーション' : '出力サイズ';
    $('resizeHint').hidden = fresh;
    $('resize').textContent = fresh ? '作成' : '変更';
    $('width').value = fresh ? 128 : p.w;
    $('height').value = fresh ? 128 : p.h;
    $('resizeDialog').showModal();
}
$('size').onclick = () => dimensions(false);
$('new').onclick = () => dimensions(true);
$('resize').onclick = () => {
    zoom = 0;
    const w = read('width', p.w),
        h = read('height', p.h);
    if (creating) {
        replace({
            title: '無題',
            w,
            h,
            loop: true,
            cols: 5,
            layers: [track('レイヤー 1', [frame(makeCanvas(w, h))])],
        });
        setMode('pen');
    } else
        edit(() => {
            p.w = w;
            p.h = h;
        });
    $('resizeDialog').close();
};
for (const field of ['x', 'y', 'scale', 'angle', 'duration', 'start', 'fps', 'blend']) {
    $(field).addEventListener('focus', () => {
        if (playing) {
            pause();
            update();
        }
    });
}
$('drop').onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        $('files').click();
    }
};
$('duration').onchange = () =>
    edit(() => (selection().ms = read('duration', selection().ms)), { align: true });
$('equal').onclick = () => {
    const fps = $('fps').valueAsNumber;
    if (!(fps >= 1 && fps <= 120)) return notice('1〜120 fps を指定してください');
    edit(
        () =>
            current().frames.forEach(
                (f, i) => (f.ms = Math.round((1000 * (i + 1)) / fps) - Math.round((1000 * i) / fps)),
            ),
        { align: true },
    );
    $('fps').value = fps;
};
$('start').onchange = () => edit(() => (current().start = read('start', current().start)), { align: true });
$('hold').onchange = () => edit(() => (current().hold = $('hold').checked));
$('blend').onchange = () => edit(() => (current().blend = $('blend').value));
for (const k of ['x', 'y', 'scale', 'angle'])
    $(k).onchange = () => {
        const value = read(k, Math.round(pose(current(), clock(), t - current().start)[k]));
        $(k).value = value;
        edit(() => (targetPose()[k] = value), { align: true });
    };
for (const k of ['glow', 'trail', 'alpha']) {
    let pending = false;
    $(k).oninput = () => {
        if (!pending) {
            pause();
            remember();
            pending = true;
            t = current().start + clock().starts[chosen()];
        }
        (k === 'alpha' ? targetPose() : current())[k] = +$(k).value;
        line = timeline(p);
        update();
    };
    $(k).onchange = () => {
        pending = false;
        refresh();
    };
}
$('save').onclick = () => {
    try {
        checkProject(p.layers);
        const data = new Blob([serialize(p)], { type: 'application/json' });
        if (data.size > 150000000) throw Error('保存容量の上限を超えています');
        download(data, fname() + '.dot.json');
        saved = version;
        notice('プロジェクトを保存しました');
    } catch (e) {
        notice(e.message);
    }
};
// The dialog can also render a standalone effect without touching the timeline.
let exportJob;
function exportSummary() {
    const { project: p, line, allCuts } = exportJob;
    const type = $('format').value;
    const cuts = type === 'gif' ? gifExposures(allCuts) : allCuts;
    exportJob.cuts = cuts;
    $('columns').max = cuts.length;
    if (+$('columns').value > cuts.length) $('columns').value = cuts.length;
    const sheet = ['png', 'pixi', 'phaser', 'js'].includes(type);
    const cols = Math.min(cuts.length, read('columns', p.cols));
    $('columnsRow').hidden = !sheet;
    $('formatInfo').textContent = formatHints[type];
    const grid = sheet ? '　シート ' + p.w * cols + ' × ' + p.h * Math.ceil(cuts.length / cols) + ' px' : '';
    $('exportSpec').textContent =
        type === 'still' ? p.w + ' × ' + p.h + ' px' : cuts.length + ' コマ · ' + line.end + ' ms' + grid;
}
$('columns').oninput = $('format').onchange = exportSummary;
function openExport(project, line, time) {
    const allCuts = exposures(project, line);
    exportJob = { project, line, time, allCuts };
    $('columns').value = Math.min(allCuts.length, project.cols);
    $('download').querySelector('.error').textContent = '';
    $('download').querySelector('h2').textContent = '書き出す　' + project.title;
    exportSummary();
    $('download').showModal();
}
$('download').addEventListener('close', () => {
    if (!$('download').open) exportJob = null;
});
$('export').onclick = () => {
    pause();
    try {
        openExport(p, line, t);
    } catch (e) {
        notice(e.message);
    }
};
function singleLayer(layer) {
    const { w, h } = layer.graph || layer.sketch;
    return {
        title: layer.name,
        w,
        h,
        cols: Math.ceil(Math.sqrt(layer.frames.length)),
        loop: true,
        layers: [layer],
    };
}
let writing = false;
$('download').oncancel = (e) => {
    if (writing) e.preventDefault();
};
$('render').onclick = async () => {
    const dlg = $('download'),
        msg = dlg.querySelector('.error');
    try {
        const { project, line, cuts, time } = exportJob;
        const format = $('format').value,
            cols = $('columnsRow').hidden ? 1 : integer($('columns').valueAsNumber, 1, cuts.length);
        writing = true;
        dlg.querySelectorAll('button,input,select').forEach((el) => (el.disabled = true));
        const { blob, ext } = await write(
            format,
            project,
            line,
            cuts,
            cols,
            time,
            (s) => (msg.textContent = s),
        );
        download(blob, fname(project) + '.' + ext);
        dlg.close();
        if (project === p) notice('書き出しました');
    } catch (e) {
        msg.textContent = e.message;
    } finally {
        writing = false;
        dlg.querySelectorAll('button,input,select').forEach((el) => (el.disabled = false));
    }
};
window.addEventListener('keydown', (e) => {
    if (!p || drag || document.querySelector('dialog[open]') || e.isComposing) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        if (e.target instanceof HTMLInputElement) e.target.blur();
        e.preventDefault();
        $('save').click();
        return;
    }
    if (e.target.matches('select,input:not([type=range])')) {
        if (e.key === 'Enter') e.target.blur();
        return;
    }
    const key = e.key.toLowerCase();
    const id =
        e.ctrlKey || e.metaKey
            ? { z: e.shiftKey ? 'redo' : 'undo', d: 'cloneFrame', y: 'redo' }[key]
            : {
                  ' ': 'play',
                  home: 'home',
                  arrowleft: 'prev',
                  arrowright: 'next',
                  delete: 'removeFrame',
                  v: 'move',
                  b: 'pen',
                  i: 'pick',
                  g: 'bucket',
                  e: 'eraser',
                  k: 'key',
              }[key];
    if (id) {
        e.preventDefault();
        $(id).click();
    }
});
window.addEventListener('beforeunload', (e) => {
    if (version !== saved) {
        e.preventDefault();
        e.returnValue = '';
    }
});
function example(chain) {
    const proj = sample(source, chain);
    replace(proj, chain ? 515 : 500);
}
async function start() {
    source = await readImage('samples/Explosion-15.png');
    for (const chain of [false, true]) {
        const proj = sample(source, chain),
            c = makeCanvas(proj.w, proj.h);
        composite(c.getContext('2d'), proj, timeline(proj), chain ? 515 : 500);
        fitBox((chain ? $('chain') : samples).querySelector('canvas'), c);
    }
    if (document.body.hasAttribute('data-draw') || new URLSearchParams(location.search).has('draw')) {
        replace({
            title: '無題',
            w: 32,
            h: 32,
            loop: true,
            cols: 4,
            layers: [{ ...track('レイヤー 1', [frame(makeCanvas(32, 32), 125)]), hold: true }],
        });
        $('art').className = 'check';
        desk.draw(true);
    } else {
        example(false);
        desk.draw(false);
    }
    samples.onclick = () => example(false);
    $('chain').onclick = () => example(true);
    const generators = {
        source,
        pause,
        icon,
        current,
        exportLayer(layer, frame) {
            const project = singleLayer(layer);
            // Match the 8 × 6 sheets distributed with the 48-frame samples.
            if (layer.frames.length === 48) project.cols = 8;
            const line = timeline(project);
            openExport(project, line, line.clocks[0].starts[frame]);
        },
        commit(layer, target) {
            const { w, h } = layer.graph || layer.sketch;
            if (target === 'new') {
                replace(singleLayer(layer));
            } else {
                const update = target === 'update';
                const layers = p.layers.slice();
                if (update) {
                    const old = current();
                    retainEdits(old, layer.frames);
                    layers[index] = {
                        ...old,
                        frames: layer.frames,
                        sketch: layer.sketch,
                        graph: layer.graph,
                    };
                } else layers.splice(index + 1, 0, layer);
                checkProject(layers);
                edit(() => {
                    p.layers = layers;
                    if (!update) index++;
                    t = 0;
                });
                if (w > p.w || h > p.h)
                    notice('生成した画像の一部が枠の外です。右上の出力サイズで表示範囲を調整できます。');
            }
            togglePlay();
        },
    };
    const openNodes = installNodes({
        ...generators,
        choosePicture(project, pose, autoplay) {
            replace(project, pose, 2);
            if (autoplay) togglePlay();
        },
    });
    installSketch({ ...generators, openNodes });
    installGallery(
        source,
        pause,
        (project) => {
            replace(project, 0, 1);
            togglePlay();
        },
        notice,
    );
    const query = new URLSearchParams(location.search);
    const embedded = window.BATTLE_EMBED === true && window.parent !== window;
    const host = embedded ? window.parent : window.opener;
    const hostOrigin = embedded ? host.origin : location.origin;
    const targetOrigin = hostOrigin === 'null' ? '*' : hostOrigin;
    const battle = embedded || (query.has('battle') && host && /^https?:$/.test(location.protocol));
    if (battle) {
        const send = document.createElement('button');
        send.id = 'battleReturn';
        send.textContent = '演出へ戻す';
        send.className = 'primary';
        send.disabled = true;
        $('showEffects').before(send);
        let submitted = -1, loaded = false;
        send.onclick = () => {
            try {
                if (!host || host.closed) throw Error('演出スタジオが閉じています。保存を使ってください。');
                submitted = version;
                host.postMessage({ type: 'battle-return', text: serialize(p) }, targetOrigin);
            } catch (e) { notice(e.message); }
        };
        addEventListener('message', async (e) => {
            if (e.source !== host || e.origin !== hostOrigin) return;
            if (e.data?.type === 'battle-ok') {
                saved = submitted;
                notice('演出スタジオへ反映しました。');
                return;
            }
            if (loaded || e.data?.type !== 'battle-load') return;
            loaded = true;
            try {
                const project = await openMotion(new Blob([e.data.text]));
                replace(project, 0, Math.max(0, project.layers.findIndex(l => l.visible)));
                saved = version;
                send.disabled = false;
                notice('編集したら「演出へ戻す」を押してください。');
            } catch (err) { notice(err.message); }
        });
        host.postMessage({ type: 'battle-ready' }, targetOrigin);
    } else if (query.has('example')) {
        const { example: loadExample } = await import(
            new URL('./examples/catalog.js', document.baseURI).href
        );
        const data = await loadExample(query.get('example'), query.get('part'));
        const variant = Number(query.get('variant'));
        if (query.has('variant') && Number.isInteger(variant) && data.layers[variant])
            data.layers.forEach((l, j) => (l.visible = j === variant));
        replace(
            data,
            0,
            data.layers.findIndex((l) => l.visible),
        );
        saved = version;
        if (data.layers[0].graph) openNodes();
        else if (data.layers.every((l) => l.frames.length === 1)) desk.draw(true);
        else togglePlay();
    } else if (location.hash === '#board') {
        const url = sessionStorage.getItem('dot.motion.import');
        if (url) {
            importer.open();
            importer.show([await readImage(url)], 'ドット絵');
        }
    }
}
const api = {
    project: () => p,
    current,
    selected: selection,
    chosen,
    edit,
    setMode,
    pause,
    replace,
    notice,
    adjust,
    jump,
    history: () => edits.past.slice().reverse(),
    version: () => version,
    busy: () => !!drag,
    mark(f) {
        if (p.layers.some((l) => (l.graph || l.sketch || l.fx || l.terrain) && l.frames.includes(f)))
            f.underlay ??= f.image;
    },
    regenerate(layer) {
        retainEdits(current(), layer.frames);
        const updated = {
            ...current(),
            ...layer,
            base: current().base,
            blend: current().blend,
            glow: current().glow,
            trail: current().trail,
        };
        checkProject(p.layers.map((l, i) => (i === index ? updated : l)));
        edit(() => (p.layers[index] = updated));
    },
    append(layers) {
        checkProject([...p.layers, ...layers]);
        edit(() => {
            p.layers.push(...layers);
            index = p.layers.length - 1;
            t = current().start;
        });
        if (layers.some((l) => l.frames.some((f) => f.image.width > p.w || f.image.height > p.h)))
            notice('寸法ボタンで出力枠を広げられます。');
    },
    add(layer) {
        try {
            checkProject([...p.layers, layer]);
            edit(() => {
                p.layers.splice(++index, 0, layer);
                t = layer.start;
            });
            return true;
        } catch (e) {
            notice(e.message);
            return false;
        }
    },
};
const desk = workspace(api);
const pixels = installPixels(api);
installActor(api);
installBattle(api);
installTiles(api);
installLibrary(api);
const compact = document.createElement('select');
compact.id = 'compactTools';
compact.ariaLabel = 'ツール';
for (const [id, name] of Object.entries({
    pen: '鉛筆',
    eraser: '消しゴム',
    move: '移動',
    pick: 'スポイト',
    bucket: '塗りつぶし',
}))
    compact.add(new Option(name, id));
compact.onchange = () => setMode(compact.value);
$('ink').after(compact);
$('pick').onclick = () => setMode('pick');
start().catch((e) => notice('素材を開けませんでした。' + e.message));
