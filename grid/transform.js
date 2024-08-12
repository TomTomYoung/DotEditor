


// class TransformManager {
//     constructor(grid) {
//         this.grid = grid;
//     }

//     // translate(target, dx, dy) {
//     //     this.applyTransform(target, (x, y) => [x - dx, y - dy]);
//     // }

//     // scale(target, originRow, originCol, scaleX, scaleY) {
//     //     this.applyTransform(target, (x, y) => [
//     //         originCol + (x - originCol) / scaleX,
//     //         originRow + (y - originRow) / scaleY
//     //     ]);
//     // }

//     // rotate(target, originRow, originCol, angle) {
//     //     const cos = Math.cos(angle);
//     //     const sin = Math.sin(angle);
//     //     this.applyTransform(target, (x, y) => [
//     //         originCol + (x - originCol) * cos + (y - originRow) * sin,
//     //         originRow - (x - originCol) * sin + (y - originRow) * cos
//     //     ]);
//     // }

//     // flip(target, x1, y1, x2, y2) {
//     //     const dx = x2 - x1;
//     //     const dy = y2 - y1;
//     //     const a = (dx * dx - dy * dy) / (dx * dx + dy * dy);
//     //     const b = 2 * dx * dy / (dx * dx + dy * dy);
//     //     this.applyTransform(target, (x, y) => [
//     //         a * (x - x1) + b * (y - y1) + x1,
//     //         b * (x - x1) - a * (y - y1) + y1
//     //     ]);
//     // }


//     translate(targetObj, dx, dy) {
//         this.applyTransformToTarget(targetObj, (x, y) => [x - dx, y - dy]);
//     }

//     scale(targetObj, originRow, originCol, scaleX, scaleY) {
//         this.applyTransformToTarget(targetObj, (x, y) => [
//             originCol + (x - originCol) / scaleX,
//             originRow + (y - originRow) / scaleY
//         ]);
//     }

//     rotate(targetObj, originRow, originCol, angle) {
//         const cos = Math.cos(angle);
//         const sin = Math.sin(angle);
//         this.applyTransformToTarget(targetObj, (x, y) => [
//             originCol + (x - originCol) * cos + (y - originRow) * sin,
//             originRow - (x - originCol) * sin + (y - originRow) * cos
//         ]);
//     }

//     flip(targetObj, x1, y1, x2, y2) {
//         const dx = x2 - x1;
//         const dy = y2 - y1;
//         const a = (dx * dx - dy * dy) / (dx * dx + dy * dy);
//         const b = 2 * dx * dy / (dx * dx + dy * dy);
//         this.applyTransformToTarget(targetObj, (x, y) => [
//             a * (x - x1) + b * (y - y1) + x1,
//             b * (x - x1) - a * (y - y1) + y1
//         ]);
//     }

//     // applyTransform(target, transformFunc) {
//     //     const newCells = Array(this.grid.rowCount).fill().map(() =>
//     //         Array(this.grid.colCount).fill(new Color(255, 255, 255, 0))
//     //     );

//     //     const processCell = (row, col) => {
//     //         const [oldX, oldY] = transformFunc(col, row);
//     //         const oldRow = Math.round(oldY);
//     //         const oldCol = Math.round(oldX);
//     //         if (this.grid.isValidIndex(oldRow, oldCol)) {
//     //             if (target === 'selection') {
//     //                 newCells[row][col] = this.grid.currentLayer.cells[oldRow][oldCol];
//     //             } else {
//     //                 newCells[row][col] = this.grid.getColorAtIndex(oldRow, oldCol);
//     //             }
//     //         }
//     //     };

