



// 更新されたSelectionManagerクラス
// class SelectionManager {
//     constructor(grid) {
//         this.grid = grid;
//         this.selection = new Set();
//         this.isSelecting = false;
//         this.startCell = null;
//         this.endCell = null;
//         this.selectionMode = 'rectangle';
//     }

//     setSelectionMode(mode) {
//         this.selectionMode = mode;
//     }

//     startSelection(row, col) {
//         this.isSelecting = true;
//         this.startCell = { row, col };
//         this.endCell = { row, col };
//         if(this.selectionMode==='individual'){
//             this.toggleCell(row, col);
//             this.grid.drawSelectionOverlay();
//         } else {
//             this.updateSelectionArea();
//         }
//     }

//     updateSelection(row, col) {
//         if (this.isSelecting) {
//             this.endCell = { row, col };
//             this.updateSelectionArea();
//         }
//     }

//     updateRectangleSelection(row, col) {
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

//     updateFillSelection(row, col) {
//         this.selection.clear();
//         const targetColor = this.grid.getColorAtIndex(row, col);
//         const stack = [[row, col]];

//         while (stack.length > 0) {
//             const [r, c] = stack.pop();
//             if (r < 0 || r >= this.grid.rowCount || c < 0 || c >= this.grid.colCount) continue;
//             if (this.selection.has(`${r},${c}`)) continue;
//             if (!this.grid.colorEquals(this.grid.getColorAtIndex(r, c), targetColor)) continue;

//             this.selection.add(`${r},${c}`);
//             stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
//         }
//     }        



//     endSelection() {
//         this.isSelecting = false;
//         this.updateSelectionArea();
//     }

//     updateSelectionArea() {    
//         // if (this.selectionMode === 'rectangle') {
//         //     this.selection.clear();  // 'rectangle' モードのときだけクリアする
//         // }            
//         switch (this.selectionMode) {
//             case 'rectangle':                
//                 this.updateRectangleSelection();
//                 break;
//             case 'individual':
//                 break;
//             case 'lasso':
//                 this.toggleCell(this.endCell.row, this.endCell.col);
//                 break;
//             case 'fill':
//                 this.updateFillSelection(this.startCell.row, this.startCell.col);
//                 break;
//         }
//         this.grid.drawSelectionOverlay();
//     }

//     // updateRectangleSelection() {
//     //     const minRow = Math.min(this.startCell.row, this.endCell.row);
//     //     const maxRow = Math.max(this.startCell.row, this.endCell.row);
//     //     const minCol = Math.min(this.startCell.col, this.endCell.col);
//     //     const maxCol = Math.max(this.startCell.col, this.endCell.col);

//     //     for (let row = minRow; row <= maxRow; row++) {
//     //         for (let col = minCol; col <= maxCol; col++) {
//     //             this.selection.add(`${row},${col}`);
//     //         }
//     //     }
//     // }

//     addCell(row, col){
//         const cellKey = `${row},${col}`;
//         this.selection.add(cellKey);   
//     }

//     subCell(row, col){
//         const cellKey = `${row},${col}`;
//         if (this.selection.has(cellKey)) {            
//             this.selection.delete(cellKey);
//         }       
//     }

//     toggleCell(row, col) {
//         const cellKey = `${row},${col}`;
//         if (this.selection.has(cellKey)) {            
//             this.selection.delete(cellKey);
//         } else {
//             this.selection.add(cellKey);            
//         }
//     }

//     // fillSelection(row, col) {
//     //     const targetColor = this.grid.getColorAtIndex(row, col);
//     //     const stack = [[row, col]];

//     //     while (stack.length > 0) {
//     //         const [r, c] = stack.pop();
//     //         if (r < 0 || r >= this.grid.rowCount || c < 0 || c >= this.grid.colCount) continue;
//     //         if (this.selection.has(`${r},${c}`)) continue;
//     //         if (!this.grid.colorEquals(this.grid.getColorAtIndex(r, c), targetColor)) continue;

//     //         this.selection.add(`${r},${c}`);
//     //         stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
//     //     }
//     // }

//     isSelected(row, col) {
//         return this.selection.has(`${row},${col}`);
//     }

//     clearSelection() {
//         this.selection.clear();
//         this.grid.drawSelectionOverlay();
//     }
// }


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

    updateFillSelection(grid, row, col) {
        const selection = this.getSelection(grid);
        selection.clear();
        const targetColor = grid.getColorAtIndex(row, col);
        const stack = [[row, col]];

        while (stack.length > 0) {
            const [r, c] = stack.pop();
            if (r < 0 || r >= grid.rowCount || c < 0 || c >= grid.colCount) continue;
            if (selection.has(`${r},${c}`)) continue;
            if (!grid.colorEquals(grid.getColorAtIndex(r, c), targetColor)) continue;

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

