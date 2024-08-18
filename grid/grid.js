





class LayerBoard {

    constructor(canvasWidth, canvasHeight, id){

        this.id = id || `layerBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        //#region CanvasおよびDOMをもつ

        this.canvas = document.createElement('canvas');
        this.canvas.width = canvasWidth;
        this.canvas.height = canvasHeight;
        this.canvas.id = 'canvas_'+this.id;
        this.ctx = this.canvas.getContext("2d");

        this.canvasContainer = document.createElement('div');
        this.canvasContainer.style.width = '400px'; // 幅を指定
        this.canvasContainer.style.height = '400px'; // 高さを指定
        this.canvasContainer.appendChild(this.canvas);
        this.canvasContainer.id = 'canvasContainer_'+this.id;

        this.canvas.addEventListener('contextmenu', (e) => this.handleContextMenu(e));

        //#endregion DOM



    }

}



class Grid extends LayerBoard{

    static indexCount = 0;
    
    constructor(rowCount, colCount, canvasWidth, canvasHeight, id) {
        super(canvasWidth, canvasHeight, id);

        this.indexId = `grid${Grid.indexCount}`;  
        Grid.indexCount++;

        //this.id = id || `grid_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.id = 'grid_' + this.id;

        //transformとかで使う
        this.identifier = 'grid';

        //#region Manager

        this.toolManager = ToolManager.getInstance();

        this.layerManager = LayerManager.getInstance();




        //(Grid, Cnavas), LayerManager>>LayerGroup>>Layer

        //Grid単位
        this.viewManager = new ViewManager();        
        this.viewManager.updateViewportInfo(this);
        //this.viewManager.updateViewportInfoById();

        //Layer単位
        this.transformManager = new TransformManager();        
        this.selectionManager = new SelectionManager();
        //this.copiedSelection = null;
        this.ioManager = new IOManager();   

        //#endregion Manager
        
        //#region CanvasおよびDOMをもつ

        // this.canvas = document.createElement('canvas');
        // this.canvas.width = canvasWidth;
        // this.canvas.height = canvasHeight;
        // this.canvas.id = 'canvas_'+this.id;
        // this.ctx = this.canvas.getContext("2d");

        // this.canvasContainer = document.createElement('div');
        // this.canvasContainer.style.width = '400px'; // 幅を指定
        // this.canvasContainer.style.height = '400px'; // 高さを指定
        // this.canvasContainer.appendChild(this.canvas);
        // this.canvasContainer.id = 'canvasContainer_'+this.id;

        // this.canvas.addEventListener('contextmenu', (e) => this.handleContextMenu(e));

        //#endregion DOM


        this.rowCount = rowCount;
        this.colCount = colCount;
        this._cellWidth = canvasWidth / this.colCount;
        this._cellHeight = canvasHeight / this.rowCount;
        
        this.cellInitColor = new Color(255, 255, 255, 0);

        this.onGridLine = true;
        this.gridLineColor = '#000000';
        this.gridLineWidth = 1;
        this.isSquareCell = true;

        this.dirtyRegion = new Set();

        this.history = [];
        this.historyIndex = -1;

        
        //this.layerManager = new LayerManager(this);
        this.layerManager.createGridLayer(this, rowCount, colCount, "Background");
        this.layerManager.updateLayerList(this);
        this.surfaceLayer = new GridLayer(rowCount, colCount, this.width, this.height, "Surface Layer");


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
        //this.selectionManager = null;
        this.surfaceLayer = null;
        //this.ioManager = null;

        console.log(`Grid ${this.id} has been destroyed.`);
    }    

    //Img入力
    applyColorsFromImg(extractedColors, sourceImgWidth, sourceImgHeight, layerId = null) {
        const targetLayer = layerId !== null ? this.layerManager.findLayer(this, layerId) : this.layerManager.getCurrentLayer(this);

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

        this.draw(); // グリッドを再描画
    }

    //#region get/set

    get width() { return this.canvas.width; }
    get height() { return this.canvas.height; }

