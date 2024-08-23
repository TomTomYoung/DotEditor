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
            case 'text':
                return new TextLayerBoard(...args);                
            default:
                throw new Error('Unknown LayerBoard type');
        }
    }

    // createLayerBoardWithWindow(type, x, y, ...args) {
    //     const newLayerBoard = this.createLayerBoard(type, ...args);
    //     InputManager.getInstance().addTargetElement(newLayerBoard.canvas.id, newLayerBoard.canvas, type);
    //     // layerBoard.updateOutput();
    //     LayerBoard.updateDOM(newLayerBoard);
    //     const window = GUIManager.getInstance().createWindowForElement(newLayerBoard.canvasContainer, `${type.charAt(0).toUpperCase() + type.slice(1)} Controls`, x, y, newLayerBoard.canvas.width, newLayerBoard.canvas.height);
        
    //     newLayerBoard.canvas.addEventListener('mousedown', () => this.setCurrentLayerBoard(newLayerBoard.id));
    //     window.element.addEventListener('mousedown', () => this.setCurrentLayerBoard(newLayerBoard.id));
    //     this.windows.set(newLayerBoard.id, window);
    //     return { layerBoard: newLayerBoard, window };
    // }

    //currentの切り替えをしたら以降のイベントを
    //toolのmousedownまで到達させないようにする
    //本来ならdownざまにcurrent切り替わってtoolのmousedownにいってくれればいいが
    //リスナの実行順は保証されていないため、一回たたっきる。
    createLayerBoardWithWindow(type, x, y, ...args) {
        const newLayerBoard = this.createLayerBoard(type, ...args);
        InputManager.getInstance().addTargetElement(newLayerBoard.canvas.id, newLayerBoard.canvas, type);        
        LayerBoard.updateDOM(newLayerBoard);
        const window = GUIManager.getInstance().createWindowForElement(newLayerBoard.canvasContainer, `${type.charAt(0).toUpperCase() + type.slice(1)} Controls`, x, y, newLayerBoard.canvas.width, newLayerBoard.canvas.height);
        
        // Define the handler to set the current layer board and stop propagation
        const setCurrentLayerBoardHandler = (event) => {
            if(newLayerBoard!==this.getCurrentLayerBoard()){
                console.log('propagation');
                event.stopPropagation();  // Stop the event from propagating further
                this.setCurrentLayerBoard(newLayerBoard.id);
            }
        };
    
        newLayerBoard.canvas.addEventListener('mousedown', setCurrentLayerBoardHandler);
        window.element.addEventListener('mousedown', setCurrentLayerBoardHandler);
    
        this.windows.set(newLayerBoard.id, window);
        return { layerBoard: newLayerBoard, window };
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



    destroyLayerBoardAndWindow(id) {
        const layerBoard = this.getLayerBoard(id);
        const window = this.windows.get(id);

        if (!layerBoard) {
            console.warn(`LayerBoard with id ${id} does not exist.`);
            return false;
        }

        // グリッドの破棄
        layerBoard.destroy();

        // ウィンドウの破棄
        if (window) {
            const guiManager = GUIManager.getInstance();
            guiManager.removeWindow(id);
            this.windows.delete(id);
        }

        // LayerBoradManagerからグリッドを削除
        this.removeLayerBoard(id);

        // 現在のグリッドが削除された場合、別のグリッドを現在のグリッドとして設定
        if (this.currentLayerBoardId === id) {
            const remainingGrids = Array.from(this.layerBoards.keys());
            if (remainingGrids.length > 0) {
                this.setCurrentLayerBoard(remainingGrids[0]);
            } else {
                this.currentLayerBoardId = null;
            }
        }

        console.log(`LayerBoard and Window ${id} have been destroyed and removed from LayerBoardManager.`);
        return true;
    }

    removeLayerBoard(id) {
        if (!this.layerBoards.has(id)) {
            console.warn(`LayerBoard with id ${id} does not exist.`);
            return false;
        }
        this.layerBoards.delete(id);
        if (this.currentLayerBoardId === id) {
            this.currentLayerBoardId = this.layerBoards.size > 0 ? this.layerBoards.keys().next().value : null;
        }
        return true;
    }

    getLayerBoard(id) {
        return this.layerBoards.get(id);
    }

    get currentLayerBoard(){
        return this.layerBoards.get(this.currentLayerBoardId);
    }

    getCurrentLayerBoard() {
        return this.layerBoards.get(this.currentLayerBoardId);
    }

    setCurrentLayerBoard(id) {
        if (!this.layerBoards.has(id)) {
            console.warn(`Grid with id ${id} does not exist.`);
            return false;
        }
        this.currentLayerBoardId = id;
        return true;
    }

    getAllLayerBoardIds() {
        return Array.from(this.layerBoards.keys());
    }

    // resizeLayerBoard(id, newWidth, newHeight, newRowCount, newColCount) {
    //     const layerBoard = this.getLayerBoard(id);
    //     if (!layerBoard) {
    //         console.warn(`LayerBoard with id ${id} does not exist.`);
    //         return false;
    //     }

    //     if(layerBoard instanceof GridLayerBoard){
    //         layerBoard.resize(newWidth, newHeight, newRowCount, newColCount);
    //     } else {
    //         layerBoard.resize(newWidth, newHeight);
    //     }
    //     return true;
    // }

    resizeLayerBoard(id, ...args) {
        const layerBoard = this.getLayerBoard(id);
        if (!layerBoard) {
            console.warn(`LayerBoard with id ${id} does not exist.`);
            return false;
        }
    
        if (layerBoard instanceof GridLayerBoard) {
            if (args.length === 4) {
                // 引数が4つの場合 (newWidth, newHeight, newRowCount, newColCount)
                const [newWidth, newHeight, newRowCount, newColCount] = args;
                layerBoard.resize(newWidth, newHeight, newRowCount, newColCount);
            } else if (args.length === 2) {
                // 引数が2つの場合 (newWidth, newHeight)
                const [newWidth, newHeight] = args;
                layerBoard.resize(newWidth, newHeight);
            } else {
                console.warn(`Invalid number of arguments provided.`);
                return false;
            }
        } else {
            if (args.length === 2) {
                const [newWidth, newHeight] = args;
                layerBoard.resize(newWidth, newHeight);
            } else {
                console.warn(`Invalid number of arguments provided for non-GridLayerBoard.`);
                return false;
            }
        }
        return true;
    }    

    clearLayerBoard(id) {
        const layerBoard = this.getLayerBoard(id);
        if (!layerBoard) {
            console.warn(`LayerBoard with id ${id} does not exist.`);
            return false;
        }
        layerBoard.layerManager.clearLayers();
        layerBoard.draw();
        return true;
    }



    //<<これは明確に未完成>>
    copyLayerBoard(sourceId, targetId) {
        const sourceLayerBoard = this.getLayerBoard(sourceId);
        if (!sourceLayerBoard) {
            console.warn(`Source LayerBoard with id ${sourceId} does not exist.`);
            return false;
        }
        const targetLayerBoard = this.layerBoardFactory.createGrid(targetId, sourceLayerBoard.rowCount, sourceLayerBoard.colCount, sourceLayerBoard.width, sourceLayerBoard.height);
        
        // Copy layers
        sourceLayerBoard.layers.forEach(layer => {
            const newLayer = targetLayerBoard.layerManager.createGridDataLayer(layer.cells.length, layer.cells[0].length, layer.name);
            newLayer.cells = JSON.parse(JSON.stringify(layer.cells));
            newLayer.blendMode = layer.blendMode;
            newLayer.visible = layer.visible;
            newLayer.opacity = layer.opacity;
        });

        // Copy other properties
        targetLayerBoard.onGridLine = sourceLayerBoard.onGridLine;
        targetLayerBoard.gridLineColor = sourceLayerBoard.gridLineColor;
        targetLayerBoard.gridLineWidth = sourceLayerBoard.gridLineWidth;
        targetLayerBoard.isSquareCell = sourceLayerBoard.isSquareCell;

        targetLayerBoard.draw();
        return true;
    }

    mergeGrids(sourceId, targetId) {
        const sourceGrid = this.getLayerBoard(sourceId);
        const targetGrid = this.getLayerBoard(targetId);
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
            const newLayer = targetGrid.layerManager.createGridDataLayer(layer.cells.length, layer.cells[0].length, `${layer.name} (from ${sourceId})`);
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






    static updateDOM(layerBoard){

        if(layerBoard instanceof GridLayerBoard){
            GridLayerBoard.updateDOM(layerBoard);
        }
    }
    



}