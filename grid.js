
class Grid {
    constructor(rowCount, colCount, width, height) {
        this.toolManager = ToolManager.getInstance();
        this.selectionManager = new SelectionManager(this);
        // Grid クラスに以下のプロパティを追加
        this.copiedSelection = null;

        this.surfaceLayer = new Layer(rowCount, colCount, "Surface Layer");

        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext("2d");

        this.rowCount = rowCount;
        this.colCount = colCount;
        this._cellWidth = width / this.colCount;
        this._cellHeight = height / this.rowCount;

        this.layerManager = LayerManager.getInstance();
        this.layerManager.reset();
        this.layerManager.createLayer(rowCount, colCount);

        this.cellInitColor = new Color(255, 255, 255, 0);

        this.onGridLine = true;
        this.lineColor = '#000000';
        this.lineWidth = 1;

        this.isSquareCell = true;

        this.dirtyRegion = new Set();

        this.isDrawing = false;
        this.lastCell = null;
        this.lineStartCell = null;

        this.history = [];
        this.historyIndex = -1;

        this.canvas.addEventListener('mousedown', this.handleMouseDown.bind(this));
        this.canvas.addEventListener('mousemove', this.handleMouseMove.bind(this));
        this.canvas.addEventListener('mouseup', this.handleMouseUp.bind(this));
        this.canvas.addEventListener('mouseleave', this.handleMouseUp.bind(this));
    }

    //#region props
    get layers(){
        return this.layerManager.layers;
    }

    get currentLayer() {
        return this.layerManager.getCurrentLayer();
    }

    get width() {
        return this.canvas.width;
    }

    get height() {
        return this.canvas.height;
    }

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

    get gridWidth() {
        return this.cellWidth * this.colCount;
    }

    get gridHeight() {
        return this.cellHeight * this.rowCount;
    }
    //#endregion

    getLayer(index){
        return this.layers[index];
    }

    getGridIndex(x, y) {
        const col = Math.floor(x / this.cellWidth);
        const row = Math.floor(y / this.cellHeight);
        return { row, col };
    }

    setDirectColorAtIndex(row, col, color) {
        if (!this.isValidIndex(row, col)) return false;

        const action = {
            type: 'setColor',
            layerIndex: this.layerManager.currentLayerIndex,
            row, col,
            oldColor: this.currentLayer.cells[row][col],
            newColor: color
        };
        this.addToHistory(action);
        this.applyAction(action);
        this.updateGridOutput();
        return true;
    }

    setColorAtIndex(row, col, color) {
        if (!this.isValidIndex(row, col)) return false;
        if (this.selectionManager.selection && !this.selectionManager.isSelected(row, col)) return false;

        const action = {
            type: 'setColor',
            layerIndex: this.layerManager.currentLayerIndex,
            row, col,
            oldColor: this.currentLayer.cells[row][col],
            newColor: color
        };
        this.addToHistory(action);
        this.applyAction(action);
        this.updateGridOutput();
        return true;
    }

    getColorAtIndex(row, col) {
        if (!this.isValidIndex(row, col)) return null;
        return this.currentLayer.cells[row][col];
    }

    // Grid クラスに以下のメソッドを追加
    deleteSelection() {
        if (!this.selectionManager.selection) return;

        const { minRow, maxRow, minCol, maxCol } = this.selectionManager.selection;
        for (let row = minRow; row <= maxRow; row++) {
            for (let col = minCol; col <= maxCol; col++) {
                this.setColorAtIndex(row, col, new Color(255, 255, 255, 0));
            }
        }
        this.draw();
    }

    isValidIndex(row, col) {
        return row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount;
    }


    //#region undo

    applyAction(action) {
        switch (action.type) {
            case 'setColor':
                this.layerManager.layers[action.layerIndex].cells[action.row][action.col] = action.newColor;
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
                this.layerManager.layers[action.layerIndex].cells[action.row][action.col] = action.oldColor;
                this.dirtyRegion.add(`${action.row},${action.col}`);
                break;
        }
    }

    //#endregion


    //#region draw
    drawCell(row, col, color) {
        this.ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
        this.ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
    }

