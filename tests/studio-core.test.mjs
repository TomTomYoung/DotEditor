import test from 'node:test';
import assert from 'node:assert/strict';
import { History, snapshotProject } from '../modules/board/animation/history.js';
import { strips } from '../modules/board/animation/process-images.js';
import { processPixels } from '../modules/board/animation/pixel-ops.js';
import { mask, isMap, initial } from '../modules/board/animation/terrain-model.js';
import { validRig, newRig } from '../modules/board/animation/actor-model.js';
import { eventList } from '../modules/board/animation/battle-model.js';
import { track, frame } from '../modules/board/animation/motion.js';

test('Undo restores pose, shares unedited pixels and invalidates redo after a branch', () => {
    const p = { layers: [track('sample', [frame({ width: 16 })])] };
    const edits = new History(2);
    edits.record(snapshotProject(p));
    p.layers[0].base.x = 24;
    const before = edits.move(p);
    assert.equal(before.layers[0].base.x, 0);
    assert.equal(before.layers[0].frames[0].image, p.layers[0].frames[0].image);
    assert.equal(edits.move(before, true).layers[0].base.x, 24);
    edits.move(p);
    edits.record(before);
    assert.equal(edits.future.length, 0);
    edits.record(p);
    edits.record(before);
    assert.equal(edits.past.length, 2);
});
test('Pixel strips match full image across both edges', () => {
    const w = 15,
        h = 20,
        input = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < input.length; i++) input[i] = (i * 71) % 101;
    for (let i = 3; i < input.length; i += 12) input[i] = 0;
    for (const op of ['in', 'out', 'shade', 'reduce']) {
        const config = {
            op,
            to: [7, 85, 245],
            colors: [
                [255, 255, 255],
                [0, 0, 0],
            ],
            protect: true,
            clean: true,
        };
        const full = input.slice(),
            split = input.slice();
        processPixels(full, w, h, config);
        for (const s of strips(w, h, 45)) {
            const buf = input.slice(4 * w * s.start, 4 * w * (s.start + s.height));
            processPixels(buf, w, s.height, config);
            split.set(buf.subarray(4 * w * s.offset, 4 * w * (s.offset + s.rows)), 4 * w * s.y);
        }
        assert.deepEqual(split, full);
    }
});
test('All 16 auto-tile masks and map borders', () => {
    const m = initial();
    assert.ok(isMap(m));
    for (let n = 0; n < 16; n++) {
        m.cells.fill(0);
        m.cells[19] = 1;
        [1, 20, 37, 18].forEach((i, k) => (m.cells[i] = Number(Boolean(n & (1 << k)))));
        assert.equal(mask(m.cells, 19), n);
    }
    m.cells.fill(1);
    assert.equal(mask(m.cells, 0), 6);
    assert.equal(mask(m.cells, 17), 12);
    m.cells[12] = 10;
    assert.equal(isMap(m), false);
});
test('Bad joint data and event timing', () => {
    const r = newRig();
    assert.ok(validRig(r));
    r.keys[0][3] = NaN;
    assert.equal(validRig(r), false);
    const l = track('hit', [frame(null, 43), frame(null, 51)]);
    l.start = 30;
    l.cues = [{ frame: 1, type: '命中' }];
    assert.equal(eventList({ layers: [l] })[0].ms, 73);
    l.visible = false;
    assert.deepEqual(eventList({ layers: [l] }), []);
});
