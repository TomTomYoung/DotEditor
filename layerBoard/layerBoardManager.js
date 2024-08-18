class LayerBoardManager {
    constructor() {
        if (LayerBoardManager.instance) {
            return LayerBoardManager.instance;
        }
        LayerBoardManager.instance = this;
        this.layerBoards = new Map();
        this.windows = new Map(); // グリッドIDとウィンドウのマッピングを保持
        this.currentLayerBoardId = null;
    }

    static getInstance() {
        if (!LayerBoardManager.instance) {
            LayerBoardManager.instance = new LayerBoardManager();
        }
        return LayerBoardManager.instance;
    }

    get layerBoardFactory(){
        return new LayerBoardFactory(this);
    }

    createLayerBoard(type, ...args) {
        const layerBoard = this.newBoard(type, ...args);
        this.layerBoards.set(layerBoard.id, layerBoard);
        if (!this.currentLayerBoardId) {
            this.currentLayerBoardId = layerBoard.id;
        }
        return layerBoard;
    }

    newBoard(type, ...args) {
        switch (type) {
            case 'grid':
                return new GridLayerBoard(...args);
            case 'palette':
                return new PaletteLayerBoard(...args);
            case 'animation':
                return new AnimationLayerBoard(...args);
            case 'raster':
                return new RasterLayerBoard(...args);
            case 'vector':
                return new VectorLayerBoard(...args);
            case '3d':
                return new ThreeDLayerBoard(...args);
            default:
                throw new Error('Unknown LayerBoard type');
        }
    }

    createLayerBoardWithWindow(type, x, y, ...args) {
        const layerBoard = this.createLayerBoard(type, ...args);
        InputManager.getInstance().addTargetElement(layerBoard.canvas.id, layerBoard.canvas, type);
        // layerBoard.updateOutput();
        LayerBoard.updateDOM(layerBoard);
        const window = GUIManager.getInstance().createWindowForElement(layerBoard.canvasContainer, `${type.charAt(0).toUpperCase() + type.slice(1)} Controls`, x, y, layerBoard.canvas.width, layerBoard.canvas.height);
        
        layerBoard.canvas.addEventListener('mousedown', () => this.setCurrentLayerBoard(layerBoard.id));
        window.element.addEventListener('mousedown', () => this.setCurrentLayerBoard(layerBoard.id));
        this.windows.set(layerBoard.id, window);
        return { layerBoard, window };
    }

    destroyLayerBoardAndWindow(id) {
        const layerBoard = this.getLayerBoard(id);
        const window = this.windows.get(id);

        if (!layerBoard) {
            console.warn(`LayerBoard with id ${id} does not exist.`);
            return false;
        }

        layerBoard.destroy();

        if (window) {
            const guiManager = GUIManager.getInstance();
            guiManager.removeWindow(id);
            this.windows.delete(id);
        }

        this.layerBoards.delete(id);

        if (this.currentLayerBoardId === id) {
            const remainingLayerBoards = Array.from(this.layerBoards.keys());
            if (remainingLayerBoards.length > 0) {
                this.setCurrentLayerBoard(remainingLayerBoards[0]);
            } else {
                this.currentLayerBoardId = null;
            }
        }

        return true;
    }

    getLayerBoard(id) {
        return this.layerBoards.get(id);
    }

    getCurrentLayerBoard() {
        return this.layerBoards.get(this.currentLayerBoardId);
    }

    setCurrentLayerBoard(id) {
        if (!this.layerBoards.has(id)) {
            console.warn(`LayerBoard with id ${id} does not exist.`);
            return false;
        }
        this.currentLayerBoardId = id;
        return true;
    }

    getAllLayerBoardIds() {
        return Array.from(this.layerBoards.keys());
    }

    updateAllLayerBoardsOutput() {
        this.layerBoards.forEach(layerBoard => LayerBoard.updateDOM(layerBoard));
    }

    drawAllLayerBoards() {
        this.layerBoards.forEach(layerBoard => layerBoard.draw());
    }



    // createGrid(canvasWidth, canvasHeight, rowCount, colCount, id) {
    //     const grid = this.createLayerBoard('grid', canvasWidth, canvasHeight, rowCount, colCount, id);
    //     return grid;
    // }

    // createGridWithWindow(x, y, canvasWidth, canvasHeight, rowCount, colCount, id) {
    //     const { layerBoard: grid, window } = this.createLayerBoardWithWindow('grid', x, y, canvasWidth, canvasHeight, rowCount, colCount, id);
        
    //     // グリッド特有の追加処理があればここで行う
    //     grid.updateGridOutput();

    //     return { grid, window };
    // }

    // createGrid(rowCount, colCount, canvasWidth, canvasHeight, id) {                
    //     const grid = new GridLayerBoard(canvasWidth, canvasHeight, rowCount, colCount, id);
    //     // grid.canvasContainer.id = 'canvasContainer_'+grid.id;
    //     // grid.canvas.id = 'canvas_'+grid.id;

    //     this.grids.set(grid.id, grid);
    //     if (!this.currentLayerBoardId) {
    //         this.currentLayerBoardId = grid.id;
    //     }
    //     return grid;
    // }

    // createGridWithWindow(x, y, canvasWidth, canvasHeight, rowCount, colCount, id) {        
    //     const grid = this.createGrid(rowCount, colCount, canvasWidth, canvasHeight, id);
    //     InputManager.getInstance().addTargetElement(grid.canvas.id, grid.canvas, 'grid');
    //     grid.updateGridOutput();
    //     const window = GUIManager.getInstance().createWindowForElement(grid.canvasContainer, 'Grid Controls', x, y, canvasWidth, canvasHeight);
        
    //     // グリッドのキャンバスにイベントリスナーを追加
    //     grid.canvas.addEventListener('mousedown', () => this.setCurrentGrid(grid.id));
    //     // ウィンドウ要素にイベントリスナーを追加
    //     window.element.addEventListener('mousedown', () => this.setCurrentGrid(grid.id));
    //     this.windows.set(id, window); // ウィンドウをマッピングに追加
    //     return {grid, window};
    // }     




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

        // LayerBoradManagerからグリッドを削除
        this.removeGrid(id);

        // 現在のグリッドが削除された場合、別のグリッドを現在のグリッドとして設定
        if (this.currentLayerBoardId === id) {
            const remainingGrids = Array.from(this.layerBoards.keys());
            if (remainingGrids.length > 0) {
                this.setCurrentGrid(remainingGrids[0]);
            } else {
                this.currentLayerBoardId = null;
            }
        }

        console.log(`Grid and Window ${id} have been destroyed and removed from LayerBoardManager.`);
        return true;
    }

    removeGrid(id) {
        if (!this.layerBoards.has(id)) {
            console.warn(`Grid with id ${id} does not exist.`);
            return false;
        }
        this.layerBoards.delete(id);
        if (this.currentLayerBoardId === id) {
            this.currentLayerBoardId = this.layerBoards.size > 0 ? this.layerBoards.keys().next().value : null;
        }
        return true;
    }

    getGrid(id) {
        return this.layerBoards.get(id);
    }

    get currentGrid(){
        return this.layerBoards.get(this.currentLayerBoardId);
    }

    getCurrentGrid() {
        return this.layerBoards.get(this.currentLayerBoardId);
    }

    setCurrentGrid(id) {
        if (!this.layerBoards.has(id)) {
            console.warn(`Grid with id ${id} does not exist.`);
            return false;
        }
        this.currentLayerBoardId = id;
        return true;
    }

    getAllGridIds() {
        return Array.from(this.layerBoards.keys());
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
        const targetGrid = this.layerBoardFactory.createGrid(targetId, sourceGrid.rowCount, sourceGrid.colCount, sourceGrid.width, sourceGrid.height);
        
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
        this.layerBoards.forEach(grid => action(grid));
    }

    exportAllGrids() {
        const exportData = {};
        this.layerBoards.forEach((grid, id) => {
            exportData[id] = IOManager.getInstance().exportAsJson(grid);
        });
        return JSON.stringify(exportData);
    }

    importAllGrids(jsonData) {
        const importData = JSON.parse(jsonData);
        Object.entries(importData).forEach(([id, gridData]) => {
            const gridObject = JSON.parse(gridData);
            const grid = this.layerBoardFactory.createGrid(id, gridObject.rowCount, gridObject.colCount, gridObject.width, gridObject.height);
            IOManager.getInstance().importFromJson(grid, gridData);
        });
    }

    updateAllGridsOutput() {
        this.layerBoards.forEach(gridBoard => GridLayerBoard.updateDOM(gridBoard));
    }

    drawAllGrids() {
        this.layerBoards.forEach(gridBoard => gridBoard.draw());
    }






    static updateDOM(grid){
        LayerBoardManager.updateGridSizeInputs(grid);
        LayerBoardManager.updateGridSelector();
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
        
        // LayerBoardridManager = LayerBoardManager.getInstance();
        const gridIds = layerBoardManager.getAllGridIds();

        // グリッドの選択肢を生成
        gridIds.forEach(id => {
            const option = document.createElement('option');
            option.value = id;
            option.textContent = `Grid ${id}`;
            gridSelector.appendChild(option);
        });

        // 現在のグリッドを選択状態にする
        const currentGridId = layerBoardManager.getCurrentGrid().id;
        gridSelector.value = currentGridId;
    }


}