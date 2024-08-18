class GridManager {
    constructor() {
        if (GridManager.instance) {
            return GridManager.instance;
        }
        GridManager.instance = this;
        this.grids = new Map();
        this.windows = new Map(); // グリッドIDとウィンドウのマッピングを保持
        this.currentGridId = null;
    }

    static getInstance() {
        if (!GridManager.instance) {
            GridManager.instance = new GridManager();
        }
        return GridManager.instance;
    }

    createGrid(rowCount, colCount, canvasWidth, canvasHeight, id) {                
        const grid = new Grid(rowCount, colCount, canvasWidth, canvasHeight, id);
        // grid.canvasContainer.id = 'canvasContainer_'+grid.id;
        // grid.canvas.id = 'canvas_'+grid.id;

        this.grids.set(grid.id, grid);
        if (!this.currentGridId) {
            this.currentGridId = grid.id;
        }
        return grid;
    }

    createGridWithWindow(x, y, canvasWidth, canvasHeight, rowCount, colCount, id) {        
        const grid = this.createGrid(rowCount, colCount, canvasWidth, canvasHeight, id);
        InputManager.getInstance().addTargetElement(grid.canvas.id, grid.canvas, 'grid');
        grid.updateGridOutput();
        const window = GUIManager.getInstance().createWindowForElement(grid.canvasContainer, 'Grid Controls', x, y, canvasWidth, canvasHeight);
        
        // グリッドのキャンバスにイベントリスナーを追加
        grid.canvas.addEventListener('mousedown', () => this.setCurrentGrid(grid.id));
        // ウィンドウ要素にイベントリスナーを追加
        window.element.addEventListener('mousedown', () => this.setCurrentGrid(grid.id));
        this.windows.set(id, window); // ウィンドウをマッピングに追加
        return {grid, window};
    }     

    destroyGridAndWindow(id) {
        const grid = this.getGrid(id);
        const window = this.windows.get(id);

        if (!grid) {
            console.warn(`Grid with id ${id} does not exist.`);
            return false;
        }

        // グリッドの破棄
        grid.destroy();

        // ウィンドウの破棄
        if (window) {
            const guiManager = GUIManager.getInstance();
            guiManager.removeWindow(id);
            this.windows.delete(id);
        }

        // GridManagerからグリッドを削除
        this.removeGrid(id);

        // 現在のグリッドが削除された場合、別のグリッドを現在のグリッドとして設定
        if (this.currentGridId === id) {
            const remainingGrids = Array.from(this.grids.keys());
            if (remainingGrids.length > 0) {
                this.setCurrentGrid(remainingGrids[0]);
            } else {
                this.currentGridId = null;
            }
        }

        console.log(`Grid and Window ${id} have been destroyed and removed from GridManager.`);
        return true;
    }

    removeGrid(id) {
        if (!this.grids.has(id)) {
            console.warn(`Grid with id ${id} does not exist.`);
            return false;
        }
        this.grids.delete(id);
        if (this.currentGridId === id) {
            this.currentGridId = this.grids.size > 0 ? this.grids.keys().next().value : null;
        }
        return true;
    }

    getGrid(id) {
        return this.grids.get(id);
    }

    get currentGrid(){
        return this.grids.get(this.currentGridId);
    }

    getCurrentGrid() {
        return this.grids.get(this.currentGridId);
    }

    setCurrentGrid(id) {
        if (!this.grids.has(id)) {
            console.warn(`Grid with id ${id} does not exist.`);
            return false;
        }
        this.currentGridId = id;
        return true;
    }

    getAllGridIds() {
        return Array.from(this.grids.keys());
    }

    resizeGrid(id, newRowCount, newColCount, newWidth, newHeight) {
        const grid = this.getGrid(id);
        if (!grid) {
            console.warn(`Grid with id ${id} does not exist.`);
            return false;
        }
        grid.resize(newRowCount, newColCount, newWidth, newHeight);
        return true;
    }

    clearGrid(id) {
        const grid = this.getGrid(id);
        if (!grid) {
            console.warn(`Grid with id ${id} does not exist.`);
            return false;
        }
        grid.layerManager.clearGrid();
        grid.draw();
        return true;
    }

    copyGrid(sourceId, targetId) {
        const sourceGrid = this.getGrid(sourceId);
        if (!sourceGrid) {
            console.warn(`Source grid with id ${sourceId} does not exist.`);
            return false;
        }
        const targetGrid = this.createGrid(targetId, sourceGrid.rowCount, sourceGrid.colCount, sourceGrid.width, sourceGrid.height);
        
        // Copy layers
        sourceGrid.layers.forEach(layer => {
            const newLayer = targetGrid.layerManager.createGridLayer(layer.cells.length, layer.cells[0].length, layer.name);
            newLayer.cells = JSON.parse(JSON.stringify(layer.cells));
            newLayer.blendMode = layer.blendMode;
            newLayer.visible = layer.visible;
            newLayer.opacity = layer.opacity;
        });

        // Copy other properties
        targetGrid.onGridLine = sourceGrid.onGridLine;
        targetGrid.gridLineColor = sourceGrid.gridLineColor;
        targetGrid.gridLineWidth = sourceGrid.gridLineWidth;
        targetGrid.isSquareCell = sourceGrid.isSquareCell;

        targetGrid.draw();
        return true;
    }

    mergeGrids(sourceId, targetId) {
        const sourceGrid = this.getGrid(sourceId);
        const targetGrid = this.getGrid(targetId);
        if (!sourceGrid || !targetGrid) {
            console.warn(`Source or target grid does not exist.`);
            return false;
        }
        if (sourceGrid.rowCount !== targetGrid.rowCount || sourceGrid.colCount !== targetGrid.colCount) {
            console.warn(`Grid dimensions do not match.`);
            return false;
        }

        // Merge layers from source to target
        sourceGrid.layers.forEach(layer => {
            const newLayer = targetGrid.layerManager.createGridLayer(layer.cells.length, layer.cells[0].length, `${layer.name} (from ${sourceId})`);
            newLayer.cells = JSON.parse(JSON.stringify(layer.cells));
            newLayer.blendMode = layer.blendMode;
            newLayer.visible = layer.visible;
            newLayer.opacity = layer.opacity;
        });

        targetGrid.draw();
        return true;
    }

    applyActionToAllGrids(action) {
        this.grids.forEach(grid => action(grid));
    }

    exportAllGrids() {
        const exportData = {};
        this.grids.forEach((grid, id) => {
            exportData[id] = IOManager.getInstance().exportAsJson(grid);
        });
        return JSON.stringify(exportData);
    }

    importAllGrids(jsonData) {
        const importData = JSON.parse(jsonData);
        Object.entries(importData).forEach(([id, gridData]) => {
            const gridObject = JSON.parse(gridData);
            const grid = this.createGrid(id, gridObject.rowCount, gridObject.colCount, gridObject.width, gridObject.height);
            IOManager.getInstance().importFromJson(grid, gridData);
        });
    }

    updateAllGridsOutput() {
        this.grids.forEach(grid => grid.updateGridOutput());
    }

    drawAllGrids() {
        this.grids.forEach(grid => grid.draw());
    }




    // clearGridControlsUI() {
    //     document.getElementById('gridWidth').value = '';
    //     document.getElementById('gridHeight').value = '';
    //     document.getElementById('rowInput').value = '';
    //     document.getElementById('colInput').value = '';
    //     document.getElementById('cellWidth').value = '';
    //     document.getElementById('cellHeight').value = '';
    //     document.getElementById('showGridLines').checked = false;
    //     document.getElementById('gridLineOpacity').value = '1';
    //     document.getElementById('isSquareCell').checked = true;
    // }    

    // updateGridControlsUI(grid) {
    //     if (!grid) return;
    //     document.getElementById('gridWidth').value = grid.width;
    //     document.getElementById('gridHeight').value = grid.height;
    //     document.getElementById('rowInput').value = grid.rowCount;
    //     document.getElementById('colInput').value = grid.colCount;
    //     document.getElementById('cellWidth').value = grid.cellWidth.toFixed(2);
    //     document.getElementById('cellHeight').value = grid.cellHeight.toFixed(2);
    //     document.getElementById('showGridLines').checked = grid.onGridLine;
    //     document.getElementById('gridLineOpacity').value = parseFloat(grid.gridLineColor.split(',')[3]);
    //     document.getElementById('isSquareCell').checked = grid.isSquareCell;
    // }


    static updateDOM(grid){
        GridManager.updateGridSizeInputs(grid);
        GridManager.updateGridSelector();
    }
    
    static updateGridSizeInputs(grid) {
        document.getElementById('rowInput').value = grid.rowCount;
        document.getElementById('colInput').value = grid.colCount;
        document.getElementById('gridWidth').value = grid.width.toFixed(0);
        document.getElementById('gridHeight').value = grid.height.toFixed(0);
        document.getElementById('cellWidth').value = (grid.width / grid.colCount).toFixed(2);
        document.getElementById('cellHeight').value = (grid.height / grid.rowCount).toFixed(2);
    }    

    static updateGridSelector() {
        const gridSelector = document.getElementById('gridSelector')
        gridSelector.innerHTML = '';
        
        // GridManagerからすべてのグリッドIDを取得
        const gridManager = GridManager.getInstance();
        const gridIds = gridManager.getAllGridIds();

        // グリッドの選択肢を生成
        gridIds.forEach(id => {
            const option = document.createElement('option');
            option.value = id;
            option.textContent = `Grid ${id}`;
            gridSelector.appendChild(option);
        });

        // 現在のグリッドを選択状態にする
        const currentGridId = gridManager.getCurrentGrid().id;
        gridSelector.value = currentGridId;
    }


}