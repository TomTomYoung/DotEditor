import test from 'node:test';
import assert from 'node:assert/strict';
import {
    plan,
    scriptPorts,
    makeNode,
    validateGraph,
    connect,
    editScript,
    library,
} from '../modules/board/animation/node-model.js';
import {
    effectGroups,
    otherGraphs,
    groupOf,
    explosionGraphs,
    sampleGraphs,
    graphExamples,
    fromSketch,
    graphOf,
} from '../modules/board/animation/node-examples.js';
import { examples } from '../modules/board/animation/sketch-examples.js';
import { drawPlume } from '../modules/board/animation/node-plume.js';

test('five disjoint combat categories each have ten procedural effects', () => {
    assert.deepEqual(Object.keys(effectGroups), ['explosions', 'lightning', 'frost', 'slash', 'impact']);
    assert.equal(
        new Set(
            Object.values(effectGroups)
                .flat()
                .map((g) => g.name),
        ).size,
        50,
    );
    for (const [key, graphs] of Object.entries(effectGroups)) {
        assert.equal(graphs.length, 10, key);
        for (const g of graphs) {
            assert.equal(groupOf(g), key);
            assert.ok(graphExamples.includes(g));
            assert.equal(plan(g).active.length, g.nodes.length, g.name);
            assert.ok(g.nodes.every((n) => !['burst', 'spell'].includes(n.kind)));
            const code = g.nodes.find((n) => n.kind === 'script').code;
            assert.doesNotMatch(code, /\bexplosion\s*\(/);
            assert.deepEqual(
                [g.w, g.h, g.count, g.fps],
                [128, 128, 48, ['slash', 'impact'].includes(key) ? 60 : 30],
            );
        }
    }
    assert.deepEqual(
        explosionGraphs.map((g) => g.name),
        [
            '火球炸裂',
            '破片爆発',
            '地表爆発',
            '連鎖爆破',
            'きのこ雲',
            '二段爆発',
            '横向き爆発',
            '爆炎の殻',
            '空中炸裂',
            '油槽爆発',
        ],
    );
    assert.equal(groupOf(graphExamples.find((g) => g.name === '雷電炸裂')), 'lightning');
    assert.equal(groupOf(graphExamples.find((g) => g.name === '氷晶破砕')), 'frost');
    assert.deepEqual(
        otherGraphs.map((g) => g.name),
        ['環状衝撃波', '火柱噴出', '星屑花火', '重力崩壊', '毒液破裂'],
    );
    assert.ok(otherGraphs.every((g) => graphExamples.includes(g) && groupOf(g) === undefined));
});
test('explosions are procedural graphs with point, temperature and opacity outputs', () => {
    assert.equal(explosionGraphs.length, 10);
    for (const g of explosionGraphs) {
        assert.ok(graphExamples.includes(g));
        assert.deepEqual([g.w, g.h, g.count, g.fps], [128, 128, 48, 30]);
        const { active } = plan(g);
        assert.equal(active.length, g.nodes.length, g.name);
        assert.ok(active.some((n) => n.kind === 'plume'));
        assert.ok(active.every((n) => !['burst', 'spell'].includes(n.kind)));
        const code = active.find((n) => n.kind === 'script').code;
        assert.doesNotMatch(code, /\bexplosion\s*\(/);
        assert.deepEqual(
            { ...scriptPorts(code).outputs },
            { 画像: 'image', 噴煙: 'points', 温度: 'list', 余韻: 'number' },
        );
    }
});
test('plumes pair temperatures with point radii and honour seed, heat and opacity', () => {
    const ctx = {
        canvas: { width: 64, height: 32 },
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData: (image) => {
            ctx.pixels = image.data;
        },
    };
    const render = (seed, options = {}) => {
        ctx.pixels = null;
        drawPlume(
            ctx,
            {
                ...makeNode(1, 'plume', 0, 0).values,
                点群: [
                    [-16, 0, 1],
                    [16, 0, 1],
                ],
                熱量列: [0, 2],
                ...options,
            },
            seed,
            0.5,
        );
        return ctx.pixels;
    };
    const a = render(17);
    assert.deepEqual(a, render(17));
    assert.notDeepEqual(a, render(18));
    assert.notDeepEqual(a, render(17, { 熱量: 0 }));
    assert.equal(render(17, { 濃度: 0 }), null);
    assert.equal(render(17, { 点群: [] }), null);
    const b = render(17, { 乱れ: 0 });
    assert.ok(b[(16 * 64 + 16) * 4] < b[(16 * 64 + 48) * 4]);
    assert.equal(b[3], 0);
});
test('ten editable animation samples have distinct names and no unused nodes', () => {
    assert.equal(sampleGraphs.length, 10);
    assert.equal(new Set(graphExamples.map((g) => g.name)).size, graphExamples.length);
    for (const g of sampleGraphs) {
        assert.ok(graphExamples.includes(g));
        assert.deepEqual([g.w, g.h, g.count, g.fps], [128, 128, 48, 24]);
        assert.equal(plan(g).active.length, g.nodes.length, g.name);
        assert.ok(
            g.nodes.some((n) => n.kind === 'script' && g.links.filter(([id]) => id === n.id).length > 1),
            g.name,
        );
    }
});
test('each graph and sketch survives a JSON round trip', () => {
    for (const g of [...graphExamples, ...examples.map(fromSketch)]) {
        assert.deepEqual(validateGraph(JSON.parse(JSON.stringify(g))), g);
    }
    for (const kind of Object.keys(library)) {
        if (kind !== 'output')
            validateGraph(
                graphOf(
                    kind,
                    [
                        [kind, 0, 0],
                        ['output', 200, 0],
                    ],
                    [],
                ),
            );
    }
});
test('one source may fan out but runs once, inactive nodes do not run', () => {
    const g = structuredClone(graphExamples[0]);
    g.nodes.push(makeNode(5, 'script', 0, 0, {}, 'void draw(){while(true){}}'));
    assert.deepEqual(
        plan(g).active.map((n) => n.id),
        [1, 2, 3, 4],
    );
    assert.throws(() => connect(g, [1, '星の色', 2, '点群']), /接続できません/);
    assert.throws(() => connect(g, [3, '画像', 3, '前景']), /循環/);
    assert.equal(g.links.length, 6);
    connect(g, [1, '画像', 4, '画像']);
    assert.equal(g.links.length, 6);
    assert.deepEqual(
        plan(g).active.map((n) => n.id),
        [1, 4],
    );
});
test('typed script declarations reject collisions, ignore comments and preserve unrelated links', () => {
    const spec = scriptPorts(
        '/* outList("skip",a); */ outImage("A");outImage("B");outPoint("P",1,2);outPoint("P",3,4);inX("V");inY("V");',
    );
    assert.deepEqual(Object.keys(spec.outputs), ['画像', 'A', 'B', 'P']);
    assert.deepEqual(Object.keys(spec.inputs), ['V']);
    assert.throws(() => scriptPorts('outNumber("A",1);outColor("A",2);'), /重複/);
    const g = structuredClone(graphExamples[0]);
    editScript(g, 1, g.nodes[0].code.replace('星の位置', '名前を変更'));
    assert.equal(g.links.length, 5);
    assert.equal(g.nodes[0].values.半径, 43);
    assert.ok(g.links.some((l) => l[1] === '光の幅'));
});
test('malformed and excessively large files cannot replace a valid graph', () => {
    const g = structuredClone(graphExamples[0]);
    assert.throws(() => validateGraph({ ...g, links: [[2, 'no', 3, '前景']] }));
    assert.throws(() => validateGraph({ ...g, count: 2000 }));
    assert.throws(() => validateGraph({ ...g, nodes: [...g.nodes, g.nodes[0]] }));
    assert.throws(() => validateGraph({ ...g, links: [...g.links, g.links[1]] }));
});
