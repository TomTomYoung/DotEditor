import test from 'node:test';
import assert from 'node:assert/strict';
import {
    frame,
    track,
    timeline,
    frameIndex,
    pose,
    exposures,
    gifExposures,
    identity,
    composite,
} from '../modules/board/animation/motion.js';
import { sliceImageGrid, detectGrid, classifySliceTransparency } from '../modules/board/animation/grid.js';
const base = { imageWidth: 640, imageHeight: 384, tileWidth: 128, tileHeight: 128 };
test('5 by 3, row-major with alpha gaps, no loss of transparent tail by default', () => {
    const { slices } = sliceImageGrid(base);
    assert.equal(slices.length, 15);
    assert.deepEqual(slices.at(-1).rect, { x: 512, y: 256, w: 128, h: 128 });
    const pixels = new Uint8ClampedArray(640 * 384 * 4);
    for (const {
        rect: { x, y },
    } of slices)
        pixels[4 * ((y + 64) * 640 + x + 64) + 3] = 255;
    assert.deepEqual(detectGrid(640, 384, pixels), [128, 128]);
    pixels.fill(0, 4 * (320 * 640 + 512));
    const classified = classifySliceTransparency(slices, { ...base, pixels });
    assert.equal(classified.length, 15);
    assert.ok(classified.at(-1).transparent);
});
test('non-square cells with gaps and margin', () => {
    const { slices } = sliceImageGrid({
        imageWidth: 37,
        imageHeight: 23,
        tileWidth: 16,
        tileHeight: 9,
        margin: 2,
        spacingX: 1,
    });
    assert.equal(slices.length, 4);
    assert.deepEqual(slices[3].rect, { x: 19, y: 12, w: 16, h: 9 });
});
test('unchanged sample exports precisely fifteen 50ms frames', () => {
    const p = {
        layers: [
            track(
                '爆発',
                Array.from({ length: 15 }, (_, i) => frame(i)),
            ),
        ],
    };
    const line = timeline(p);
    assert.equal(line.end, 750);
    assert.deepEqual(
        exposures(p, line),
        Array.from({ length: 15 }, (_, i) => ({ ms: 50, t: 50 * i })),
    );
    for (let t = 0; t < 750; t++) assert.equal(frameIndex(line.clocks[0].starts, t), Math.floor(t / 50));
});
test('keyed poses interpolate in elapsed time and preserve offsets in a multi-layer export', () => {
    const a = track('one', [frame(0, 100), frame(1, 50), frame(2, 100)]);
    a.frames[0].key = identity();
    a.frames[2].key = { ...identity(), x: 30, angle: 90, scale: 160, alpha: 40 };
    const b = track('two', [frame(3, 230)]);
    b.start = 93;
    const p = { layers: [a, b] },
        line = timeline(p);
    assert.deepEqual(pose(a, line.clocks[0], 100), { x: 20, y: 0, angle: 60, scale: 140, alpha: 60 });
    const cuts = exposures(p, line);
    assert.ok([0, 93, 100, 150, 250].every((t) => cuts.some((c) => c.t === t)));
    assert.equal(
        cuts.reduce((sum, c) => sum + c.ms, 0),
        323,
    );
    assert.equal(
        gifExposures(cuts).reduce((sum, c) => sum + c.ms, 0),
        323,
    );
});
test('disappearing and held layers, trails and onion skin', () => {
    const a = track('a', [frame('a0'), frame('a1'), frame('a2')]);
    const b = track('b', [frame('b0')]);
    b.start = 50;
    const p = { layers: [a, b] },
        line = timeline(p);
    const log = [];
    const ctx = {
        canvas: { width: 2, height: 2 },
        clearRect() {
            log.length = 0;
        },
        save() {},
        restore() {},
        translate() {},
        rotate() {},
        scale() {},
        drawImage(im) {
            log.push(im);
        },
    };
    composite(ctx, p, line, 0);
    assert.deepEqual(log, ['a0']);
    composite(ctx, p, line, 50, 0);
    assert.deepEqual(log, ['a1', 'a0', 'a2', 'b0']);
    composite(ctx, p, line, 100);
    assert.deepEqual(log, ['a2']);
    b.hold = true;
    a.trail = 1;
    composite(ctx, p, line, 100);
    assert.deepEqual(log, ['a1', 'a2', 'b0']);
    b.visible = false;
    composite(ctx, p, line, 100);
    assert.deepEqual(log, ['a1', 'a2']);
});
