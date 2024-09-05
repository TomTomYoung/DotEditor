




class SelectionManager {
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

    // setSelectionMode(mode) {
    //     this.selectionMode = mode;
    // }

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

    // startSelection(grid, row, col) {
    //     this.isSelecting = true;
    //     this.startCell = { row, col };
    //     this.endCell = { row, col };
    //     if (this.selectionMode === 'individual') {
    //         this.toggleCell(grid, row, col);
    //         this.drawSelectionOverlay(grid);
    //     } else {
    //         this.updateSelectionArea(grid);
    //     }
    // }

    // updateSelection(grid, row, col) {
    //     if (this.isSelecting) {
    //         this.endCell = { row, col };
    //         this.updateSelectionArea(grid);
    //     }
    // }

    // endSelection(grid) {
    //     this.isSelecting = false;
    //     this.updateSelectionArea(grid);
    // }

    // updateSelectionArea(grid) {
    //     const selection = this.getSelection(grid);
    //     switch (this.selectionMode) {
    //         case 'rectangle':
    //             this.updateRectangleSelection(grid);
    //             break;
    //         case 'individual':
    //             break;
    //         case 'lasso':
    //             this.toggleCell(grid, this.endCell.row, this.endCell.col);
    //             break;
    //         case 'fill':
    //             this.updateFillSelection(grid, this.startCell.row, this.startCell.col);
    //             break;
    //     }
    //     this.drawSelectionOverlay(grid);
    // }

    // updateRectangleSelection(grid) {
    //     const selection = this.getSelection(grid);
    //     selection.clear();
    //     const minRow = Math.min(this.startCell.row, this.endCell.row);
    //     const maxRow = Math.max(this.startCell.row, this.endCell.row);
    //     const minCol = Math.min(this.startCell.col, this.endCell.col);
    //     const maxCol = Math.max(this.startCell.col, this.endCell.col);
    //     for (let row = minRow; row <= maxRow; row++) {
    //         for (let col = minCol; col <= maxCol; col++) {
    //             selection.add(`${row},${col}`);
    //         }
    //     }
    // }

    // updateFillSelection(grid, row, col) {
    //     const selection = this.getSelection(grid);
    //     selection.clear();
    //     const targetColor = grid.getColorAtIndex(row, col);
    //     const stack = [[row, col]];

    //     while (stack.length > 0) {
    //         const [r, c] = stack.pop();
    //         if (r < 0 || r >= grid.rowCount || c < 0 || c >= grid.colCount) continue;
    //         if (selection.has(`${r},${c}`)) continue;
    //         if (!grid.colorEquals(grid.getColorAtIndex(r, c), targetColor)) continue;

    //         selection.add(`${r},${c}`);
    //         stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
    //     }
    // }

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
        this.drawSelectionOverlay(selectTarget);
    }

    drawSelectionOverlay(layerHolder) {
        if(!layerHolder.sourceType){return;}
        if(!layerHolder.sourceType==='layer'){return;}
        const surfaceLayer = layerHolder.getSurfaceLayer();

        surfaceLayer.cells = Array(layerHolder.rowCount).fill().map(() => Array(layerHolder.colCount).fill(new Color(255, 255, 255, 0)));
        
        this.getSelection(layerHolder).forEach(cellKey => {
            const [row, col] = cellKey.split(',').map(Number);
            surfaceLayer.cells[row][col] = new Color(0, 0, 0, 128);
        });

        layerHolder.draw();
    }    

}

