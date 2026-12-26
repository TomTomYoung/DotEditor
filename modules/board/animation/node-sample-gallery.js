import { explosionPoses } from './node-explosions.js';
import { explosionGraphs, sampleGraphs } from './node-examples.js';
import { el } from './node-board.js';
import { workerForSketch } from './sketch.js';

// Each poster starts at a characteristic pose, including when motion is reduced.
const poses = {
    ...explosionPoses,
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

export function installSampleGallery(select) {
    const dialog = document.getElementById('ngSamplesDialog');
    const grid = document.getElementById('ngCards');
    const toggle = document.getElementById('ngFreeze');
    const originals = document.getElementById('ngOriginals');
    const explosions = document.getElementById('ngExplosions');
    let cards = [],
        current = sampleGraphs;
    function cardFor(graph) {
        const [pose, hint] = poses[graph.name];
        const button = el('button'),
            canvas = el('canvas'),
            caption = el('small');
        canvas.width = graph.w;
        canvas.height = graph.h;
        button.append(canvas, el('strong', '', graph.name), caption);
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
    originals.onclick = () => changeGroup(sampleGraphs);
    explosions.onclick = () => changeGroup(explosionGraphs);
    function show(useExplosions = current === explosionGraphs) {
        paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
        changeGroup(useExplosions ? explosionGraphs : sampleGraphs);
        dialog.showModal();
        (useExplosions ? explosions : originals).focus({ preventScroll: true });
    }
    function changeGroup(graphs) {
        if (graphs === current && cards.length) return;
        stop();
        current = graphs;
        originals.setAttribute('aria-pressed', String(current === sampleGraphs));
        explosions.setAttribute('aria-pressed', String(current === explosionGraphs));
        cards = graphs.map(cardFor);
        elapsed = 0;
        for (const { button, caption } of cards) {
            button.setAttribute('aria-busy', 'true');
            caption.textContent = '生成中…';
        }
        dialog.scrollTop = 0;
        pause(paused);
        // Render only the bundled recipes, never an imported graph or a user's draft.
        const posters = graphs === explosionGraphs ? cards.slice() : [];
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
    document.getElementById('ngSamples').onclick = () => show();
    return show;
}