    drawGridLine(sx, sy, ex, ey) {
        this.ctx.strokeStyle = this.lineColor;
        this.ctx.lineWidth = this.lineWidth;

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

    // draw() {
    //     this.ctx.clearRect(0, 0, this.width, this.height);

    //     const tempCanvas = document.createElement('canvas');
    //     tempCanvas.width = this.width;
    //     tempCanvas.height = this.height;
    //     const tempCtx = tempCanvas.getContext('2d');

    //     this.layerManager.layers.forEach((layer, index) => {
    //         if (layer.visible) {
    //             tempCtx.clearRect(0, 0, this.width, this.height);
    //             for (let row = 0; row < this.rowCount; row++) {
    //                 for (let col = 0; col < this.colCount; col++) {
    //                     const color = layer.cells[row][col];
    //                     if (color.a > 0) {
    //                         tempCtx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
    //                         tempCtx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
    //                     }
    //                 }
    //             }
    //             this.ctx.globalCompositeOperation = layer.blendMode;
    //             this.ctx.drawImage(tempCanvas, 0, 0);
    //         }
    //     });

    //     this.ctx.globalCompositeOperation = 'source-over';

    //     if (this.onGridLine) {
    //         this.drawGridLines();
    //     }

    //     for (let row = 0; row < this.rowCount; row++) {
    //         for (let col = 0; col < this.colCount; col++) {
    //             const color = this.surfaceLayer.cells[row][col];
    //             if (color.a > 0) {
    //                 this.ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
    //                 this.ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
    //             }
    //         }
    //     }
    // }

    // draw() {
    //     this.ctx.clearRect(0, 0, this.width, this.height);

    //     const tempCanvas = document.createElement('canvas');
    //     tempCanvas.width = this.width;
    //     tempCanvas.height = this.height;
    //     const tempCtx = tempCanvas.getContext('2d');

    //     const drawLayer = (layer) => {
    //         if (!layer.visible) return;

    //         if (layer instanceof Layer) {
    //             tempCtx.clearRect(0, 0, this.width, this.height);
    //             for (let row = 0; row < this.rowCount; row++) {
    //                 for (let col = 0; col < this.colCount; col++) {
    //                     const color = layer.cells[row][col];
    //                     if (color.a > 0) {
    //                         tempCtx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
    //                         tempCtx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
    //                     }
    //                 }
    //             }
    //             this.ctx.globalAlpha = layer.opacity;
    //             this.ctx.globalCompositeOperation = layer.blendMode;
    //             this.ctx.drawImage(tempCanvas, 0, 0);
    //         } else if (layer instanceof LayerGroup) {
    //             layer.layers.forEach(drawLayer);
    //         }
    //     };

    //     this.layerManager.layers.forEach(drawLayer);

    //     this.ctx.globalCompositeOperation = 'source-over';
    //     this.ctx.globalAlpha = 1;

    //     if (this.onGridLine) {
    //         this.drawGridLines();
    //     }

    //     // Surface layer drawing
    //     for (let row = 0; row < this.rowCount; row++) {
    //         for (let col = 0; col < this.colCount; col++) {
    //             const color = this.surfaceLayer.cells[row][col];
    //             if (color.a > 0) {
    //                 this.ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
    //                 this.ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
    //             }
    //         }
    //     }
    // }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.width;
        tempCanvas.height = this.height;
        const tempCtx = tempCanvas.getContext('2d');

        const drawLayer = (layer) => {
            if (!layer.visible) return;

            if (layer instanceof Layer) {
                tempCtx.clearRect(0, 0, this.width, this.height);
                for (let row = 0; row < this.rowCount; row++) {
                    for (let col = 0; col < this.colCount; col++) {
                        const color = layer.cells[row][col];
                        
                        if (color === null || color === undefined){continue;}

                        if (color.a > 0) {
                            tempCtx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
                            tempCtx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
                        }
                    }
                }
                this.ctx.globalAlpha = layer.opacity;
                this.ctx.globalCompositeOperation = layer.blendMode;
                this.ctx.drawImage(tempCanvas, 0, 0);
            } else if (layer instanceof LayerGroup) {
                layer.layers.forEach(drawLayer);
            }
        };

        this.layerManager.layers.forEach(drawLayer);

        this.ctx.globalCompositeOperation = 'source-over';
        this.ctx.globalAlpha = 1;

        if (this.onGridLine) {
            this.drawGridLines();
        }

        // Surface layer drawing
        for (let row = 0; row < this.rowCount; row++) {
            for (let col = 0; col < this.colCount; col++) {
                const color = this.surfaceLayer.cells[row][col];
                if (!color || typeof color.a === 'undefined') {
                    console.error(`Invalid color at row ${row}, col ${col}:`, color);
                }
                if (color.a > 0) {
                    this.ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
                    this.ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
                }
            }
        }
    }


