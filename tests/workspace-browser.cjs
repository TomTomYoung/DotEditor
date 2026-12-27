const { chromium } = require('playwright');
const assert = require('node:assert/strict'),
    path = require('node:path'),
    fs = require('node:fs');
function unpackStored(zip) {
    const files = new Map();
    let i = 0;
    while (zip.readUInt32LE(i) === 0x04034b50) {
        assert.equal(zip.readUInt16LE(i + 8), 0);
        const size = zip.readUInt32LE(i + 18),
            n = zip.readUInt16LE(i + 26),
            extra = zip.readUInt16LE(i + 28);
        const name = zip.toString('utf8', i + 30, i + 30 + n);
        const start = i + 30 + n + extra;
        files.set(name, zip.subarray(start, start + size));
        i = start + size;
    }
    return files;
}
const root = path.resolve(__dirname, '..');
(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
    try {
        const p = await browser.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
        const errors = [];
        p.on('pageerror', (e) => {
            console.error(e.message);
            errors.push(e.message);
        });
        p.setDefaultTimeout(18000);
        await p.context().route('**/*', (route) => {
            const u = new URL(route.request().url()),
                file = path.resolve(root, '.' + (u.pathname === '/' ? '/index.html' : u.pathname));
            if (u.origin !== 'http://localhost' || !file.startsWith(root + path.sep) || !fs.existsSync(file))
                return route.abort();
            return route.fulfill({ path: file });
        });
        await p.goto('http://localhost/');
        await p.waitForSelector('#frames button');
        const click = (id) => p.click('#' + id);
        const save = async (id) => {
            const [d] = await Promise.all([p.waitForEvent('download'), click(id)]);
            return fs.readFileSync(await d.path());
        };
        await p.mouse.move(683, 384);
        await p.evaluate(() => {
            let x = 683,
                y = 384;
            window.metrics = { px: 0, press: 0 };
            window.addEventListener('mousemove', (e) => {
                metrics.px += Math.hypot(x - e.clientX, y - e.clientY);
                x = e.clientX;
                y = e.clientY;
            });
            window.addEventListener('pointerdown', () => metrics.press++);
        });
        await click('view');
        await click('cloneFrame');
        const data = await save('save');
        console.log('1366x768 stroke, duplicate, save', await p.evaluate(() => metrics));
        assert.equal(JSON.parse(data).layers[0].frames.length, 2);
        await click('blank');
        await click('animateMode');
        await click('dotMode');
        await click('vectorMode');
        await click('placeV');
        await click('addColor');
        await p.waitForFunction(() => document.querySelector('#sync').textContent.includes('済み'));
        await click('recovery');
        await p.click('#checkpoints button:first-child');
        await p.waitForSelector('#backups', { state: 'hidden' });
        assert.equal(await p.locator('.layer').count(), 3);
        await click('undo');
        await click('redo');
        await click('import');
        await p.setInputFiles('#files', {
            name: 'sample.dot.json',
            mimeType: 'application/json',
            buffer: data,
        });
        await p.waitForSelector('#openDialog', { state: 'hidden' });
        assert.equal(await p.locator('.layer').count(), 1);
        if (process.env.WALK_CAST) {
            await click('import');
            await p.setInputFiles('#files', process.env.WALK_CAST);
            await p.waitForSelector('#source:visible');
            assert.match(await p.textContent('#splitInfo'), /496 コマ/);
            await click('apply');
            await p.waitForSelector('#openDialog', { state: 'hidden' });
            assert.equal(await p.locator('#frames button').count(), 496);
            await click('actor');
            assert.equal(await p.locator('#cast button').count(), 31);
            const sheet = await save('saveCast');
            assert.equal(sheet.readUInt32BE(20), 10416);
            await p.keyboard.press('Escape');
            await click('undo');
        }
        await click('dotMode');
        await p.selectOption('#sym', 'x');
        await p.click('#view', { position: { x: 20, y: 30 } });
        const countInk = () =>
            p.evaluate(
                () =>
                    document
                        .querySelector('#view')
                        .getContext('2d')
                        .getImageData(0, 0, 32, 32)
                        .data.filter((a, i) => i % 4 === 3 && a).length,
            );
        assert.equal(await countInk(), 3);
        await click('filter');
        await click('applyPixels');
        await p.waitForSelector('#processing', { state: 'hidden' });
        assert.ok((await countInk()) > 3);
        await click('undo');
        assert.equal(await countInk(), 3);
        await click('brushBook');
        await click('keepBrush');
        await p.click('#tips button');
        await click('view');
        await click('recolor');
        await click('applyPixels');
        await p.waitForSelector('#processing', { state: 'hidden' });
        await click('repeat');
        assert.equal(await p.locator('#actual').getAttribute('width'), '96');
        await click('actor');
        await p.selectOption('#rigMotion', { index: 3 });
        await p.selectOption('#rigDirs', { index: 1 });
        await click('variation');
        await click('clonePose');
        await click('buildRig');
        assert.equal(await p.locator('#frames button').count(), 32);
        const rigSave = JSON.parse(await save('save'));
        assert.equal(rigSave.layers[0].rig.dirs, 8);
        await click('actor');
        await click('sheetTab');
        await click('mirrorActor');
        await click('actorEdit');
        await click('undo');
        await click('undo');
        await click('fxLab');
        for (let i = 0; i < 12; i++) await p.selectOption('#fxType', { index: i });
        await p.selectOption('#fxType', { index: 0 });
        await click('fxNew');
        await click('dotMode');
        await p.click('#view', { position: { x: 2, y: 2 } });
        await click('fxLab');
        await p.selectOption('#fxType', { index: 1 });
        await click('fxUpdate');
        const fx = JSON.parse(await save('save'));
        assert.ok(Number.isInteger(fx.layers[0].frames[0].underlay));
        assert.equal(fx.layers[0].cues.length, 4);
        await click('fxLab');
        const cues = JSON.parse(await save('cueSave'));
        assert.equal(cues[0].ms, 160);
        await p.keyboard.press('Escape');
        await click('import');
        await p.setInputFiles('#files', {
            name: 'spark.json',
            mimeType: 'application/json',
            buffer: Buffer.from(JSON.stringify(fx)),
        });
        await p.waitForSelector('#openDialog', { state: 'hidden' });
        await click('fxLab');
        assert.equal(await p.isEnabled('#fxUpdate'), true);
        await p.keyboard.press('Escape');
        await click('tileLab');
        await p.selectOption('#weather', { index: 1 });
        await p.selectOption('#day', { index: 2 });
        await p.click('#terrain [data-terrain="2"]');
        await p.click('#mapView');
        await click('mapUndo');
        await click('mapRedo');
        const atlas = await save('atlasSave');
        assert.equal(atlas.readUInt32BE(16), 256);
        await click('mapBuild');
        assert.equal(await p.locator('#frames button').count(), 8);
        const mapData = JSON.parse(await save('save'));
        assert.equal(mapData.layers[0].terrain.cells.length, 180);
        await click('tileLab');
        await click('scrollTest');
        await click('scrollTest');
        await p.keyboard.press('Escape');
        await click('assets');
        await p.fill('#assetTitle', '城下町');
        await p.fill('#assetTags', '水 夜');
        await click('assetAdd');
        await p.waitForSelector('#detail:visible');
        await p.fill('#assetTitle', '夜の川');
        await click('derive');
        await p.waitForSelector('#versions img:nth-of-type(2)');
        assert.equal(await p.locator('#shelf>div').count(), 2);
        await p.fill('#assetQuery', '夜の');
        assert.equal(await p.locator('#shelf>div').count(), 1);
        for (const kind of ['phaser', 'pixi', 'unity', 'source']) {
            await p.selectOption('#batchKind', kind);
            const zip = await save('batch');
            assert.equal(zip.toString('ascii', 0, 2), 'PK');
            assert.ok(zip.includes(Buffer.from('manifest.json')));
            const parts = unpackStored(zip);
            const manifest = JSON.parse(parts.get('manifest.json'));
            assert.equal(manifest.length, 2);
            assert.equal(manifest[0].parent, manifest[1].id);
            for (const spec of manifest) {
                const dir = spec.key + '/';
                assert.deepEqual(JSON.parse(parts.get(dir + 'clip.json')), spec);
                if (kind === 'source') {
                    const source = JSON.parse(parts.get(dir + spec.key + '.dot.json'));
                    assert.equal(source.layers[0].terrain.weather, 1);
                } else {
                    const image = parts.get(dir + 'sheet.png');
                    assert.equal(image.readUInt32BE(16), 1152);
                    assert.equal(image.readUInt32BE(20), 320);
                    if (kind === 'unity')
                        assert.match(parts.get('DotEditorClip.cs').toString(), /Sprite.create/i);
                    else
                        assert.equal(Object.keys(JSON.parse(parts.get(dir + 'atlas.json')).frames).length, 8);
                    if (kind === 'phaser')
                        assert.deepEqual(
                            JSON.parse(parts.get(dir + 'animation.json')).anims[0].frames.map(
                                (f) => f.duration,
                            ),
                            spec.ms,
                        );
                }
            }
            if (process.env.CHECK_ZIP) fs.writeFileSync(path.join(process.env.CHECK_ZIP, kind + '.zip'), zip);
        }
        await click('pasteAsset');
        await p.waitForSelector('#assetsDialog', { state: 'hidden' });
        assert.equal(await p.locator('#layers .layer').count(), 2);
        const workerUrls = [];
        p.on('worker', (worker) => workerUrls.push(worker.url()));
        const same = await p.evaluate(async () => {
            const { convert } = await import('/modules/board/animation/process-images.js');
            const { processPixels } = await import('/modules/board/animation/pixel-ops.js');
            const c = document.createElement('canvas');
            c.width = 640;
            c.height = 900;
            const g = c.getContext('2d');
            g.fillStyle = '#a08364';
            g.fillRect(18, 409, 120, 201);
            g.fillRect(4, 815, 23, 56);
            const conf = { op: 'out', to: [100, 32, 255] };
            const ref = g.getImageData(0, 0, c.width, c.height).data;
            processPixels(ref, c.width, c.height, conf);
            const result = await convert([c], conf, () => {}, new AbortController().signal);
            const raw = result.get(c).getContext('2d').getImageData(0, 0, c.width, c.height).data;
            return raw.every((v, i) => v === ref[i]);
        });
        assert.ok(workerUrls.some((url) => url.endsWith('pixel-worker.js')));
        assert.ok(same);
        for (const width of [320, 375, 800, 930, 1080, 1366]) {
            await p.setViewportSize({ width, height: 768 });
            assert.ok(
                await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
                'overflow ' + width,
            );
        }
        await click('import');
        await p.setInputFiles('#files', {
            name: 'invalid.json',
            mimeType: 'application/json',
            buffer: Buffer.from('{"format":"other"}'),
        });
        await p.waitForFunction(() =>
            document.querySelector('#openDialog .error').textContent.includes('選んでください'),
        );
        await p.keyboard.press('Escape');
        assert.equal(await p.locator('#layers .layer').count(), 2);

        assert.deepEqual(errors, []);
        console.log('Workspace OK');
    } finally {
        await browser.close();
    }
})();
