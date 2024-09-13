import { CanvasLayerBoard } from '../layerBoard/context.js';
import { RasterCanvasLayer } from '../raster/rasterLayer.js';


export class TextLayerBoard extends CanvasLayerBoard {
    constructor(canvasWidth, canvasHeight, id) {
        super(canvasWidth, canvasHeight, id);
        this.id = 'text_' + this.id;
        this.boardType = 'text';
        this.classIdentifier = 'layerBoard';

        this.layerManager.layerFactory.createTextCanvasLayer(this, "Background");
        this.layerManager.updateLayerList(this);
        this.surfaceLayer = new RasterCanvasLayer("Surface Layer", this.width, this.height);             
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.layerManager.drawLayers(this, this.ctx);
        this.surfaceLayer.draw(this.ctx, this);
    }
}