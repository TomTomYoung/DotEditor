import { GridLayerBoard } from '../gridLayerBoard.js';
import { StampDataLayer } from './stampLayer.js';

export class StampLayerBoard extends GridLayerBoard {
    static indexCount = 0;
    constructor(canvasWidth, canvasHeight, rowCount, colCount, id) {
        super(canvasWidth, canvasHeight, rowCount, colCount, id);

        this.indexId = `stamp${StampLayerBoard.indexCount}`;  
        StampLayerBoard.indexCount++;
        this.id = 'Stamp_' + this.id;

        this.boardType = 'stamp';
        this.defaultLayerType = 'stamp_data';

        this.layerManager.layerFactory.createStampDataLayer(this, rowCount, colCount, "Default Stamps");
        this.layerManager.updateLayerList(this);
        this.surfaceLayer = new StampDataLayer("Surface Layer", this.width, this.height, rowCount, colCount);
    }

    makeDefaultLayerArgs() {
        return {
            ...super.makeDefaultLayerArgs(),
            rowCount: this.rowCount,
            colCount: this.colCount
        };
    }

    setStampAtIndex(row, col, stamp) {
        if (!this.isValidIndex(row, col)) return false;
        
        const currentLayer = this.layerManager.getCurrentLayer(this);
        const action = {
            type: 'setStamp',            
            layerId: this.layerManager.getCurrentLayerId(this),
            row, col,
            oldStamp: currentLayer.getStampAtIndex(row, col),
            newStamp: stamp
        };
        this.addToHistory(action);
        this.applyAction(action);
        StampLayerBoard.updateDOM(this);
        this.draw();

        return true;
    }

    static updateDOM(layerBoard) {
        super.updateDOM(layerBoard);
        // StampLayerBoard特有のDOM更新がある場合はここに追加
    }
}