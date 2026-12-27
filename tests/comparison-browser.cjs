// Playwright + Chromium. Serve the checkout under the GitHub Pages project path.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const root = path.resolve(__dirname, '..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const file = path.resolve(root, url.pathname.slice('/DotEditor/'.length));
    const type = mime[path.extname(file)];
    if (!url.pathname.startsWith('/DotEditor/') || !file.startsWith(root + path.sep) || !type || !fs.existsSync(file)) {
        res.writeHead(404).end();
        return;
    }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'max-age=300' });
    fs.createReadStream(file).pipe(res);
});

(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
    try {
        await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
        const base = 'http://127.0.0.1:' + server.address().port + '/DotEditor/';
        const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 820 } });
        context.setDefaultTimeout(15000);
        const errors = [];
        context.on('page', page => page.on('pageerror', err => errors.push(err.message)));
        context.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
        const [gallery, image, node] = await Promise.all([context.newPage(), context.newPage(), context.newPage()]);
        await gallery.goto(base + 'gallery.html#quickHit-5');
        const ready = () => gallery.waitForSelector('.lab[aria-busy=false] #play:enabled');
        await ready();
        assert.equal(await gallery.textContent('#label0'), '芯砕き');
        for (const width of [320, 375, 820, 1280]) {
            await gallery.setViewportSize({ width, height: 820 });
            assert.ok(await gallery.evaluate(() => document.documentElement.scrollWidth <= innerWidth), width);
        }
        await gallery.click('#dummy');
        await gallery.click('#slow');
        await gallery.click('#next');
        await gallery.click('#peak');
        for (const save of await gallery.locator('.save').all()) {
            const [download] = await Promise.all([gallery.waitForEvent('download'), save.click()]);
            const data = fs.readFileSync(await download.path());
            assert.equal(data.toString('ascii', 1, 4), 'PNG');
            assert.equal(data.readUInt32BE(16), 8 * 128);
        }
        const destinations = new Set();
        const groups = await gallery.locator('[data-key]').evaluateAll(items => items.map(b => b.dataset.key));
        assert.equal(groups.length, 7);
        for (const group of groups) {
            await gallery.click('[data-key="' + group + '"]');
            for (let i = 0; i < 10; i++) {
                if (i) await gallery.locator('#list button').nth(i).click();
                await ready();
                const hash = '#' + group + '-' + (i + 1);
                assert.equal(new URL(gallery.url()).hash, hash);
                const pair = await gallery.evaluate(() => [0, 1].map(k => ({
                    url: document.getElementById('edit' + k).href,
                    name: document.getElementById('label' + k).textContent,
                })));
                await Promise.all([image, node].map(async (page, k) => {
                    const { url, name } = pair[k];
                    assert.ok(url.startsWith(base + 'animation.html?pick=' + i + '#'), url);
                    destinations.add(url);
                    await page.goto(url);
                    if (k) {
                        await page.waitForSelector('#nodes[open] #ngApply:enabled');
                        assert.equal(await page.textContent('#ngExamples option:checked'), name, url);
                    } else {
                        await page.waitForFunction(title => document.getElementById('title').value === title, name);
                        assert.equal(await page.locator('dialog[open]').count(), 0, url);
                    }
                    assert.equal(await page.getAttribute('#compareEffects', 'href'), './gallery.html' + hash);
                }));
                assert.deepEqual(errors, []);
            }
            console.log(group, destinations.size);
        }
        assert.equal(destinations.size, 140);
        await image.click('#showEffects');
        await image.waitForSelector('#ngSamplesDialog[open] #ngCards button:enabled');
        for (const search of ['', '?pick=10', '?pick=-1']) {
            await image.goto(base + 'animation.html' + search + '#painted-hit');
            await image.waitForSelector('#ngSamplesDialog[open] #ngCards button:enabled');
            assert.equal(await image.getAttribute('#ngQuickHit', 'aria-pressed'), 'true');
        }
        assert.deepEqual(errors, []);
        console.log('Comparison, exports, 140 direct links and list fallback passed');
    } finally {
        await browser.close();
        server.close();
    }
})().catch(err => { console.error(err); process.exitCode = 1; });
