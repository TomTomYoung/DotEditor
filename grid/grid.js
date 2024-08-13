
class Grid {

    static indexCount = 0;
    
    constructor(rowCount, colCount, canvasWidth, canvasHeight, id) {
        
        this.indexId = `grid${Grid.indexCount}`;  
        Grid.indexCount++;

        this.id = id || `grid_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        //transformとかで使う
        this.identifier = 'grid';

        //#region Manager

        this.toolManager = ToolManager.getInstance();

        this.layerManager = new LayerManager(this);
        this.layerManager.createLayer(rowCount, colCount, "Background");
        this.layerManager.updateLayerList();
        this.surfaceLayer = new Layer(rowCount, colCount, "Surface Layer");

        this.viewManager = new ViewManager();        
        this.viewManager.updateViewportInfo(this);
        //this.viewManager.updateViewportInfoById();
        this.transformManager = new TransformManager(this);        
        this.selectionManager = new SelectionManager(this);
        this.copiedSelection = null;
        this.ioManager = new IOManager(this);   

        //#endregion Manager
        
        //#region DOM

        this.canvas = document.createElement('canvas');
        this.canvas.width = canvasWidth;
        this.canvas.height = canvasHeight;
        this.ctx = this.canvas.getContext("2d");

        this.canvasContainer = document.createElement('div');
        this.canvasContainer.style.width = '400px'; // 幅を指定
        this.canvasContainer.style.height = '400px'; // 高さを指定
        this.canvasContainer.appendChild(this.canvas);

        this.canvas.addEventListener('contextmenu', (e) => this.handleContextMenu(e));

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

    getGridIndex(x, y) {
        const col = Math.floor(x / this.cellWidth);
        const row = Math.floor(y / this.cellHeight);
        return { row, col };
    }

    deleteSelection() {
        if (!this.selectionManager.selection) return;
        this.selectionManager.selection.forEach(cellKey => {
            const [row, col] = cellKey.split(',').map(Number);
            this.setColorAtIndex(row, col, new Color(255, 255, 255, 0));
        });
        this.draw();
    }



    //#region History

    applyAction(action) {
        switch (action.type) {
            case 'setColor':
                this.layerManager.findLayer(action.layerId).cells[action.row][action.col] = action.newColor;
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
                this.layerManager.findLayer(action.layerId).cells[action.row][action.col] = action.oldColor;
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
        if (this.selectionManager.selection.size > 0 && !this.selectionManager.isSelected(row, col)) return false;
        const action = {
            type: 'setColor',            
            layerId: this.layerManager.currentLayerId,
            row, col,
            oldColor: this.layerManager.getCurrentLayer().cells[row][col],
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
        return this.layerManager.getCurrentLayer().cells[row][col];
    }

    clearCells() {
        this.ctx.fillStyle = `rgba(${this.cellInitColor.r},${this.cellInitColor.g},${this.cellInitColor.b},${this.cellInitColor.a / 255})`;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }    

    drawCell(row, col, color) {
        this.ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
        this.ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
    }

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
        this.layerManager.drawLayers(this.ctx);
        if (this.onGridLine) {
            this.drawGridLines();
        }
        // Surface layer drawing
        for (let row = 0; row < this.rowCount; row++) {
            for (let col = 0; col < this.colCount; col++) {
                const color = this.surfaceLayer.cells[row][col];
                if (color.a > 0) {
                    this.drawCell(row, col, color);
                }
            }
        }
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

        this.selectionManager.selection.forEach(cellKey => {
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
        const oldLayers = this.layerManager.layers;
        const oldRowCount = this.rowCount;
        const oldColCount = this.colCount;

        this.rowCount = newRowCount;
        this.colCount = newColCount;
        this.canvas.width = newWidth;
        this.canvas.height = newHeight;
        this._cellWidth = newWidth / newColCount;
        this._cellHeight = newHeight / newRowCount;

        // surfaceLayerのリサイズ
        const newSurfaceLayer = new Layer(newRowCount, newColCount, "Surface Layer");
        for (let r = 0; r < Math.min(oldRowCount, newRowCount); r++) {
            for (let c = 0; c < Math.min(oldColCount, newColCount); c++) {
                newSurfaceLayer.cells[r][c] = this.surfaceLayer.cells[r][c];
            }
        }
        this.surfaceLayer = newSurfaceLayer;

        this.layerManager.reset();

        const minRowCount = Math.min(oldRowCount, newRowCount);
        const minColCount = Math.min(oldColCount, newColCount);

        oldLayers.forEach(oldLayer => {
            const {newLayer, newLayerId} = this.layerManager.createLayer(newRowCount, newColCount, oldLayer.name);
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
        this.layerManager.updateLayerList();
        this.updateGridOutput();
    }

    updateGridOutput() {
        const jsonOutput = this.ioManager.exportAsJson();
        const hexOutput = this.ioManager.exportAsHexArray();
        document.getElementById('jsonOutput').value = jsonOutput;
        document.getElementById('hexOutput').value = hexOutput;
    }

    appendTo(container) {
        container.appendChild(this.canvas);
    }
}//Grid


function handleTargetChange(e) {
    const gridManager = GridManager.getInstance();
    gridManager.updateGridControlsUI(gridManager.getCurrentGrid());
    updateCommonControlsUI();
}

function handleNewGrid() {
    const gridManager = GridManager.getInstance();
    const newGrid = gridManager.createGridWithWindow(0, 0, 400, 400, 10, 10);
    gridManager.updateGridControlsUI(newGrid.grid);
}

function handleDeleteGrid() {
    const gridManager = GridManager.getInstance();
    const currentGridId = gridManager.getCurrentGrid().id;
    if (currentGridId && confirm('Are you sure you want to delete this grid?')) {
        gridManager.removeGrid(currentGridId);
        if (gridManager.getAllGridIds().length > 0) {
            const newCurrentGridId = gridManager.getAllGridIds()[0];
            gridManager.setCurrentGrid(newCurrentGridId);
            gridManager.updateGridControlsUI(gridManager.getCurrentGrid());
        } else {
            clearGridControlsUI();
        }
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
    currentGrid.layerManager.updateLayerList();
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


//#region handle

// function handleTargetChange(e) {
//     const targetType = e.target.value;
//     if (targetType === 'grid') {
//         const gridManager = GridManager.getInstance();
//         gridManager.updateGridControlsUI(gridManager.getCurrentGrid());
//     } else if (targetType === 'palette') {
//         const paletteManager = PaletteManager.getInstance();
//         paletteManager.updatePaletteControlsUI(paletteManager.getCurrentPalette());
//     }
//     updateCommonControlsUI();
// }

// function handleNewGrid() {
//     const gridManager = GridManager.getInstance();
//     const newGrid = gridManager.createGridWithWindow(0, 0, 400, 400, 10, 10);
//     gridManager.updateGridControlsUI(newGrid.grid);
// }

// function handleDeleteGrid() {
//     const gridManager = GridManager.getInstance();
//     const currentGridId = gridManager.getCurrentGrid().id;
//     if (currentGridId && confirm('Are you sure you want to delete this grid?')) {
//         gridManager.removeGrid(currentGridId);
//         if (gridManager.getAllGridIds().length > 0) {
//             const newCurrentGridId = gridManager.getAllGridIds()[0];
//             gridManager.setCurrentGrid(newCurrentGridId);
//             gridManager.updateGridControlsUI(gridManager.getCurrentGrid());
//         } else {
//             clearGridControlsUI();
//         }
//     }
// }

// function handleUpdateGridCountSize() {
//     const target = document.getElementById('gridTargetSelect').value;    
//     const newRows = parseInt(document.getElementById('rowInput').value);
//     const newCols = parseInt(document.getElementById('colInput').value);

//     if (newRows > 0 && newCols > 0) {
//         if (target === 'grid') {
//             const currentGrid = GridManager.getInstance().getCurrentGrid();
//             currentGrid.resize(newRows, newCols, currentGrid.width, currentGrid.height);
//         } else if (target === 'palette') {
//             const currentPalette = paletteManager.getCurrentPalette();
//             if (currentPalette) {
//                 currentPalette.resizeGridCount(newRows, newCols);                
//                 paletteManager.updatePaletteDisplay();
//             }
//         }
//     } else {
//         alert("Invalid grid size. Please enter positive numbers.");
//     }
// }

// function handleUpdateGridSize() {
//     const target = document.getElementById('gridTargetSelect').value;
//     const currentGrid = GridManager.getInstance().getCurrentGrid();
//     const currentPalette = paletteManager.getCurrentPalette();
//     if (!currentPalette) {return;}

//     let newWidth = parseInt(document.getElementById('gridWidth').value);
//     let newHeight = parseInt(document.getElementById('gridHeight').value);
//     const rowCount = target === 'grid'? currentGrid.rowCount : currentPalette.rowCount;
//     const colCount = target === 'grid'? currentGrid.colCount : currentPalette.colCount

//     let cellWidth, cellHeight;

//     if (currentGrid.isSquareCell) {
//         // 正方形のセルを維持
//         const cellSize = Math.min(newWidth / colCount, newHeight / rowCount);
//         cellWidth = cellHeight = cellSize;
//         newWidth = cellSize * colCount;
//         newHeight = cellSize * rowCount;
//     } else {
//         cellWidth = newWidth / colCount;
//         cellHeight = newHeight / rowCount;
//     }

//     if (target === 'grid') {
//         currentGrid.resize(rowCount, colCount, newWidth, newHeight);
//     } else if (target === 'palette') {
//         // currentPalette.resizePalette(newRows, newCols);
//         currentPalette.resizePalette(rowCount, colCount, newWidth, newHeight);
//         paletteManager.updatePaletteDisplay();
//     }

//     // 更新された値を入力フィールドに反映
//     document.getElementById('gridWidth').value = newWidth.toFixed(0);
//     document.getElementById('gridHeight').value = newHeight.toFixed(0);
//     document.getElementById('cellWidth').value = cellWidth.toFixed(2);
//     document.getElementById('cellHeight').value = cellHeight.toFixed(2);

// }

// function handleUpdateCellSize() {
//     const target = document.getElementById('gridTargetSelect').value;
//     const currentGrid = GridManager.getInstance().getCurrentGrid();

//     let cellWidth = parseFloat(document.getElementById('cellWidth').value);
//     let cellHeight = parseFloat(document.getElementById('cellHeight').value);
//     const rowCount = currentGrid.rowCount;
//     const colCount = currentGrid.colCount;

//     if (target === 'grid' && currentGrid.isSquareCell) {
//         // セルを正方形に保つ
//         const cellSize = Math.min(cellWidth, cellHeight);
//         cellWidth = cellSize;
//         cellHeight = cellSize;
//     }

//     const width = cellWidth * colCount;
//     const height = cellHeight * rowCount;

//     if (target === 'grid') {
//         currentGrid.resize(rowCount, colCount, width, height);
//     } else if (target === 'palette') {
//         const currentPalette = paletteManager.getCurrentPalette();
//         if (currentPalette) {
//             currentPalette.resizePalette(newRows, newCols);
//             paletteManager.updatePaletteDisplay();
//         }
//     }

//     // 更新された値を入力フィールドに反映
//     document.getElementById('cellWidth').value = cellWidth.toFixed(2);
//     document.getElementById('cellHeight').value = cellHeight.toFixed(2);
//     document.getElementById('gridWidth').value = width.toFixed(0);
//     document.getElementById('gridHeight').value = height.toFixed(0);

// }

// グリッド線の表示/非表示の切り替え
// function toggleGridLines() {
//     const target = document.getElementById('gridTargetSelect').value;
//     const currentGrid = GridManager.getInstance().getCurrentGrid();
//     const showGridLines = document.getElementById('showGridLines').checked;

//     if (target === 'grid') {
//         currentGrid.onGridLine = showGridLines;
//         currentGrid.draw();
//     } else if (target === 'palette') {
//         const currentPalette = paletteManager.getCurrentPalette();
//         if (currentPalette) {
//             currentPalette.onGridLine = showGridLines;
//             currentPalette.draw();
//         }
//     }
// }

// // グリッド線の不透明度の更新
// function updateGridLineOpacity() {
//     const target = document.getElementById('gridTargetSelect').value;
//     const currentGrid = GridManager.getInstance().getCurrentGrid();
//     const opacity = parseFloat(document.getElementById('gridLineOpacity').value);

//     if (target === 'grid') {
//         currentGrid.lineColor = `rgba(0, 0, 0, ${opacity})`;
//         currentGrid.draw();
//     } else if (target === 'palette') {
//         const currentPalette = paletteManager.getCurrentPalette();
//         if (currentPalette) {
//             currentPalette.lineColor = `rgba(0, 0, 0, ${opacity})`;
//             currentPalette.draw();
//         }
//     }
// }

//#region resize追加部

// function handleAddRowCol() {
//     const count = parseInt(document.getElementById('addCount').value) || 1;
//     const addTop = document.getElementById('addTop').checked;
//     const addBottom = document.getElementById('addBottom').checked;
//     const addLeft = document.getElementById('addLeft').checked;
//     const addRight = document.getElementById('addRight').checked;

//     const currentGrid = GridManager.getInstance().getCurrentGrid();

//     let newRowCount = currentGrid.rowCount;
//     let newColCount = currentGrid.colCount;

//     if (addTop || addBottom) newRowCount += count;
//     if (addLeft || addRight) newColCount += count;

//     const rowOffset = addTop ? count : 0;
//     const colOffset = addLeft ? count : 0;

//     currentGrid.resize(newRowCount, newColCount, currentGrid.width, currentGrid.height);

//     //セルの内容を新しい位置に移動
//     for (let layerIndex = currentGrid.layers.length - 1; layerIndex >= 0; layerIndex--) {
//         for (let row = currentGrid.rowCount - 1; row >= 0; row--) {
//             for (let col = currentGrid.colCount - 1; col >= 0; col--) {
//                 const oldRow = row - rowOffset;
//                 const oldCol = col - colOffset;
//                 if (oldRow >= 0 && oldRow < currentGrid.rowCount - count &&
//                     oldCol >= 0 && oldCol < currentGrid.colCount - count) {
//                     currentGrid.getLayer(layerIndex).cells[row][col] = currentGrid.getLayer(layerIndex).cells[oldRow][oldCol];
//                 } else {
//                     currentGrid.getLayer(layerIndex).cells[row][col] = new Color(255, 255, 255, 0);
//                 }
//             }
//         }
//     }

//     currentGrid.draw();
//     layerManager.updateLayerList();
//     currentGrid.updateGridOutput();
//     updateGridSizeInputs();
// }

// function handleAnchorResizeGrid() {
//     const newRowCount = parseInt(document.getElementById('rowInput').value);
//     const newColCount = parseInt(document.getElementById('colInput').value);

//     const currentGrid = GridManager.getInstance().getCurrentGrid();

//     if (newRowCount <= 0 || newColCount <= 0) {
//         alert("無効なグリッドサイズです。正の数を入力してください。");
//         return;
//     }

//     const anchor = document.querySelector('#anchorResizeControls .direction-selector input:checked').id.replace('resize', '').toLowerCase();

//     currentGrid.anchorResize(newRowCount, newColCount, currentGrid.width, currentGrid.height, anchor);
// }

// // Function to update grid size inputs
// function updateGridSizeInputs() {
//     const currentGrid = GridManager.getInstance().getCurrentGrid();
//     document.getElementById('rowInput').value = currentGrid.rowCount;
//     document.getElementById('colInput').value = currentGrid.colCount;
// }

//#endregion

//#endregion handle

