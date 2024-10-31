
import { CanvasLayerBoard } from '../../layerBoard/layerBoard.js';
import { GridLayerBoard } from '../gridLayerBoard.js';

import { BoardManager } from '../../layerBoard/boardManager.js';

import { ViewManager } from '../../../manager/viewManager.js';
// import { TransformManager } from '../../manager/transformManager.js';
// import { SelectionManager } from '../../manager/selectionManager.js';
import { IOManager } from '../../../manager/ioManager.js';

import { PixelDataLayer, PixelCanvasLayer } from './pixelLayer.js';
import { Color } from '../../../color.js';

export class PixelLayerBoard extends GridLayerBoard{
    static indexCount = 0;
    constructor(canvasWidth, canvasHeight, rowCount, colCount, id) {
        super(canvasWidth, canvasHeight, rowCount, colCount, id);

        this.indexId = `Pixel${PixelLayerBoard.indexCount}`;  
        PixelLayerBoard.indexCount++;
        //this.id = id || `grid_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.id = 'pixel_' + this.id;

        this.boardType = 'pixel';
        this.classStructure = 'board';
        //this.defaultLayerType = 'pixel_data';//'pixel_data'など
        this.defaultLayerType = 'pixel_canvas';//
        

        this.cellInitColor = new Color(255, 255, 255, 0);

        this.dirtyRegion = new Set();

        this.history = [];
        this.historyIndex = -1;
        
        //this.layerManager.layerFactory.createPixelDataLayer(this, rowCount, colCount, "Background");
        this.layerManager.layerFactory.createPixelCanvasLayer(this, rowCount, colCount, "Background");
        this.layerManager.updateLayerList(this);
        
        //this.surfaceLayer = new PixelDataLayer("Surface Layer", this.width, this.height, rowCount, colCount);
        this.surfaceLayer = new PixelCanvasLayer("Surface Layer", this.width, this.height, rowCount, colCount);

    }

    // set rowCount(value){
    //     this._rowCount = value;
    // }

    // set colCount(value){
    //     this._colCount = value;
    // }

    makeDefaultLayerArgs() {
        return {
            ...super.makeDefaultLayerArgs(),
            rowCount: this.rowCount,
            colCount: this.colCount
        };
    }    

    destroy() {
        // イベントリスナーの削除
        this.canvas.removeEventListener('contextmenu', this.handleContextMenu);
        
        // キャンバスの削除
        this.canvas.remove();
        
        // キャンバスコンテナの削除
        if (this.canvasContainer.parentNode) {
            this.canvasContainer.parentNode.removeChild(this.canvasContainer);
        }

        // マネージャーのクリーンアップ
        // if (this.layerManager) {
        //     // LayerManagerのクリーンアップ処理があれば呼び出す
        //     this.layerManager.cleanup();
        // }

        // if (this.selectionManager) {
        //     // SelectionManagerのクリーンアップ処理があれば呼び出す
        //     this.selectionManager.cleanup();
        // }

        // ViewManagerからこのグリッドのビューポートを削除
        ViewManager.getInstance().removeViewport(this.id);

        // その他のリソースの解放
        this.ctx = null;
        this.canvas = null;
        this.canvasContainer = null;
        //this.layerManager = null;
        
        this.surfaceLayer = null;
        

        console.log(`Grid ${this.id} has been destroyed.`);
    }    

    //Img入力
    applyColorsFromImg(extractedColors, sourceImgWidth, sourceImgHeight, layerId = null) {
        const targetLayer = layerId !== null ? this.layerManager.findLayer(this, layerId) : this.layerManager.getCurrentLayer(this);

        console.log('applyColorsFromImg');
        console.log(targetLayer);

        if (!targetLayer) {
            throw new Error("Target layer not found");
        }

        for (let y = 0; y < sourceImgHeight; y++) {
            for (let x = 0; x < sourceImgWidth; x++) {
                const index = y * sourceImgWidth + x;
                const color = extractedColors[index];

                if (y < this.rowCount && x < this.colCount) {
                    targetLayer.cells[y][x] = color;
                }
            }
        }

        if(targetLayer instanceof PixelCanvasLayer){
            targetLayer.render();
        }

        this.draw(); // グリッドを再描画
    }

    //#region History

    applyAction(action) {
        switch (action.type) {
            case 'setColor':
                this.layerManager.findLayer(this, action.layerId).cells[action.row][action.col] = action.newColor;
                this.dirtyRegion.add(`${action.row},${action.col}`);
                break;
        }
    }

    addToHistory(action) {
        this.history = this.history.slice(0, this.historyIndex + 1);
        this.history.push(action);
        this.historyIndex++;
    }

    undo() {
        if (this.historyIndex < 0) return;
        const action = this.history[this.historyIndex];
        this.revertAction(action);
        this.historyIndex--;
        this.draw();
        // this.updateGridOutput();
        this.updateDOM();
    }

    redo() {
        if (this.historyIndex >= this.history.length - 1) return;
        this.historyIndex++;
        const action = this.history[this.historyIndex];
        this.applyAction(action);
        this.draw();
        // this.updateGridOutput();
        this.updateDOM();
    }

