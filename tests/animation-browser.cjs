// Requires playwright and a local Chromium installation. No remote access.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const root = path.join(__dirname, '..');
(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
    try {
        const page = await browser.newPage({ viewport: { width: 1380, height: 860 } });
        const errors = [];
        page.setDefaultTimeout(10000);
        page.on('pageerror', (err) => errors.push(err.message));
        await page.route('**/*', (route) => {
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
        await page.goto('http://localhost/animation.html');
        await page.waitForSelector('#frames .current');
        assert.equal(await page.locator('#frames button').count(), 15);
        await page.click('#play');
        await page.waitForFunction(() => document.querySelector('#seek').valueAsNumber < 450);
        await page.click('#play');
        await page.click('#import');
        await page.setInputFiles('#files', path.join(root, 'samples/Explosion-15.png'));
        await page.waitForSelector('#apply:enabled');
        assert.match(await page.textContent('#splitInfo'), /5 列 × 3 行.*15 コマ/);
        await page.click('#apply');
        for (const type of ['gif', 'apng', 'webm', 'png', 'phaser', 'pixi', 'js', 'still']) {
            await page.click('#export');
            await page.selectOption('#format', type);
            const [file] = await Promise.all([page.waitForEvent('download'), page.click('#render')]);
            const data = fs.readFileSync(await file.path());
            assert.ok(data.length > 500, type);
            if (type === 'js') assert.match(data.toString(), /export async function play/);
            if (type === 'apng') assert.equal(data.readUInt32BE(data.indexOf('acTL') + 4), 15);
            if (type === 'png') assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [640, 384]);
        }
        await page.click('#chain');
        const [file] = await Promise.all([page.waitForEvent('download'), page.click('#save')]);
        await page.click('#burst');
        await page.click('#import');
        await page.setInputFiles('#files', {
            name: 'check.dot.json',
            mimeType: 'application/json',
            buffer: fs.readFileSync(await file.path()),
        });
        await page.waitForSelector('#openDialog', { state: 'hidden' });
        assert.equal(await page.locator('#layers .layer').count(), 3);
        await page.click('#cloneFrame');
        assert.equal(await page.locator('#frames button').count(), 16);
        await page.click('#undo');
        assert.equal(await page.locator('#frames button').count(), 15);
        await page.click('#showSpells');
        await page.waitForSelector('#gallery[open]');
        assert.equal(await page.locator('#spellCards button').count(), 16);
        await page.click('[data-fx="meteor"]');
        assert.equal(await page.inputValue('#title'), '隕石落下');
        assert.equal(await page.locator('#frames button').count(), 24);
        assert.equal(await page.locator('#layers .layer').count(), 4);
        assert.match(await page.textContent('#layers'), /着弾の爆発/);
        await page.click('#undo');
        assert.equal(await page.locator('#frames button').count(), 15);
        assert.equal(await page.locator('#layers .layer').count(), 3);
        assert.deepEqual(errors, []);
        console.log('Animation browser tests passed');
    } finally {
        await browser.close();
    }
})();
