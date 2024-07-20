

// 更新されたSelectionManagerクラス
class SelectionManager {
    constructor(grid) {
        this.grid = grid;
        this.selection = new Set();
        this.isSelecting = false;
        this.startCell = null;
        this.endCell = null;
        this.selectionMode = 'rectangle';
    }

    setSelectionMode(mode) {
        this.selectionMode = mode;
    }

    startSelection(row, col) {
        this.isSelecting = true;
        this.startCell = { row, col };
        this.endCell = { row, col };
        this.updateSelectionArea();
    }

    updateSelection(row, col) {
        if (this.isSelecting) {
            this.endCell = { row, col };
            this.updateSelectionArea();
        }
    }

    endSelection() {
        this.isSelecting = false;
        this.updateSelectionArea();
    }

    updateSelectionArea() {
        this.selection.clear();
        switch (this.selectionMode) {
            case 'rectangle':
                this.updateRectangleSelection();
                break;
            case 'individual':
            case 'lasso':
                this.toggleCell(this.endCell.row, this.endCell.col);
                break;
            case 'fill':
                this.fillSelection(this.startCell.row, this.startCell.col);
                break;
        }
        this.grid.drawSelectionOverlay();
    }

    updateRectangleSelection() {
        const minRow = Math.min(this.startCell.row, this.endCell.row);
        const maxRow = Math.max(this.startCell.row, this.endCell.row);
        const minCol = Math.min(this.startCell.col, this.endCell.col);
        const maxCol = Math.max(this.startCell.col, this.endCell.col);

        for (let row = minRow; row <= maxRow; row++) {
            for (let col = minCol; col <= maxCol; col++) {
                this.selection.add(`${row},${col}`);
            }
        }
    }

    toggleCell(row, col) {
        const cellKey = `${row},${col}`;
        if (this.selection.has(cellKey)) {
            this.selection.delete(cellKey);
        } else {
            this.selection.add(cellKey);
        }
    }

    fillSelection(row, col) {
        const targetColor = this.grid.getColorAtIndex(row, col);
        const stack = [[row, col]];

        while (stack.length > 0) {
            const [r, c] = stack.pop();
            if (r < 0 || r >= this.grid.rowCount || c < 0 || c >= this.grid.colCount) continue;
            if (this.selection.has(`${r},${c}`)) continue;
            if (!this.grid.colorEquals(this.grid.getColorAtIndex(r, c), targetColor)) continue;

            this.selection.add(`${r},${c}`);
            stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
        }
    }

    isSelected(row, col) {
        return this.selection.has(`${row},${col}`);
    }

    clearSelection() {
        this.selection.clear();
        this.grid.drawSelectionOverlay();
    }
}


// class SelectionManager {
//     constructor(grid) {
//         this.grid = grid;
//         this.selection = new Set(); // 選択されたセルの集合
//         this.isSelecting = false;
//         this.selectionMode = 'rectangle'; // 'rectangle', 'individual', 'fill', 'lasso'
//     }

//     startSelection(row, col) {
//         this.isSelecting = true;
//         switch (this.selectionMode) {
//             case 'rectangle':
//                 this.startCell = { row, col };
//                 this.endCell = { row, col };
//                 break;
//             case 'individual':
//             case 'lasso':
//                 this.toggleCell(row, col);
//                 break;
//             case 'fill':
//                 this.fillSelection(row, col);
//                 break;
//         }
//         this.updateSelectionOverlay();
//     }

//     updateSelection(row, col) {
//         if (!this.isSelecting) return;
//         switch (this.selectionMode) {
//             case 'rectangle':
//                 this.endCell = { row, col };
//                 this.updateRectangleSelection();
//                 break;
//             case 'individual':
//             case 'lasso':
//                 this.toggleCell(row, col);
//                 break;
//         }
//         this.updateSelectionOverlay();
//     }

//     endSelection() {
//         this.isSelecting = false;
//         if (this.selectionMode === 'lasso') {
//             this.completeLassoSelection();
//         }
//         this.updateSelectionOverlay();
//     }

//     toggleCell(row, col) {
//         const cellKey = `${row},${col}`;
//         if (this.selection.has(cellKey)) {
//             this.selection.delete(cellKey);
//         } else {
//             this.selection.add(cellKey);
//         }
//     }

