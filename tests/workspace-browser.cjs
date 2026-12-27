const { chromium } = require('playwright');
const assert = require('node:assert/strict'),
    path = require('node:path'),
    fs = require('node:fs');
const root = path.resolve(__dirname, '..');
(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
    try {
        const p = await browser.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
        const errors = [];
        p.on('pageerror', (e) => errors.push(e.message));
        p.setDefaultTimeout(8000);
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
            await p.selectOption('#gridMode', 'size');
            await p.fill('#cellW', '66');
            await p.fill('#cellH', '84');
            await p.locator('#cellH').blur();
            assert.match(await p.textContent('#splitInfo'), /496 コマ/);
            await click('apply');
            assert.equal(await p.locator('#frames button').count(), 496);
            await click('undo');
        }
        // Additional suites
        assert.deepEqual(errors, []);
        console.log('Workspace OK');
    } finally {
        await browser.close();
    }
})();
