import { makeCanvas } from './motion.js';
import { processPixels } from './pixel-ops.js';
// One row on both sides preserves outlines, shading and isolated-pixel decisions at strip boundaries.
export function* strips(w, h, limit = 262144) {
    const rows = Math.max(1, Math.floor(limit / w));
    for (let y = 0; y < h; y += rows) {
        const start = Math.max(0, y - 1),
            end = Math.min(h, y + rows + 1);
        yield { y, start, height: end - start, offset: y - start, rows: Math.min(rows, h - y) };
    }
}
export async function convert(images, config, progress, signal) {
    const result = new Map();
    let worker;
    if (images.reduce((a, im) => a + im.width * im.height, 0) > 131072 && location.protocol !== 'file:') {
        try {
            worker = new Worker(new URL('./modules/board/animation/pixel-worker.js', document.baseURI), {
                type: 'module',
            });
        } catch {}
    }
    try {
        for (const im of images) {
            const w = im.width,
                h = im.height,
                out = makeCanvas(w, h),
                g = out.getContext('2d'),
                src = im.getContext('2d');
            for (const strip of strips(w, h)) {
                signal.throwIfAborted();
                const read = () => src.getImageData(0, strip.start, w, strip.height).data;
                let pixels = read();
                if (worker) {
                    try {
                        pixels = await new Promise((resolve, reject) => {
                            worker.onmessage = (e) => resolve(e.data);
                            worker.onerror = (e) => {
                                e.preventDefault();
                                reject(Error('Worker'));
                            };
                            worker.onmessageerror = reject;
                            worker.postMessage({ pixels, w, h: strip.height, config }, [pixels.buffer]);
                        });
                    } catch {
                        worker.terminate();
                        worker = null;
                        pixels = read();
                    }
                }
                if (!worker) processPixels(pixels, w, strip.height, config);
                signal.throwIfAborted();
                g.putImageData(
                    new ImageData(pixels, w, strip.height),
                    0,
                    strip.start,
                    0,
                    strip.offset,
                    w,
                    strip.rows,
                );
                if (!worker && w * h > 262144) await new Promise((r) => setTimeout(r, 0));
            }
            result.set(im, out);
            progress(result.size, images.length);
            if (result.size % 16 === 0) await new Promise((r) => setTimeout(r, 0));
        }
        signal.throwIfAborted();
        return result;
    } finally {
        worker?.terminate();
    }
}
