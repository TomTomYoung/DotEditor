const { chromium } = require('playwright');
const path = require('node:path'),
    assert = require('node:assert/strict');
(async () => {
    const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
    try {
        const p = await b.newPage({ viewport: { width: 1366, height: 768 } }),
            errors = [];
        p.on('pageerror', (e) => errors.push(e.message));
        p.on('console', (e) => {
            if (e.type() === 'error') errors.push(e.text());
        });
        p.setDefaultTimeout(10000);
        const root = path.resolve(__dirname, '..');
        await p.route('**/*', (r) => {
            const url = new URL(r.request().url());
            const file = path.resolve(root, '.' + url.pathname);
            if (!file.startsWith(root + path.sep)) return r.abort();
            return r.fulfill({ path: file });
        });
        const url = 'http://localhost/examples.html';
        await p.goto(url);
        await p.waitForFunction(() => document.querySelector('#title').textContent);
        const info = await p.evaluate(
            async ([from, to, processAll]) => {
                const { examples } = await import('./examples/catalog.js'),
                    { serialize, restore } = await import('./modules/board/animation/project.js'),
                    { composite, makeCanvas, timeline, exposures } =
                        await import('./modules/board/animation/motion.js');
                if (new Set(examples.map((x) => x.id)).size !== examples.length) throw Error('id collision');
                let codes = new Map(),
                    dup = [],
                    n = 0;
                for (const item of examples.slice(from, to)) {
                    const data = await item.build(),
                        line = timeline(data),
                        c = makeCanvas(data.w, data.h).getContext('2d', { willReadFrequently: true });
                    const cuts = exposures(data, line);
                    if (
                        Math.ceil(cuts.length / data.cols) * data.h > 16384 ||
                        cuts.length * data.w * data.h > 48000000
                    )
                        throw Error('sheet ' + item.id);
                    let hash = 1,
                        seen = false;
                    for (const t of [0, 0.21, 0.46, 0.67, 0.83]) {
                        composite(c, data, line, Math.floor(t * line.end));
                        const pixels = c.getImageData(0, 0, data.w, data.h).data;
                        for (const a of pixels) {
                            hash = Math.imul(hash ^ a, 16777619);
                            if (a) seen = true;
                        }
                    }
                    if (!seen) throw Error('empty ' + item.id);
                    if (codes.has(hash)) dup.push([item.id, codes.get(hash)]);
                    codes.set(hash, item.id);
                    const json = serialize(data);
                    if (
                        item.group === '画像加工' &&
                        data.layers[0].frames[0].image.toDataURL() ===
                            data.layers[1].frames[0].image.toDataURL()
                    )
                        throw Error('unchanged ' + item.id);
                    if (processAll || n % 10 === 0 || item.group === '情景デモ') {
                        let back = await restore(new Blob([json]));
                        if (back.layers.length !== data.layers.length || timeline(back).end !== line.end)
                            throw Error(item.id);
                    }
                    n++;
                }
                return { total: examples.length, n, dup, groups: [...new Set(examples.map((x) => x.group))] };
            },
            [+process.argv[2] || 0, +process.argv[3] || undefined, !!process.env.CHECK_EVERY_RESTORE],
        );
        console.log(info);
        assert.deepEqual(info.dup, []);
        assert.equal(info.total, 841);

        const first = +process.argv[2] || 0;
        const target = await p.evaluate(async (i) => {
            let item = (await import('./examples/catalog.js')).examples[i];
            location.hash = item.id;
            return [item.id, (await item.build()).title];
        }, first);
        await p.waitForFunction((t) => document.querySelector('#title').textContent === t, target[1]);
        await p.click('#library');
        await p.waitForSelector('#status:not(:empty)');
        assert.match(await p.textContent('#status'), /追加しました/);
        await p.setViewportSize({ width: 375, height: 812 });
        assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 375);
        assert.ok(
            await p.evaluate(() =>
                [...document.querySelectorAll('#groups button')].every((b) => b.clientWidth >= b.scrollWidth),
            ),
        );
        await p.setViewportSize({ width: 1366, height: 768 });
        const box = await p.locator('#edit').boundingBox();
        await p.mouse.move(683, 384);
        await p.click('#edit');
        await p.waitForFunction((t) => document.querySelector('#title')?.value === t, target[1]);
        console.log(
            target,
            '1 click',
            Math.round(Math.hypot(box.x + box.width / 2 - 683, box.y + box.height / 2 - 384)),
            'px',
        );
        if (!first) {
            await p.goto(url + '#object-0');
            await p.waitForFunction(() => document.querySelector('#title').textContent === '宝箱');
            for (const kind of ['still', 'png', 'apng', 'gif', 'js', 'source']) {
                await p.selectOption('#type', kind);
                const [saved] = await Promise.all([p.waitForEvent('download'), p.click('#save')]);
                assert.equal(await saved.failure(), null);
                assert.ok(require('node:fs').statSync(await saved.path()).size > 120);
            }
            await p.goto(url + '#map-0');
            await p.getByRole('button', { name: '夜景', exact: true }).click();
            assert.match(await p.getAttribute('#edit', 'href'), /variant=1/);
            await p.goto(url + '#fx-2-2-node');
            await p.waitForFunction(() => document.querySelector('#title').textContent.includes('ノード'));
            await p.click('#edit');
            await p.waitForSelector('#nodes[open]');
            await p.goto(url);
            await p.waitForSelector('#chapters button');
            await p.click('#chapters button:first-child');
            const r = await p.locator('#view').boundingBox();
            await p.mouse.click(r.x + (r.width * 274) / 352, r.y + (r.height * 61) / 208);
            await p.waitForFunction(() => document.querySelector('#title')?.value?.includes('暖簾'));
        }
        assert.deepEqual(errors, []);
    } finally {
        await b.close();
    }
})().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});