    revertAction(action) {
        switch (action.type) {
            case 'setColor':
                this.layerManager.findLayer(this, action.layerId).cells[action.row][action.col] = action.oldColor;
                this.dirtyRegion.add(`${action.row},${action.col}`);
                break;
        }
    }

    //#endregion History

    //#region draw

    isValidIndex(row, col) {
        return row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount;
    }

    setColorAtIndex(row, col, color) {
        if (!this.isValidIndex(row, col)) return false;
        
        const action = {
            type: 'setColor',            
            layerId: this.layerManager.getCurrentLayerId(this),
            row, col,
            oldColor: this.layerManager.getCurrentLayer(this).getColorAtIndex(row, col),
            newColor: color
        };
        this.addToHistory(action);
        this.applyAction(action);
        this.updateDOM();
        this.draw();

        return true;
    }

    getColorAtIndex(row, col) {
        if (!this.isValidIndex(row, col)) return null;
        return this.layerManager.getCurrentLayer(this).cells[row][col];
    }

    //#endregion draw

    // setSurfaceAtIndex(row, col, color) {

    //     console.log('setSurfaceAtIndex');
    //     console.log(color);

    //     row = Math.floor(row);
    //     col = Math.floor(col);
    
    //     if (!this.isValidIndex(row, col)) return false; 
    //     this.surfaceLayer.cells[row][col] = color;
    //     return true;
    // }    

    // //Surface系はdrawしない
    // clearSurface(){
    //     this.surfaceLayer.clear();
    //     //this.draw();
    // }

    resize(newWidth, newHeight, newRowCount, newColCount) {  
        
        // console.log('PixelLayerBoard');
        // console.log(this);
        // console.log(this.layers);
        // console.log(newWidth, newHeight);
        // console.log(newRowCount, newColCount);


        const oldLayers = this.layers;
        const oldRowCount = this.rowCount;
        const oldColCount = this.colCount;

        this._rowCount = newRowCount;
        this._colCount = newColCount;
        this.canvas.width = newWidth;
        this.canvas.height = newHeight;
        this._cellWidth = newWidth / newColCount;
        this._cellHeight = newHeight / newRowCount;

        // surfaceLayerのリサイズ
        const newSurfaceLayer = new PixelDataLayer("Surface Layer", this.width, this.height, newRowCount, newColCount);
        for (let r = 0; r < Math.min(oldRowCount, newRowCount); r++) {
            for (let c = 0; c < Math.min(oldColCount, newColCount); c++) {
                newSurfaceLayer.cells[r][c] = this.surfaceLayer.cells[r][c];
            }
        }
        this.surfaceLayer = newSurfaceLayer;

        this.layerManager.reset(this);

        const minRowCount = Math.min(oldRowCount, newRowCount);
        const minColCount = Math.min(oldColCount, newColCount);

        oldLayers.forEach(oldLayer => {
            const {newLayer, newLayerId} = this.layerManager.layerFactory.createPixelDataLayer(this, newRowCount, newColCount, oldLayer.name);
            newLayer.blendMode = oldLayer.blendMode;
            newLayer.visible = oldLayer.visible;

            for (let r = 0; r < minRowCount; r++) {
                for (let c = 0; c < minColCount; c++) {
                    newLayer.cells[r][c] = oldLayer.cells[r][c];
                }
            }
        });

        this.dirtyRegion = new Set();
        for (let r = 0; r < this.rowCount; r++) {
            for (let c = 0; c < this.colCount; c++) {
                this.dirtyRegion.add(`${r},${c}`);
            }
        }

        this.draw();
        this.layerManager.updateLayerList(this);
        // this.updateGridOutput();
        this.updateDOM();
    }

    deleteSelection() {
        const selectionManager = SelectionManager.getInstance();
        const selection = selectionManager.getSelection(this);
        if (!selection) return;
        selection.forEach(cellKey => {
            const [row, col] = cellKey.split(',').map(Number);
            this.setColorAtIndex(row, col, new Color(255, 255, 255, 0));
        });
        this.draw();
    }    

    //#region DOM update

    //ボードを捕捉するDOMの情報を更新する
    updateDOM() {
        //this.updateGridSizeInputs();
        super.updateDOM();

        const ioManager = IOManager.getInstance();
        const jsonOutput = ioManager.exportBoardAsJson(this);
        const hexOutput = ioManager.exportBoardAsHexArray(this);
        document.getElementById('jsonOutput').value = jsonOutput;
        document.getElementById('hexOutput').value = hexOutput;

        //BoardManager.updateBoardSelector();        
    }

    // updateGridSizeInputs(grid) {
    //     document.getElementById('rowInput').value = grid.rowCount;
    //     document.getElementById('colInput').value = grid.colCount;
    //     document.getElementById('gridWidth').value = grid.width.toFixed(0);
    //     document.getElementById('gridHeight').value = grid.height.toFixed(0);
    //     document.getElementById('cellWidth').value = (grid.width / grid.colCount).toFixed(2);
    //     document.getElementById('cellHeight').value = (grid.height / grid.rowCount).toFixed(2);
    // }    

    //#endregion DOM update

    // appendTo(container) {
    //     container.appendChild(this.canvas);
    // }

}//Grid
