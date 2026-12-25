import { composite, makeCanvas } from './motion.js';
import { GIFEncoder, quantize, applyPalette, zipSync, strToU8, zlibSync } from './codecs.js';

export const formatHints = {
    gif: '背景透過・最大256色。半透明は二値化し、20ミリ秒未満のコマをまとめ、時間を10ミリ秒単位に丸めます。',
    apng: '半透明と発光を保ったアニメーション PNG。コマごとの時間を保持します。',
    webm: '黒背景・VP8 形式の動画を1回分書き出します。',
    png: '左上から横方向に並べた透過 PNG。空いたセルは透明になります。',
    phaser: 'Phaser 3.90 用。透過 PNG、アトラス JSON、再生時間付きアニメーション JSON、使用例をまとめます。',
    pixi: 'PixiJS 8 用。透過 PNG、スプライトシート JSON、コマの表示時間、使用例をまとめます。',
    js: '画像を埋め込んだ ES モジュール。play(canvas) で再生できます。',
    still: '現在の時刻に表示される全レイヤーの合成結果を透過 PNG にします。',
};
export function download(blob, name) {
    const a = document.createElement('a');
    a.download = name;
    a.href = URL.createObjectURL(blob);
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
const png = (c) =>
    new Promise((resolve, reject) =>
        c.toBlob((b) => (b ? resolve(b) : reject(Error('PNG の生成に失敗しました')))),
    );
const bytes = (...list) => Uint8Array.from(list);
const u16 = (n) => bytes(n >>> 8, n);
const u32 = (n) => bytes(n >>> 24, n >>> 16, n >>> 8, n);
function join(...arrays) {
    const out = new Uint8Array(arrays.reduce((n, a) => n + a.length, 0));
    let i = 0;
    for (const a of arrays) {
        out.set(a, i);
        i += a.length;
    }
    return out;
}
const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
    for (let i = 0; i < 8; i++) n = (n >>> 1) ^ (n & 1 ? 0xedb88320 : 0);
    return n;
});
function chunk(type, ...data) {
    const body = join(strToU8(type), ...data);
    let crc = -1;
    for (const b of body) crc = crcTable[(crc ^ b) & 255] ^ (crc >>> 8);
    return join(u32(body.length - 4), body, u32(~crc));
}
function apng(w, h, count, loop) {
    const chunks = [
        bytes(137, 80, 78, 71, 13, 10, 26, 10),
        chunk('IHDR', u32(w), u32(h), bytes(8, 6, 0, 0, 0)),
        chunk('acTL', u32(count), u32(loop ? 0 : 1)),
    ];
    let seq = 0;
    return {
        add(rgba, ms) {
            // Full RGBA replacement, including empty pixels on the dying tail.
            chunks.push(
                chunk('fcTL', u32(seq++), u32(w), u32(h), u32(0), u32(0), u16(ms), u16(1000), bytes(0, 0)),
            );
            const stride = 4 * w,
                rows = new Uint8Array(h * (stride + 1));
            for (let y = 0; y < h; y++)
                rows.set(rgba.subarray(stride * y, stride * (y + 1)), (stride + 1) * y + 1);
            const data = zlibSync(rows, { level: 6 });
            chunks.push(seq === 1 ? chunk('IDAT', data) : chunk('fdAT', u32(seq++), data));
        },
        finish() {
            return new Blob([...chunks, chunk('IEND')], { type: 'image/apng' });
        },
    };
}
function gif(w, h, loop) {
    const gif = GIFEncoder();
    let carry = 0;
    return {
        add(data, ms) {
            const palette = quantize(data, 255, { format: 'rgb565' }),
                indices = applyPalette(data, palette);
            palette.unshift([0, 0, 0]);
            for (let i = 0; i < indices.length; i++) indices[i] = data[i * 4 + 3] < 128 ? 0 : indices[i] + 1;
            const delay = Math.max(20, Math.round((ms + carry) / 10) * 10);
            carry = ms + carry - delay;
            gif.writeFrame(indices, w, h, {
                palette,
                transparent: true,
                transparentIndex: 0,
                dispose: 2,
                delay,
                repeat: loop ? 0 : -1,
            });
        },
        finish() {
            gif.finish();
            return new Blob([gif.bytes()], { type: 'image/gif' });
        },
    };
}
// WebP lossy payloads are independent VP8 keyframes. One timestamped
// cluster per exposure lets us mux exact durations without a real-time clock.
function ebml(id, ...parts) {
    const tag = id > 0xffffff ? u32(id) : id > 0xffff ? u32(id).slice(1) : id > 255 ? u16(id) : bytes(id);
    const n = parts.reduce((sum, a) => sum + a.length, 0);
    const size =
        n < 127
            ? bytes(n | 128)
            : n < 16383
              ? u16(n | 16384)
              : n < 0xfffffff
                ? u32(n | 0x10000000)
                : join(bytes(8), u32(n));
    return join(tag, size, ...parts);
}
function webm(w, h, total) {
    const header = ebml(
        0x1a45dfa3,
        ebml(0x4286, bytes(1)),
        ebml(0x42f7, bytes(1)),
        ebml(0x42f2, bytes(4)),
        ebml(0x42f3, bytes(8)),
        ebml(0x4282, strToU8('webm')),
        ebml(0x4287, bytes(2)),
        ebml(0x4285, bytes(2)),
    );
    const time = new Uint8Array(8);
    new DataView(time.buffer).setFloat64(0, total);
    const info = ebml(
        0x1549a966,
        ebml(0x2ad7b1, u32(1000000)),
        ebml(0x4489, time),
        ebml(0x4d80, strToU8('DotEditor')),
        ebml(0x5741, strToU8('DotEditor')),
    );
    const tracks = ebml(
        0x1654ae6b,
        ebml(
            0xae,
            ebml(0xd7, bytes(1)),
            ebml(0x73c5, bytes(1)),
            ebml(0x83, bytes(1)),
            ebml(0x86, strToU8('V_VP8')),
            ebml(0xe0, ebml(0xb0, u16(w)), ebml(0xba, u16(h))),
        ),
    );
    const clusters = [];
    return {
        async add(c, { t, ms }) {
            const g = c.getContext('2d');
            g.save();
            g.globalCompositeOperation = 'destination-over';
            g.fillStyle = 'black';
            g.fillRect(0, 0, w, h);
            g.restore();
            const blob = await new Promise((resolve) => c.toBlob(resolve, 'image/webp', 0.96));
            if (blob?.type !== 'image/webp')
                throw Error('このブラウザでは WebM の作成に必要な WebP を利用できません');
            const raw = new Uint8Array(await blob.arrayBuffer()),
                view = new DataView(raw.buffer);
            for (let i = 12; i + 8 <= raw.length; ) {
                const length = view.getUint32(i + 4, true);
                if (view.getUint32(i) === 0x56503820) {
                    const block = ebml(0xa1, bytes(0x81, 0, 0, 0), raw.subarray(i + 8, i + 8 + length));
                    clusters.push(
                        ebml(0x1f43b675, ebml(0xe7, u32(t)), ebml(0xa0, block, ebml(0x9b, u32(ms)))),
                    );
                    return;
                }
                i += 8 + length + (length % 2);
            }
            throw Error('VP8 データがありません。Chrome または Edge をお試しください');
        },
        finish() {
            return new Blob([header, ebml(0x18538067, info, tracks, ...clusters)], { type: 'video/webm' });
        },
    };
}
function runtime(url, w, h, cols, durations, loop) {
    return `// import {play} from './effect.js'; const stop = await play(document.querySelector('canvas'));
export const durations = ${JSON.stringify(durations)};
export async function play(canvas,{loop=${loop},onEnd=()=>{}}={}){
 const image=new Image(); image.src='${url}'; await image.decode();
 const w=${w},h=${h},cols=${cols}; canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
 const total=durations.reduce((a,b)=>a+b,0),start=performance.now();
 let id;
 function tick(now){
  let t=Math.max(0,now-start),i=0;ctx.clearRect(0,0,w,h);
  if(!loop&&t>=total){onEnd();return}
  t%=total;
  while(i<durations.length-1&&t>=durations[i])t-=durations[i++];
  ctx.drawImage(image,(i%cols)*w,Math.floor(i/cols)*h,w,h,0,0,w,h);
  id=requestAnimationFrame(tick);
 }
 tick(start);
 return ()=>{cancelAnimationFrame(id);ctx.clearRect(0,0,w,h)};
}
`;
}
async function gameArchive(type, sheet, w, h, cols, cuts, loop) {
    const names = cuts.map((_, i) => 'fx_' + String(i).padStart(4, '0'));
    const frames = {};
    names.forEach(
        (key, i) =>
            (frames[key] = {
                frame: { x: (i % cols) * w, y: Math.floor(i / cols) * h, w, h },
                rotated: false,
                trimmed: false,
                spriteSourceSize: { x: 0, y: 0, w, h },
                sourceSize: { w, h },
                duration: cuts[i].ms,
            }),
    );
    const atlas = {
        frames,
        meta: {
            app: 'DotEditor',
            version: '1.0',
            image: 'effect.png',
            format: 'RGBA8888',
            size: { w: sheet.width, h: sheet.height },
            scale: '1',
        },
    };
    const files = { 'effect.png': new Uint8Array(await (await png(sheet)).arrayBuffer()) };
    const encode = (obj) => strToU8(JSON.stringify(obj, null, 2));
    if (type === 'phaser') {
        const anim = {
            key: 'effect',
            frames: names.map((frame, i) => ({ key: 'effect', frame, duration: cuts[i].ms })),
            frameRate: (1000 * cuts.length) / cuts.reduce((sum, e) => sum + e.ms, 0),
            repeat: loop ? -1 : 0,
            hideOnComplete: !loop,
        };
        files['animation.json'] = encode({ anims: [anim] });
        files['example.js'] = strToU8(`// Phaser 3.90. Call these from your scene's preload and create.
export function preload(){
 this.load.atlas('effect','effect.png','atlas.json');
 this.load.animation('effect-anim','animation.json');
}
export function create(){
 return this.add.sprite(160,120,'effect','fx_0000').play('effect');
}`);
    } else {
        atlas.animations = { effect: names };
        atlas.meta.durations = cuts.map((c) => c.ms);
        atlas.meta.loop = loop;
        files['example.js'] = strToU8(`// PixiJS 8. Use the durations when constructing an AnimatedSprite.
export async function createEffect(PIXI,stage){
 const sheet=await PIXI.Assets.load('atlas.json');
 const frames=sheet.animations.effect.map((texture,i)=>({texture,time:sheet.data.meta.durations[i]}));
 const sprite=new PIXI.AnimatedSprite(frames);
 sprite.anchor.set(0.5);sprite.position.set(160,120);
 sprite.loop=sheet.data.meta.loop;
 sprite.onComplete=()=>{sprite.visible=false};
 stage.addChild(sprite);sprite.play();return sprite;
}`);
    }
    files['atlas.json'] = encode(atlas);
    return new Blob([zipSync(files, { level: 0 })], { type: 'application/zip' });
}
export async function write(type, p, line, cuts, cols, t, progress) {
    const { w, h, loop } = p;
    const c = makeCanvas(w, h),
        ctx = c.getContext('2d', { willReadFrequently: true });
    if (type === 'still') {
        composite(ctx, p, line, t);
        return { blob: await png(c), ext: 'png' };
    }
    if (!p.layers.some((l) => l.visible)) throw Error('表示するレイヤーを選んでください');
    if (cuts.length > 5000 || cuts.length * w * h > 96000000)
        throw Error('出力する画像が大きすぎます。コマ数か出力サイズを減らしてください');
    const encoder =
        type === 'webm'
            ? webm(w, h, line.end)
            : type === 'gif'
              ? gif(w, h, loop)
              : type === 'apng'
                ? apng(w, h, cuts.length, loop)
                : null;
    const rows = Math.ceil(cuts.length / cols);
    if (!encoder && (cols * w > 16384 || rows * h > 16384 || cols * w * rows * h > 48000000))
        throw Error('シートが大きすぎます。列数か出力サイズを調整してください');
    const sheet = encoder ? null : makeCanvas(cols * w, rows * h);
    for (let i = 0; i < cuts.length; i++) {
        if (i % 8 === 0) {
            progress('書き出し中　' + (i + 1) + ' / ' + cuts.length);
            await new Promise((r) => setTimeout(r, 0));
        }
        const cut = cuts[i];
        composite(ctx, p, line, cut.t);
        if (type === 'webm') await encoder.add(c, cut);
        else if (encoder) encoder.add(ctx.getImageData(0, 0, w, h).data, cut.ms);
        else sheet.getContext('2d').drawImage(c, (i % cols) * w, Math.floor(i / cols) * h);
    }
    if (encoder) return { blob: encoder.finish(), ext: type };
    if (type === 'png') return { blob: await png(sheet), ext: 'png' };
    if (type === 'js')
        return {
            blob: new Blob(
                [
                    runtime(
                        sheet.toDataURL(),
                        w,
                        h,
                        cols,
                        cuts.map((c) => c.ms),
                        loop,
                    ),
                ],
                { type: 'text/javascript' },
            ),
            ext: 'js',
        };
    return { blob: await gameArchive(type, sheet, w, h, cols, cuts, loop), ext: type + '.zip' };
}
