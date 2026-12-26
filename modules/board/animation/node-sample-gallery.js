import { effectPoses } from './node-effects.js';
import { sampleGroups, groupNames } from './node-examples.js';
import { el } from './node-board.js';
import { workerForSketch } from './sketch.js';

// Each poster starts at a characteristic pose, including when motion is reduced.
const poses = {
    ...effectPoses,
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
export function installSampleGallery(select) {
    const dialog = document.getElementById('ngSamplesDialog');
    const grid = document.getElementById('ngCards');
    const toggle = document.getElementById('ngFreeze');
    const buttons = new Map();
    let cards = [],
        current = 'originals';
    for (const [key, graphs] of Object.entries(sampleGroups)) {
        const text = key === 'originals' ? '作例10選' : groupNames[key] + graphs.length + '種';
        const button = el('button', '', text);
        button.id = 'ng' + key[0].toUpperCase() + key.slice(1);
        button.onclick = () => changeGroup(key);
        document.getElementById('ngGroups').append(button);
        buttons.set(key, button);
    }
    function cardFor(graph, index) {
        const [pose, hint] = poses[graph.name];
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
        button.onclick = () => {
            dialog.close();
            select(graph);
        };
        grid.append(button);
        return { graph, canvas, button, caption, pose, hint };
    }
    let raf, paused, elapsed, last;
    const workers = new Set();
    function draw(now) {
        elapsed += now - last;
        last = now;
        for (const card of cards) {
            if (!card.frames) continue;
            const index = (card.pose + Math.floor((elapsed * card.graph.fps) / 1000)) % card.frames.length;
            if (index !== card.index) {
                card.canvas.getContext('2d').putImageData(card.frames[index], 0, 0);
                card.index = index;
            }
        }
        if (!paused) raf = requestAnimationFrame(draw);
    }
    function pause(value) {
        paused = value;
        toggle.textContent = paused ? '再生' : '一時停止';
        cancelAnimationFrame(raf);
        last = performance.now();
        if (!paused) raf = requestAnimationFrame(draw);
    }
    toggle.onclick = () => pause(!paused);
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
    function show(key = current) {
        paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
        changeGroup(key);
        dialog.showModal();
        buttons.get(key).focus({ preventScroll: true });
    }
    function changeGroup(key) {
        if (key === current && cards.length) return;
        stop();
        current = key;
        for (const [id, button] of buttons) button.setAttribute('aria-pressed', String(id === key));
        cards = sampleGroups[key].map(cardFor);
        elapsed = 0;
        for (const { button, caption, graph, hint } of cards) {
            button.setAttribute('aria-busy', 'true');
            caption.textContent = thumbnails.has(graph) ? hint : '生成中…';
        }
        grid.scrollTop = 0;
        pause(paused);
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
                    if (data.frames) {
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
                    card.canvas.getContext('2d').putImageData(card.frames[card.pose], 0, 0);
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
