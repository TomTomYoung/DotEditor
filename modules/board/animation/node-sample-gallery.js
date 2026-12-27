import { pictures, preparePicture, picturePreview, pictureProject } from './image-effects.js';
import { readImage } from './project.js';
import { effectPoses } from './node-effects.js';
import { quickPoses } from './quick-strikes.js';
import { paintedStrikes } from './painted-strikes.js';
import { strikePractice, drawStrike } from './strike-preview.js';
import { sampleGroups, groupNames, quickGroups } from './node-examples.js';
import { el } from './node-board.js';
import { workerForSketch } from './sketch.js';

// Each poster starts at a characteristic pose, including when motion is reduced.
const poses = {
    ...effectPoses,
    ...quickPoses,
    紅蓮の鳳凰: [18, '翼の動きと火の粉'],
    雪華六紋: [4, '六方向の枝と回転'],
    胡蝶の舞: [0, '羽ばたきと飛行経路'],
    雷光砲: [23, '発射のオン・オフ'],
    水鏡: [25, '水柱と飛沫の大きさ'],
    深海の灯: [2, '触手の揺れと気泡'],
    時の砂: [13, '落砂と時計の反転'],
    翠の竜巻: [10, '渦に沿って葉を配置'],
    金環日食: [1, '太陽と月を別々に合成'],
    蓮華開花: [13, '開花と花粉の色変化'],
};

const thumbnails = new WeakMap();

