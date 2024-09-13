import { CanvasLayerBoard } from '../layerBoard/context.js';

export class AnimationLayerBoard extends CanvasLayerBoard {
    constructor(frameCount, canvasWidth, canvasHeight, id) {
        super(canvasWidth, canvasHeight, id);
        this.id = 'animation_' + this.id;
        this.boardType = 'animation';
        this.classIdentifier = 'layerBoard';

        this.frameCount = frameCount;
        this.currentFrame = 0;
        this.frames = Array(frameCount).fill().map(() => new PixelDataLayer("Frame Layer", canvasWidth, canvasHeight, 1, 1));
        this.isPlaying = false;
        this.fps = 24;

        this.layerManager.layerFactory.createAnimationDataLayer(this, "Background");
        this.layerManager.updateLayerList(this);
        this.surfaceLayer = new AnimationDataLayer("Surface Layer", this.width, this.height);         
    }

    addFrame(index) {
        const newFrame = new PixelDataLayer(`Frame ${this.frames.length}`, this.canvas.width, this.canvas.height, 1, 1);
        if (index !== undefined && index >= 0 && index <= this.frames.length) {
            this.frames.splice(index, 0, newFrame);
        } else {
            this.frames.push(newFrame);
        }
        this.frameCount = this.frames.length;
    }

    removeFrame(index) {
        if (index >= 0 && index < this.frames.length) {
            this.frames.splice(index, 1);
            this.frameCount = this.frames.length;
        }
    }

    play() {
        if (!this.isPlaying) {
            this.isPlaying = true;
            this.animate();
        }
    }

    stop() {
        this.isPlaying = false;
    }

    animate() {
        if (this.isPlaying) {
            this.draw();
            this.currentFrame = (this.currentFrame + 1) % this.frameCount;
            setTimeout(() => this.animate(), 1000 / this.fps);
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        const currentFrameLayer = this.frames[this.currentFrame];
        currentFrameLayer.draw(this.ctx, this);
    }
}