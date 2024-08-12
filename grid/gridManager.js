class GridManager {
    constructor() {
        if (GridManager.instance) {
            return GridManager.instance;
        }
        GridManager.instance = this;
        this.grids = new Map();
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
        grid.canvasContainer.id = id;

        this.grids.set(grid.id, grid);
        if (!this.currentGridId) {
            this.currentGridId = grid.id;
        }
        return grid;
    }

    createGridWithWindow(x, y, canvasWidth, canvasHeight, rowCount, colCount, id) {        
        const grid = this.createGrid(rowCount, colCount, canvasWidth, canvasHeight, id);
        grid.updateGridOutput();
        const guiManager = new GUIManager();
        const window = guiManager.createWindowForElementById(grid.canvasContainer, 'Grid Controls', x, y, canvasWidth, canvasHeight);
        return {grid, window};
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
        sourceGrid.layerManager.layers.forEach(layer => {
            const newLayer = targetGrid.layerManager.createLayer(layer.cells.length, layer.cells[0].length, layer.name);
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
        sourceGrid.layerManager.layers.forEach(layer => {
            const newLayer = targetGrid.layerManager.createLayer(layer.cells.length, layer.cells[0].length, `${layer.name} (from ${sourceId})`);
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
            exportData[id] = grid.ioManager.exportAsJson();
        });
        return JSON.stringify(exportData);
    }

    importAllGrids(jsonData) {
        const importData = JSON.parse(jsonData);
        Object.entries(importData).forEach(([id, gridData]) => {
            const gridObject = JSON.parse(gridData);
            const grid = this.createGrid(id, gridObject.rowCount, gridObject.colCount, gridObject.width, gridObject.height);
            grid.ioManager.importFromJson(gridData);
        });
    }

    updateAllGridsOutput() {
        this.grids.forEach(grid => grid.updateGridOutput());
    }

    drawAllGrids() {
        this.grids.forEach(grid => grid.draw());
    }
}