//     //     if (Array.isArray(target)) {
//     //         // グリッド全体の処理
//     //         target.forEach((layer, index) => {
//     //             for (let row = 0; row < this.grid.rowCount; row++) {
//     //                 for (let col = 0; col < this.grid.colCount; col++) {
//     //                     processCell(row, col);
//     //                 }
//     //             }
//     //             this.grid.layers[index].cells = newCells.map(row => [...row]);
//     //         });
//     //     } else if (target.cells) {
//     //         // 単一レイヤーの処理
//     //         for (let row = 0; row < this.grid.rowCount; row++) {
//     //             for (let col = 0; col < this.grid.colCount; col++) {
//     //                 processCell(row, col);
//     //             }
//     //         }
//     //         target.cells = newCells.map(row => [...row]);
//     //     } else if (target === 'selection') {
//     //         // 選択領域の処理
//     //         const selection = this.grid.selectionManager.selection;
//     //         if (selection) {
//     //             for (let row = selection.minRow; row <= selection.maxRow; row++) {
//     //                 for (let col = selection.minCol; col <= selection.maxCol; col++) {
//     //                     processCell(row, col);
//     //                 }
//     //             }
//     //             // 選択領域のみを更新
//     //             for (let row = selection.minRow; row <= selection.maxRow; row++) {
//     //                 for (let col = selection.minCol; col <= selection.maxCol; col++) {
//     //                     this.grid.currentLayer.cells[row][col] = newCells[row][col];
//     //                 }
//     //             }
//     //         }
//     //     }

//     //     this.grid.draw(); // グリッドを再描画
//     // }


//     applyTransformToTarget(targetObj, transformFunc) {
//         const newCells = Array(this.grid.rowCount).fill().map(() =>
//             Array(this.grid.colCount).fill(new Color(255, 255, 255, 0))
//         );

//         const processCell = (row, col) => {
//             const [oldX, oldY] = transformFunc(col, row);
//             const oldRow = Math.round(oldY);
//             const oldCol = Math.round(oldX);
//             if (this.grid.isValidIndex(oldRow, oldCol)) {
//                 newCells[row][col] = this.grid.getColorAtIndex(oldRow, oldCol);
//             }
//         };

//         switch (targetObj.type) {
//             case 'grid':
//                 for (let row = 0; row < this.grid.rowCount; row++) {
//                     for (let col = 0; col < this.grid.colCount; col++) {
//                         processCell(row, col);
//                     }
//                 }
//                 targetObj.target.forEach(layer => {
//                     layer.cells = newCells.map(row => [...row]);
//                 });
//                 break;
//             case 'layer':
//                 for (let row = 0; row < this.grid.rowCount; row++) {
//                     for (let col = 0; col < this.grid.colCount; col++) {
//                         processCell(row, col);
//                     }
//                 }
//                 targetObj.target.cells = newCells;
//                 break;
//             case 'selection':
//                 if (targetObj.target) {
//                     for (let row = targetObj.target.minRow; row <= targetObj.target.maxRow; row++) {
//                         for (let col = targetObj.target.minCol; col <= targetObj.target.maxCol; col++) {
//                             processCell(row, col);
//                         }
//                     }
//                     for (let row = targetObj.target.minRow; row <= targetObj.target.maxRow; row++) {
//                         for (let col = targetObj.target.minCol; col <= targetObj.target.maxCol; col++) {
//                             this.grid.currentLayer.cells[row][col] = newCells[row][col];
//                         }
//                     }
//                 }
//                 break;
//         }

//         this.grid.draw();
//     }
// }



// //#region アフィン


// // function updateCurrentToolDisplay(toolName) {
// //     document.getElementById('currentToolName').textContent = toolName;
// // }



// //#endregion

class TransformManager {
    constructor(grid) {
        this.grid = grid;
        this.transformStack = [];
        this.currentTransform = this.createIdentityTransform();
    }

    createIdentityTransform() {
        return {
            translate: { x: 0, y: 0 },
            scale: { x: 1, y: 1 },
            rotate: 0,
            flip: { horizontal: false, vertical: false }
        };
    }

    translate(dx, dy, target = 'current') {
        const transform = { ...this.currentTransform, translate: { x: dx, y: dy } };
        this.applyTransform(transform, target);
    }

    scale(sx, sy, centerX, centerY, target = 'current') {
        const transform = {
            ...this.currentTransform,
            scale: { x: sx, y: sy },
            translate: {
                x: centerX - centerX * sx,
                y: centerY - centerY * sy
            }
        };
        this.applyTransform(transform, target);
    }

    rotate(angle, centerX, centerY, target = 'current') {
        const transform = {
            ...this.currentTransform,
            rotate: angle,
            translate: {
                x: centerX - centerX * Math.cos(angle) + centerY * Math.sin(angle),
                y: centerY - centerX * Math.sin(angle) - centerY * Math.cos(angle)
            }
        };
        this.applyTransform(transform, target);
    }

