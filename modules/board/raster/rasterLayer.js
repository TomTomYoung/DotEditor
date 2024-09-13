import { BaseLayer } from '../layer/layer.js';

export class RasterCanvasLayer extends BaseLayer {
    constructor(name, width, height) {        
        super(name);
        this.layerType = 'raster';
        this.classIdentifier = 'layer';

        //独自のcanvasを持つ（gridやpaletteはデータのみでcanvasを持たない）
        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext('2d');        
    }

    draw(ctx, layerHolder) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        ctx.drawImage(this.canvas, 0, 0);

        //console.log('raster');
    }

    clear(){
        this.clearCanvas();
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    resize(width, height) {
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx.putImageData(imageData, 0, 0);
    }
}