    drawLine(startCell, endCell) {
        const dx = Math.abs(endCell.col - startCell.col);
        const dy = Math.abs(endCell.row - startCell.row);
        const sx = startCell.col < endCell.col ? 1 : -1;
        const sy = startCell.row < endCell.row ? 1 : -1;
        let err = dx - dy;

        let currentCell = {...startCell};

        while (true) {
            this.setColorAtIndex(currentCell.row, currentCell.col, this.toolManager.getCurrentColor());

            if (currentCell.col === endCell.col && currentCell.row === endCell.row) break;

            const e2 = 2 * err;
            if (e2 > -dy) {
                err -= dy;
                currentCell.col += sx;
            }
            if (e2 < dx) {
                err += dx;
                currentCell.row += sy;
            }
        }
    }

    //#endregion

    clearCells() {
        this.ctx.fillStyle = `rgba(${this.cellInitColor.r},${this.cellInitColor.g},${this.cellInitColor.b},${this.cellInitColor.a / 255})`;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    handleMouseDown(event) {
        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const cell = this.getGridIndex(x, y);

        switch (this.toolManager.getCurrentTool().name) {
            case 'point':
                this.setColorAtIndex(cell.row, cell.col, this.toolManager.getCurrentColor());
                this.draw();
                break;

            case 'pen':
            case 'eraser':
                this.isDrawing = true;
                this.lastCell = cell;
                this.setColorAtIndex(cell.row, cell.col, this.toolManager.getCurrentColor());
                this.draw();
                break;

            case 'line':
                if (!this.lineStartCell) {
                    this.lineStartCell = cell;
                } else {
                    this.drawLine(this.lineStartCell, cell);
                    this.lineStartCell = null;
                    this.draw();
                }
                break;

            case 'fill':
                this.fill(cell.row, cell.col);
                this.draw();
                break;

            case 'selection':
                this.selectionManager.startSelection(cell.row, cell.col);
                this.draw();
                break;

            default:
                console.log('Unknown tool');
                break;
        }
    }

    handleMouseMove(event) {
        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const cell = this.getGridIndex(x, y);

        switch (this.toolManager.getCurrentTool().name) {
            case 'pen':
            case 'eraser':
                if (this.isDrawing) {
                    if (cell.row !== this.lastCell.row || cell.col !== this.lastCell.col) {
                        this.drawLine(this.lastCell, cell);
                        this.lastCell = cell;
                        this.draw();
                    }
                }
                break;

            case 'line':
                if (this.lineStartCell) {
                    // ここで一時的な線を描画するロジックを実装できます
                    // 例: this.drawTemporaryLine(this.lineStartCell, cell);
                }
                break;

            case 'selection':
                if (this.selectionManager.isSelecting) {
                    this.selectionManager.updateSelection(cell.row, cell.col);
                    this.draw();
                }
                break;

            default:
                // その他のツールでは特に何もしない
                break;
        }
    }

    handleMouseUp(event) {
        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const cell = this.getGridIndex(x, y);

        switch (this.toolManager.getCurrentTool().name) {
            case 'pen':
            case 'eraser':
                this.isDrawing = false;
                break;

            case 'line':
                if (this.lineStartCell) {
                    this.drawLine(this.lineStartCell, cell);
                    this.lineStartCell = null;
                    this.draw();
                }
                break;

            case 'selection':
                this.selectionManager.endSelection();
                this.draw();
                break;

            default:
                // その他のツールでは特に何もしない
                break;
        }
    }

    //CurrentLayerの次に
    addLayer(name = "") {
        //const index = this.layers.indexOf(targetObj.target);
        const index = this.layerManager.currentLayerIndex;
        const {newLayer, newLayerIndex} = this.layerManager.createAtLayer(index+1, this.rowCount, this.colCount,  name || `レイヤー ${this.layerCount}`);
        this.layerManager.updateLayerList();
        this.draw();
        return newLayerIndex;
    }

    addLayerAt(index, name = "") {
        const {newLayer, newLayerIndex} = this.layerManager.createAtLayer(index, this.rowCount, this.colCount,  name || `レイヤー ${this.layerCount}`);
        this.layerManager.updateLayerList();
        this.draw();
        return newLayerIndex;
    }

    addLayerAtLast(name = "") {
        //createLayerは末尾に作成する
        const {newLayer, newLayerIndex} = this.layerManager.createLayer(this.rowCount, this.colCount,  name || `レイヤー ${this.layerCount}`);
        this.layerManager.updateLayerList();
        this.draw();
        return newLayerIndex;
    }    

    removeLayer(index) {
        this.layerManager.removeLayer(index);
        this.layerManager.updateLayerList();
        this.draw();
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
            const {newLayer, newLayerIndex} = this.layerManager.createLayer(newRowCount, newColCount, oldLayer.name);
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

    anchorResize(newRowCount, newColCount, newWidth, newHeight, anchor) {
        const oldLayers = this.layerManager.layers;
        const oldRowCount = this.rowCount;
        const oldColCount = this.colCount;

        const rowOffset = {
            'top': 0,
            'center': Math.floor((newRowCount - oldRowCount) / 2),
            'bottom': newRowCount - oldRowCount
        }[anchor.includes('top') ? 'top' : (anchor.includes('bottom') ? 'bottom' : 'center')];

        const colOffset = {
            'left': 0,
            'center': Math.floor((newColCount - oldColCount) / 2),
            'right': newColCount - oldColCount
        }[anchor.includes('left') ? 'left' : (anchor.includes('right') ? 'right' : 'center')];

        const tempLayers = JSON.parse(JSON.stringify(this.layers));

        this.resize(newRowCount, newColCount, newWidth, newHeight);

        this.layerManager.layers.forEach((layer, layerIndex) => {
            for (let row = 0; row < newRowCount; row++) {
                for (let col = 0; col < newColCount; col++) {
                    const oldRow = row - rowOffset;
                    const oldCol = col - colOffset;
                    if (oldRow >= 0 && oldRow < oldRowCount && oldCol >= 0 && oldCol < oldColCount) {
                        layer.cells[row][col] = new Color(
                            oldLayers[layerIndex].cells[oldRow][oldCol].r,
                            oldLayers[layerIndex].cells[oldRow][oldCol].g,
                            oldLayers[layerIndex].cells[oldRow][oldCol].b,
                            oldLayers[layerIndex].cells[oldRow][oldCol].a
                        );
                    } else {
                        layer.cells[row][col] = new Color(255, 255, 255, 0);
                    }
                }
            }
        });

        this.draw();
        this.layerManager.updateLayerList();
        this.updateGridOutput();
    }

    fill(row, col) {
        const targetColor = this.getColorAtIndex(row, col);
        const newColor = this.toolManager.getCurrentColor();
        const stack = [[row, col]];

        while (stack.length > 0) {
            const [r, c] = stack.pop();
            if (r < 0 || r >= this.rowCount || c < 0 || c >= this.colCount) continue;
            if (!this.colorEquals(this.getColorAtIndex(r, c), targetColor)) continue;

            this.setColorAtIndex(r, c, newColor);

            stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
        }

        this.draw();
    }

    colorEquals(color1, color2) {
        return color1.r === color2.r && color1.g === color2.g && color1.b === color2.b && color1.a === color2.a;
    }

    drawSelectionOverlay() {
        this.surfaceLayer.cells = Array(this.rowCount).fill().map(() => Array(this.colCount).fill(new Color(255, 255, 255, 0)));

        if (this.selectionManager.selection) {
            const { minRow, maxRow, minCol, maxCol } = this.selectionManager.selection;
            for (let row = minRow; row <= maxRow; row++) {
                for (let col = minCol; col <= maxCol; col++) {
                    if (row === minRow || row === maxRow || col === minCol || col === maxCol) {
                        this.surfaceLayer.cells[row][col] = new Color(0, 0, 0, 128);
                    }
                }
            }
        }

        this.draw();
    }


    updateGridOutput() {
        const jsonOutput = this.exportAsJson();
        const hexOutput = this.exportAsHexArray();
        document.getElementById('jsonOutput').value = jsonOutput;
        document.getElementById('hexOutput').value = hexOutput;
    }

    export(scale = 1) {
        const canvas = document.createElement('canvas');
        canvas.width = this.colCount * scale;
        canvas.height = this.rowCount * scale;
        const ctx = canvas.getContext('2d');

        this.layerManager.layers.forEach(layer => {
            if (layer.visible) {
                for (let row = 0; row < this.rowCount; row++) {
                    for (let col = 0; col < this.colCount; col++) {
                        const color = layer.cells[row][col];
                        if (color.a > 0) {
                            ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
                            ctx.fillRect(col * scale, row * scale, scale, scale);
                        }
                    }
                }
            }
        });

        return canvas.toDataURL();
    }

    // exportAsJson() {
    //     const colorArray = this.layerManager.layers.flatMap(layer =>
    //         layer.cells.flatMap(row =>
    //             row.map(color => ({ r: color.r, g: color.g, b: color.b, a: color.a }))
    //         )
    //     );
    //     return JSON.stringify(colorArray);
    // }


    exportAsJson() {


        const targetObj = getProcessSelectedTarget();


        let colorArray;

        switch (targetObj.type) {
            case 'grid':
                colorArray = targetObj.target.flatMap(layer =>
                    layer.cells.flatMap(row =>
                        row.map(color => ({ r: color.r, g: color.g, b: color.b, a: color.a }))
                    )
                );
                break;
            case 'layer':
                colorArray = targetObj.target.cells.flatMap(row =>
                    row.map(color => ({ r: color.r, g: color.g, b: color.b, a: color.a }))
                );
                break;
            case 'palette':
                colorArray = targetObj.target.colors.map(color => ({ r: color.r, g: color.g, b: color.b, a: color.a }));
                break;
            case 'selection':
                if (targetObj.target) {
                    colorArray = [];
                    for (let row = targetObj.target.minRow; row <= targetObj.target.maxRow; row++) {
                        for (let col = targetObj.target.minCol; col <= targetObj.target.maxCol; col++) {
                            const color = grid.currentLayer.cells[row][col];
                            colorArray.push({ r: color.r, g: color.g, b: color.b, a: color.a });
                        }
                    }
                }
                break;
            default:
                colorArray = [];
        }

        return JSON.stringify(colorArray);
    }

    // exportAsHexArray() {
    //     const hexArray = this.layerManager.layers.flatMap(layer =>
    //         layer.cells.flatMap(row =>
    //             row.map(color => colorToHex(color))
    //         )
    //     );
    //     return JSON.stringify(hexArray);
    // }

    exportAsHexArray() {
        const targetObj = getProcessSelectedTarget();
        let hexArray;

        switch (targetObj.type) {
            case 'grid':
                hexArray = targetObj.target.flatMap(layer =>
                    layer.cells.flatMap(row =>
                        row.map(color => colorToHex(color))
                    )
                );
                break;
            case 'layer':
                hexArray = targetObj.target.cells.flatMap(row =>
                    row.map(color => colorToHex(color))
                );
                break;
            case 'palette':
                hexArray = targetObj.target.colors.map(color => colorToHex(color));
                break;
            case 'selection':
                if (targetObj.target) {
                    hexArray = [];
                    for (let row = targetObj.target.minRow; row <= targetObj.target.maxRow; row++) {
                        for (let col = targetObj.target.minCol; col <= targetObj.target.maxCol; col++) {
                            const color = this.currentLayer.cells[row][col];
                            hexArray.push(colorToHex(color));
                        }
                    }
                }
                break;
            default:
                hexArray = [];
        }

        return JSON.stringify(hexArray);
    }

    appendTo(container) {
        container.appendChild(this.canvas);
    }
}




//グリッドのサイズを更新
// function handleUpdateGridSize() {
//     const newRows = parseInt(document.getElementById('rowInput').value);
//     const newCols = parseInt(document.getElementById('colInput').value);
//     if (newRows > 0 && newCols > 0) {
//         grid.resize(newRows, newCols, grid.width, grid.height);
//     } else {
//         alert("Invalid grid size. Please enter positive numbers.");
//     }
// }

//left top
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

// function handleUpdateGridSize() {
//     const target = document.getElementById('gridTargetSelect').value;
//     const width = parseInt(document.getElementById('gridWidth').value);
//     const height = parseInt(document.getElementById('gridHeight').value);
//     const cellWidth = width / grid.colCount;
//     const cellHeight = height / grid.rowCount;
//     const newRows = parseInt(document.getElementById('rowInput').value);
//     const newCols = parseInt(document.getElementById('colInput').value);

//     if (newRows > 0 && newCols > 0) {
//         if (target === 'grid') {
//             grid.resize(newRows, newCols, width, height);
//         } else if (target === 'palette') {
//             const currentPalette = paletteManager.getCurrentPalette();
//             if (currentPalette) {
//                 currentPalette.canvas.width = width;
//                 currentPalette.canvas.height = height;
//                 currentPalette.cellWidth = cellWidth;
//                 currentPalette.cellHeight = cellHeight;
//                 currentPalette.draw();
//             }
//         }

//         document.getElementById('cellWidth').value = cellWidth.toFixed(2);
//         document.getElementById('cellHeight').value = cellHeight.toFixed(2);
//     } else {
//         alert("Invalid grid size. Please enter positive numbers.");
//     }
// }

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

// セルサイズから更新
// function handleUpdateCellSize() {
//     const target = document.getElementById('gridTargetSelect').value;
//     const cellWidth = parseFloat(document.getElementById('cellWidth').value);
//     const cellHeight = parseFloat(document.getElementById('cellHeight').value);
//     const width = cellWidth * grid.colCount;
//     const height = cellHeight * grid.rowCount;
//     const newRows = parseInt(document.getElementById('rowInput').value);
//     const newCols = parseInt(document.getElementById('colInput').value);

//     if (newRows > 0 && newCols > 0) {
//         if (target === 'grid') {
//             grid.resize(grid.rowCount, grid.colCount, width, height);
//         } else if (target === 'palette') {
//             const currentPalette = paletteManager.getCurrentPalette();
//             if (currentPalette) {
//                 currentPalette.canvas.width = width;
//                 currentPalette.canvas.height = height;
//                 currentPalette.cellWidth = cellWidth;
//                 currentPalette.cellHeight = cellHeight;
//                 currentPalette.draw();
//             }
//         }
//         document.getElementById('gridWidth').value = width.toFixed(0);
//         document.getElementById('gridHeight').value = height.toFixed(0);
//     } else {
//         alert("Invalid grid size. Please enter positive numbers.");
//     }
// }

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


document.getElementById('isSquareCell').addEventListener('change', function() {
    grid.isSquareCell = this.checked;
});
document.getElementById('showGridLines').addEventListener('change', toggleGridLines);
document.getElementById('gridLineOpacity').addEventListener('input', updateGridLineOpacity);



document.getElementById('gridResizeButton').addEventListener('click', handleUpdateGridSize);
document.getElementById('cellResizeButton').addEventListener('click', handleUpdateCellSize);

document.getElementById('addRowColButton').addEventListener('click', handleAddRowCol);
document.getElementById('cellResizeLTButton').addEventListener('click', handleUpdateGridCountSize);
document.getElementById('anchorResizeButton').addEventListener('click', handleAnchorResizeGrid);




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


// Ensure only one checkbox is checked in each direction selector
document.querySelectorAll('.direction-selector').forEach(selector => {
    selector.addEventListener('change', (event) => {
        if (event.target.checked) {
            selector.querySelectorAll('input').forEach(checkbox => {
                if (checkbox !== event.target) checkbox.checked = false;
            });
        }
    });
});

// Initialize with center checkbox checked for resize
document.getElementById('resizeCenter').checked = true;


//#endregion



