// Uses the same Playwright / Chromium setup as animation-browser.cjs.
// Optional argument: the bundled HTML built with --sketch.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
    try {
        const page = await browser.newPage({ viewport: { width: 1380, height: 860 } });
        const errors = [],
            root = path.resolve(__dirname, '..');
        page.on('pageerror', (e) => errors.push(e.message));
        page.setDefaultTimeout(12000);
        if (!process.argv[2]) {
            await page.context().route('**/*', (route) => {
                const url = new URL(route.request().url());
                const file = path.join(root, url.pathname);
                if (
                    url.origin !== 'http://localhost' ||
                    !file.startsWith(root + path.sep) ||
                    !fs.existsSync(file)
                )
                    return route.abort();
                return route.fulfill({ path: file });
            });
        }
        const click = (id) => page.click('#' + id);
        const ready = async () => {
            await page.waitForSelector('#skMessage[data-state=ok],#skMessage[data-state=error]');
            assert.equal(
                await page.getAttribute('#skMessage', 'data-state'),
                'ok',
                await page.textContent('#skMessage'),
            );
            await page.waitForSelector('#skApply:enabled');
        };
        const download = async (id) => {
            const [file] = await Promise.all([page.waitForEvent('download'), click(id)]);
            return fs.readFileSync(await file.path());
        };
        const pixel = () => page.evaluate(() => document.getElementById('skView').toDataURL());
        await page.goto(
            process.argv[2]
                ? pathToFileURL(path.resolve(process.argv[2])).href
                : 'http://localhost/animation.html#sketch',
        );
        await ready();
        await click('skPlay');
        for (const [i, count] of [48, 36, 30, 60, 36, 60, 36, 36, 24].entries()) {
            if (i) {
                await page.selectOption('#skExamples', String(i));
                await ready();
            }
            assert.equal(await page.getAttribute('#skSeek', 'max'), String(count - 1));
            if (i !== 8) {
                await page.fill('#skSeek', '6');
                const a = await pixel();
                await page.fill('#skSeek', '13');
                assert.notEqual(await pixel(), a);
            }
        }
        const source =
            'void setup(){size(80,64);frameRate(30);noStroke();}\n' +
            'void draw(){clear();float x=param("位置", 24, 1, 48);fill(picker("色",#FA2920));circle(x,random(8,54),8);}';
        await page.fill('#skCode', source);
        await page.fill('#skCount', '12');
        await ready();
        assert.equal(await page.inputValue('#skW'), '80');
        assert.equal(await page.inputValue('#skFps'), '30');
        await page.fill('#skSeek', '3');
        const a = await pixel();
        await page.fill('#skSeed', '2');
        await ready();
        assert.notEqual(await pixel(), a);
        await page.fill('#skSeed', '1');
        await ready();
        assert.equal(await pixel(), a);
        await page.fill('#skFields input[type=range]', '36');
        await ready();
        const original = await pixel();
        assert.notEqual(original, a);
        await click('skReset');
        await ready();
        assert.notEqual(await page.inputValue('#skCode'), source);
        await click('skReset');
        await ready();
        await page.fill('#skSeek', '3');
        assert.equal(await pixel(), original);
        const saved = await download('skSave');
        assert.ok(saved.toString().includes(source));
        await page.fill('#skCode', 'void draw(){\n bad(); }');
        await page.waitForSelector('#skMessage[data-state=error]');
        assert.match(await page.textContent('#skMessage'), /2 行目/);
        assert.ok(await page.isDisabled('#skApply'));
        await page.fill('#skCode', 'void draw(){while(true){}}');
        await page.waitForSelector('#skMessage[data-state=error]');
        assert.match(await page.textContent('#skMessage'), /計算量/);
        await page.setInputFiles('#skFile', { name: 'test.pde', mimeType: 'text/plain', buffer: saved });
        await page.waitForSelector('#skApply:enabled');
        await page.fill('#skSeek', '3');
        assert.equal(await pixel(), original);
        await click('skApply');
        assert.equal(await page.locator('#frames button').count(), 12);
        await click('play');
        const project = await download('save');
        const p = JSON.parse(project);
        assert.equal(p.layers[0].sketch.code, source);
        assert.equal(p.layers[0].sketch.values['位置'], 36);
        assert.equal(
            p.layers[0].frames.reduce((ms, f) => ms + f.ms, 0),
            400,
        );
        await click('export');
        await page.selectOption('#format', 'png');
        const sheet = await download('render');
        assert.deepEqual([sheet.readUInt32BE(16), sheet.readUInt32BE(20)], [320, 192]);
        await click('burst');
        await click('import');
        await page.setInputFiles('#files', {
            name: 'test.dot.json',
            mimeType: 'application/json',
            buffer: project,
        });
        await page.waitForSelector('#openDialog', { state: 'hidden' });
        await click('showSketch');
        await ready();
        assert.equal(await page.inputValue('#skTarget'), 'update');
        assert.equal(await page.inputValue('#skCode'), source);
        await click('skPlay');
        await page.fill('#skSeek', '3');
        assert.equal(await pixel(), original);
        await page.fill('#skCount', '5');
        await ready();
        await click('skApply');
        assert.equal(await page.locator('#frames button').count(), 5);
        await click('undo');
        assert.equal(await page.locator('#frames button').count(), 12);
        await click('showSketch');
        await ready();
        assert.equal(await page.inputValue('#skCount'), '12');
        await page.selectOption('#skExamples', '6');
        await ready();
        assert.equal(await page.inputValue('#skTarget'), 'add');
        await click('skApply');
        assert.equal(await page.locator('#layers .layer').count(), 2);
        await click('undo');
        assert.equal(await page.locator('#layers .layer').count(), 1);
        assert.deepEqual(errors, []);
        console.log('Sketch examples, determinism, editing, .pde, JSON, sprite sheet and undo passed');
    } finally {
        await browser.close();
    }
})();