    get lowerEdge() {
        const cw = this.width / this.colCount;
        const ch = this.height / this.rowCount;
        return Math.min(cw, ch);
    }

    get cellWidth() {
        return this.isSquareCell ? this.lowerEdge : this._cellWidth;
    }

    get cellHeight() {
        return this.isSquareCell ? this.lowerEdge : this._cellHeight;
    }

    get gridWidth() { return this.cellWidth * this.colCount; }
    get gridHeight() { return this.cellHeight * this.rowCount; }

    //#endregion get/set

    // getGridIndex(x, y) {
    //     const col = Math.floor(x / this.cellWidth);
    //     const row = Math.floor(y / this.cellHeight);
    //     return { row, col };
    // }

    deleteSelection() {

        const selection = this.selectionManager.getSelection(this);
        if (!selection) return;
        selection.forEach(cellKey => {
            const [row, col] = cellKey.split(',').map(Number);
            this.setColorAtIndex(row, col, new Color(255, 255, 255, 0));
        });
        this.draw();
    }

    get layers(){
        return this.layerManager.getLayers(this);
    }

    get currentLayer(){
        return this.getCurrentLayer();
    }

    get currentLayerId(){
        return this.currentLayer.id;
    }

    getCurrentLayer(){
        return this.layerManager.getCurrentLayer(this);
    }


    //#region add / insert/ remove

    addLayer(name = "") {
        const { newLayer, newLayerId } = this.layerManager.createGridLayer(this, this.rowCount, this.colCount, name);
        this.draw();
        this.layerManager.updateLayerList(this);
        return { newLayer, newLayerId };
    }

    insertLayer(index, name = "") {
        const { newLayer, newLayerId } = this.layerManager.createGridLayerAt(this, index, this.rowCount, this.colCount, name);
        this.draw();
        return { newLayer, newLayerId };
    }

    removeLayer(layerId) {
        this.layerManager.removeLayer(this, layerId);
        this.draw();
    }

    addLayerGroup(name = "") {
        const { newGroup, newGroupId } = this.layerManager.createLayerGroup(this, name);
        this.draw();
        this.layerManager.updateLayerList(this);
        return { newGroup, newGroupId };
    }

    insertLayerGroup(index, name = "") {
        const { newGroup, newGroupId } = this.layerManager.createLayerGroupAt(this, index, name);
        this.draw();
        this.layerManager.updateLayerList(this);
        return { newGroup, newGroupId };
    }

    removeLayerGroup(groupId) {
        this.layerManager.removeLayer(this, groupId);
        this.draw();
        this.layerManager.updateLayerList(this);
    }    

    //#endregion add / insert/ remove

    getLayer(layerId) {
        return this.layerManager.findLayer(this, layerId);
    }

    setCurrentLayer(layerId) {
        this.layerManager.setCurrentLayer(this, this.layerManager.findLayer(this, layerId), layerId);
    }

    moveLayerUp(layerId) {
        this.layerManager.moveLayerUp(this, layerId);
        this.draw();
    }

    moveLayerDown(layerId) {
        this.layerManager.moveLayerDown(this, layerId);
        this.draw();
    }

    toggleLayerVisibility(layerId) {
        this.layerManager.toggleLayerVisibility(this, layerId);
        this.draw();
    }

    renameLayer(layerId, newName) {
        this.layerManager.renameLayer(this, layerId, newName);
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
        this.updateGridOutput();
    }

    redo() {
        if (this.historyIndex >= this.history.length - 1) return;
        this.historyIndex++;
        const action = this.history[this.historyIndex];
        this.applyAction(action);
        this.draw();
        this.updateGridOutput();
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
        if (this.selectionManager.getSelection(this).size > 0 && !this.selectionManager.isSelected(this, row, col)) return false;
        
        const action = {
            type: 'setColor',            
            layerId: this.layerManager.getCurrentLayerId(this),
            row, col,
            oldColor: this.layerManager.getCurrentLayer(this).cells[row][col],
            newColor: color
        };
        this.addToHistory(action);
        this.applyAction(action);
        this.updateGridOutput();
        this.draw();

        return true;
    }

