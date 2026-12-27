import { installSampleGallery, samplePose, fillThumbnails } from './node-sample-gallery.js';
import { installBoard, el } from './node-board.js';
import { editScript, validateGraph, defaultScript, plan } from './node-model.js';
import {
    graphExamples,
    groupNames,
    quickGroups,
    effectGroups,
    otherGraphs,
    groupOf,
    fromSketch,
    starCode,
} from './node-examples.js';
import { examples } from './sketch-examples.js';
import { validateSketch, workerForSketch, layerFrom, highlightCode, syncCode } from './sketch.js';
import { download } from './export.js';
import { spellIcons } from './gallery.js';

const $ = (id) => document.getElementById(id);
const dims = { ngW: 'w', ngH: 'h', ngCount: 'count', ngFps: 'fps', ngSeed: 'seed' };
const snippets = [
    'outNumber("大きさ", 8);',
    'outVector("移動", 4, 8);',
    'outPoint("点", 0, 0, 1);',
    'outColor("光", #BBEEFF);',
    'outImage("光の層");',
    'outFlag("表示", true);',
    'outList("倍率", [1, 0.5, 2]);',
    'float r = inNumber("半径");',
    'fill(inColor("着色"));',
    'translate(inX("位置"), inY("位置"));',
    'if (inFlag("有効")) clear();',
    'inImage("下絵");',
    'int n = pointCount("入力点");',
    'float x = pointX("入力点",0);',
    'float y = pointY("入力点",0);',
    'float s = pointSize("入力点",0);',
    'int n = listSize("入力列");',
    'float a = listValue("入力列",0);',
];
function scriptEditor(ui) {
    const dialog = $('ngScript'),
        code = $('ngCode'),
        list = $('ngScripts'),
        error = $('ngScriptError');
    let editing, values;
    code.oninput = () => highlightCode('ng');
    code.onscroll = () => syncCode('ng');
    new ResizeObserver(code.onscroll).observe(code);
    const presets = [
        { name: '点群と色', code: defaultScript },
        { name: '星の紋章', code: starCode },
        ...examples,
    ];
    list.add(new Option('作例を挿入…', ''));
    presets.forEach((r, i) => list.add(new Option(r.name, String(i))));
    list.onchange = () => {
        if (!list.value) return;
        code.value = presets[+list.value].code;
        list.value = '';
        values = {};
        code.scrollTop = 0;
        code.oninput();
    };
    for (const text of snippets) {
        const b = el('button', '', text);
        b.onclick = () => {
            code.setRangeText(text + '\n', code.selectionStart, code.selectionEnd, 'end');
            code.oninput();
            code.focus();
        };
        $('ngSnippets').append(b);
    }
    $('ngPde').onclick = () => {
        $('ngPdeFile').value = '';
        $('ngPdeFile').click();
    };
    $('ngPdeFile').onchange = async () => {
        const f = $('ngPdeFile').files[0];
        if (!f) return;
        try {
            if (f.size > 250000) throw Error('ファイルが大きすぎます');
            let text = (await f.text()).replace(/\r\n?/g, '\n');
            let meta = {};
            const tag = '// DotEditor.sketch ';
            if (text.startsWith(tag)) {
                const end = text.indexOf('\n');
                meta = JSON.parse(text.slice(tag.length, end));
                text = text.slice(end + 1);
                validateSketch({ ...meta, code: text });
            }
            if (text.length > 50000) throw Error('コードは5万文字以内で指定してください');
            code.value = text;
            values = meta.values || {};
            error.textContent = '';
            code.oninput();
        } catch (e) {
            error.textContent = e.message;
        }
    };
    $('ngAccept').onclick = () => {
        try {
            if (!code.value.trim()) throw Error('コードを入力してください');
            const next = structuredClone(ui.graph);
            editScript(next, editing, code.value, values);
            const removed = ui.graph.links.length - next.links.length;
            validateGraph(next);
            ui.change((g) => Object.assign(g, next));
            dialog.close();
            if (removed) ui.note(removed + ' 本の接続を解除しました。Ctrl+Z で戻せます。');
        } catch (e) {
            error.textContent = e.message;
        }
    };
    code.onkeydown = (e) => {
        if (e.key === 'Tab' && !e.shiftKey) {
            e.preventDefault();
            code.setRangeText('  ', code.selectionStart, code.selectionEnd, 'end');
            code.oninput();
        }
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) $('ngAccept').click();
    };
    ui.openScript = (n) => {
        editing = n.id;
        values = null;
        error.textContent = '';
        code.value = n.code;
        code.scrollTop = 0;
        list.value = '';
        dialog.showModal();
        code.oninput();
    };
}

