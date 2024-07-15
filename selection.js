

class SelectionManager {
    constructor(grid) {
        this.grid = grid;
        this.selection = null;
        this.isSelecting = false;
        this.startCell = null;
        this.endCell = null;
    }

    startSelection(row, col) {
        this.isSelecting = true;
        this.startCell = { row, col };
        this.endCell = { row, col };
        this.updateSelection();
    }

    updateSelection(row, col) {
        if (this.isSelecting) {
            this.endCell = { row, col };
            this.updateSelectionArea();
        }
    }

    endSelection() {
        this.isSelecting = false;
        this.updateSelection();
    }

    updateSelectionArea() {
        const minRow = Math.min(this.startCell.row, this.endCell.row);
        const maxRow = Math.max(this.startCell.row, this.endCell.row);
        const minCol = Math.min(this.startCell.col, this.endCell.col);
        const maxCol = Math.max(this.startCell.col, this.endCell.col);

        this.selection = {
            minRow, maxRow, minCol, maxCol
        };

        this.grid.drawSelectionOverlay();
    }

    clearSelection() {
        this.selection = null;
        this.grid.drawSelectionOverlay();
    }

    isSelected(row, col) {
        if (!this.selection) return false;
        return row >= this.selection.minRow && row <= this.selection.maxRow &&
               col >= this.selection.minCol && col <= this.selection.maxCol;
    }

    // SelectionManager クラスに以下のメソッドを追加
    copySelection() {
        if (!this.selection) return null;

        const { minRow, maxRow, minCol, maxCol } = this.selection;
        const copiedCells = [];

        for (let row = minRow; row <= maxRow; row++) {
            const rowCells = [];
            for (let col = minCol; col <= maxCol; col++) {
                rowCells.push(this.grid.getColorAtIndex(row, col));
            }
            copiedCells.push(rowCells);
        }

        return {
            cells: copiedCells,
            width: maxCol - minCol + 1,
            height: maxRow - minRow + 1
        };
    }

    pasteSelection(copiedData, targetRow, targetCol) {
        if (!copiedData) return;

        for (let row = 0; row < copiedData.height; row++) {
            for (let col = 0; col < copiedData.width; col++) {
                const gridRow = targetRow + row;
                const gridCol = targetCol + col;
                if (this.grid.isValidIndex(gridRow, gridCol)) {
                    this.grid.setColorAtIndex(gridRow, gridCol, copiedData.cells[row][col]);
                }
            }
        }
        this.grid.draw();
    }
}
