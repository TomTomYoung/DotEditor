

import { BaseLayer } from '../layer/layer.js';

export class AnimationDataLayer extends BaseLayer {
    constructor(name, width, height, fps = 24) {
        super(name);
        this.layerType = 'animation';
        
        this.width = width;
        this.height = height;
        this.fps = fps;
        this.frames = [];
        this.currentFrame = 0;
        this.isPlaying = false;
        this.lastFrameTime = 0;
    }

    draw(ctx, layerBoard) {
        if (!this.visible || !this.frames.length) return;
        this.currentFrame %= this.frames.length;
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode === 'normal' ? 'source-over' : this.blendMode;
        if (this.frames.length > 0) {
            ctx.drawImage(this.frames[this.currentFrame], 0, 0);
        }

        ctx.restore();
        if (this.isPlaying) {
            const currentTime = Date.now();
            if (currentTime - this.lastFrameTime > 1000 / this.fps) {
                this.currentFrame = (this.currentFrame + 1) % this.frames.length;
                this.lastFrameTime = currentTime;
            }
        }
    }

    clear() {
        this.frames = [];
        this.currentFrame = 0;
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
        // Resize all frames
        this.frames = this.frames.map(frame => {
            const resizedFrame = document.createElement('canvas');
            resizedFrame.width = width;
            resizedFrame.height = height;
            resizedFrame.getContext('2d').drawImage(frame, 0, 0, width, height);
            return resizedFrame;
        });
    }

    addFrame(frame) {
        this.frames.push(frame);
    }

    removeFrame(index) {
        this.frames.splice(index, 1);
    }

    play() {
        this.isPlaying = true;
        this.lastFrameTime = Date.now();
    }

    pause() {
        this.isPlaying = false;
    }

    setFPS(fps) {
        this.fps = fps;
    }
}

export class AnimationCanvasLayer extends BaseLayer {
    constructor(name, width, height, fps = 24) {
        super(name);
        this.layerType = 'animation';
        
        this.width = width;
        this.height = height;
        this.fps = fps;
        this.frames = [];
        this.currentFrame = 0;
        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext('2d');
    }

    draw(ctx, layerHolder) {

        if(!this.visible){return;}
        
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        ctx.drawImage(this.canvas, 0, 0);
    }

    render() {
        if (this.frames.length > 0) {
            this.ctx.globalAlpha = this.opacity;
            this.ctx.globalCompositeOperation = this.blendMode;
            this.ctx.drawImage(this.frames[this.currentFrame], 0, 0);
        }
    }


    clear() {
        this.frames = [];
        this.currentFrame = 0;        
        this.clearCanvas()
    }

    clearCanvas(){
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }


    copy() {
        const newLayer = new AnimationCanvasLayer(`${this.name} (Copy)`, this.width, this.height, this.fps);
        newLayer.frames = this.frames.map(frame => {
            const newCanvas = document.createElement('canvas');
            newCanvas.width = this.width;
            newCanvas.height = this.height;
            newCanvas.getContext('2d').drawImage(frame, 0, 0);
            return newCanvas;
        });
        newLayer.currentFrame = this.currentFrame;
        newLayer.opacity = this.opacity;
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        return newLayer;
    }
}