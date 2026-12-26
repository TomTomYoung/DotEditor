import { makeCanvas } from './motion.js';
import { readImage } from './project.js';
import { spells, spellFrame, spellProject } from './spells.js';

let icons;
export async function spellIcons() {
    return (icons ??= await readImage('samples/Spell-objects.png'));
}
export function installGallery(burst, pause, choose, notice) {
    const button = document.getElementById('showSpells');
    const dlg = document.getElementById('gallery');
    const cards = document.getElementById('spellCards');
    const freeze = document.getElementById('freeze');
    const assets = { burst };
    let running = !matchMedia('(prefers-reduced-motion: reduce)').matches,
        request = 0,
        origin = 0,
        elapsed = 0;
    // Cache only the flattened small previews. Make editable layers on selection.
    const items = spells.map((spec) => {
        const card = document.createElement('button'),
            canvas = makeCanvas(128, 128);
        const label = document.createElement('span');
        label.textContent = spec.name;
        card.dataset.fx = spec.id;
        card.append(canvas, label);
        cards.append(card);
        card.onclick = () => {
            dlg.close();
            choose(spellProject(spec, assets));
        };
        return { spec, g: canvas.getContext('2d'), cache: [], last: -1 };
    });
    function show(item, i) {
        if (item.last === i) return;
        if (!item.cache[i]) {
            const g = makeCanvas(128, 128).getContext('2d', { willReadFrequently: true });
            for (const c of spellFrame(item.spec, i, assets)) g.drawImage(c, 0, 0);
            item.cache[i] = g.canvas;
        }
        item.g.clearRect(0, 0, 128, 128);
        item.g.drawImage(item.cache[i], 0, 0);
        item.last = i;
    }
    function tick(now) {
        if (!dlg.open || !running) return;
        elapsed = Math.max(0, now - origin);
        // Start from the poster and stagger the first loop so short effects
        // don't all fade to transparent at the same time.
        const t = Math.floor(elapsed / 50);
        items.forEach((item, n) => {
            const delay = 8 + ((n * 7) % 24);
            show(item, (item.spec.peak + Math.max(0, t - delay)) % 24);
        });
        request = requestAnimationFrame(tick);
    }
    function play() {
        cancelAnimationFrame(request);
        freeze.textContent = running ? '一時停止' : 'まとめて再生';
        if (running) {
            origin = performance.now() - elapsed;
            request = requestAnimationFrame(tick);
        }
    }
    freeze.onclick = () => {
        running = !running;
        play();
    };
    dlg.addEventListener('close', () => cancelAnimationFrame(request));
    button.onclick = async () => {
        pause();
        button.disabled = true;
        try {
            assets.icons ??= await spellIcons();
            elapsed = 0;
            items.forEach((item) => show(item, item.spec.peak));
            dlg.showModal();
            play();
        } catch (e) {
            notice('素材の読み込みに失敗しました。' + e.message);
        } finally {
            button.disabled = false;
        }
    };
    if (document.body.hasAttribute('data-gallery') || location.hash === '#effects') button.click();
}
