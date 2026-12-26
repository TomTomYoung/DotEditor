// Playwright + Chromium. Optional argument: a standalone --painted-strikes build.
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
        page.setDefaultTimeout(15000);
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
        const download = async (id) => {
            const [file] = await Promise.all([page.waitForEvent('download'), click(id)]);
            return fs.readFileSync(await file.path());
        };
        await page.goto(
            process.argv[2]
                ? pathToFileURL(path.resolve(process.argv[2])).href
                : 'http://localhost/animation.html#painted-slash',
        );
        const stills = () =>
            page.locator('#ngCards canvas').evaluateAll((items) => items.map((c) => c.toDataURL()));
        const layout = () =>
            page
                .locator('#ngCards button')
                .evaluateAll((items) =>
                    items.map((b) => [b.offsetLeft, b.offsetTop, b.offsetWidth, b.offsetHeight]),
                );
        const tap = () => page.click('#ngCards button:first-child');
        const active = (id) => page.getAttribute('#' + id, 'aria-pressed');
        await ready();
        assert.equal(await active('paintedTab'), 'true');
        const originals = new Set();
        for (const group of ['ngQuickSlash', 'ngQuickHit']) {
            await click(group);
            await ready();
            const animated = await stills();
            await click('pictureOriginal');
            const sources = await stills();
            for (const s of sources) originals.add(s);
            assert.ok(await page.isDisabled('#ngFreeze'));
            await click('pictureOriginal');
            assert.deepEqual(await stills(), animated);
            await click('quickTab');
            await ready();
            assert.equal(await active(group), 'true');
            const nodes = await stills();
            assert.ok(animated.every((v, i) => v !== nodes[i]));
            await click('paintedTab');
            await ready();
            assert.deepEqual(await stills(), animated);
        }
        assert.equal(originals.size, 20);
        for (const width of [320, 390, 625, 768, 1024, 1380]) {
            await page.setViewportSize({ width, height: 820 });
            const baseline = await layout();
            await click('ngPractice');
            assert.deepEqual(await layout(), baseline);
            const overflow = await page
                .locator(
                    '#ngSamplesDialog,#ngGroups,#ngCards,.galleryBar,.pictureTabs,#ngGroups button,.pictureTabs button',
                )
                .evaluateAll((a) => a.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.id));
            assert.deepEqual(overflow, []);
            await click('ngPractice');
        }
        await click('ngHalfSpeed');
        await click('ngPractice');
        const [idle] = await stills();
        await tap();
        for (const match of [false, true])
            await page.waitForFunction(
                ([poster, match]) =>
                    (document.querySelector('#ngCards canvas').toDataURL() === poster) === match,
                [idle, match],
            );
        await click('ngFreeze');
        await page.waitForFunction(
            (poster) =>
                [...document.querySelectorAll('#ngCards canvas')].every((c) => c.toDataURL() !== poster),
            idle,
        );
        await click('quickTab');
        await ready();
        assert.equal(await active('ngPractice'), 'true');
        await click('paintedTab');
        await ready();
        assert.equal(await active('ngQuickHit'), 'true');
        assert.equal(await active('ngHalfSpeed'), 'true');
        await click('pictureOriginal');
        assert.equal(await active('ngPractice'), 'false');
        const [first] = await stills();
        assert.ok(originals.has(first));
        await click('ngPractice');
        assert.equal(await active('pictureOriginal'), 'false');
        await click('ngPractice');
        await tap();
        await page.waitForSelector('#frames button:nth-child(12)');
        const file = JSON.parse(await download('save'));
        assert.equal(file.title, '小突き');
        assert.deepEqual(
            file.layers.map((l) => l.frames.length),
            [1, 12, 12, 12],
        );
        assert.deepEqual(
            file.layers.map((l) => l.visible),
            [false, true, true, true],
        );
        assert.equal(file.images[file.layers[0].frames[0].image], first);
        assert.ok(file.layers.every((l) => !l.sketch && !l.graph));
        await click('export');
        await page.selectOption('#format', 'apng');
        const apng = await download('render');
        assert.equal(apng.readUInt32BE(apng.indexOf('acTL') + 4), 12);
        await click('undo');
        assert.equal(await page.locator('#frames button').count(), 15);
        await click('showEffects');
        await ready();
        assert.equal(await active('paintedTab'), 'true');
        await click('pictureTab');
        await ready();
        assert.equal(await active('ngImpact'), 'true');
        await click('paintedTab');
        await ready();
        assert.equal(await active('ngQuickHit'), 'true');
        if (!process.argv[2]) {
            const result = await page.evaluate(async () => {
                const dir = './modules/board/animation/';
                const { paintedStrikes } = await import(dir + 'painted-strikes.js');
                const { preparePicture, pictureProject, picturePreview } = await import(
                    dir + 'image-effects.js'
                );
                const { readImage } = await import(dir + 'project.js');
                const { makeCanvas, timeline, exposures, composite } = await import(dir + 'motion.js');
                const sheet = await readImage('samples/Strikes-art.png');
                const g = makeCanvas(128, 128).getContext('2d', { willReadFrequently: true });
                const errors = [];
                let checked = 0;
                for (const spec of Object.values(paintedStrikes).flat()) {
                    const art = preparePicture(sheet, spec),
                        project = pictureProject(art);
                    const line = timeline(project),
                        cuts = exposures(project, line),
                        render = picturePreview(art);
                    const pose = render(spec.peak).toDataURL();
                    if (
                        spec.fps !== 60 ||
                        cuts.length !== spec.count ||
                        line.end !== Math.round((1000 * spec.count) / 60)
                    )
                        errors.push(spec.name + ' duration');
                    for (let i = spec.count - 1; i >= 0; i--) {
                        composite(g, project, line, cuts[i].t);
                        const expected = render(i),
                            data = g.getImageData(0, 0, 128, 128).data;
                        const pixels = expected.getContext('2d').getImageData(0, 0, 128, 128).data;
                        if (!pixels.every((v, k) => v === data[k])) errors.push(spec.name + ' timeline ' + i);
                        if (i >= spec.peak && i <= spec.peak + spec.hold && expected.toDataURL() !== pose)
                            errors.push(spec.name + ' hold ' + i);
                        let visible = false,
                            clipped = false;
                        for (let j = 3; j < data.length; j += 4)
                            if (data[j]) {
                                visible = true;
                                if (j < 512 || j >= 65024 || j % 512 === 3 || j % 512 === 511) clipped = true;
                            }
                        if (clipped || visible === (i === spec.count - 1))
                            errors.push(spec.name + ' boundary ' + i);
                        checked++;
                    }
                }
                return { errors, checked };
            });
            assert.deepEqual(result, { errors: [], checked: 355 });
        }
        assert.deepEqual(errors, []);
        console.log('20 painted strikes, source, practice, navigation, project, APNG and undo passed');
    } finally {
        await browser.close();
    }
})();
