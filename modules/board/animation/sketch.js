import { frame, makeCanvas, track } from './motion.js';
import { download } from './export.js';
import { examples } from './sketch-examples.js';

const $ = (id) => document.getElementById(id);
const format = '// DotEditor.sketch ';
const settings = { skW: 'w', skH: 'h', skCount: 'count', skFps: 'fps', skSeed: 'seed' };

export function validateSketch(r) {
    if (
        !r ||
        typeof r.code !== 'string' ||
        r.code.length > 50000 ||
        ![r.w, r.h, r.count, r.seed].every(Number.isInteger) ||
        !Number.isFinite(r.fps) ||
        r.fps < 1 ||
        r.fps > 120 ||
        r.w < 1 ||
        r.w > 1024 ||
        r.h < 1 ||
        r.h > 1024 ||
        r.count < 1 ||
        r.count > 300 ||
        r.w * r.h * r.count > 16000000 ||
        r.seed < 0 ||
        r.seed > 4294967295
    )
        throw Error('スケッチの長さ、画像サイズ、コマ数、fps またはシードを確認してください');
    const entries = Object.entries(r.values || {});
    if (
        entries.length > 12 ||
        entries.some(
            ([k, v]) =>
                k.length > 24 ||
                (!Number.isFinite(v) && !(typeof v === 'string' && /^#[a-f0-9]{6}$/i.test(v))),
        )
    )
        throw Error('パラメータの形式が不正です');
    return {
        name: String(r.name || 'スケッチ').slice(0, 64),
        code: r.code,
        values: Object.fromEntries(entries),
        w: r.w,
        h: r.h,
        count: r.count,
        fps: r.fps,
        seed: r.seed,
    };
}
export function layerFrom({ recipe, frames }) {
    const ms = (i) => Math.round((1000 * i) / recipe.fps);
    const layer = track(
        recipe.name,
        frames.map((pixels, i) => {
            const c = makeCanvas(recipe.w, recipe.h);
            c.getContext('2d').putImageData(pixels, 0, 0);
            return frame(c, ms(i + 1) - ms(i));
        }),
    );
    layer.sketch = recipe;
    return layer;
}
export function workerForSketch() {
    const inline = $('skWorker');
    if (!inline) return new Worker('modules/board/animation/sketch-worker.js', { type: 'module' });
    const url = URL.createObjectURL(new Blob([inline.textContent], { type: 'text/javascript' }));
    try {
        return new Worker(url);
    } finally {
        URL.revokeObjectURL(url);
    }
}
function highlight() {
    highlightCode('sk');
}
export function highlightCode(prefix) {
    const code = $(prefix + 'Code').value;
    const html = code.replace(
        /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|"(?:\\.|[^"\\\n])*"|\'(?:\\.|[^\'\\\n])*\'|#[\da-fA-F]{6}|\b(?:void|int|float|double|boolean|color|String|if|else|while|for|return|new|break|continue|true|false|let|const|function)\b|\b[A-Za-z_]\w*(?=\s*\()|\b\d+(?:\.\d+)?|[<>&]/g,
        (token) => {
            if (token === '&') return '&amp;';
            if (token === '<') return '&lt;';
            if (token === '>') return '&gt;';
            const kind =
                token[0] === '/'
                    ? 'comment'
                    : /^[#"']/.test(token)
                      ? 'string'
                      : /^\d/.test(token)
                        ? 'number'
                        : /^(void|int|float|double|boolean|color|String|if|else|while|for|return|new|break|continue|true|false|let|const|function)$/.test(
                                token,
                            )
                          ? 'type'
                          : 'call';
            const escaped = token.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            return '<span class="' + kind + '">' + escaped + '</span>';
        },
    );
    $(prefix + 'Highlight').innerHTML = html + '\n';
    $(prefix + 'Lines').textContent =
        code
            .split('\n')
            .map((v, i) => i + 1)
            .join('\n') + '\n';
    syncCode(prefix);
}
function syncScroll() {
    syncCode('sk');
}
export function syncCode(prefix) {
    const text = $(prefix + 'Code'),
        pre = $(prefix + 'Highlight');
    pre.style.width = text.clientWidth + 'px';
    pre.style.height = text.clientHeight + 'px';
    pre.scrollTop = $(prefix + 'Lines').scrollTop = text.scrollTop;
    pre.scrollLeft = text.scrollLeft;
}
function message(text, state = '') {
    $('skMessage').textContent = text;
    $('skMessage').dataset.state = state;
}

export function installSketch({ source, pause, icon, current, commit, openNodes }) {
    const dlg = $('sketch'),
        code = $('skCode'),
        list = $('skExamples'),
        apply = $('skApply');
    const view = $('skView'),
        g = view.getContext('2d'),
        slider = $('skSeek'),
        target = $('skTarget');
    const drafts = new Map(),
        originals = new Map(),
        history = new WeakMap();
    let key = '0',
        fields = {},
        worker,
        serial = 0,
        delay,
        timeout,
        result,
        raf,
        playing = true,
        frameNo = 0,
        startTime = 0;
    let fileId = 0,
        lastExample = '0',
        shape = '',
        editing,
        resetBackup;
    function allowReset(backup = null) {
        resetBackup = backup;
        $('skReset').textContent = backup ? '元に戻す' : 'リセット';
        $('skReset').title = backup ? 'リセット前のコードと設定に戻す' : 'このスケッチの初期状態に戻す';
    }
    function showStatus() {
        if (!result || apply.disabled) return;
        const { count, fps } = result.recipe;
        const hint =
            target.value === 'update' ? '再生成すると手描きの修正も置き換わります' : 'Ctrl + Enter で再実行';
        message(count + ' コマ生成　' + fps + ' fps　／　' + hint, 'ok');
    }
    target.onchange = showStatus;
    function option(id, r, title = r.name) {
        originals.set(id, r);
        list.add(new Option(title, id));
    }
    examples.forEach((r, i) => option(String(i), r));
    function cancel() {
        serial++;
        clearTimeout(delay);
        clearTimeout(timeout);
        worker?.terminate();
        worker = null;
    }
    function showFrame(i) {
        if (!result) return;
        const { frames } = result;
        frameNo = (i + frames.length) % frames.length;
        g.putImageData(frames[frameNo], 0, 0);
        slider.value = frameNo;
        $('skFrame').textContent = frameNo + 1 + ' / ' + frames.length;
    }
    function animate(now) {
        if (!dlg.open || !playing || !result) return;
        const i = Math.floor(((now - startTime) * result.recipe.fps) / 1000) % result.frames.length;
        if (i !== frameNo) showFrame(i);
        raf = requestAnimationFrame(animate);
    }
    function play(on) {
        playing = on;
        const btn = $('skPlay');
        btn.title = on ? '一時停止' : '再生';
        icon(btn, on ? 'pause' : 'play');
        cancelAnimationFrame(raf);
        if (on && result) {
            startTime = performance.now() - (frameNo * 1000) / result.recipe.fps;
            raf = requestAnimationFrame(animate);
        }
    }
    $('skPlay').onclick = () => play(!playing);
    $('skPrev').onclick = () => {
        play(false);
        showFrame(frameNo - 1);
    };
    $('skNext').onclick = () => {
        play(false);
        showFrame(frameNo + 1);
    };
    slider.oninput = () => {
        play(false);
        showFrame(+slider.value);
    };
    $('skBg').onclick = () => {
        const stage = $('skStage');
        stage.className = { '': 'check', check: 'light', light: '' }[stage.className];
    };
    function rebuild(controls) {
        const signature = JSON.stringify(controls.map(({ value, ...rest }) => rest));
        const box = $('skFields');
        if (shape === signature) {
            for (const [i, f] of controls.entries()) {
                for (const el of box.children[i].querySelectorAll('input'))
                    if (el !== document.activeElement) el.value = f.value;
            }
            return;
        }
        shape = signature;
        box.replaceChildren();
        if (!controls.length) {
            const hint = document.createElement('p');
            hint.textContent = 'param() や picker() を書くと調整項目がここに表示されます。';
            hint.style.gridColumn = '1 / -1';
            box.append(hint);
        }
        for (const { key, type, value, lo, hi, step } of controls) {
            const label = document.createElement('label'),
                name = document.createElement('span');
            name.textContent = key;
            label.append(name);
            box.append(label);
            const make = (kind) => {
                const input = document.createElement('input');
                input.type = kind;
                input.setAttribute('aria-label', key + (kind === 'number' ? 'の値' : ''));
                if (type === 'range') Object.assign(input, { min: lo, max: hi, step });
                input.value = value;
                label.append(input);
                input.oninput = () => {
                    if (!input.validity.valid || input.value === '') return;
                    fields[key] = kind === 'color' ? input.value : +input.value;
                    for (const other of label.querySelectorAll('input'))
                        if (other !== input) other.value = input.value;
                    changed(110);
                };
                if (kind === 'number')
                    input.onchange = () => {
                        input.value = fields[key] ?? value;
                    };
            };
            make(type);
            if (type === 'range') make('number');
        }
    }
    function read() {
        const r = { name: originals.get(key).name, code: code.value, values: { ...fields } };
        for (const [id, k] of Object.entries(settings)) r[k] = $(id).valueAsNumber;
        return r;
    }
    function run() {
        cancel();
        const job = serial;
        apply.disabled = true;
        message('生成中…');
        const failed = (text) => {
            if (job !== serial) return;
            cancel();
            message(text, 'error');
        };
        try {
            const recipe = validateSketch(read());
            worker = workerForSketch();
            timeout = setTimeout(
                () => failed('処理が長いため中止しました。描画回数を減らしてください。'),
                8000,
            );
            worker.onerror = (e) => {
                e.preventDefault();
                failed(e.message || '描画を開始できませんでした');
            };
            worker.onmessage = ({ data }) => {
                if (job !== serial) return;
                if (data.error) return failed(data.error);
                if (data.preview) {
                    view.width = data.preview.width;
                    view.height = data.preview.height;
                    g.putImageData(data.preview, 0, 0);
                    rebuild(data.fields);
                    return;
                }
                cancel();
                const r = data.recipe;
                fields = Object.assign(Object.create(null), r.values);
                rebuild(data.fields);
                $('skW').value = r.w;
                $('skH').value = r.h;
                $('skFps').value = r.fps;
                view.width = r.w;
                view.height = r.h;
                result = data;
                slider.max = r.count - 1;
                showFrame(playing ? 0 : Math.min(frameNo, r.count - 1));
                play(playing);
                $('skTime').textContent = r.w + ' × ' + r.h + ' px　' + (r.count / r.fps).toFixed(2) + ' 秒';
                apply.disabled = false;
                showStatus();
            };
            createImageBitmap(source)
                .then((burst) => {
                    if (job !== serial) {
                        burst.close();
                        return;
                    }
                    worker.postMessage({ recipe, burst, preview: !result }, [burst]);
                })
                .catch((e) => failed(e.message));
        } catch (e) {
            failed(e.message);
        }
    }
    function changed(ms = 360) {
        allowReset();
        cancel();
        apply.disabled = true;
        if ($('skAuto').checked) {
            message('変更を反映中…');
            delay = setTimeout(run, ms);
        } else message('未実行の変更があります。実行ボタンか Ctrl + Enter で反映します。');
    }
    function guide(on) {
        $('skCodeTab').setAttribute('aria-pressed', !on);
        $('skGuideTab').setAttribute('aria-pressed', on);
        $('skGuide').hidden = !on;
        $('skEditor').hidden = on;
        if (!on) syncScroll();
    }
    function remember() {
        drafts.set(key, read());
    }
    function select(id, reset = false) {
        allowReset();
        cancelAnimationFrame(raf);
        result = null;
        $('skTime').textContent = $('skFrame').textContent = '';
        slider.value = slider.max = 0;
        key = list.value = id;
        if (id !== 'layer') lastExample = id;
        if (reset) drafts.delete(id);
        const r = drafts.get(id) || originals.get(id);
        fields = Object.assign(Object.create(null), r.values);
        for (const [el, k] of Object.entries(settings)) $(el).value = r[k];
        code.value = r.code;
        code.scrollTop = code.scrollLeft = 0;
        shape = '';
        $('skFields').replaceChildren();
        guide(false);
        highlight();
        frameNo = 0;
        run();
    }
    function open() {
        pause();
        const recipe = (editing = current().sketch);
        list.querySelector('option[value=layer]')?.remove();
        drafts.delete('layer');
        if (recipe) {
            option('layer', recipe, '編集中 · ' + current().name);
            if (history.has(recipe)) drafts.set('layer', history.get(recipe));
        }
        target.querySelector('[value=update]').disabled = !recipe;
        target.value = recipe ? 'update' : 'new';
        dlg.showModal();
        dlg.scrollTop = 0;
        play(!matchMedia('(prefers-reduced-motion: reduce)').matches);
        select(recipe ? 'layer' : lastExample);
    }
    $('showSketch').onclick = open;
    $('skNodes').onclick = () => {
        try {
            const recipe = validateSketch(read());
            openNodes(recipe);
            dlg.close();
        } catch (e) {
            message(e.message, 'error');
        }
    };
    $('gallerySketch').onclick = () => {
        $('gallery').close();
        open();
    };
    dlg.addEventListener('close', () => {
        remember();
        if (editing && drafts.has('layer')) history.set(editing, drafts.get('layer'));
        cancel();
        cancelAnimationFrame(raf);
        result = null;
        g.clearRect(0, 0, view.width, view.height);
    });
    list.onchange = () => {
        remember();
        if (target.value === 'update' && list.value !== 'layer') target.value = 'add';
        if (list.value === 'layer') target.value = 'update';
        select(list.value);
    };
    $('skRun').onclick = run;
    $('skAuto').onchange = () => {
        if ($('skAuto').checked) run();
        else if (apply.disabled && !worker) changed();
    };
    $('skGuideTab').onclick = () => guide(true);
    $('skCodeTab').onclick = () => guide(false);
    $('skReset').onclick = () => {
        if (resetBackup) {
            drafts.set(key, resetBackup);
            select(key);
        } else {
            const old = read();
            select(key, true);
            allowReset(old);
        }
    };
    $('skShuffle').onclick = () => {
        $('skSeed').value = Math.floor(Math.random() * 1000000);
        changed(0);
    };
    for (const id of Object.keys(settings)) $(id).oninput = () => changed(200);
    code.oninput = () => {
        highlight();
        changed();
    };
    code.onscroll = syncScroll;
    new ResizeObserver(syncScroll).observe(code);
    code.onkeydown = (e) => {
        if (e.key === 'Tab' && !e.shiftKey) {
            e.preventDefault();
            code.setRangeText('  ', code.selectionStart, code.selectionEnd, 'end');
            code.oninput();
        }
    };
    dlg.onkeydown = (e) => {
        if (!(e.ctrlKey || e.metaKey)) return;
        if (e.key === 'Enter') {
            e.preventDefault();
            run();
        }
        if (e.key.toLowerCase() === 's') {
            e.preventDefault();
            $('skSave').click();
        }
    };
    $('skMessage').onclick = () => {
        const line = parseInt($('skMessage').textContent);
        if (!line || $('skMessage').dataset.state !== 'error') return;
        guide(false);
        code.focus();
        const lines = code.value.split('\n');
        const from = lines.slice(0, line - 1).reduce((n, s) => n + s.length + 1, 0);
        code.setSelectionRange(from, from + (lines[line - 1]?.length || 0));
        code.scrollTop = Math.max(0, line - 4) * parseFloat(getComputedStyle(code).lineHeight);
    };
    $('skSave').onclick = () => {
        try {
            const { code, ...meta } = validateSketch(read());
            download(
                new Blob([format + JSON.stringify(meta) + '\n' + code], { type: 'text/plain;charset=utf-8' }),
                meta.name + '.pde',
            );
        } catch (e) {
            message(e.message, 'error');
        }
    };
    $('skOpen').onclick = () => {
        $('skFile').value = '';
        $('skFile').click();
    };
    $('skFile').onchange = async () => {
        const file = $('skFile').files[0];
        if (!file) return;
        try {
            if (file.size > 250000) throw Error('スケッチのファイルが大きすぎます');
            const text = (await file.text()).replace(/\r\n?/g, '\n');
            const end = text.indexOf('\n'),
                hasHeader = end >= 0 && text.startsWith(format);
            const meta = hasHeader
                ? JSON.parse(text.slice(format.length, end))
                : { ...examples.at(-1), name: file.name.replace(/\.\w+$/, '') };
            const r = validateSketch({ ...meta, code: hasHeader ? text.slice(end + 1) : text });
            if (!dlg.open) return;
            remember();
            const id = 'file' + ++fileId;
            option(id, r, '読込 · ' + r.name);
            if (target.value === 'update') target.value = 'add';
            select(id);
        } catch (e) {
            message('読み込めませんでした。' + e.message, 'error');
        }
    };
    apply.onclick = () => {
        if (apply.disabled || !result) return;
        try {
            commit(layerFrom(result), target.value);
            if (editing && target.value === 'update') {
                history.delete(editing);
                editing = null;
            }
            dlg.close();
        } catch (e) {
            message(e.message, 'error');
        }
    };
    if (document.body.hasAttribute('data-sketch') || location.hash === '#sketch') open();
}
