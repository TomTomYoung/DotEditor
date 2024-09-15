import { GridLayerBoard } from '../gridLayerBoard.js';
import { ObjectDataLayer } from './objectLayer.js';

export class ObjectLayerBoard extends GridLayerBoard {
    static indexCount = 0;
    constructor(canvasWidth, canvasHeight, rowCount, colCount, id) {
        super(canvasWidth, canvasHeight, rowCount, colCount, id);

        this.indexId = `object${ObjectLayerBoard.indexCount}`;  
        ObjectLayerBoard.indexCount++;
        this.id = 'Object_' + super.id;

        this.boardType = 'object';
        this.defaultLayerType = 'object_data';

        this.layerManager.layerFactory.createObjectDataLayer(this, rowCount, colCount, "Default Objects");
        this.layerManager.updateLayerList(this);
        this.surfaceLayer = new ObjectDataLayer("Surface Layer", this.width, this.height, rowCount, colCount);
    }

    makeDefaultLayerArgs() {
        return {
            ...super.makeDefaultLayerArgs(),
            rowCount: this.rowCount,
            colCount: this.colCount
        };
    }

    setObjectAtIndex(row, col, object) {
        if (!this.isValidIndex(row, col)) return false;
        
        const currentLayer = this.layerManager.getCurrentLayer(this);
        const action = {
            type: 'setObject',            
            layerId: this.layerManager.getCurrentLayerId(this),
            row, col,
            oldObject: currentLayer.getObjectAtIndex(row, col),
            newObject: object
        };
        this.addToHistory(action);
        this.applyAction(action);
        ObjectLayerBoard.updateDOM(this);
        this.draw();

        return true;
    }

    static updateDOM(layerBoard) {
        super.updateDOM(layerBoard);
        // ObjectLayerBoard特有のDOM更新がある場合はここに追加
    }
}