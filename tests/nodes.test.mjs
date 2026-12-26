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
    sampleGraphs,
    graphExamples,
    fromSketch,
    graphOf,
} from '../modules/board/animation/node-examples.js';
import { examples } from '../modules/board/animation/sketch-examples.js';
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
