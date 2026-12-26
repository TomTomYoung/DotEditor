// Run with Playwright + Chromium. Pass a packed --quick-strikes HTML to test it offline.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
    try {
        const root = path.resolve(__dirname, '..');
        const page = await browser.newPage({
            viewport: { width: 1380, height: 860 },
            reducedMotion: 'reduce',
        });
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.route('**/*', (route) => {
            const url = new URL(route.request().url());
            if (url.protocol === 'file:') return route.continue();
            const file = path.join(root, url.pathname);
            if (url.origin === 'http://localhost' && file.startsWith(root + path.sep) && fs.existsSync(file))
                return route.fulfill({ path: file });
            return route.abort();
        });
        const ready = () =>
            page.waitForFunction(
                () => document.querySelectorAll('#ngCards button[aria-busy=false]:enabled').length === 10,
            );
        const click = (id) => page.click('#' + id);
        const poster = () =>
            page
                .locator('#ngCards canvas')
                .first()
                .evaluate((c) => c.toDataURL());
        const dims = () =>
            page
                .locator('#ngSamplesDialog,#ngCards button')
                .evaluateAll((a) => a.map((e) => [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight]));
        const download = async (id) => {
            const [f] = await Promise.all([page.waitForEvent('download'), click(id)]);
            return fs.readFileSync(await f.path());
        };
        await page.goto(
            process.argv[2]
                ? pathToFileURL(path.resolve(process.argv[2])).href
                : 'http://localhost/animation.html#quick-slash',
        );
        await ready();
        assert.equal(await page.getAttribute('#quickTab', 'aria-pressed'), 'true');
        const slash = await poster();
        const names = new Set();
        for (const group of ['ngQuickSlash', 'ngQuickHit']) {
            await click(group);
            await ready();
            for (const name of await page.locator('#ngCards strong').allTextContents()) names.add(name);
        }
        assert.equal(names.size, 20);
        const first = await poster();
        assert.notEqual(first, slash);
        for (const width of [320, 390, 768, 1380]) {
            await page.setViewportSize({ width, height: 860 });
            const before = await dims();
            await click('ngPractice');
            assert.deepEqual(await dims(), before);
            assert.deepEqual(
                await page.evaluate(() =>
                    [
                        ...document.querySelectorAll(
                            '#ngSamplesDialog,.pictureTabs,.galleryBar,#ngGroups,#ngCards',
                        ),
                    ]
                        .filter((e) => e.scrollWidth > e.clientWidth + 1)
                        .map((e) => e.className),
                ),
                [],
            );
            await click('ngPractice');
            assert.equal(await poster(), first);
        }
        await click('ngHalfSpeed');
        await click('ngPractice');
        const idle = await poster();
        assert.notEqual(idle, first);
        await page.click('#ngCards button:first-child');
        for (const restored of [false, true])
            await page.waitForFunction(
                ([img, same]) => (document.querySelector('#ngCards canvas').toDataURL() === img) === same,
                [idle, restored],
            );
        assert.equal(await page.isVisible('#nodes'), false);
        await click('ngFreeze');
        await click('ngPractice');
        await click('pictureTab');
        await ready();
        assert.equal(await page.getAttribute('#ngImpact', 'aria-pressed'), 'true');
        await click('graphTab');
        await ready();
        assert.equal(await page.textContent('#ngCards button strong'), '正拳突き');
        await click('quickTab');
        await ready();
        assert.equal(await poster(), first);
        await page.click('#ngCards button:first-child');
        await page.waitForSelector('#ngApply:enabled');
        assert.equal(await page.inputValue('#ngFps'), '60');
        assert.equal(await page.inputValue('#ngCount'), '12');
        assert.equal(await page.locator('#ngView').evaluate((c) => c.toDataURL()), first);
        await click('ngExport');
        await page.selectOption('#format', 'apng');
        const anim = await download('render');
        assert.equal(anim.readUInt32BE(anim.indexOf('acTL') + 4), 12);
        await page.fill('input[aria-label="止め"]', '4');
        await page.keyboard.press('Tab');
        await page.waitForSelector('#ngApply:enabled');
        const graph = JSON.parse(await download('ngSave'));
        assert.equal(graph.nodes[0].values['止め'], 4);
        await click('ngPlay');
        await page.waitForFunction(() => document.getElementById('ngSeek').value === '11');
        await page.waitForFunction(() => document.getElementById('ngSeek').value !== '11');
        await click('ngApply');
        await page.waitForSelector('#frames button:nth-child(12)');
        assert.equal(await page.locator('#frames button').count(), 12);
        if (!process.argv[2]) {
            const report = await page.evaluate(async () => {
                const { quickGroups } = await import('./modules/board/animation/node-examples.js');
                const { quickPoses } = await import('./modules/board/animation/quick-strikes.js');
                const w = new Worker('./modules/board/animation/sketch-worker.js', { type: 'module' });
                const result = [];
                const render = (graph) =>
                    new Promise((resolve, reject) => {
                        w.onmessage = ({ data }) =>
                            data.error ? reject(Error(data.error)) : resolve(data.frames);
                        w.onerror = (e) => reject(Error(e.message));
                        w.postMessage({ graph });
                    });
                try {
                    for (const graph of Object.values(quickGroups).flat()) {
                        const [hit, , hold] = quickPoses[graph.name];
                        const frames = await render(graph);
                        const same = (a, b) => a.every((v, i) => v === b[i]);
                        const peak = frames[hit].data;
                        if (
                            frames.length !== graph.count ||
                            graph.fps !== 60 ||
                            !peak.some((v, j) => j % 4 === 3 && v) ||
                            frames.at(-1).data.some((v) => v)
                        )
                            result.push(graph.name + ' timing');
                        if (
                            frames.some((f) =>
                                f.data.some(
                                    (v, j) =>
                                        j % 4 === 3 &&
                                        v &&
                                        (j < 512 || j >= 65024 || j % 512 === 3 || j % 512 === 511),
                                ),
                            )
                        )
                            result.push(graph.name + ' clipped');
                        for (let j = 1; j <= hold; j++)
                            if (!same(peak, frames[hit + j].data)) result.push(graph.name + ' stop');
                        graph.nodes[0].values['止め'] = 0;
                        const fast = await render(graph);
                        if (!same(peak, fast[hit].data) || same(peak, fast[hit + 1].data))
                            result.push(graph.name + ' release');
                    }
                } finally {
                    w.terminate();
                }
                return result;
            });
            assert.deepEqual(report, []);
        }
        assert.deepEqual(errors, []);
        console.log('Both strike families, practice, pause length, APNG and timeline passed');
    } finally {
        await browser.close();
    }
})();
