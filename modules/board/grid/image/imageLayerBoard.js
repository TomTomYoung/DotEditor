import { GridLayerBoard } from '../gridLayerBoard.js';
import { ImageDataLayer } from './imageLayer.js';

export class ImageLayerBoard extends GridLayerBoard {
    static indexCount = 0;
    constructor(canvasWidth, canvasHeight, rowCount, colCount, id) {
        super(canvasWidth, canvasHeight, rowCount, colCount, id);

        this.indexId = `image${ImageLayerBoard.indexCount}`;  
        ImageLayerBoard.indexCount++;
        this.id = 'Image_' + super.id;

        this.boardType = 'image';
        this.defaultLayerType = 'image_data';

        this.layerManager.layerFactory.createImageDataLayer(this, rowCount, colCount, "Default Image");
        this.layerManager.updateLayerList(this);
        this.surfaceLayer = new ImageDataLayer("Surface Layer", this.width, this.height, rowCount, colCount);
    }

    makeDefaultLayerArgs() {
        return {
            ...super.makeDefaultLayerArgs(),
            rowCount: this.rowCount,
            colCount: this.colCount
        };
    }

    setImageAtIndex(row, col, imageData) {
        if (!this.isValidIndex(row, col)) return false;
        
        const currentLayer = this.layerManager.getCurrentLayer(this);
        const action = {
            type: 'setImage',            
            layerId: this.layerManager.getCurrentLayerId(this),
            row, col,
            oldImage: currentLayer.getImageAtIndex(row, col),
            newImage: imageData
        };
        this.addToHistory(action);
        this.applyAction(action);
        ImageLayerBoard.updateDOM(this);
        this.draw();

        return true;
    }

    static updateDOM(layerBoard) {
        super.updateDOM(layerBoard);
        // ImageLayerBoard特有のDOM更新がある場合はここに追加
    }
}