// The list always uses the original recipes, even when the graph has a draft.
// Reuse gallery posters and finish missing ones if a card was chosen immediately.
export function fillThumbnails(group, buttons) {
    const graphs = sampleGroups[group];
    if (!graphs) return;
    const missing = [];
    const put = (graph, canvas, pixels) => {
        thumbnails.set(graph, pixels);
        canvas.getContext('2d').putImageData(pixels, 0, 0);
    };
    graphs.forEach((graph, i) => {
        const canvas = el('canvas');
        canvas.width = graph.w;
        canvas.height = graph.h;
        canvas.setAttribute('aria-hidden', 'true');
        buttons[i].querySelector('span').before(canvas);
        if (thumbnails.has(graph)) put(graph, canvas, thumbnails.get(graph));
        else missing.push({ graph, canvas });
    });
    if (!missing.length) return;
    let worker;
    try {
        worker = workerForSketch();
    } catch {
        return;
    }
    function next() {
        if (!missing.length) return worker.terminate();
        const { graph, canvas } = missing.shift();
        const posterFrame = group === 'originals' ? undefined : samplePose(graph);
        worker.onmessage = ({ data }) => {
            const pixels = data.frames?.[posterFrame === undefined ? samplePose(graph) : 0];
            if (pixels) put(graph, canvas, pixels);
            next();
        };
        worker.postMessage({ graph, posterFrame });
    }
    worker.onerror = () => worker.terminate();
    next();
    return () => worker.terminate();
}
export function samplePose(graph) {
    return poses[graph.name]?.[0] ?? 0;
}
export function installSampleGallery(select, choosePicture) {
    const dialog = document.getElementById('ngSamplesDialog');
    const grid = document.getElementById('ngCards');
    const toggle = document.getElementById('ngFreeze');
    const buttons = new Map();
    const imageTab = document.getElementById('pictureTab');
    const graphTab = document.getElementById('graphTab');
    const hint = document.getElementById('galleryHint');
    const quickTab = document.getElementById('quickTab');
    const paintedTab = document.getElementById('paintedTab');
    const groupBar = document.getElementById('ngGroups');
    const quick = (key) => Object.hasOwn(quickGroups, key);
    const slow = el('button', '', '半速');
    slow.id = 'ngHalfSpeed';
    slow.title = '一覧の再生速度だけを半分にする';
    const training = el('button', '', '試し打ち');
    training.id = 'ngPractice';
    let practice = false,
        halfSpeed = false;
    const original = el('button', '', '原画を見る');
    original.id = 'pictureOriginal';
    let cards = [],
        current = 'explosions',
        images = false,
        comparing = false;
    const atlases = new Map();
    // Switching the method keeps the same action (slash / hit) selected.
    const regularKey = () => (quick(current) ? (current === 'quickHit' ? 'impact' : 'slash') : current);
    imageTab.onclick = () => changeGroup(current === 'originals' ? 'explosions' : regularKey(), true);
    graphTab.onclick = () => changeGroup(regularKey(), false);
    const quickKey = () => (['impact', 'quickHit'].includes(current) ? 'quickHit' : 'quickSlash');
    quickTab.onclick = () => changeGroup(quickKey(), false);
    paintedTab.onclick = () => changeGroup(quickKey(), true);
    slow.onclick = () => {
        halfSpeed = !halfSpeed;
        syncButtons();
    };
    training.onclick = () => {
        comparing = false;
        practice = !practice;
        elapsed = 0;
        for (const card of cards) {
            card.trigger = null;
            card.index = card.pose;
            paintPoster(card);
        }
        syncButtons();
        pause(paused);
    };
    const quickLabels = { quickSlash: '斬撃10種', quickHit: '打撃10種' };
    for (const [key, graphs] of Object.entries(sampleGroups)) {
        const text =
            quickLabels[key] ?? (key === 'originals' ? '作例10選' : groupNames[key] + graphs.length + '種');
        const button = el('button', '', text);
        button.id = 'ng' + key[0].toUpperCase() + key.slice(1);
        button.onclick = () => changeGroup(key);
        groupBar.append(button);
        buttons.set(key, button);
    }
    groupBar.append(original, slow, training);
    original.onclick = () => {
        if (practice) training.click();
        comparing = !comparing;
        syncButtons();
        for (const card of cards) if (card.art) paintPicture(card, card.index);
        pause(paused);
    };
    function syncButtons() {
        const simple = quick(current);
        imageTab.setAttribute('aria-pressed', String(images && !simple));
        paintedTab.setAttribute('aria-pressed', String(images && simple));
        graphTab.setAttribute('aria-pressed', String(!images && !simple));
        quickTab.setAttribute('aria-pressed', String(simple && !images));
        groupBar.classList.toggle('paintedGroups', simple && images);
        groupBar.classList.toggle('strikeGroups', simple);
        for (const [key, button] of buttons) {
            button.hidden = quick(key) !== simple || (key === 'originals' && images);
        }
        slow.hidden = training.hidden = !simple;
        slow.setAttribute('aria-pressed', String(halfSpeed));
        training.setAttribute('aria-pressed', String(practice));
        training.textContent = practice ? '編集に戻る' : '試し打ち';
        original.hidden = !images;
        original.setAttribute('aria-pressed', String(comparing));
        original.textContent = comparing ? '動きに戻る' : '原画を見る';
        toggle.disabled = comparing;
        hint.textContent = practice
            ? '的を押すたびに一撃'
            : images
              ? '選ぶとタイムラインで編集'
              : '選ぶと調整画面で編集';
    }
    function cardFor(graph, index) {
        const [pose, hint] = images ? [graph.peak, graph.hint] : poses[graph.name];
        const button = el('button'),
            canvas = el('canvas'),
            caption = el('small');
        canvas.width = graph.w;
        canvas.height = graph.h;
        const number = el('span', 'ngIndex', String(index + 1).padStart(2, '0'));
        number.setAttribute('aria-hidden', 'true');
        button.append(number, canvas, el('strong', '', graph.name), caption);
        if (thumbnails.has(graph)) {
            canvas.getContext('2d').putImageData(thumbnails.get(graph), 0, 0);
            canvas.classList.add('ngPoster');
        }
        if (images || quick(current)) button.disabled = true;
        const card = { graph, canvas, button, caption, pose, hint };
        button.onclick = () => {
            if (practice) return trigger([card]);
            dialog.close();
            select(graph);
        };
        grid.append(button);
        return card;
    }
    function pictureFrame(card, index) {
        if (index < 0 || index >= card.graph.count) return null;
        return (card.cache[index] ??= card.render(index));
    }
    function paintPicture(card, index) {
        const g = card.canvas.getContext('2d');
        g.clearRect(0, 0, 128, 128);
        g.drawImage(comparing ? card.art.original : pictureFrame(card, index), 0, 0);
        card.index = index;
    }
    function editPicture(card) {
        const project = pictureProject(card.art);
        dialog.close();
        const index = paused && !comparing ? card.index : card.pose;
        choosePicture(project, Math.round((index * 1000) / card.graph.fps), !paused);
    }
    async function loadPictures(batch, pick) {
        const filename = quick(current) ? 'samples/Strikes-art.png' : 'samples/Battle-art.png';
        try {
            if (!atlases.has(filename)) atlases.set(filename, readImage(filename));
            const sheet = await atlases.get(filename);
            if (batch !== cards) return;
            const selected = batch[pick];
            if (selected && dialog.open) {
                selected.art = preparePicture(sheet, selected.graph);
                selected.index = selected.pose;
                return editPicture(selected);
            }
            for (const card of batch) {
                card.art = preparePicture(sheet, card.graph);
                card.render = picturePreview(card.art);
                card.cache = [];
                card.index = card.pose;
                paintPoster(card);
                card.caption.textContent = card.hint;
                card.button.setAttribute('aria-busy', 'false');
                card.button.disabled = false;
                card.button.onclick = () => {
                    if (practice) return trigger([card]);
                    editPicture(card);
                };
            }
            elapsed = 0;
            last = performance.now();
        } catch {
            atlases.delete(filename);
            if (batch !== cards) return;
            for (const card of batch) {
                card.caption.textContent = '原画を読み込めません';
                card.button.setAttribute('aria-busy', 'false');
            }
        }
    }
    let raf, paused, elapsed, last;
    const workers = new Set();
    function trigger(targets) {
        const now = performance.now();
        for (const card of targets) {
            if (!card.frames && !card.art) continue;
            card.trigger = elapsed;
            card.index = -1;
        }
        if (!raf) {
            last = now;
            raf = requestAnimationFrame(draw);
        }
    }
    function paintTarget(card, age) {
        const pose = quickPoses[card.graph.name];
        if (card.art) drawStrike(card.canvas.getContext('2d'), pictureFrame(card, age), age, pose);
        else strikePractice(card, age, pose);
    }
    function paintPoster(card) {
        if (!card.frames && !card.art) return;
        if (practice) paintTarget(card, -1);
        else if (card.art) paintPicture(card, card.pose);
        else card.canvas.getContext('2d').putImageData(card.frames[card.pose], 0, 0);
    }
    function draw(now) {
        raf = 0;
        elapsed += Math.max(0, now - last) * (quick(current) && halfSpeed ? 0.5 : 1);
        last = now;
        for (const [n, card] of cards.entries()) {
            if (card.art && !quick(current)) {
                // Stagger starts and hold the peak briefly between repeats.
                const { count, fps } = card.graph;
                const tick =
                    Math.max(0, Math.floor((elapsed * fps) / 1000) - 10 - ((n * 7) % 25)) % (count + 12);
                const i = (card.pose + Math.max(0, tick - 12)) % count;
                if (i !== card.index) paintPicture(card, i);
                continue;
            }
            if (!card.frames && !card.art) continue;
            if (practice) {
                if (card.trigger == null) continue;
                const age = Math.floor(((elapsed - card.trigger) * card.graph.fps) / 1000);
                if (age !== card.index) paintTarget(card, age);
                card.index = age;
                if (age >= card.graph.count + 18) card.trigger = null;
                continue;
            }
            const tick = Math.floor((elapsed * card.graph.fps) / 1000);
            // These short clips need space between repetitions. Hold the poster
            // outside of the clip instead of inserting wait frames into exports.
            let index = (card.pose + tick) % card.graph.count;
            if (quick(current)) {
                const start = 20 + (n % 5) * 8 + Math.floor(n / 5) * 4;
                const phase = (tick - start) % 68;
                index = phase >= 0 && phase < card.graph.count ? phase : card.pose;
            }
            if (index !== card.index) {
                if (card.art) paintPicture(card, index);
                else card.canvas.getContext('2d').putImageData(card.frames[index], 0, 0);
                card.index = index;
            }
        }
        if (practice ? cards.some((card) => card.trigger != null) : !paused && !comparing)
            raf = requestAnimationFrame(draw);
    }
    function pause(value) {
        paused = value;
        toggle.textContent = practice ? '一斉に打つ' : paused ? '再生' : '一時停止';
        cancelAnimationFrame(raf);
        last = performance.now();
        raf = 0;
        if (!practice && !paused && !comparing) raf = requestAnimationFrame(draw);
    }
    toggle.onclick = () => (practice ? trigger(cards) : pause(!paused));
    function stop() {
        cancelAnimationFrame(raf);
        for (const worker of workers) worker.terminate();
        workers.clear();
        grid.replaceChildren();
        cards = [];
    }
    dialog.addEventListener('close', () => {
        if (!dialog.open) stop();
    });
    function show(key = current, pictureMode = images, pick) {
        if (!pictureMode && sampleGroups[key]?.[pick]) {
            current = key;
            images = false;
            return select(sampleGroups[key][pick]);
        }
        paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
        changeGroup(key, pictureMode, pick);
        dialog.showModal();
        buttons.get(key).focus({ preventScroll: true });
    }
    function changeGroup(key, pictureMode = images, pick) {
        if (dialog.open && key === current && cards.length && pictureMode === images) return;
        if (!cards.length || images !== pictureMode || quick(current) !== quick(key)) comparing = false;
        stop();
        if (!quick(key) || !dialog.open) practice = false;
        images = pictureMode;
        current = key;
        syncButtons();
        for (const [id, button] of buttons) button.setAttribute('aria-pressed', String(id === key));
        const catalog = images ? (quick(key) ? paintedStrikes : pictures) : sampleGroups;
        cards = catalog[key].map(cardFor);
        elapsed = 0;
        for (const { button, caption, graph, hint } of cards) {
            button.setAttribute('aria-busy', 'true');
            caption.textContent = thumbnails.has(graph) ? hint : '生成中…';
        }
        grid.scrollTop = 0;
        pause(paused);
        if (images) return loadPictures(cards, pick);
        // Render only the bundled recipes, never an imported graph or a user's draft.
        const posters = key === 'originals' ? [] : cards.filter((c) => !thumbnails.has(c.graph));
        const queue = cards.slice();
        function run(worker) {
            const still = posters.length > 0;
            const card = still ? posters.shift() : queue.shift();
            if (!card) {
                workers.delete(worker);
                worker.terminate();
                return;
            }
            function finish(data) {
                if (!workers.has(worker)) return;
                if (still) {
                    if (data.frames && !practice) {
                        thumbnails.set(card.graph, data.frames[0]);
                        card.canvas.getContext('2d').putImageData(data.frames[0], 0, 0);
                        card.canvas.classList.add('ngPoster');
                        card.caption.textContent = card.hint;
                    }
                    run(worker);
                    return;
                }
                card.button.setAttribute('aria-busy', 'false');
                card.caption.textContent = data.error ? 'プレビュー失敗' : card.hint;
                if (data.frames) {
                    card.frames = data.frames;
                    card.index = card.pose;
                    thumbnails.set(card.graph, card.frames[card.pose]);
                    paintPoster(card);
                    card.button.disabled = false;
                }
                run(worker);
            }
            worker.onmessage = (event) => finish(event.data);
            worker.postMessage({ graph: card.graph, posterFrame: still ? card.pose : undefined });
        }
        function failed() {
            for (const worker of workers) worker.terminate();
            workers.clear();
            for (const card of cards) {
                if (card.frames) continue;
                card.button.setAttribute('aria-busy', 'false');
                card.caption.textContent = 'プレビュー失敗';
            }
        }
        try {
            for (let i = 0; i < 2; i++) {
                const worker = workerForSketch();
                workers.add(worker);
                worker.onerror = () => {
                    if (workers.has(worker)) failed();
                };
                run(worker);
            }
        } catch {
            failed();
        }
    }
    return show;
}