export function installNodes({ current, commit, pause, source, icon, exportLayer, choosePicture }) {
    const dlg = $('nodes'),
        select = $('ngExamples'),
        apply = $('ngApply'),
        output = $('ngExport'),
        family = $('ngFamily'),
        choices = $('ngChoices'),
        target = $('ngTarget');
    const view = $('ngView'),
        ctx = view.getContext('2d'),
        slider = $('ngSeek');
    const catalog = new Map(),
        drafts = new Map(),
        savedDrafts = new WeakMap();
    let key = '',
        last = '0',
        base,
        fileIndex = 0,
        serial = 0,
        worker,
        timer,
        timeout,
        result,
        raf,
        frame = 0,
        start = 0,
        quick = false,
        playing = true;
    let past = [],
        future = [],
        error = '';
    const ui = { graph: null, id: null, change, remember, schedule, note, status };
    const board = installBoard(ui);
    scriptEditor(ui);
    function note(s, kind = '') {
        $('ngStatus').textContent = s;
        $('ngStatus').className = kind;
    }
    function status() {
        if (error) return note(error, 'error');
        if (apply.disabled) return note('生成中…');
        const g = ui.graph;
        const update = target.value === 'update';
        const info = update ? '再生成で手描きの変更も置き換わります' : '同じ色の端子をつないで接続';
        if (quick) return note(update ? info : '設定を残すには「ノード保存」を押してください', 'ok');
        note(
            g.nodes.length + ' ノード  ·  ' + g.links.length + ' 接続  ·  ' + g.count + ' コマ　　' + info,
            'ok',
        );
    }
    target.onchange = status;
    function historyButtons() {
        $('ngUndo').disabled = past.length === 0;
        $('ngRedo').disabled = future.length === 0;
    }
    function state() {
        return { graph: structuredClone(ui.graph), id: ui.id };
    }
    function remember() {
        past.push(state());
        if (past.length > 60) past.shift();
        future = [];
        historyButtons();
    }
    function change(fn) {
        const next = structuredClone(ui.graph),
            id = ui.id;
        try {
            fn(next);
            if (next.nodes.length > 100 || next.links.length > 400) throw Error('100ノード・400接続までです');
            plan(next);
            const nextId = ui.id;
            ui.id = id;
            remember();
            ui.graph = next;
            ui.id = nextId;
            refresh();
        } catch (e) {
            ui.id = id;
            note(e.message, 'error');
        }
    }
    function restore(from, to) {
        if (!from.length) return;
        to.push(state());
        Object.assign(ui, from.pop());
        refresh();
    }
    $('ngUndo').onclick = () => restore(past, future);
    $('ngRedo').onclick = () => restore(future, past);
    function renderMode(reset = false) {
        dlg.classList.toggle('quick', quick);
        $('ngQuickMode').setAttribute('aria-pressed', String(quick));
        $('ngGraphMode').setAttribute('aria-pressed', String(!quick));
        if (!quick) $('ngNow').textContent = 'プレビュー';
        $('ngMenu').hidden = true;
        if (quick) {
            board.quickFields(reset);
        } else {
            board.render();
        }
    }
    function mode(next) {
        if (quick === next) return;
        quick = next;
        renderMode();
        if (quick) navigation();
        else board.fit();
        status();
    }
    $('ngQuickMode').onclick = () => mode(true);
    $('ngGraphMode').onclick = () => mode(false);
    function refresh(reset = false) {
        for (const [id, k] of Object.entries(dims)) $(id).value = ui.graph[k];
        renderMode(reset);
        historyButtons();
        schedule(0);
    }
    for (const [id, k] of Object.entries(dims)) {
        $(id).onchange = () => {
            const v = $(id).valueAsNumber;
            if (!$(id).validity.valid || !Number.isFinite(v)) {
                $(id).value = ui.graph[k];
                return;
            }
            remember();
            ui.graph[k] = v;
            schedule();
        };
    }
    $('ngDice').onclick = () => {
        $('ngSeed').value = Math.floor(Math.random() * 1000000);
        $('ngSeed').onchange();
    };
    function display(i) {
        if (!result) return;
        frame = i;
        slider.value = i;
        $('ngFrame').textContent = frame + 1 + ' / ' + result.frames.length;
        ctx.putImageData(result.frames[i], 0, 0);
    }
    function tick(t) {
        if (!result || !playing || !dlg.open) return;
        // Leave a beat between short attack previews. This does not change exported timing.
        const fps = result.graph.fps;
        const rest = quick && Object.hasOwn(quickGroups, family.value) ? Math.round(fps * 0.45) : 0;
        const stepIndex = Math.max(0, Math.floor(((t - start) * fps) / 1000)) % (result.frames.length + rest);
        const i = Math.min(result.frames.length - 1, stepIndex);
        if (frame !== i) display(i);
        raf = requestAnimationFrame(tick);
    }
    function play(on) {
        playing = on;
        $('ngPlay').title = on ? '一時停止' : '再生';
        icon($('ngPlay'), on ? 'pause' : 'play');
        cancelAnimationFrame(raf);
        if (result && on) {
            start = performance.now() - (frame * 1000) / result.graph.fps;
            raf = requestAnimationFrame(tick);
        }
    }
    $('ngPlay').onclick = () => play(!playing);
    slider.oninput = () => {
        play(false);
        display(+slider.value);
    };
    $('ngBg').onclick = () => {
        const s = $('ngStage');
        s.className = { '': 'check', check: 'light', light: '' }[s.className];
    };
    function cancel() {
        serial++;
        clearTimeout(timer);
        clearTimeout(timeout);
        worker?.terminate();
        worker = null;
    }
    function schedule(ms = 150) {
        cancel();
        error = '';
        output.disabled = apply.disabled = true;
        status();
        timer = setTimeout(run, ms);
    }
    async function run() {
        const job = serial;
        const fail = (message) => {
            if (job !== serial) return;
            cancel();
            error = message;
            status();
            result = null;
            cancelAnimationFrame(raf);
            ctx.clearRect(0, 0, view.width, view.height);
            $('ngFrame').textContent = '—';
            $('ngTiming').textContent = '生成できません';
        };
        try {
            const graph = validateGraph(ui.graph);
            worker = workerForSketch();
            timeout = setTimeout(
                () => fail('処理が長いため中止しました。コマ数か計算量を減らしてください。'),
                12000,
            );
            worker.onerror = (e) => {
                e.preventDefault();
                fail(e.message || '描画に失敗しました');
            };
            worker.onmessage = ({ data }) => {
                if (job !== serial) return;
                if (data.error) return fail(data.error);
                if (data.preview) {
                    view.width = graph.w;
                    view.height = graph.h;
                    ctx.putImageData(data.preview, 0, 0);
                    return;
                }
                cancel();
                result = data;
                view.width = graph.w;
                view.height = graph.h;
                slider.max = graph.count - 1;
                display(playing ? 0 : Math.min(frame, graph.count - 1));
                play(playing);
                $('ngTiming').textContent =
                    graph.w + ' × ' + graph.h + '　' + (graph.count / graph.fps).toFixed(2) + ' 秒';
                output.disabled = apply.disabled = false;
                status();
            };
            const icons = graph.nodes.some((n) => n.kind === 'spell')
                ? await createImageBitmap(await spellIcons())
                : null;
            const burst = await createImageBitmap(source);
            if (job !== serial) {
                burst.close();
                icons?.close();
                return;
            }
            worker.postMessage({ graph, burst, icons, preview: !result }, icons ? [burst, icons] : [burst]);
        } catch (e) {
            fail(e.message);
        }
    }
    function register(id, g, name = g.name, parent = select) {
        catalog.set(id, g);
        parent.append(new Option(name, id));
    }
    const optgroups = new Map();
    graphExamples.forEach((g, i) => {
        const key = groupOf(g);
        const label = key ? groupNames[key] : otherGraphs.includes(g) ? 'その他' : null;
        if (label && !optgroups.has(label)) {
            const section = document.createElement('optgroup');
            section.label = label;
            select.append(section);
            optgroups.set(label, section);
        }
        register(String(i), g, g.name, optgroups.get(label));
    });
    function storeDraft() {
        if (key) drafts.set(key, { ...state(), past, future });
    }
    // Build the short list from the same catalog used by the graph selector.
    // Keep its buttons mounted when moving within one group (scroll and focus).
    let siblings = [],
        stopThumbnails;
    const familyOf = (id) => groupOf(catalog.get(id)) || 'extra';
    const familyIds = (group) => [...catalog.keys()].filter((id) => familyOf(id) === group);
    for (const [id, name] of Object.entries({ ...groupNames, extra: 'その他・読込' })) {
        family.add(new Option(name, id));
    }
    function navigate(id) {
        if (!id || id === key) return;
        storeDraft();
        load(id);
    }
    family.onchange = () => navigate(familyIds(family.value)[0]);
    function step(delta) {
        const index = siblings.indexOf(key);
        navigate(siblings[(index + delta + siblings.length) % siblings.length]);
    }
    $('ngPrevious').onclick = () => step(-1);
    $('ngNext').onclick = () => step(1);
    function navigation() {
        family.value = familyOf(key);
        const ids = familyIds(family.value);
        if (ids.length !== siblings.length || ids.some((id, i) => id !== siblings[i])) {
            siblings = ids;
            choices.replaceChildren();
            for (const [index, id] of ids.entries()) {
                const button = el('button');
                const label = select.querySelector('option[value="' + id + '"]').textContent;
                button.title = label;
                button.append(el('small', '', String(index + 1).padStart(2, '0')), el('span', '', label));
                button.onclick = () => navigate(id);
                choices.append(button);
            }
            stopThumbnails?.();
            stopThumbnails = fillThumbnails(family.value, choices.children);
        }
        for (const [i, button] of [...choices.children].entries()) {
            button.setAttribute('aria-current', String(siblings[i] === key));
        }
        const currentIndex = siblings.indexOf(key);
        $('ngNow').textContent =
            (groupNames[family.value] || 'その他') + '　' + (currentIndex + 1) + ' / ' + siblings.length;
        choices.children[currentIndex]?.scrollIntoView({ block: 'nearest' });
    }
    function load(id) {
        key = select.value = id;
        if (id !== 'layer') last = id;
        const draft = drafts.get(id);
        ui.graph = structuredClone(draft?.graph || catalog.get(id));
        ui.id = draft?.id ?? ui.graph.nodes[0].id;
        past = draft?.past || [];
        future = draft?.future || [];
        target.value = id === 'layer' ? 'update' : target.value === 'add' ? 'add' : 'new';
        frame = quick && !playing && groupOf(catalog.get(id)) ? samplePose(ui.graph) : 0;
        result = null;
        slider.value = slider.max = 0;
        ctx.clearRect(0, 0, view.width, view.height);
        $('ngFrame').textContent = $('ngTiming').textContent = '';
        refresh(true);
        if (quick) navigation();
        else board.fit();
        play(playing);
    }
    $('ngReset').onclick = () => {
        remember();
        ui.graph = structuredClone(catalog.get(key));
        ui.id = ui.graph.nodes[0].id;
        refresh();
        board.fit();
    };
    select.onchange = () => navigate(select.value);
    function loadFile(g) {
        const id = 'file' + ++fileIndex;
        register(id, g, '読込 · ' + g.name);
        storeDraft();
        load(id);
    }
    $('ngOpen').onclick = () => {
        $('ngFile').value = '';
        $('ngFile').click();
    };
    $('ngFile').onchange = async () => {
        const file = $('ngFile').files[0];
        if (!file) return;
        try {
            if (file.size > 8000000) throw Error('ファイルが大きすぎます');
            const g = validateGraph(JSON.parse(await file.text()));
            if (dlg.open) loadFile(g);
        } catch (e) {
            note('読み込めませんでした。' + e.message, 'error');
        }
    };
    $('ngSave').onclick = () => {
        try {
            const g = validateGraph(ui.graph);
            download(
                new Blob([JSON.stringify(g, null, 2)], { type: 'application/json' }),
                g.name + '.nodes.json',
            );
        } catch (e) {
            note(e.message, 'error');
        }
    };
    $('ngHelp').onclick = () => $('ngInstructions').showModal();
    dlg.onkeydown = (e) => {
        const ctrl = e.ctrlKey || e.metaKey,
            key = e.key.toLowerCase();
        if (ctrl && key === 's') {
            e.preventDefault();
            $('ngSave').click();
            return;
        }
        if (e.target.matches('select,input,textarea')) return;
        const action = ctrl
            ? { d: 'ngCopy', z: e.shiftKey ? 'ngRedo' : 'ngUndo', y: 'ngRedo' }[key]
            : { delete: 'ngDelete', home: 'ngFit', ' ': 'ngPlay', a: 'ngAdd' }[key];
        if (quick && ['ngCopy', 'ngDelete', 'ngFit', 'ngAdd'].includes(action)) return;
        if (key === ' ' && e.target.matches('button')) return;
        if (action) {
            e.preventDefault();
            $(action).click();
        }
    };
    function renderedLayer() {
        const g = validateGraph(ui.graph);
        const layer = layerFrom({ recipe: g, frames: result.frames });
        delete layer.sketch;
        layer.graph = g;
        return layer;
    }
    output.onclick = () => {
        if (!result || output.disabled) return;
        try {
            exportLayer(renderedLayer(), frame);
            if (playing) {
                play(false);
                $('download').addEventListener('close', () => play(true), { once: true });
            }
        } catch (e) {
            note(e.message, 'error');
        }
    };
    apply.onclick = () => {
        if (!result || apply.disabled) return;
        try {
            const layer = renderedLayer();
            commit(layer, target.value);
            if (base && target.value === 'update') {
                savedDrafts.delete(base);
                base = null;
            }
            dlg.close();
        } catch (e) {
            note(e.message, 'error');
        }
    };
    function open(sketch, preset) {
        pause();
        base = current().graph;
        select.querySelector('option[value=layer]')?.remove();
        drafts.delete('layer');
        catalog.delete('layer');
        if (base) {
            register('layer', base, '編集中 · ' + current().name);
            if (savedDrafts.has(base)) drafts.set('layer', savedDrafts.get(base));
        }
        target.querySelector('[value=update]').disabled = !base;
        quick = preset !== undefined;
        let first = preset ?? (base ? 'layer' : last);
        if (sketch) {
            first = 'file' + ++fileIndex;
            register(first, fromSketch(sketch), 'スケッチ · ' + sketch.name);
        }
        playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
        $('ngMenu').hidden = true;
        target.value = 'new';
        dlg.showModal();
        siblings = [];
        load(first);
    }
    dlg.addEventListener('close', () => {
        storeDraft();
        stopThumbnails?.();
        if (base && drafts.has('layer')) savedDrafts.set(base, drafts.get('layer'));
        cancel();
        cancelAnimationFrame(raf);
        result = null;
    });
    $('showNodes').onclick = () => open(current().sketch);
    const showSamples = installSampleGallery(
        (graph) => {
            const id = String(graphExamples.indexOf(graph));
            if (!dlg.open) return open(null, id);
            if (id === key) return mode(true);
            quick = true;
            navigate(id);
        },
        (project, pose, autoplay) => {
            if (dlg.open) dlg.close();
            choosePicture(project, pose, autoplay);
        },
    );
    const samples = document.body.hasAttribute('data-node-samples') || location.hash === '#node-samples';
    $('showEffects').onclick = () => {
        pause();
        showSamples();
    };
    $('ngSamples').onclick = () => showSamples(groupOf(catalog.get(key)) || 'originals', false);
    // Only the initial route may select a specific stock example.
    // Opening the sample list later must never apply the URL a second time.
    function initialSamples(key, images) {
        const value = new URLSearchParams(location.search).get('pick');
        const pick = location.hash && /^[0-9]$/.test(value) ? Number(value) : undefined;
        const compare = $('compareEffects');
        if (compare && key !== 'originals') compare.href = './gallery.html#' + key + '-' + ((pick ?? 0) + 1);
        showSamples(key, images, pick);
    }
    const group =
        Object.keys(effectGroups).find((id) => location.hash === '#' + id) ||
        (document.body.hasAttribute('data-explosions') ? 'explosions' : undefined);
    const imageGroup = Object.keys(effectGroups).find((id) => location.hash === '#image-' + id);
    if (
        location.hash === '#painted-slash' ||
        location.hash === '#painted-hit' ||
        (!location.hash && document.body.hasAttribute('data-painted-strikes'))
    )
        initialSamples(location.hash === '#painted-hit' ? 'quickHit' : 'quickSlash', true);
    else if (
        location.hash === '#quick-slash' ||
        location.hash === '#quick-hit' ||
        (!location.hash && document.body.hasAttribute('data-quick-strikes'))
    )
        initialSamples(location.hash === '#quick-hit' ? 'quickHit' : 'quickSlash', false);
    else if (imageGroup || location.hash === '#image-effects') initialSamples(imageGroup || 'explosions', true);
    else if (group || samples) initialSamples(group || 'originals', false);
    else if (document.body.hasAttribute('data-pictures') && !location.hash) initialSamples('explosions', true);
    else if (document.body.hasAttribute('data-nodes') || location.hash === '#nodes') open();
    return open;
}
