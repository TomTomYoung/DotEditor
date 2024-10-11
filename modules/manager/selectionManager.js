// modules/manager/selectionManager.js

import { Color } from '../color.js';

export class SelectionManager {
    constructor() {
        if (SelectionManager.instance) {
            return SelectionManager.instance;
        }
        SelectionManager.instance = this;
        this.selections = new Map();
        this.isSelecting = false;
        this.startCell = null;
        this.endCell = null;
        this.selectionMode = 'rectangle';
    }

    static getInstance() {
        if (!SelectionManager.instance) {
            SelectionManager.instance = new SelectionManager();
        }
        return SelectionManager.instance;
    }

    getSelection(grid) {
        if (!this.selections.has(grid.id)) {
            this.selections.set(grid.id, new Set());
        }
        return this.selections.get(grid.id);
    }

    setSelection(layerHolder, newSelection) {
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') {
            console.warn('Invalid layer holder provided to setSelection');
            return;
        }
        
        //値が存在しない時はgetSelectionが勝手に作ってくれる
        const selection = this.getSelection(layerHolder);
        selection.clear();
        
        newSelection.forEach(cellKey => {
            selection.add(cellKey);
        });

        this.drawSelectionOverlay(layerHolder);
    }    

    addSelection(layerHolder, newSelection) {
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') {
            console.warn('Invalid layer holder provided to addSelection');
            return;
        }
        
        const selection = this.getSelection(layerHolder);
        
        newSelection.forEach(cellKey => {
            selection.add(cellKey);
        });

        this.drawSelectionOverlay(layerHolder);
    }

    subSelection(layerHolder, selectionToRemove) {
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') {
            console.warn('Invalid layer holder provided to subSelection');
            return;
        }
        
        const selection = this.getSelection(layerHolder);
        
        selectionToRemove.forEach(cellKey => {
            selection.delete(cellKey);
        });

        this.drawSelectionOverlay(layerHolder);
    }

    isSelected(grid, row, col) {
        return this.selections.has(`${row},${col}`);
    }

    getSelectedPixels(rasterLayer) {
        const imageData = rasterLayer.ctx.getImageData(0, 0, rasterLayer.width, rasterLayer.height);
        const selectedPixels = [];

        this.selection.forEach(coord => {
            const [x, y] = coord.split(',').map(Number);
            const index = (y * rasterLayer.width + x) * 4;
            selectedPixels.push({
                x, y,
                color: new Color(
                    imageData.data[index],
                    imageData.data[index + 1],
                    imageData.data[index + 2],
                    imageData.data[index + 3]
                )
            });
        });

        return selectedPixels;
    }
  
    addCell(grid, row, col) {
        const selection = this.getSelection(grid);
        const cellKey = `${row},${col}`;
        selection.add(cellKey);
    }

    subCell(grid, row, col) {
        const selection = this.getSelection(grid);
        const cellKey = `${row},${col}`;
        if (selection.has(cellKey)) {
            selection.delete(cellKey);
        }
    }

    toggleCell(grid, row, col) {
        const selection = this.getSelection(grid);
        const cellKey = `${row},${col}`;
        if (selection.has(cellKey)) {
            selection.delete(cellKey);
        } else {
            selection.add(cellKey);
        }
    }

    isSelected(grid, row, col) {
        const selection = this.getSelection(grid);
        return selection.has(`${row},${col}`);
    }

    clearSelection(selectTarget) {
        const selection = this.getSelection(selectTarget);
        selection.clear();
        //this.drawSelectionOverlay(selectTarget);
    }

    drawSelectionOverlay(layerHolder) {
        if(!layerHolder.sourceType){return;}
        if(!layerHolder.sourceType==='layer'){return;}
        const surfaceLayer = layerHolder.getSurfaceLayer();

        //surfaceがctx持ち
        surfaceLayer.clearCanvas();
        this.getSelection(layerHolder).forEach(cellKey => {
            const [row, col] = cellKey.split(',').map(Number);
            surfaceLayer.setColorAtIndex(row, col, new Color(0, 0, 0, 128));
            //surfaceLayer.cells[row][col] = new Color(0, 0, 0, 128);
        });        

        // 以下surfaceがdatalayerであることが前提
        // surfaceLayer.cells = Array(layerHolder.rowCount).fill().map(() => Array(layerHolder.colCount).fill(new Color(255, 255, 255, 0)));        
        // this.getSelection(layerHolder).forEach(cellKey => {
        //     const [row, col] = cellKey.split(',').map(Number);
        //     surfaceLayer.cells[row][col] = new Color(0, 0, 0, 128);
        // });

        layerHolder.draw();
    }    

}