//     updateRectangleSelection() {
//         this.selection.clear();
//         const minRow = Math.min(this.startCell.row, this.endCell.row);
//         const maxRow = Math.max(this.startCell.row, this.endCell.row);
//         const minCol = Math.min(this.startCell.col, this.endCell.col);
//         const maxCol = Math.max(this.startCell.col, this.endCell.col);

//         for (let row = minRow; row <= maxRow; row++) {
//             for (let col = minCol; col <= maxCol; col++) {
//                 this.selection.add(`${row},${col}`);
//             }
//         }
//     }

//     fillSelection(row, col) {
//         const targetColor = this.grid.getColorAtIndex(row, col);
//         const stack = [[row, col]];
//         this.selection.clear();

//         while (stack.length > 0) {
//             const [r, c] = stack.pop();
//             if (r < 0 || r >= this.grid.rowCount || c < 0 || c >= this.grid.colCount) continue;
//             if (this.selection.has(`${r},${c}`)) continue;
//             if (!this.grid.colorEquals(this.grid.getColorAtIndex(r, c), targetColor)) continue;

//             this.selection.add(`${r},${c}`);
//             stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
//         }
//     }

//     completeLassoSelection() {
//         // 投げ縄選択の完了処理（必要に応じて実装）
//     }

//     updateSelectionOverlay() {
//         this.grid.drawSelectionOverlay();
//     }

//     isSelected(row, col) {
//         return this.selection.has(`${row},${col}`);
//     }

//     clearSelection() {
//         this.selection.clear();
//         this.updateSelectionOverlay();
//     }
// }


// class SelectionManager {
//     constructor(grid) {
//         this.grid = grid;
//         this.selection = null;
//         this.isSelecting = false;
//         this.startCell = null;
//         this.endCell = null;
//     }

//     startSelection(row, col) {
//         this.isSelecting = true;
//         this.startCell = { row, col };
//         this.endCell = { row, col };
//         this.updateSelection();
//     }

//     updateSelection(row, col) {
//         if (this.isSelecting) {
//             this.endCell = { row, col };
//             this.updateSelectionArea();
//         }
//     }

//     endSelection() {
//         this.isSelecting = false;
//         this.updateSelection();
//     }

//     updateSelectionArea() {
//         const minRow = Math.min(this.startCell.row, this.endCell.row);
//         const maxRow = Math.max(this.startCell.row, this.endCell.row);
//         const minCol = Math.min(this.startCell.col, this.endCell.col);
//         const maxCol = Math.max(this.startCell.col, this.endCell.col);

//         this.selection = {
//             minRow, maxRow, minCol, maxCol
//         };

//         this.grid.drawSelectionOverlay();
//     }

//     clearSelection() {
//         this.selection = null;
//         this.grid.drawSelectionOverlay();
//     }

//     isSelected(row, col) {
//         if (!this.selection) return false;
//         return row >= this.selection.minRow && row <= this.selection.maxRow &&
//                col >= this.selection.minCol && col <= this.selection.maxCol;
//     }

//     // SelectionManager クラスに以下のメソッドを追加
//     copySelection() {
//         if (!this.selection) return null;

//         const { minRow, maxRow, minCol, maxCol } = this.selection;
//         const copiedCells = [];

//         for (let row = minRow; row <= maxRow; row++) {
//             const rowCells = [];
//             for (let col = minCol; col <= maxCol; col++) {
//                 rowCells.push(this.grid.getColorAtIndex(row, col));
//             }
//             copiedCells.push(rowCells);
//         }

//         return {
//             cells: copiedCells,
//             width: maxCol - minCol + 1,
//             height: maxRow - minRow + 1
//         };
//     }

//     pasteSelection(copiedData, targetRow, targetCol) {
//         if (!copiedData) return;

//         for (let row = 0; row < copiedData.height; row++) {
//             for (let col = 0; col < copiedData.width; col++) {
//                 const gridRow = targetRow + row;
//                 const gridCol = targetCol + col;
//                 if (this.grid.isValidIndex(gridRow, gridCol)) {
//                     this.grid.setColorAtIndex(gridRow, gridCol, copiedData.cells[row][col]);
//                 }
//             }
//         }
//         this.grid.draw();
//     }
// }
