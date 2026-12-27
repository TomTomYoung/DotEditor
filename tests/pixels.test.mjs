import test from 'node:test';
import assert from 'node:assert/strict';
import { processPixels, fill, targets } from '../modules/board/animation/pixel-ops.js';
test('Transparent boundaries and a masked recolour', () => {
    const a = new Uint8ClampedArray(36);
    a.set([2, 4, 6, 255], 16);
    processPixels(a, 3, 3, { op: 'out', to: [8, 9, 10] });
    assert.deepEqual([...a.filter((_, i) => i % 4 === 3)], [0, 255, 0, 255, 255, 255, 0, 255, 0]);
    processPixels(a, 3, 3, { op: 'index', from: [2, 4, 6], to: [8, 9, 10] });
    assert.deepEqual([...a.slice(16, 19)], [8, 9, 10]);
    assert.equal(a[4], 2);
    fill(a, 3, 3, 0, 0, [9, 10, 11]);
    assert.equal(a[3], 255);
    assert.equal(a[11], 0);
    assert.deepEqual(targets(1, 2, 5, 5, 'r'), [
        [1, 2],
        [3, 2],
        [2, 1],
        [2, 3],
    ]);
});
test('Light direction, palette restriction and speck removal', () => {
    const a = new Uint8ClampedArray(4 * 5 * 5);
    for (let i of [0, 1, 5, 6, 24]) a.set([100, 100, 100, 255], 4 * i);
    processPixels(a, 5, 5, { op: 'shade', light: [-1, -1] });
    assert.ok(a[0] > a[24 * 4]);
    assert.ok(a[24 * 4] > a[6 * 4]);
    processPixels(a, 5, 5, { op: 'reduce', colors: [[1, 2, 3]], clean: true });
    assert.equal(a[99], 0);
    assert.equal(a[0], 1);
});
