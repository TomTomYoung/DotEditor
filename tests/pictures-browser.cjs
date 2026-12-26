// Playwright + Chromium. Optional argument: a standalone --image-effects build.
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
                : 'http://localhost/animation.html#image-effects',
        );
        await ready();
        assert.equal(await page.getAttribute('#pictureTab', 'aria-pressed'), 'true');
        const layout = () =>
            page
                .locator('#ngSamplesDialog,#ngGroups button:not([hidden]),#ngFreeze,#ngCards button')
                .evaluateAll((els) =>
                    els.map((e) => [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight]),
                );
        const stills = () =>
            page.locator('#ngCards canvas').evaluateAll((nodes) => nodes.map((c) => c.toDataURL()));
        const bounds = await layout(),
            originals = new Set(),
            names = new Set();
        for (const id of ['ngExplosions', 'ngLightning', 'ngFrost', 'ngSlash', 'ngImpact']) {
            await click(id);
            await ready();
            const before = await stills();
            assert.deepEqual(await layout(), bounds);
            assert.equal(new Set(before).size, 10);
            await click('pictureOriginal');
            assert.ok(await page.isDisabled('#ngFreeze'));
            for (const s of await stills()) originals.add(s);
            for (const s of await page.locator('#ngCards strong').allTextContents()) names.add(s);
            await click('pictureOriginal');
            assert.deepEqual(await stills(), before);
        }
        assert.equal(originals.size, 50);
        assert.equal(names.size, 50);
        await page.setViewportSize({ width: 320, height: 655 });
        const mobile = await layout();
        await click('graphTab');
        assert.deepEqual(await layout(), mobile);
        await click('pictureTab');
        await ready();
        assert.deepEqual(await layout(), mobile);
        assert.ok(await page.locator('#ngSamplesDialog').evaluate((e) => e.scrollWidth <= e.clientWidth));
        await page.setViewportSize({ width: 1380, height: 860 });
        await click('ngExplosions');
        await ready();
        const initial = await stills();
        await click('ngFreeze');
        await page.waitForFunction(
            (prev) => document.querySelector('#ngCards canvas').toDataURL() !== prev,
            initial[0],
        );
        await click('ngFreeze');
        const frozen = await stills();
        await page.waitForTimeout(120);
        assert.deepEqual(await stills(), frozen);
        await page.click('#ngCards button:first-child');
        await page.waitForSelector('#frames button:nth-child(48)');
        const file = await download('save');
        const saved = JSON.parse(file);
        assert.equal(saved.title, '紅蓮の火球');
        assert.equal(saved.layers.length, 4);
        assert.equal(saved.layers[0].visible, false);
        assert.ok(originals.has(saved.images[saved.layers[0].frames[0].image]));
        assert.deepEqual(
            saved.layers.slice(1).map((l) => l.frames.length),
            [48, 48, 48],
        );
        assert.ok(saved.layers.every((l) => !l.graph && !l.sketch));
        await click('export');
        await page.selectOption('#format', 'png');
        const sheet = await download('render');
        assert.equal(sheet.readUInt32BE(16), 1024);
        assert.equal(sheet.readUInt32BE(20), 768);
        await click('undo');
        assert.equal(await page.locator('#frames button').count(), 15);
        await click('import');
        await page.setInputFiles('#files', {
            name: 'picture.dot.json',
            mimeType: 'application/json',
            buffer: file,
        });
        await page.waitForSelector('#openDialog', { state: 'hidden' });
        assert.equal(await page.locator('#layers > *').count(), 4);
        await click('showEffects');
        await ready();
        assert.equal(await page.getAttribute('#pictureTab', 'aria-pressed'), 'true');
        await click('graphTab');
        await click('ngSlash');
        await click('pictureTab');
        await ready();
        assert.equal(await page.textContent('#ngCards button:first-child strong'), '蒼月斬り');
        if (!process.argv[2]) {
            // Seek out of order and compare every pixel of the preview to the timeline.
            const results = await page.evaluate(async () => {
                const dir = './modules/board/animation/';
                const { pictures, preparePicture, picturePreview, pictureProject } = await import(
                    dir + 'image-effects.js'
                );
                const { readImage } = await import(dir + 'project.js');
                const { timeline, exposures, composite, makeCanvas } = await import(dir + 'motion.js');
                const atlas = await readImage('samples/Battle-art.png');
                const g = makeCanvas(128, 128).getContext('2d', { willReadFrequently: true });
                const failures = [];
                for (const spec of Object.values(pictures).flat()) {
                    const art = preparePicture(atlas, spec),
                        project = pictureProject(art),
                        line = timeline(project);
                    const cuts = exposures(project, line),
                        preview = picturePreview(art);
                    if (cuts.length !== 48 || line.end !== (spec.row < 3 ? 1600 : 800))
                        failures.push(spec.id + ' timing');
                    let visible = 0;
                    for (let k = 0; k < 48; k++) {
                        const i = (k * 13) % 48;
                        composite(g, project, line, cuts[i].t);
                        const pixels = g.getImageData(0, 0, 128, 128).data;
                        const expected = preview(i).getContext('2d').getImageData(0, 0, 128, 128).data;
                        let nonempty = false,
                            edge = false;
                        for (let j = 0; j < pixels.length; j++) {
                            if (pixels[j] !== expected[j]) {
                                failures.push(spec.id + ' frame ' + i);
                                break;
                            }
                            if (j % 4 === 3 && pixels[j]) {
                                nonempty = true;
                                if (j < 512 || j >= pixels.length - 512 || j % 512 === 3 || j % 512 === 511)
                                    edge = true;
                            }
                        }
                        if (edge || (i === 47 && nonempty)) failures.push(spec.id + ' boundary ' + i);
                        if (nonempty) visible++;
                    }
                    if (visible < 40) failures.push(spec.id + ' empty');
                }
                return failures;
            });
            assert.deepEqual(results, []);
        }
        assert.deepEqual(errors, []);
        console.log('50 original paintings, playback, layout, layered project, sheet export and undo passed');
    } finally {
        await browser.close();
    }
})();
