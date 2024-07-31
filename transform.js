


class TransformManager {
    constructor(grid) {
        this.grid = grid;
    }

    // translate(target, dx, dy) {
    //     this.applyTransform(target, (x, y) => [x - dx, y - dy]);
    // }

    // scale(target, originRow, originCol, scaleX, scaleY) {
    //     this.applyTransform(target, (x, y) => [
    //         originCol + (x - originCol) / scaleX,
    //         originRow + (y - originRow) / scaleY
    //     ]);
    // }

    // rotate(target, originRow, originCol, angle) {
    //     const cos = Math.cos(angle);
    //     const sin = Math.sin(angle);
    //     this.applyTransform(target, (x, y) => [
    //         originCol + (x - originCol) * cos + (y - originRow) * sin,
    //         originRow - (x - originCol) * sin + (y - originRow) * cos
    //     ]);
    // }

    // flip(target, x1, y1, x2, y2) {
    //     const dx = x2 - x1;
    //     const dy = y2 - y1;
    //     const a = (dx * dx - dy * dy) / (dx * dx + dy * dy);
    //     const b = 2 * dx * dy / (dx * dx + dy * dy);
    //     this.applyTransform(target, (x, y) => [
    //         a * (x - x1) + b * (y - y1) + x1,
    //         b * (x - x1) - a * (y - y1) + y1
    //     ]);
    // }


    translate(targetObj, dx, dy) {
        this.applyTransformToTarget(targetObj, (x, y) => [x - dx, y - dy]);
    }

    scale(targetObj, originRow, originCol, scaleX, scaleY) {
        this.applyTransformToTarget(targetObj, (x, y) => [
            originCol + (x - originCol) / scaleX,
            originRow + (y - originRow) / scaleY
        ]);
    }

    rotate(targetObj, originRow, originCol, angle) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        this.applyTransformToTarget(targetObj, (x, y) => [
            originCol + (x - originCol) * cos + (y - originRow) * sin,
            originRow - (x - originCol) * sin + (y - originRow) * cos
        ]);
    }

    flip(targetObj, x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const a = (dx * dx - dy * dy) / (dx * dx + dy * dy);
        const b = 2 * dx * dy / (dx * dx + dy * dy);
        this.applyTransformToTarget(targetObj, (x, y) => [
            a * (x - x1) + b * (y - y1) + x1,
            b * (x - x1) - a * (y - y1) + y1
        ]);
    }

    // applyTransform(target, transformFunc) {
    //     const newCells = Array(this.grid.rowCount).fill().map(() =>
    //         Array(this.grid.colCount).fill(new Color(255, 255, 255, 0))
    //     );

    //     const processCell = (row, col) => {
    //         const [oldX, oldY] = transformFunc(col, row);
    //         const oldRow = Math.round(oldY);
    //         const oldCol = Math.round(oldX);
    //         if (this.grid.isValidIndex(oldRow, oldCol)) {
    //             if (target === 'selection') {
    //                 newCells[row][col] = this.grid.currentLayer.cells[oldRow][oldCol];
    //             } else {
    //                 newCells[row][col] = this.grid.getColorAtIndex(oldRow, oldCol);
    //             }
    //         }
    //     };

    //     if (Array.isArray(target)) {
    //         // グリッド全体の処理
    //         target.forEach((layer, index) => {
    //             for (let row = 0; row < this.grid.rowCount; row++) {
    //                 for (let col = 0; col < this.grid.colCount; col++) {
    //                     processCell(row, col);
    //                 }
    //             }
    //             this.grid.layers[index].cells = newCells.map(row => [...row]);
    //         });
    //     } else if (target.cells) {
    //         // 単一レイヤーの処理
    //         for (let row = 0; row < this.grid.rowCount; row++) {
    //             for (let col = 0; col < this.grid.colCount; col++) {
    //                 processCell(row, col);
    //             }
    //         }
    //         target.cells = newCells.map(row => [...row]);
    //     } else if (target === 'selection') {
    //         // 選択領域の処理
    //         const selection = this.grid.selectionManager.selection;
    //         if (selection) {
    //             for (let row = selection.minRow; row <= selection.maxRow; row++) {
    //                 for (let col = selection.minCol; col <= selection.maxCol; col++) {
    //                     processCell(row, col);
    //                 }
    //             }
    //             // 選択領域のみを更新
    //             for (let row = selection.minRow; row <= selection.maxRow; row++) {
    //                 for (let col = selection.minCol; col <= selection.maxCol; col++) {
    //                     this.grid.currentLayer.cells[row][col] = newCells[row][col];
    //                 }
    //             }
    //         }
    //     }

    //     this.grid.draw(); // グリッドを再描画
    // }


    applyTransformToTarget(targetObj, transformFunc) {
        const newCells = Array(this.grid.rowCount).fill().map(() =>
            Array(this.grid.colCount).fill(new Color(255, 255, 255, 0))
        );

        const processCell = (row, col) => {
            const [oldX, oldY] = transformFunc(col, row);
            const oldRow = Math.round(oldY);
            const oldCol = Math.round(oldX);
            if (this.grid.isValidIndex(oldRow, oldCol)) {
                newCells[row][col] = this.grid.getColorAtIndex(oldRow, oldCol);
            }
        };

        switch (targetObj.type) {
            case 'grid':
                for (let row = 0; row < this.grid.rowCount; row++) {
                    for (let col = 0; col < this.grid.colCount; col++) {
                        processCell(row, col);
                    }
                }
                targetObj.target.forEach(layer => {
                    layer.cells = newCells.map(row => [...row]);
                });
                break;
            case 'layer':
                for (let row = 0; row < this.grid.rowCount; row++) {
                    for (let col = 0; col < this.grid.colCount; col++) {
                        processCell(row, col);
                    }
                }
                targetObj.target.cells = newCells;
                break;
            case 'selection':
                if (targetObj.target) {
                    for (let row = targetObj.target.minRow; row <= targetObj.target.maxRow; row++) {
                        for (let col = targetObj.target.minCol; col <= targetObj.target.maxCol; col++) {
                            processCell(row, col);
                        }
                    }
                    for (let row = targetObj.target.minRow; row <= targetObj.target.maxRow; row++) {
                        for (let col = targetObj.target.minCol; col <= targetObj.target.maxCol; col++) {
                            this.grid.currentLayer.cells[row][col] = newCells[row][col];
                        }
                    }
                }
                break;
        }

        this.grid.draw();
    }
}



//#region アフィン


// function updateCurrentToolDisplay(toolName) {
//     document.getElementById('currentToolName').textContent = toolName;
// }



//#endregion




