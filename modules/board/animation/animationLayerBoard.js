import { CanvasLayerBoard } from '../layerBoard/layerBoard.js';
import { AnimationDataLayer } from './animationLayer.js';
import { makeCanvas, frameIndex, timing } from './motion.js';

// Same argument order as LayerBoardFactory.createAnimation[WithWindow].
export class AnimationLayerBoard extends CanvasLayerBoard {
    constructor(canvasWidth, canvasHeight, frameCount = 1, name = 'Animation', id) {
        super(canvasWidth, canvasHeight);
        this.id = id || 'animation_' + this.id;
        this.name = name;
        this.boardType = 'animation';
        this.defaultLayerType = 'animation_data';
        this.currentFrame = 0;
        this.isPlaying = false;
        this.fps = 24;
        this.track = this.layerManager.layerFactory.createAnimationDataLayer(
            this,
            this.fps,
            'Background',
        ).newLayer;
        this.surfaceLayer = new AnimationDataLayer('Surface Layer', this.width, this.height);
        this.track.frames = Array.from({ length: Math.max(1, frameCount) }, () =>
            makeCanvas(this.width, this.height),
        );
    }
    get frames() {
        return this.track.frames;
    }
    get frameCount() {
        return this.frames.length;
    }
    addFrame(index = this.frameCount) {
        this.stop();
        this.frames.splice(index, 0, makeCanvas(this.width, this.height));
        this.draw();
    }
    removeFrame(index) {
        if (this.frameCount < 2 || index < 0 || index >= this.frameCount) return;
        this.stop();
        this.frames.splice(index, 1);
        this.currentFrame = Math.min(this.currentFrame, this.frameCount - 1);
        this.draw();
    }
    play() {
        if (this.isPlaying || !this.frameCount || !(this.fps > 0)) return;
        const clock = timing(this.frames.map(() => ({ ms: 1000 / this.fps })));
        const start = performance.now() - clock.starts[this.currentFrame];
        this.isPlaying = true;
        const tick = (now) => {
            if (!this.isPlaying) return;
            this.currentFrame = frameIndex(clock.starts, Math.max(0, now - start) % clock.length);
            this.draw();
            this.request = requestAnimationFrame(tick);
        };
        this.request = requestAnimationFrame(tick);
    }
    stop() {
        this.isPlaying = false;
        cancelAnimationFrame(this.request);
    }
    destroy() {
        this.stop();
        super.destroy();
    }
    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        for (const layer of this.layers) {
            if (!layer.visible) continue;
            if (layer.frames?.length) layer.currentFrame = this.currentFrame % layer.frames.length;
            this.ctx.save();
            layer.draw(this.ctx, this);
            this.ctx.restore();
        }
    }
}
