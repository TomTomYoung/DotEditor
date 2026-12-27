// Run with Playwright + Chromium. Optionally pass an HTML built with --nodes, --node-samples or --explosions.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs'),
    path = require('node:path');
(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
    try {
        const p = await browser.newPage({ viewport: { width: 1380, height: 860 } });
        const errors = [],
            root = path.resolve(__dirname, '..');
        p.on('pageerror', (e) => errors.push(e.message));
        p.setDefaultTimeout(12000);
        if (!process.argv[2])
            await p.context().route('**/*', (route) => {
                const url = new URL(route.request().url()),
                    file = path.join(root, url.pathname);
                return url.origin === 'http://localhost' &&
                    file.startsWith(root + path.sep) &&
                    fs.existsSync(file)
                    ? route.fulfill({ path: file })
                    : route.abort();
            });
        const click = (id) => p.click('#' + id);
        const ready = async () => {
            await p.waitForFunction(
                () =>
                    !document.getElementById('ngApply').disabled ||
                    document.getElementById('ngStatus').classList.contains('error'),
            );
            assert.ok(await p.isEnabled('#ngApply'), await p.textContent('#ngStatus'));
        };
        const download = async (id) => {
            const [d] = await Promise.all([p.waitForEvent('download'), click(id)]);
            return fs.readFileSync(await d.path());
        };
        const load = async (graph) => {
            await p.setInputFiles('#ngFile', {
                name: 'graph.nodes.json',
                mimeType: 'application/json',
                buffer: Buffer.from(JSON.stringify(graph)),
            });
            await p.waitForFunction(
                (name) =>
                    document
                        .getElementById('ngExamples')
                        .selectedOptions[0].textContent.includes('読込 · ' + name),
                graph.name,
            );
            await ready();
        };
        const port = (n, name, dir = 'output') =>
            p.locator('.ngBlock[data-id="' + n + '"] .' + dir + ' [data-port="' + name + '"]');
        const frame = () => p.evaluate(() => document.getElementById('ngView').toDataURL());
        const links = () => p.locator('#ngLinks path').count();
        await p.goto(
            process.argv[2]
                ? pathToFileURL(path.resolve(process.argv[2])).href
                : 'http://localhost/animation.html#nodes',
        );
        await p.waitForSelector('#nodes[open], #ngSamplesDialog[open]');
        assert.ok(
            await p.evaluate(() => {
                const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
                return ids.length === new Set(ids).size;
            }),
        );
        if (!(await p.isVisible('#ngSamplesDialog'))) {
            await ready();
            await click('ngSamples');
        }
        await click('ngExplosions');
        await p.waitForFunction(
            () => document.querySelectorAll('#ngCards button[aria-busy=false]').length === 10,
        );
        assert.doesNotMatch(await p.textContent('#ngCards'), /失敗/);
        await p.locator('#ngCards button').filter({ hasText: '火球炸裂' }).click();
        await ready();
        assert.equal(await p.textContent('#ngExamples option:checked'), '火球炸裂');
        await p.fill('#ngSeek', '13');
        const flame = await frame();
        assert.ok(await p.isVisible('#ngFields'));
        assert.ok(await p.isHidden('#ngBoard'));
        const controls = () =>
            p
                .locator('#ngStage,#ngApply,#ngExport,#ngPlay,#ngGraphMode,#ngNext,#ngTarget')
                .evaluateAll((els) =>
                    els.map((el) => {
                        const { x, y, width, height } = el.getBoundingClientRect();
                        return [x, y, width, height];
                    }),
                );
        const positions = await controls();
        await p.fill('#ngFields input[aria-label="規模を調整"]', '75');
        await ready();
        assert.equal(await p.inputValue('#ngFields input[aria-label="規模"]'), '75');
        assert.notEqual(flame, await frame());
        await click('ngNext');
        await ready();
        assert.equal(await p.textContent('#ngExamples option:checked'), '破片爆発');
        assert.deepEqual(await controls(), positions);
        await click('ngPrevious');
        await ready();
        assert.equal(await p.inputValue('#ngFields input[aria-label="規模"]'), '75');
        await click('ngUndo');
        await ready();
        await p.fill('#ngSeek', '13');
        assert.equal(await frame(), flame);
        await p.selectOption('#ngFamily', 'lightning');
        await click('ngNext');
        await ready();
        assert.equal(await p.textContent('#ngExamples option:checked'), '落雷');
        assert.equal(await p.inputValue('#ngFields [aria-label="雷の太さを調整"]'), '2.9');
        assert.equal(await p.locator('#ngFields input:invalid').count(), 0);
        await p.selectOption('#ngFamily', 'explosions');
        await ready();
        await p.fill('#ngSeek', '13');
        const originalTitle = await p.inputValue('#title');
        const originalFrames = await p.locator('#frames button').count();
        await click('ngExport');
        const exportButton = await p.locator('#render').boundingBox();
        for (const format of ['apng', 'png', 'js', 'still']) {
            await p.selectOption('#format', format);
            assert.deepEqual(await p.locator('#render').boundingBox(), exportButton);
            if (format === 'png') assert.match(await p.textContent('#exportSpec'), /1024 × 768/);
        }
        const png = await download('render');
        const matchesPreview = await p.evaluate(async (data) => {
            const image = new Image();
            image.src = 'data:image/png;base64,' + data;
            await image.decode();
            const canvas = document.createElement('canvas');
            canvas.width = image.width;
            canvas.height = image.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(image, 0, 0);
            const pixels = ctx.getImageData(0, 0, image.width, image.height).data;
            const view = document.getElementById('ngView');
            const visible = view.getContext('2d').getImageData(0, 0, view.width, view.height).data;
            return pixels.length === visible.length && pixels.every((v, i) => v === visible[i]);
        }, png.toString('base64'));
        assert.ok(matchesPreview);
        assert.equal(await p.inputValue('#title'), originalTitle);
        assert.equal(await p.locator('#frames button').count(), originalFrames);
        assert.deepEqual(await controls(), positions);
        await p.setViewportSize({ width: 390, height: 844 });
        const mobile = await controls();
        await click('ngNext');
        await ready();
        assert.deepEqual(await controls(), mobile);
        await click('ngPrevious');
        await ready();
        await p.setViewportSize({ width: 1380, height: 860 });
        await p.fill('#ngSeek', '13');
        await click('ngGraphMode');
        assert.ok(await p.isVisible('#ngBoard'));
        await p.fill('.ngBlock[data-kind=plume] input[aria-label="熱量"]', '0');
        await ready();
        assert.notEqual(flame, await frame());
        await click('ngReset');
        await ready();
        assert.equal(flame, await frame());
        await click('ngPlay');
        await click('ngSamples');
        assert.equal(await p.getAttribute('#ngExplosions', 'aria-pressed'), 'true');
        const galleryLayout = async () =>
            p.locator('#ngGroups button,#ngFreeze,#ngSamplesDialog').evaluateAll((els) =>
                els.map((el) => {
                    const { x, y, width, height } = el.getBoundingClientRect();
                    return [x, y, width, height];
                }),
            );
        const bounds = await galleryLayout();
        await click('ngFreeze');
        const groups = [
            ['ngLightning', '落雷'],
            ['ngFrost', '氷の壁'],
            ['ngSlash', '十字斬り'],
            ['ngImpact', '正拳突き'],
        ];
        for (const [id, label] of groups) {
            await click(id);
            await p.waitForFunction(
                () => document.querySelectorAll('#ngCards button[aria-busy=false]').length === 10,
            );
            assert.equal(await p.getAttribute('#' + id, 'aria-pressed'), 'true');
            assert.deepEqual(await galleryLayout(), bounds);
            assert.equal(await p.locator('#ngCards button').filter({ hasText: label }).count(), 1);
            assert.doesNotMatch(await p.textContent('#ngCards'), /失敗/);
            assert.equal(await p.textContent('#ngFreeze'), '再生');
        }
        await click('ngFreeze');
        await click('ngOriginals');
        await p.waitForFunction(
            () => document.querySelectorAll('#ngCards button[aria-busy=false]').length === 10,
        );
        assert.doesNotMatch(await p.textContent('#ngCards'), /失敗/);
        const posters = () =>
            p.locator('#ngCards canvas').evaluateAll((cards) => cards.map((c) => c.toDataURL()));
        await click('ngFreeze');
        const stills = await posters();
        assert.equal(new Set(stills).size, 10);
        await p.waitForTimeout(150);
        assert.deepEqual(await posters(), stills);
        await click('ngFreeze');
        await p.waitForFunction(
            (before) =>
                [...document.querySelectorAll('#ngCards canvas')].every(
                    (c, i) => c.toDataURL() !== before[i],
                ),
            stills,
            { polling: 120 },
        );
        await p.locator('#ngCards button').filter({ hasText: '雷光砲' }).click();
        await ready();
        assert.equal(await p.textContent('#ngExamples option:checked'), '雷光砲');
        assert.equal(await p.getAttribute('#ngSeek', 'max'), '47');
        await click('ngGraphMode');
        await p.selectOption('#ngExamples', '0');
        await ready();
        await click('ngPlay');
        assert.equal(await links(), 6);
        await p.click('.ngCut[title="点群 の接続を外す"]');
        await p.waitForSelector('#ngStatus.error');
        assert.ok(await p.isDisabled('#ngApply'));
        assert.equal(await links(), 5);
        await port(1, '星の位置').dragTo(port(2, '点群', 'input'));
        await ready();
        assert.equal(await links(), 6);
        await port(1, '星の色').click();
        await port(2, '点群', 'input').click();
        assert.match(await p.textContent('#ngStatus'), /接続できません/);
        assert.equal(await links(), 6);
        await port(3, '画像').click();
        await port(3, '背景', 'input').click();
        assert.match(await p.textContent('#ngStatus'), /循環/);
        await p.click('.ngCut[title="色 の接続を外す"]');
        await port(1, '星の色').click();
        await port(2, '色', 'input').click();
        await ready();
        assert.equal(await links(), 6);
        await p.click('.ngBlock .ngEdit');
        const code = await p.inputValue('#ngCode');
        await p.fill('#ngCode', code.replace('星の位置', '新しい名前'));
        await click('ngAccept');
        await p.waitForSelector('#ngStatus.error');
        assert.equal(await links(), 5);
        await click('ngUndo');
        await ready();
        assert.equal(await links(), 6);
        await click('ngAdd');
        await p.click('[data-add="ring"]');
        assert.equal(await p.locator('.ngBlock').count(), 5);
        await click('ngCopy');
        assert.equal(await p.locator('.ngBlock').count(), 6);
        await click('ngDelete');
        await p.click('.ngBlock[data-kind=ring] .ngHead');
        await click('ngDelete');
        await p.selectOption('#ngExamples', '1');
        await ready();
        for (const i of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0]) {
            await p.selectOption('#ngExamples', String(i));
            await ready();
            await p.fill('#ngSeek', '4');
            const a = await frame();
            await p.fill('#ngSeek', '12');
            assert.notEqual(a, await frame());
        }
        await p.fill('.ngBlock input[aria-label="頂点"]', '7');
        await ready();
        const saved = JSON.parse(await download('ngSave'));
        assert.equal(saved.nodes[0].values.頂点, 7);
        await load({
            ...saved,
            name: '過去の素材',
            count: 12,
            nodes: [{ id: 1, kind: 'spell', x: 0, y: 0, values: { 素材: '隕石落下' } }, saved.nodes[3]],
            links: [[1, '画像', 4, '画像']],
        });
        assert.equal(await p.locator('.ngBlock[data-kind=spell] select option').count(), 16);
        await p.fill('#ngSeek', '2');
        const falling = await frame();
        await p.fill('#ngSeek', '8');
        assert.notEqual(await frame(), falling);
        await load(saved);
        await click('ngApply');
        assert.equal(await p.locator('#frames button').count(), 48);
        await click('home');
        await click('pen');
        await p.click('#view', {position:{x:1,y:1}});
        const project = await download('save');
        assert.deepEqual(JSON.parse(project).layers[0].graph, saved);
        await click('burst');
        await click('import');
        await p.setInputFiles('#files', {
            name: 'test.dot.json',
            mimeType: 'application/json',
            buffer: project,
        });
        await p.waitForSelector('#openDialog', { state: 'hidden' });
        await click('showNodes');
        await ready();
        assert.equal(await p.inputValue('#ngTarget'), 'update');
        assert.equal(await p.inputValue('#ngInspector input[aria-label="頂点"]'), '7');
        await p.fill('#ngCount', '8');
        await p.press('#ngCount', 'Tab');
        await ready();
        await click('ngApply');
        assert.equal(await p.locator('#frames button').count(), 8);
        await click('home');
        await click('pen');
        assert.deepEqual(await p.evaluate(() => Array.from(document.querySelector('#view').getContext('2d').getImageData(0,0,1,1).data)), [255,175,50,255]);
        await click('undo');
        assert.equal(await p.locator('#frames button').count(), 48);
        await click('showNodes');
        await ready();
        const producer =
            'int t=0; void draw(){t++;background(255,0,0);outImage("赤");background(0,255,0);outImage("緑");outNumber("数",t);outVector("座標",30,60);outPoint("点",15,9);outList("列",[12,24]);outFlag("有効",true);outColor("色",#36EEBB);}';
        const consumer =
            'void draw(){clear();noStroke();inImage("赤",0,0,2,2);inImage("緑",2,0,2,2);if(inFlag("有効")){fill(inColor("色"));rect(4,0,2,2);}fill(inNumber("数"),inX("座標"),inY("座標"));rect(6,0,2,2);fill(pointX("点",0),pointY("点",0),listValue("列",1));rect(8,0,2,2);}';
        const test = {
            ...saved,
            name: '複数型',
            w: 16,
            h: 16,
            count: 3,
            nodes: [
                { id: 1, kind: 'script', x: 0, y: 0, values: {}, code: producer },
                { id: 2, kind: 'script', x: 280, y: 0, values: {}, code: consumer },
                { ...saved.nodes[3], x: 560, y: 0 },
            ],
            links: [
                ...['赤', '緑', '数', '座標', '点', '列', '有効', '色'].map((k) => [1, k, 2, k]),
                [2, '画像', 4, '画像'],
            ],
        };
        await load(test);
        await p.fill('#ngSeek', '2');
        const pixels = await p.evaluate(() => [
            ...document.getElementById('ngView').getContext('2d').getImageData(0, 0, 10, 1).data,
        ]);
        for (const [i, rgb] of [
            [255, 0, 0],
            [0, 255, 0],
            [54, 238, 187],
            [3, 30, 60],
            [15, 9, 24],
        ].entries())
            assert.deepEqual(pixels.slice(i * 8, i * 8 + 4), [...rgb, 255]);
        await click('ngClose');
        await click('showSketch');
        await p.waitForSelector('#skApply:enabled');
        await p.selectOption('#skExamples', '7');
        await p.waitForSelector('#skApply:enabled');
        await click('skNodes');
        await ready();
        assert.equal(await p.locator('[data-kind=script]').count(), 1);
        assert.equal(await p.inputValue('#ngInspector input[aria-label=半径]'), '40');
        await p.selectOption('#ngTarget', 'add');
        await click('ngApply');
        assert.equal(await p.locator('#layers .layer').count(), 2);
        assert.deepEqual(errors, []);
        console.log(
            'Graph UI, port drag and click, validation, history, presets, project and all seven port types passed',
        );
    } finally {
        await browser.close();
    }
})();
