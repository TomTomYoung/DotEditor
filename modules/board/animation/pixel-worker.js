import { processPixels } from './pixel-ops.js';
self.onmessage = ({ data: { pixels, w, h, config } }) => {
    processPixels(pixels, w, h, config);
    self.postMessage(pixels, [pixels.buffer]);
};
