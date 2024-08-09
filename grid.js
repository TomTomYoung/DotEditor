
class Grid {
    constructor(rowCount, colCount, width, height) {
        this.id = `grid_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.toolManager = ToolManager.getInstance();

        this.selectionManager = new SelectionManager(this);
        this.copiedSelection = null;


        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext("2d");

        this.canvasContainer = document.createElement('div');
        this.canvasContainer.style.width = '400px'; // 幅を指定
        this.canvasContainer.style.height = '400px'; // 高さを指定

        const mainContainer = document.getElementById('mainContainer')
        mainContainer.appendChild(this.canvasContainer);
        this.appendTo(this.canvasContainer);

        this.rowCount = rowCount;
        this.colCount = colCount;
        this._cellWidth = width / this.colCount;
        this._cellHeight = height / this.rowCount;

        this.layerManager = new LayerManager(this);
        this.layerManager.createLayer(rowCount, colCount, "Background");

        this.surfaceLayer = new Layer(rowCount, colCount, "Surface Layer");
        
        this.cellInitColor = new Color(255, 255, 255, 0);

        this.onGridLine = true;
        this.gridLineColor = '#000000';
        this.gridLineWidth = 1;
        this.isSquareCell = true;

        this.dirtyRegion = new Set();

        this.history = [];
        this.historyIndex = -1;

        this.viewManager = new ViewManager(this);
        this.transformManager = new TransformManager(this);
        this.ioManager = new IOManager(this);

        this.canvas.addEventListener('contextmenu', (e) => this.handleContextMenu(e));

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

    isValidIndex(row, col) {
        return row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount;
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
    setColorAtIndex(row, col, color) {       
        if (!this.isValidIndex(row, col)) return false;        
        if (this.selectionManager.selection.size > 0 && !this.selectionManager.isSelected(row, col)) return false;
        
        //console.log("grid.setColorAtIndex");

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
        this.viewManager.applyTransform(this.ctx);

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

    //LineToolに移行, PenToolも使う
    // drawLine(startCell, endCell) {
    //     const dx = Math.abs(endCell.col - startCell.col);
    //     const dy = Math.abs(endCell.row - startCell.row);
    //     const sx = startCell.col < endCell.col ? 1 : -1;
    //     const sy = startCell.row < endCell.row ? 1 : -1;
    //     let err = dx - dy;

    //     let currentCell = {...startCell};

    //     while (true) {
    //         this.setColorAtIndex(currentCell.row, currentCell.col, this.toolManager.getCurrentColor());
    //         if (currentCell.col === endCell.col && currentCell.row === endCell.row) break;
    //         const e2 = 2 * err;
    //         if (e2 > -dy) {
    //             err -= dy;
    //             currentCell.col += sx;
    //         }
    //         if (e2 < dx) {
    //             err += dx;
    //             currentCell.row += sy;
    //         }
    //     }
    // }

    //#endregion draw

    
    //Surface系はdrawしない
    setSurfaceAtIndex(row, col, color){
        if (!this.isValidIndex(row, col)) return false; 
        this.surfaceLayer.cells[row][col] = color;
        //this.draw();
    }

    drawSelectionOverlay() {
        this.surfaceLayer.cells = Array(this.rowCount).fill().map(() => Array(this.colCount).fill(new Color(255, 255, 255, 0)));

        this.selectionManager.selection.forEach(cellKey => {
            const [row, col] = cellKey.split(',').map(Number);
            this.surfaceLayer.cells[row][col] = new Color(0, 0, 0, 128);
        });

        this.draw();
    }       

    //LineToolに移行
    //Surface系はdrawしない
    // drawSurfaceLine(startCell, endCell, color) {
    //     const dx = Math.abs(endCell.col - startCell.col);
    //     const dy = Math.abs(endCell.row - startCell.row);
    //     const sx = startCell.col < endCell.col ? 1 : -1;
    //     const sy = startCell.row < endCell.row ? 1 : -1;
    //     let err = dx - dy;

    //     let currentCell = {...startCell};

    //     while (true) {
    //         this.setSurfaceAtIndex(currentCell.row, currentCell.col, color);
    //         if (currentCell.col === endCell.col && currentCell.row === endCell.row) break;
    //         const e2 = 2 * err;
    //         if (e2 > -dy) {
    //             err -= dy;
    //             currentCell.col += sx;
    //         }
    //         if (e2 < dx) {
    //             err += dx;
    //             currentCell.row += sy;
    //         }
    //     }
    // }    

    //Surface系はdrawしない
    clearSurface(){
        this.surfaceLayer.clear();
        //this.draw();
    }

    handleContextMenu(e) {
        e.preventDefault();
        return false;
    }

    // handleWheel(e) {
    //     e.preventDefault();
    //     //const viewManager = ViewManager.getInstance(this);
    //     const rect = this.canvas.getBoundingClientRect();
    //     const [x, y] = this.getRotatedCoordinates(e, rect, this.viewManager);
    //     const cellCoordinate = this.getGridIndex(x, y);

    //     this.toolManager.getCurrentTool().handleWheel(e, this, cellCoordinate);
    // }

    // handleMouseDown(event) {

    //     console.log("grid.handleMouseDown");

    //     //const viewManager = ViewManager.getInstance(this);
    //     const rect = this.canvas.getBoundingClientRect();
    //     const [x, y] = this.getRotatedCoordinates(event, rect, this.viewManager);
    //     const cellCoordinate = this.getGridIndex(x, y);

    //     this.toolManager.getCurrentTool().handleMouseDown(event, this, cellCoordinate);
    //     this.draw();
    // }

    // handleMouseMove(event) {
    //     //const viewManager = ViewManager.getInstance(this);
    //     const rect = this.canvas.getBoundingClientRect();
    //     const [x, y] = this.getRotatedCoordinates(event, rect, this.viewManager);
    //     const cellCoordinate = this.getGridIndex(x, y);

    //     this.toolManager.getCurrentTool().handleMouseMove(event, this, cellCoordinate);
    //     this.draw();
    // }

    // handleMouseUp(event) {
    //     //const viewManager = ViewManager.getInstance(this);
    //     const rect = this.canvas.getBoundingClientRect();
    //     const [x, y] = this.getRotatedCoordinates(event, rect, this.viewManager);
    //     const cellCoordinate = this.getGridIndex(x, y);

    //     this.toolManager.getCurrentTool().handleMouseUp(event, this, cellCoordinate);
    //     this.draw();
    // }

    // getRotatedCoordinates(event, rect, viewManager) {
    //     const centerX = rect.width / 2;
    //     const centerY = rect.height / 2;
    
    //     let mouseX = event.clientX - rect.left - centerX;
    //     let mouseY = event.clientY - rect.top - centerY;
    
    //     mouseX /= viewManager.viewport.scale;
    //     mouseY /= viewManager.viewport.scale;
    
    //     const rotation = -viewManager.viewport.rotation;
    //     const cos = Math.cos(rotation);
    //     const sin = Math.sin(rotation);
    //     const rotatedX = mouseX * cos - mouseY * sin;
    //     const rotatedY = mouseX * sin + mouseY * cos;
    
    //     const x = rotatedX + centerX / viewManager.viewport.scale + viewManager.viewport.x;
    //     const y = rotatedY + centerY / viewManager.viewport.scale + viewManager.viewport.y;
    
    //     return [x, y];
    // }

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
}

function handleUpdateGridCountSize() {
    const target = document.getElementById('gridTargetSelect').value;
    const newRows = parseInt(document.getElementById('rowInput').value);
    const newCols = parseInt(document.getElementById('colInput').value);

    if (newRows > 0 && newCols > 0) {
        if (target === 'grid') {
            grid.resize(newRows, newCols, grid.width, grid.height);
        } else if (target === 'palette') {
            const currentPalette = paletteManager.getCurrentPalette();
            if (currentPalette) {
                currentPalette.resizeGridCount(newRows, newCols);                
                paletteManager.updatePaletteDisplay();
            }
        }

    } else {
        alert("Invalid grid size. Please enter positive numbers.");
    }
}

function handleUpdateGridSize() {
    const target = document.getElementById('gridTargetSelect').value;
    const currentPalette = paletteManager.getCurrentPalette();
    if (!currentPalette) {return;}

    let newWidth = parseInt(document.getElementById('gridWidth').value);
    let newHeight = parseInt(document.getElementById('gridHeight').value);
    const rowCount = target === 'grid'? grid.rowCount : currentPalette.rowCount;
    const colCount = target === 'grid'? grid.colCount : currentPalette.colCount

    let cellWidth, cellHeight;

    if (grid.isSquareCell) {
        // 正方形のセルを維持
        const cellSize = Math.min(newWidth / colCount, newHeight / rowCount);
        cellWidth = cellHeight = cellSize;
        newWidth = cellSize * colCount;
        newHeight = cellSize * rowCount;
    } else {
        cellWidth = newWidth / colCount;
        cellHeight = newHeight / rowCount;
    }

    if (target === 'grid') {
        grid.resize(rowCount, colCount, newWidth, newHeight);
    } else if (target === 'palette') {
        // currentPalette.resizePalette(newRows, newCols);
        currentPalette.resizePalette(rowCount, colCount, newWidth, newHeight);
        paletteManager.updatePaletteDisplay();
    }

    // 更新された値を入力フィールドに反映
    document.getElementById('gridWidth').value = newWidth.toFixed(0);
    document.getElementById('gridHeight').value = newHeight.toFixed(0);
    document.getElementById('cellWidth').value = cellWidth.toFixed(2);
    document.getElementById('cellHeight').value = cellHeight.toFixed(2);

}

function handleUpdateCellSize() {
    const target = document.getElementById('gridTargetSelect').value;
    let cellWidth = parseFloat(document.getElementById('cellWidth').value);
    let cellHeight = parseFloat(document.getElementById('cellHeight').value);
    const rowCount = grid.rowCount;
    const colCount = grid.colCount;

    if (target === 'grid' && grid.isSquareCell) {
        // セルを正方形に保つ
        const cellSize = Math.min(cellWidth, cellHeight);
        cellWidth = cellSize;
        cellHeight = cellSize;
    }

    const width = cellWidth * colCount;
    const height = cellHeight * rowCount;

    if (target === 'grid') {
        grid.resize(rowCount, colCount, width, height);
    } else if (target === 'palette') {
        const currentPalette = paletteManager.getCurrentPalette();
        if (currentPalette) {
            currentPalette.resizePalette(newRows, newCols);
            paletteManager.updatePaletteDisplay();
        }
    }

    // 更新された値を入力フィールドに反映
    document.getElementById('cellWidth').value = cellWidth.toFixed(2);
    document.getElementById('cellHeight').value = cellHeight.toFixed(2);
    document.getElementById('gridWidth').value = width.toFixed(0);
    document.getElementById('gridHeight').value = height.toFixed(0);

}


// グリッド線の表示/非表示の切り替え
function toggleGridLines() {
    const target = document.getElementById('gridTargetSelect').value;
    const showGridLines = document.getElementById('showGridLines').checked;

    if (target === 'grid') {
        grid.onGridLine = showGridLines;
        grid.draw();
    } else if (target === 'palette') {
        const currentPalette = paletteManager.getCurrentPalette();
        if (currentPalette) {
            currentPalette.onGridLine = showGridLines;
            currentPalette.draw();
        }
    }
}

// グリッド線の不透明度の更新
function updateGridLineOpacity() {
    const target = document.getElementById('gridTargetSelect').value;
    const opacity = parseFloat(document.getElementById('gridLineOpacity').value);

    if (target === 'grid') {
        grid.lineColor = `rgba(0, 0, 0, ${opacity})`;
        grid.draw();
    } else if (target === 'palette') {
        const currentPalette = paletteManager.getCurrentPalette();
        if (currentPalette) {
            currentPalette.lineColor = `rgba(0, 0, 0, ${opacity})`;
            currentPalette.draw();
        }
    }
}

//#region resize追加部

function handleAddRowCol() {
    const count = parseInt(document.getElementById('addCount').value) || 1;
    const addTop = document.getElementById('addTop').checked;
    const addBottom = document.getElementById('addBottom').checked;
    const addLeft = document.getElementById('addLeft').checked;
    const addRight = document.getElementById('addRight').checked;

    let newRowCount = grid.rowCount;
    let newColCount = grid.colCount;

    if (addTop || addBottom) newRowCount += count;
    if (addLeft || addRight) newColCount += count;

    const rowOffset = addTop ? count : 0;
    const colOffset = addLeft ? count : 0;

    grid.resize(newRowCount, newColCount, grid.width, grid.height);

    //セルの内容を新しい位置に移動
    for (let layerIndex = grid.layers.length - 1; layerIndex >= 0; layerIndex--) {
        for (let row = grid.rowCount - 1; row >= 0; row--) {
            for (let col = grid.colCount - 1; col >= 0; col--) {
                const oldRow = row - rowOffset;
                const oldCol = col - colOffset;
                if (oldRow >= 0 && oldRow < grid.rowCount - count &&
                    oldCol >= 0 && oldCol < grid.colCount - count) {
                    grid.getLayer(layerIndex).cells[row][col] = grid.getLayer(layerIndex).cells[oldRow][oldCol];
                } else {
                    grid.getLayer(layerIndex).cells[row][col] = new Color(255, 255, 255, 0);
                }
            }
        }
    }

    grid.draw();
    layerManager.updateLayerList();
    grid.updateGridOutput();
    updateGridSizeInputs();
}

function handleAnchorResizeGrid() {
    const newRowCount = parseInt(document.getElementById('rowInput').value);
    const newColCount = parseInt(document.getElementById('colInput').value);

    if (newRowCount <= 0 || newColCount <= 0) {
        alert("無効なグリッドサイズです。正の数を入力してください。");
        return;
    }

    const anchor = document.querySelector('#anchorResizeControls .direction-selector input:checked').id.replace('resize', '').toLowerCase();

    grid.anchorResize(newRowCount, newColCount, grid.width, grid.height, anchor);
}

// Function to update grid size inputs
function updateGridSizeInputs() {
    document.getElementById('rowInput').value = grid.rowCount;
    document.getElementById('colInput').value = grid.colCount;
}

//#endregion



