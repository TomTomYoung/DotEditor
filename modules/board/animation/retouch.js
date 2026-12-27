import { copyImage } from './motion.js';
export function retainEdits(old, frames) {
    if (old.frames.slice(frames.length).some((f) => f.underlay))
        throw Error('手描きしたコマが範囲外です。コマ数を増やすか、新規レイヤーに追加してください。');
    frames.forEach((f, i) => {
        const previous = old.frames[i];
        f.key = previous?.key ?? null;
        const base = previous?.underlay;
        if (!base) return;
        const { width: w, height: h } = f.image;
        if (base.width !== w || base.height !== h)
            throw Error('手描きしたコマと同じ寸法にするか、新規レイヤーに追加してください。');
        f.underlay = f.image;
        f.image = copyImage(f.image);
        const pixels = (c) => c.getContext('2d').getImageData(0, 0, w, h);
        const src = new Uint32Array(pixels(base).data.buffer),
            ink = new Uint32Array(pixels(previous.image).data.buffer);
        const out = pixels(f.image),
            dst = new Uint32Array(out.data.buffer);
        for (let j = 0; j < dst.length; j++) if (src[j] !== ink[j]) dst[j] = ink[j];
        f.image.getContext('2d').putImageData(out, 0, 0);
    });
}
