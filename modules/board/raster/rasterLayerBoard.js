import { CanvasLayerBoard } from '../layerBoard/context.js';
import { RasterCanvasLayer } from './rasterLayer.js';

export class RasterLayerBoard extends CanvasLayerBoard {
    constructor(canvasWidth, canvasHeight, id) {
        super(canvasWidth, canvasHeight, id);
        this.id = 'raster_' + this.id;
        this.boardType = 'raster';
        this.classIdentifier = 'layerBoard';

        //this.layerManager.layerFactory.createRasterCanvasLayer(this, "Raster Layer");

        this.layerManager.layerFactory.createRasterCanvasLayer(this, "Background");
        this.layerManager.updateLayerList(this);
        this.surfaceLayer = new RasterCanvasLayer("Surface Layer", this.width, this.height);         
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.layerManager.drawLayers(this, this.ctx);
    }

    applyFilter(filterFunction) {
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        filterFunction(imageData);
        this.ctx.putImageData(imageData, 0, 0);
    }
}