    flip(horizontal, vertical, target = 'current') {
        const transform = {
            ...this.currentTransform,
            flip: { horizontal, vertical }
        };
        this.applyTransform(transform, target);
    }

    applyTransform(transform, target = 'current') {
        this.transformStack.push(this.currentTransform);
        this.currentTransform = transform;

        let targetLayer;
        if (target === 'current') {
            targetLayer = this.grid.layerManager.getCurrentLayer();
        } else if (target === 'all') {
            this.grid.layerManager.layers.forEach(layer => this.transformLayer(layer, transform));
            this.grid.draw();
            return;
        } else {
            targetLayer = this.grid.layerManager.getLayer(target);
        }

        if (targetLayer) {
            this.transformLayer(targetLayer, transform);
            this.grid.draw();
        }
    }

    transformLayer(layer, transform) {
        const newCells = Array(this.grid.rowCount).fill().map(() => 
            Array(this.grid.colCount).fill(new Color(255, 255, 255, 0))
        );

        for (let y = 0; y < this.grid.rowCount; y++) {
            for (let x = 0; x < this.grid.colCount; x++) {
                const { sourceX, sourceY } = this.getSourceCoordinates(x, y, transform);
                if (this.grid.isValidIndex(sourceY, sourceX)) {
                    newCells[y][x] = layer.cells[sourceY][sourceX];
                }
            }
        }

        layer.cells = newCells;
    }

    getSourceCoordinates(x, y, transform) {
        // 変換の逆適用
        let sourceX = x - transform.translate.x;
        let sourceY = y - transform.translate.y;

        // 回転の逆適用
        const cosTheta = Math.cos(-transform.rotate);
        const sinTheta = Math.sin(-transform.rotate);
        const rotatedX = sourceX * cosTheta - sourceY * sinTheta;
        const rotatedY = sourceX * sinTheta + sourceY * cosTheta;
        sourceX = rotatedX;
        sourceY = rotatedY;

        // スケーリングの逆適用
        sourceX /= transform.scale.x;
        sourceY /= transform.scale.y;

        // 反転の適用
        if (transform.flip.horizontal) {
            sourceX = this.grid.colCount - 1 - sourceX;
        }
        if (transform.flip.vertical) {
            sourceY = this.grid.rowCount - 1 - sourceY;
        }

        return { sourceX: Math.round(sourceX), sourceY: Math.round(sourceY) };
    }

    previewTransform(grid, transform, target = 'current') {
        // プレビュー用の一時的なキャンバスを作成
        const previewCanvas = document.createElement('canvas');
        previewCanvas.width = grid.width;
        previewCanvas.height = grid.height;
        const ctx = previewCanvas.getContext('2d');

        // 変換を適用
        ctx.save();
        ctx.translate(transform.translate.x, transform.translate.y);
        ctx.rotate(grid, transform.rotate);
        ctx.scale(transform.scale.x, transform.scale.y);
        if (transform.flip.horizontal) ctx.scale(-1, 1);
        if (transform.flip.vertical) ctx.scale(1, -1);

        // ターゲットレイヤーを描画
        let targetLayer;
        if (target === 'current') {
            targetLayer = this.grid.layerManager.getCurrentLayer();
        } else if (target === 'all') {
            this.grid.layerManager.layers.forEach(layer => this.drawLayer(ctx, layer));
        } else {
            targetLayer = this.grid.layerManager.getLayer(target);
        }

        if (targetLayer) {
            this.drawLayer(ctx, targetLayer);
        }

        ctx.restore();

        return previewCanvas;
    }

    drawLayer(ctx, layer) {
        for (let y = 0; y < this.grid.rowCount; y++) {
            for (let x = 0; x < this.grid.colCount; x++) {
                const color = layer.cells[y][x];
                ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})`;
                ctx.fillRect(x * this.grid.cellWidth, y * this.grid.cellHeight, this.grid.cellWidth, this.grid.cellHeight);
            }
        }
    }

    undo() {
        if (this.transformStack.length > 0) {
            this.currentTransform = this.transformStack.pop();
            this.grid.draw();
        }
    }

    reset() {
        this.currentTransform = this.createIdentityTransform();
        this.transformStack = [];
        this.grid.draw();
    }
}