    getColorAtIndex(row, col) {
        if (!this.isValidIndex(row, col)) return null;
        return this.layerManager.getCurrentLayer(this).cells[row][col];
    }

    clear() {
        this.ctx.fillStyle = `rgba(${this.cellInitColor.r},${this.cellInitColor.g},${this.cellInitColor.b},${this.cellInitColor.a / 255})`;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }    

    drawLayers(){
        this.layerManager.drawLayers(this, this.ctx);
    }

    // drawCell(row, col, color) {
    //     this.ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
    //     this.ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
    // }

    drawGridLine(sx, sy, ex, ey) {
        this.ctx.strokeStyle = this.gridLineColor;
        this.ctx.lineWidth = this.gridLineWidth;
        this.ctx.beginPath();
        this.ctx.moveTo(sx, sy);
        this.ctx.lineTo(ex, ey);
        this.ctx.stroke();
    }

    drawGridLines() {
        const we = this.colCount * this.cellWidth;
        const he = this.rowCount * this.cellHeight;

        for (let row = 0; row <= this.rowCount; row++) {
            this.drawGridLine(0, row * this.cellHeight, we, row * this.cellHeight);
        }
        for (let col = 0; col <= this.colCount; col++) {
            this.drawGridLine(col * this.cellWidth, 0, col * this.cellWidth, he);
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.viewManager.applyTransform(this, this.ctx);

        this.drawLayers();

        if (this.onGridLine) {
            this.drawGridLines();
        }
        

        // Surface layer drawing
        //this.surfaceLayer.draw(this.ctx, this);

        // for (let row = 0; row < this.rowCount; row++) {
        //     for (let col = 0; col < this.colCount; col++) {
        //         const color = this.surfaceLayer.cells[row][col];
        //         if (color.a > 0) {
        //             this.drawCell(row, col, color);
        //         }
        //     }
        // }

        this.viewManager.restoreTransform(this.ctx);
    }

    //#endregion draw

    setSurfaceAtIndex(row, col, color) {
        row = Math.floor(row);
        col = Math.floor(col);
    
        if (!this.isValidIndex(row, col)) return false; 
        this.surfaceLayer.cells[row][col] = color;
        return true;
    }    

    drawSelectionOverlay() {
        this.surfaceLayer.cells = Array(this.rowCount).fill().map(() => Array(this.colCount).fill(new Color(255, 255, 255, 0)));

        this.selectionManager.getSelection(this).selection.forEach(cellKey => {
            const [row, col] = cellKey.split(',').map(Number);
            this.surfaceLayer.cells[row][col] = new Color(0, 0, 0, 128);
        });

        this.draw();
    }       

    //Surface系はdrawしない
    clearSurface(){
        this.surfaceLayer.clear();
        //this.draw();
    }

    handleContextMenu(e) {
        e.preventDefault();
        return false;
    }

    resize(newRowCount, newColCount, newWidth, newHeight) {        
        const oldLayers = this.layers;
        const oldRowCount = this.rowCount;
        const oldColCount = this.colCount;

        this.rowCount = newRowCount;
        this.colCount = newColCount;
        this.canvas.width = newWidth;
        this.canvas.height = newHeight;
        this._cellWidth = newWidth / newColCount;
        this._cellHeight = newHeight / newRowCount;

        // surfaceLayerのリサイズ
        const newSurfaceLayer = new GridLayer(newRowCount, newColCount, this.width, this.height, "Surface Layer");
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
            const {newLayer, newLayerId} = this.layerManager.createGridLayer(this, newRowCount, newColCount, oldLayer.name);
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
        this.updateGridOutput();
    }

    updateGridOutput() {
        const jsonOutput = this.ioManager.exportAsJson(this);
        const hexOutput = this.ioManager.exportAsHexArray(this);
        document.getElementById('jsonOutput').value = jsonOutput;
        document.getElementById('hexOutput').value = hexOutput;
    }

    appendTo(container) {
        container.appendChild(this.canvas);
    }
}//Grid


function handleTargetChange(e) {
    const gridManager = GridManager.getInstance();
    GridManager.updateDOM(gridManager.getCurrentGrid());
    updateCommonControlsUI();
}

function handleNewGrid() {

    const canvasWidth = parseInt(document.getElementById('newGridCanvasWidth').value, 10);
    const canvasHeight = parseInt(document.getElementById('newGridCanvasHeight').value, 10);
    const rowCount = parseInt(document.getElementById('newGridRowCount').value, 10);
    const colCount = parseInt(document.getElementById('newGridColCount').value, 10);

    if (isNaN(canvasWidth) || isNaN(canvasHeight) || isNaN(rowCount) || isNaN(colCount)) {
        alert('Please enter valid numbers for all fields.');
        return;
    }

    const gridManager = GridManager.getInstance();
    const {grid: newGrid, window: newWindow} = gridManager.createGridWithWindow(0, 0, canvasWidth, canvasHeight, rowCount, colCount);
    newGrid.draw();
    GridManager.updateDOM(newGrid);
}

// function handleDeleteGrid() {
//     const gridManager = GridManager.getInstance();
//     const currentGridId = gridManager.getCurrentGrid().id;
//     if (currentGridId && confirm('Are you sure you want to delete this grid?')) {
//         gridManager.removeGrid(currentGridId);
//         if (gridManager.getAllGridIds().length > 0) {
//             const newCurrentGridId = gridManager.getAllGridIds()[0];
//             gridManager.setCurrentGrid(newCurrentGridId);
//             GridManager.updateDOM(gridManager.getCurrentGrid());
//         } else {
//             GridManager.updateDOM(gridManager.getCurrentGrid());
//         }
//     }
// }

function handleDeleteGrid() {
    const gridManager = GridManager.getInstance();
    const currentGrid = gridManager.getCurrentGrid();
    
    if (!currentGrid) {
        console.warn('No current grid to delete.');
        return;
    }

    const currentGridId = currentGrid.id;

    if (confirm('Are you sure you want to delete this grid?')) {
        // グリッドとそのウィンドウを破棄
        gridManager.destroyGridAndWindow(currentGridId);

        const remainingGridIds = gridManager.getAllGridIds();
        if (remainingGridIds.length > 0) {
            // 残りのグリッドの中から新しい現在のグリッドを設定
            const newCurrentGridId = remainingGridIds[0];
            gridManager.setCurrentGrid(newCurrentGridId);
            //updateDOMForGrid(gridManager.getCurrentGrid());
        } else {
            // グリッドが残っていない場合、UIをクリア
            //clearGridUI();
        }

        // グリッド一覧の更新など、必要に応じて追加の UI 更新を行う
        //updateGridList();
        GridManager.updateDOM(gridManager.getCurrentGrid());
    }
}

function handleUpdateGridCountSize() {
    const newRows = parseInt(document.getElementById('rowInput').value);
    const newCols = parseInt(document.getElementById('colInput').value);

    if (newRows > 0 && newCols > 0) {
        const currentGrid = GridManager.getInstance().getCurrentGrid();
        currentGrid.resize(newRows, newCols, currentGrid.width, currentGrid.height);
    } else {
        alert("Invalid grid size. Please enter positive numbers.");
    }
}

function handleUpdateGridSize() {
    const currentGrid = GridManager.getInstance().getCurrentGrid();

    let newWidth = parseInt(document.getElementById('gridWidth').value);
    let newHeight = parseInt(document.getElementById('gridHeight').value);
    const rowCount = currentGrid.rowCount;
    const colCount = currentGrid.colCount;

    let cellWidth, cellHeight;

    if (currentGrid.isSquareCell) {
        // 正方形のセルを維持
        const cellSize = Math.min(newWidth / colCount, newHeight / rowCount);
        cellWidth = cellHeight = cellSize;
        newWidth = cellSize * colCount;
        newHeight = cellSize * rowCount;
    } else {
        cellWidth = newWidth / colCount;
        cellHeight = newHeight / rowCount;
    }

    currentGrid.resize(rowCount, colCount, newWidth, newHeight);

    // 更新された値を入力フィールドに反映
    updateGridSizeInputs(currentGrid);
}

function handleUpdateCellSize() {
    const currentGrid = GridManager.getInstance().getCurrentGrid();

    let cellWidth = parseFloat(document.getElementById('cellWidth').value);
    let cellHeight = parseFloat(document.getElementById('cellHeight').value);
    const rowCount = currentGrid.rowCount;
    const colCount = currentGrid.colCount;

    if (currentGrid.isSquareCell) {
        // セルを正方形に保つ
        const cellSize = Math.min(cellWidth, cellHeight);
        cellWidth = cellHeight = cellSize;
    }

    const width = cellWidth * colCount;
    const height = cellHeight * rowCount;

    currentGrid.resize(rowCount, colCount, width, height);

    // 更新された値を入力フィールドに反映
    updateGridSizeInputs(currentGrid);
}

function toggleGridLines() {
    const currentGrid = GridManager.getInstance().getCurrentGrid();
    const showGridLines = document.getElementById('showGridLines').checked;

    currentGrid.onGridLine = showGridLines;
    currentGrid.draw();
}

function updateGridLineOpacity() {
    const currentGrid = GridManager.getInstance().getCurrentGrid();
    const opacity = parseFloat(document.getElementById('gridLineOpacity').value);

    currentGrid.lineColor = `rgba(0, 0, 0, ${opacity})`;
    currentGrid.draw();
}

function handleAddRowCol() {
    const count = parseInt(document.getElementById('addCount').value) || 1;
    const addTop = document.getElementById('addTop').checked;
    const addBottom = document.getElementById('addBottom').checked;
    const addLeft = document.getElementById('addLeft').checked;
    const addRight = document.getElementById('addRight').checked;

    const currentGrid = GridManager.getInstance().getCurrentGrid();

    let newRowCount = currentGrid.rowCount;
    let newColCount = currentGrid.colCount;

    if (addTop || addBottom) newRowCount += count;
    if (addLeft || addRight) newColCount += count;

    const rowOffset = addTop ? count : 0;
    const colOffset = addLeft ? count : 0;

    currentGrid.resize(newRowCount, newColCount, currentGrid.width, currentGrid.height);

    //セルの内容を新しい位置に移動
    for (let layerIndex = currentGrid.layers.length - 1; layerIndex >= 0; layerIndex--) {
        for (let row = currentGrid.rowCount - 1; row >= 0; row--) {
            for (let col = currentGrid.colCount - 1; col >= 0; col--) {
                const oldRow = row - rowOffset;
                const oldCol = col - colOffset;
                if (oldRow >= 0 && oldRow < currentGrid.rowCount - count &&
                    oldCol >= 0 && oldCol < currentGrid.colCount - count) {
                    currentGrid.getLayer(layerIndex).cells[row][col] = currentGrid.getLayer(layerIndex).cells[oldRow][oldCol];
                } else {
                    currentGrid.getLayer(layerIndex).cells[row][col] = new Color(255, 255, 255, 0);
                }
            }
        }
    }

    currentGrid.draw();
    this.layerManager.updateLayerList(currentGrid);
    //currentGrid.layerManager.updateLayerList();
    currentGrid.updateGridOutput();
    updateGridSizeInputs(currentGrid);
}

function handleAnchorResizeGrid() {
    const newRowCount = parseInt(document.getElementById('rowInput').value);
    const newColCount = parseInt(document.getElementById('colInput').value);

    const currentGrid = GridManager.getInstance().getCurrentGrid();

    if (newRowCount <= 0 || newColCount <= 0) {
        alert("無効なグリッドサイズです。正の数を入力してください。");
        return;
    }

    const anchor = document.querySelector('#anchorResizeControls .direction-selector input:checked').id.replace('resize', '').toLowerCase();

    currentGrid.anchorResize(newRowCount, newColCount, currentGrid.width, currentGrid.height, anchor);
}


