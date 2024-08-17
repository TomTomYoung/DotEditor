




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

    setSelectionMode(mode) {
        this.selectionMode = mode;
    }

    isSelected(gridLayer, row, col) {
        return this.selection.has(`${row},${col}`);
    }

    addToSelection(gridLayer, row, col) {
        if (gridLayer.isValidIndex(row, col)) {
            this.selection.add(`${row},${col}`);
        }
    }

    removeFromSelection(gridLayer, row, col) {
        this.selection.delete(`${row},${col}`);
    }

    clearSelection(gridLayer) {
        this.selection.clear();
    }

    getSelectedCells(gridLayer) {
        return Array.from(this.selection).map(coord => {
            const [row, col] = coord.split(',').map(Number);
            return { row, col, color: gridLayer.getColorAtIndex(row, col) };
        });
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

    startSelection(grid, row, col) {
        this.isSelecting = true;
        this.startCell = { row, col };
        this.endCell = { row, col };
        if (this.selectionMode === 'individual') {
            this.toggleCell(grid, row, col);
            grid.drawSelectionOverlay();
        } else {
            this.updateSelectionArea(grid);
        }
    }

    updateSelection(grid, row, col) {
        if (this.isSelecting) {
            this.endCell = { row, col };
            this.updateSelectionArea(grid);
        }
    }

    endSelection(grid) {
        this.isSelecting = false;
        this.updateSelectionArea(grid);
    }

    updateSelectionArea(grid) {
        const selection = this.getSelection(grid);
        switch (this.selectionMode) {
            case 'rectangle':
                this.updateRectangleSelection(grid);
                break;
            case 'individual':
                break;
            case 'lasso':
                this.toggleCell(grid, this.endCell.row, this.endCell.col);
                break;
            case 'fill':
                this.updateFillSelection(grid, this.startCell.row, this.startCell.col);
                break;
        }
        grid.drawSelectionOverlay();
    }

    updateRectangleSelection(grid) {
        const selection = this.getSelection(grid);
        selection.clear();
        const minRow = Math.min(this.startCell.row, this.endCell.row);
        const maxRow = Math.max(this.startCell.row, this.endCell.row);
        const minCol = Math.min(this.startCell.col, this.endCell.col);
        const maxCol = Math.max(this.startCell.col, this.endCell.col);
        for (let row = minRow; row <= maxRow; row++) {
            for (let col = minCol; col <= maxCol; col++) {
                selection.add(`${row},${col}`);
            }
        }
    }

    updateFillSelection(gridLayer, row, col) {
        const selection = this.getSelection(gridLayer);
        selection.clear();
        const targetColor = gridLayer.getColorAtIndex(row, col);
        const stack = [[row, col]];

        while (stack.length > 0) {
            const [r, c] = stack.pop();
            if (r < 0 || r >= gridLayer.rowCount || c < 0 || c >= gridLayer.colCount) continue;
            if (selection.has(`${r},${c}`)) continue;
            if (!gridLayer.colorEquals(gridLayer.getColorAtIndex(r, c), targetColor)) continue;

            selection.add(`${r},${c}`);
            stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
        }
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

    clearSelection(grid) {
        const selection = this.getSelection(grid);
        selection.clear();
        grid.drawSelectionOverlay();
    }
}

