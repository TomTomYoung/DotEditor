// modules/manager/transformManager.js




// class TransformManager {
//     constructor() {
//         if (TransformManager.instance) {
//             return TransformManager.instance;
//         }
//         TransformManager.instance = this;
//         this.transforms = new Map();
//         this.transformStacks = new Map();
//     }

//     static getInstance() {
//         if (!TransformManager.instance) {
//             TransformManager.instance = new TransformManager();
//         }
//         return TransformManager.instance;
//     }

//     getTransform(target) {
//         if (!this.transforms.has(target.id)) {
//             this.transforms.set(target.id, this.createIdentityTransform());
//         }
//         return this.transforms.get(target.id);
//     }

//     getTransformStack(target) {
//         if (!this.transformStacks.has(target.id)) {
//             this.transformStacks.set(target.id, []);
//         }
//         return this.transformStacks.get(target.id);
//     }

//     createIdentityTransform() {
//         return {
//             translate: { x: 0, y: 0 },
//             scale: { x: 1, y: 1 },
//             rotate: 0,
//             flip: { horizontal: false, vertical: false }
//         };
//     }

//     translate(target, dx, dy) {
//         const transform = { 
//             ...this.getTransform(target), 
//             translate: { 
//                 x: this.getTransform(target).translate.x + dx, 
//                 y: this.getTransform(target).translate.y + dy 
//             } 
//         };
//         this.applyTransform(target, transform);
//     }

//     scale(target, sx, sy, centerX, centerY) {
//         const currentTransform = this.getTransform(target);
//         const transform = {
//             ...currentTransform,
//             scale: { 
//                 x: currentTransform.scale.x * sx, 
//                 y: currentTransform.scale.y * sy 
//             },
//             translate: {
//                 x: currentTransform.translate.x + (centerX - centerX * sx),
//                 y: currentTransform.translate.y + (centerY - centerY * sy)
//             }
//         };
//         this.applyTransform(target, transform);
//     }

//     rotate(target, angle, centerX, centerY) {
//         const currentTransform = this.getTransform(target);
//         const newAngle = currentTransform.rotate + angle;
//         const transform = {
//             ...currentTransform,
//             rotate: newAngle,
//             translate: {
//                 x: currentTransform.translate.x + (centerX - centerX * Math.cos(angle) + centerY * Math.sin(angle)),
//                 y: currentTransform.translate.y + (centerY - centerX * Math.sin(angle) - centerY * Math.cos(angle))
//             }
//         };
//         this.applyTransform(target, transform);
//     }

//     flip(target, horizontal, vertical) {
//         const currentTransform = this.getTransform(target);
//         const transform = {
//             ...currentTransform,
//             flip: { 
//                 horizontal: horizontal ? !currentTransform.flip.horizontal : currentTransform.flip.horizontal,
//                 vertical: vertical ? !currentTransform.flip.vertical : currentTransform.flip.vertical
//             }
//         };
//         this.applyTransform(target, transform);
//     }

//     applyTransform(target, transform) {
//         const transformStack = this.getTransformStack(target);
//         transformStack.push(this.getTransform(target));
//         this.transforms.set(target.id, transform);

//         if (target.identifier === 'grid') {
//             target.layerManager.layers.forEach(layer => this.transformGridLayer(target, layer, transform));
//         } else if (target.identifier === 'layer') {
//             this.transformGridLayer(target.grid, target, transform);
//         }

//         if (target.identifier === 'grid' || target.grid) {
//             (target.grid || target).draw();
//         }
//     }

//     // applyTransform(target, transformFunc) {
//     //     const newCells = Array(this.grid.rowCount).fill().map(() =>Array(this.grid.colCount).fill(newColor(255, 255, 255, 0))
//     //     );
    
//     //     const processCell = (row, col) => {
//     //         const [newX, newY] = transformFunc(col, row);
//     //         const roundedX = Math.round(newX);
//     //         const roundedY = Math.round(newY);
//     //         if (this.grid.isValidIndex(roundedY, roundedX)) {
//     //             newCells[roundedY][roundedX] = this.grid.getColorAtIndex(row, col);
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
//     //         // 単一レイヤーの処理for (let row = 0; row < this.grid.rowCount; row++) {
//     //             for (let col = 0; col < this.grid.colCount; col++) {
//     //                 processCell(row, col);
//     //             }            
//     //         target.cells = newCells.map(row => [...row]);
//     //     } else if (target === 'selection') {
//     //         // 選択領域の処理const selection = this.grid.selectionManager.selection;
//     //         if (selection) {
//     //             for (let row = selection.minRow; row <= selection.maxRow; row++) {
//     //                 for (let col = selection.minCol; col <= selection.maxCol; col++) {
//     //                     processCell(row, col);
//     //                 }
//     //             }
//     //             // 選択領域のみを更新for (let row = selection.minRow; row <= selection.maxRow; row++) {
//     //                 for (let col = selection.minCol; col <= selection.maxCol; col++) {
//     //                     this.grid.currentLayer.cells[row][col] = newCells[row][col];
//     //                 }
//     //             }
//     //         }
//     //     }
    
//     //     this.grid.draw(); // グリッドを再描画
//     // }

//     transformGridLayer(grid, layer, transform) {
//         const newCells = Array(grid.rowCount).fill().map(() => 
//             Array(grid.colCount).fill(new Color(255, 255, 255, 0))
//         );

//         for (let y = 0; y < grid.rowCount; y++) {
//             for (let x = 0; x < grid.colCount; x++) {
//                 const { sourceX, sourceY } = this.getSourceGridCoordinates(grid, x, y, transform);
//                 if (grid.isValidIndex(sourceY, sourceX)) {
//                     newCells[y][x] = layer.cells[sourceY][sourceX];
//                 }
//             }
//         }

//         layer.cells = newCells;
//     }

//     //逆変換して元座標を取得
//     getSourceGridCoordinates(grid, x, y, transform) {
//         let sourceX = x - transform.translate.x;
//         let sourceY = y - transform.translate.y;

//         const cosTheta = Math.cos(-transform.rotate);
//         const sinTheta = Math.sin(-transform.rotate);
//         const rotatedX = sourceX * cosTheta - sourceY * sinTheta;
//         const rotatedY = sourceX * sinTheta + sourceY * cosTheta;
//         sourceX = rotatedX;
//         sourceY = rotatedY;

//         sourceX /= transform.scale.x;
//         sourceY /= transform.scale.y;

//         if (transform.flip.horizontal) {
//             sourceX = grid.colCount - 1 - sourceX;
//         }
//         if (transform.flip.vertical) {
//             sourceY = grid.rowCount - 1 - sourceY;
//         }

//         return { sourceX: Math.round(sourceX), sourceY: Math.round(sourceY) };
//     }

//     previewTransform(target, transform) {
//         const grid = target.identifier === 'grid' ? target : target.grid;
//         const previewCanvas = document.createElement('canvas');
//         previewCanvas.width = grid.width;
//         previewCanvas.height = grid.height;
//         const ctx = previewCanvas.getContext('2d');

//         ctx.save();
//         ctx.translate(transform.translate.x, transform.translate.y);
//         ctx.rotate(transform.rotate);
//         ctx.scale(transform.scale.x, transform.scale.y);
//         if (transform.flip.horizontal) ctx.scale(-1, 1);
//         if (transform.flip.vertical) ctx.scale(1, -1);

//         if (target.identifier === 'grid') {
//             target.layerManager.layers.forEach(layer => this.drawLayer(ctx, grid, layer));
//         } else if (target.identifier === 'layer') {
//             this.drawLayer(ctx, grid, target);
//         }

//         ctx.restore();

//         return previewCanvas;
//     }

//     drawLayer(ctx, grid, layer) {
//         for (let y = 0; y < layer.cells.length; y++) {
//             for (let x = 0; x < layer.cells[y].length; x++) {
//                 const color = layer.cells[y][x];
//                 ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})`;
//                 ctx.fillRect(x * grid.cellWidth, y * grid.cellHeight, grid.cellWidth, grid.cellHeight);
//             }
//         }
//     }

//     undo(target) {
//         const transformStack = this.getTransformStack(target);
//         if (transformStack.length > 0) {
//             const previousTransform = transformStack.pop();
//             this.transforms.set(target.id, previousTransform);
//             this.applyTransform(target, previousTransform);
//         }
//     }

//     reset(target) {
//         const identityTransform = this.createIdentityTransform();
//         this.transforms.set(target.id, identityTransform);
//         this.transformStacks.set(target.id, []);
//         this.applyTransform(target, identityTransform);
//     }

//     getTransformParams(target) {
//         const transform = this.getTransform(target);
//         return {
//             translateX: transform.translate.x.toFixed(2),
//             translateY: transform.translate.y.toFixed(2),
//             scaleX: transform.scale.x.toFixed(2),
//             scaleY: transform.scale.y.toFixed(2),
//             rotate: (transform.rotate * 180 / Math.PI).toFixed(2),
//             flipHorizontal: transform.flip.horizontal,
//             flipVertical: transform.flip.vertical
//         };
//     }

//     updateTransformInfo(target) {
//         const params = this.getTransformParams(target);
//         document.getElementById('transformTranslateX').textContent = params.translateX;
//         document.getElementById('transformTranslateY').textContent = params.translateY;
//         document.getElementById('transformScaleX').textContent = params.scaleX;
//         document.getElementById('transformScaleY').textContent = params.scaleY;
//         document.getElementById('transformRotate').textContent = params.rotate;
//         document.getElementById('transformFlipHorizontal').textContent = params.flipHorizontal;
//         document.getElementById('transformFlipVertical').textContent = params.flipVertical;
//     }
// }




// class TransformManager {
//     constructor() {
//         if (TransformManager.instance) {
//             return TransformManager.instance;
//         }
//         TransformManager.instance = this;
//         this.transforms = new Map();
//         this.transformStacks = new Map();
//     }

//     static getInstance() {
//         if (!TransformManager.instance) {
//             TransformManager.instance = new TransformManager();
//         }
//         return TransformManager.instance;
//     }

//     getTransform(target) {
//         if (!this.transforms.has(target.id)) {
//             this.transforms.set(target.id, this.createIdentityTransform());
//         }
//         return this.transforms.get(target.id);
//     }

//     getTransformStack(target) {
//         if (!this.transformStacks.has(target.id)) {
//             this.transformStacks.set(target.id, []);
//         }
//         return this.transformStacks.get(target.id);
//     }

//     createIdentityTransform() {
//         return {
//             translate: { x: 0, y: 0 },
//             scale: { x: 1, y: 1 },
//             rotate: 0,
//             flip: { horizontal: false, vertical: false }
//         };
//     }

//     translate(target, dx, dy) {
//         const transform = { 
//             ...this.getTransform(target), 
//             translate: { 
//                 x: this.getTransform(target).translate.x + dx, 
//                 y: this.getTransform(target).translate.y + dy 
//             } 
//         };
//         this.applyTransform(target, transform);
//     }

//     scale(target, sx, sy, centerX, centerY) {
//         const currentTransform = this.getTransform(target);
//         const transform = {
//             ...currentTransform,
//             scale: { 
//                 x: currentTransform.scale.x * sx, 
//                 y: currentTransform.scale.y * sy 
//             },
//             translate: {
//                 x: currentTransform.translate.x + (centerX - centerX * sx),
//                 y: currentTransform.translate.y + (centerY - centerY * sy)
//             }
//         };
//         this.applyTransform(target, transform);
//     }

//     rotate(target, angle, centerX, centerY) {
//         const currentTransform = this.getTransform(target);
//         const newAngle = currentTransform.rotate + angle;
//         const transform = {
//             ...currentTransform,
//             rotate: newAngle,
//             translate: {
//                 x: currentTransform.translate.x + (centerX - centerX * Math.cos(angle) + centerY * Math.sin(angle)),
//                 y: currentTransform.translate.y + (centerY - centerX * Math.sin(angle) - centerY * Math.cos(angle))
//             }
//         };
//         this.applyTransform(target, transform);
//     }

//     flip(target, horizontal, vertical) {
//         const currentTransform = this.getTransform(target);
//         const transform = {
//             ...currentTransform,
//             flip: { 
//                 horizontal: horizontal ? !currentTransform.flip.horizontal : currentTransform.flip.horizontal,
//                 vertical: vertical ? !currentTransform.flip.vertical : currentTransform.flip.vertical
//             }
//         };
//         this.applyTransform(target, transform);
//     }

//     applyTransform(target, transform) {
//         const transformStack = this.getTransformStack(target);
//         transformStack.push(this.getTransform(target));
//         this.transforms.set(target.id, transform);

//         if (target.identifier === 'grid') {
//             target.layers.forEach(layer => this.transformLayer(layer, transform, target));
//         } else if (target.identifier === 'layer') {
//             this.transformLayer(target, transform, target.grid);
//         }

//         if (target.identifier === 'grid' || target.grid) {
//             (target.grid || target).draw();
//         }
//     }

//     transformLayer(layer, transform, grid) {
//         const newCells = Array(layer.rowCount).fill().map(() => 
//             Array(layer.colCount).fill(new Color(255, 255, 255, 0))
//         );

//         for (let y = 0; y < layer.rowCount; y++) {
//             for (let x = 0; x < layer.colCount; x++) {
//                 const { sourceX, sourceY } = this.getSourceCoordinates(x, y, transform, layer.rowCount, layer.colCount);
//                 if (this.isValidIndex(sourceY, sourceX, layer.rowCount, layer.colCount)) {
//                     newCells[y][x] = layer.cells[sourceY][sourceX];
//                 }
//             }
//         }

//         layer.cells = newCells;
//     }

//     getTargetCoordinates(x, y, transform, rowCount, colCount) {
//         let targetX = x * transform.scale.x;
//         let targetY = y * transform.scale.y;

//         const cosTheta = Math.cos(transform.rotate);
//         const sinTheta = Math.sin(transform.rotate);
//         const rotatedX = targetX * cosTheta - targetY * sinTheta;
//         const rotatedY = targetX * sinTheta + targetY * cosTheta;

//         targetX = rotatedX + transform.translate.x;
//         targetY = rotatedY + transform.translate.y;

//         if (transform.flip.horizontal) {
//             targetX = colCount - 1 - targetX;
//         }
//         if (transform.flip.vertical) {
//             targetY = rowCount - 1 - targetY;
//         }

//         return { targetX, targetY };
//     }

//     getSourceCoordinates(x, y, transform, rowCount, colCount) {
//         let sourceX = x - transform.translate.x;
//         let sourceY = y - transform.translate.y;

//         const cosTheta = Math.cos(-transform.rotate);
//         const sinTheta = Math.sin(-transform.rotate);
//         const rotatedX = sourceX * cosTheta - sourceY * sinTheta;
//         const rotatedY = sourceX * sinTheta + sourceY * cosTheta;
//         sourceX = rotatedX;
//         sourceY = rotatedY;

//         sourceX /= transform.scale.x;
//         sourceY /= transform.scale.y;

//         if (transform.flip.horizontal) {
//             sourceX = colCount - 1 - sourceX;
//         }
//         if (transform.flip.vertical) {
//             sourceY = rowCount - 1 - sourceY;
//         }

//         return { sourceX: Math.round(sourceX), sourceY: Math.round(sourceY) };
//     }

//     isValidIndex(row, col, rowCount, colCount) {
//         return row >= 0 && row < rowCount && col >= 0 && col < colCount;
//     }

//     previewTransform(target, transform) {
//         const grid = target.identifier === 'grid' ? target : target.grid;
//         const previewCanvas = document.createElement('canvas');
//         previewCanvas.width = grid.width;
//         previewCanvas.height = grid.height;
//         const ctx = previewCanvas.getContext('2d');

//         ctx.save();
//         ctx.translate(transform.translate.x, transform.translate.y);
//         ctx.rotate(transform.rotate);
//         ctx.scale(transform.scale.x, transform.scale.y);
//         if (transform.flip.horizontal) ctx.scale(-1, 1);
//         if (transform.flip.vertical) ctx.scale(1, -1);

//         if (target.identifier === 'grid') {
//             target.layers.forEach(layer => this.drawLayer(ctx, grid, layer));
//         } else if (target.identifier === 'layer') {
//             this.drawLayer(ctx, grid, target);
//         }

//         ctx.restore();

//         return previewCanvas;
//     }

//     drawLayer(ctx, grid, layer) {
//         for (let y = 0; y < layer.rowCount; y++) {
//             for (let x = 0; x < layer.colCount; x++) {
//                 const color = layer.cells[y][x];
//                 ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})`;
//                 ctx.fillRect(x * grid.cellWidth, y * grid.cellHeight, grid.cellWidth, grid.cellHeight);
//             }
//         }
//     }

//     undo(target) {
//         const transformStack = this.getTransformStack(target);
//         if (transformStack.length > 0) {
//             const previousTransform = transformStack.pop();
//             this.transforms.set(target.id, previousTransform);
//             this.applyTransform(target, previousTransform);
//         }
//     }

//     reset(target) {
//         const identityTransform = this.createIdentityTransform();
//         this.transforms.set(target.id, identityTransform);
//         this.transformStacks.set(target.id, []);
//         this.applyTransform(target, identityTransform);
//     }

//     getTransformParams(target) {
//         const transform = this.getTransform(target);
//         return {
//             translateX: transform.translate.x.toFixed(2),
//             translateY: transform.translate.y.toFixed(2),
//             scaleX: transform.scale.x.toFixed(2),
//             scaleY: transform.scale.y.toFixed(2),
//             rotate: (transform.rotate * 180 / Math.PI).toFixed(2),
//             flipHorizontal: transform.flip.horizontal,
//             flipVertical: transform.flip.vertical
//         };
//     }

//     updateTransformInfo(target) {
//         const params = this.getTransformParams(target);
//         document.getElementById('transformTranslateX').textContent = params.translateX;
//         document.getElementById('transformTranslateY').textContent = params.translateY;
//         document.getElementById('transformScaleX').textContent = params.scaleX;
//         document.getElementById('transformScaleY').textContent = params.scaleY;
//         document.getElementById('transformRotate').textContent = params.rotate;
//         document.getElementById('transformFlipHorizontal').textContent = params.flipHorizontal;
//         document.getElementById('transformFlipVertical').textContent = params.flipVertical;
//     }
// }


export class TransformManager {
    constructor() {
        if (TransformManager.instance) {
            return TransformManager.instance;
        }
        TransformManager.instance = this;
        this.transforms = new Map();
        this.transformStacks = new Map();
    }

    static getInstance() {
        if (!TransformManager.instance) {
            TransformManager.instance = new TransformManager();
        }
        return TransformManager.instance;
    }

    getTransform(grid) {
        if (!this.transforms.has(grid.id)) {
            this.transforms.set(grid.id, this.createIdentityTransform());
        }
        return this.transforms.get(grid.id);
    }

    getTransformStack(grid) {
        if (!this.transformStacks.has(grid.id)) {
            this.transformStacks.set(grid.id, []);
        }
        return this.transformStacks.get(grid.id);
    }

    createIdentityTransform() {
        return {
            translate: { x: 0, y: 0 },
            scale: { x: 1, y: 1 },
            rotate: 0,
            flip: { horizontal: false, vertical: false }
        };
    }

    translate(grid, dx, dy) {
        const transform = { 
            ...this.getTransform(grid), 
            translate: { 
                x: this.getTransform(grid).translate.x + dx, 
                y: this.getTransform(grid).translate.y + dy 
            } 
        };
        this.applyTransform(grid, transform);
    }

    scale(grid, sx, sy, centerX, centerY) {
        const currentTransform = this.getTransform(grid);
        const transform = {
            ...currentTransform,
            scale: { 
                x: currentTransform.scale.x * sx, 
                y: currentTransform.scale.y * sy 
            },
            translate: {
                x: currentTransform.translate.x + (centerX - centerX * sx),
                y: currentTransform.translate.y + (centerY - centerY * sy)
            }
        };
        this.applyTransform(grid, transform);
    }

    rotate(grid, angle, centerX, centerY) {
        const currentTransform = this.getTransform(grid);
        const newAngle = currentTransform.rotate + angle;
        const transform = {
            ...currentTransform,
            rotate: newAngle,
            translate: {
                x: currentTransform.translate.x + (centerX - centerX * Math.cos(angle) + centerY * Math.sin(angle)),
                y: currentTransform.translate.y + (centerY - centerX * Math.sin(angle) - centerY * Math.cos(angle))
            }
        };
        this.applyTransform(grid, transform);
    }

    flip(grid, horizontal, vertical) {
        const currentTransform = this.getTransform(grid);
        const transform = {
            ...currentTransform,
            flip: { 
                horizontal: horizontal ? !currentTransform.flip.horizontal : currentTransform.flip.horizontal,
                vertical: vertical ? !currentTransform.flip.vertical : currentTransform.flip.vertical
            }
        };
        this.applyTransform(grid, transform);
    }

    applyTransform(grid, transform) {
        const transformStack = this.getTransformStack(grid);
        transformStack.push(this.getTransform(grid));
        this.transforms.set(grid.id, transform);
        grid.draw(); // グリッドの再描画をトリガー
    }

    getDisplayCoordinates(grid, x, y) {
        const transform = this.getTransform(grid);
        let displayX = x;
        let displayY = y;

        // スケーリング
        displayX *= transform.scale.x;
        displayY *= transform.scale.y;

        // 回転
        const cosTheta = Math.cos(transform.rotate);
        const sinTheta = Math.sin(transform.rotate);
        const rotatedX = displayX * cosTheta - displayY * sinTheta;
        const rotatedY = displayX * sinTheta + displayY * cosTheta;
        displayX = rotatedX;
        displayY = rotatedY;

        // 平行移動
        displayX += transform.translate.x;
        displayY += transform.translate.y;

        // 反転
        if (transform.flip.horizontal) {
            displayX = grid.colCount - 1 - displayX;
        }
        if (transform.flip.vertical) {
            displayY = grid.rowCount - 1 - displayY;
        }

        return { x: displayX, y: displayY };
    }

    getGridCoordinates(grid, displayX, displayY) {
        const transform = this.getTransform(grid);
        let x = displayX;
        let y = displayY;

        // 反転
        if (transform.flip.horizontal) {
            x = grid.colCount - 1 - x;
        }
        if (transform.flip.vertical) {
            y = grid.rowCount - 1 - y;
        }

        // 平行移動
        x -= transform.translate.x;
        y -= transform.translate.y;

        // 回転
        const cosTheta = Math.cos(-transform.rotate);
        const sinTheta = Math.sin(-transform.rotate);
        const rotatedX = x * cosTheta - y * sinTheta;
        const rotatedY = x * sinTheta + y * cosTheta;
        x = rotatedX;
        y = rotatedY;

        // スケーリング
        x /= transform.scale.x;
        y /= transform.scale.y;

        return { x: Math.round(x), y: Math.round(y) };
    }

    drawTransformedGrid(ctx, grid) {
        const cellWidth = grid.cellWidth;
        const cellHeight = grid.cellHeight;

        for (let y = 0; y < grid.rowCount; y++) {
            for (let x = 0; x < grid.colCount; x++) {
                const { x: displayX, y: displayY } = this.getDisplayCoordinates(grid, x, y);
                const color = grid.cells[y][x];
                ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})`;
                ctx.fillRect(
                    displayX * cellWidth,
                    displayY * cellHeight,
                    cellWidth,
                    cellHeight
                );
            }
        }
    }

    previewTransform(grid, transform) {
        const previewCanvas = document.createElement('canvas');
        previewCanvas.width = grid.width;
        previewCanvas.height = grid.height;
        const ctx = previewCanvas.getContext('2d');

        const originalTransform = this.getTransform(grid);
        this.transforms.set(grid.id, transform);
        this.drawTransformedGrid(ctx, grid);
        this.transforms.set(grid.id, originalTransform);

        return previewCanvas;
    }

    undo(grid) {
        const transformStack = this.getTransformStack(grid);
        if (transformStack.length > 0) {
            const previousTransform = transformStack.pop();
            this.transforms.set(grid.id, previousTransform);
            grid.draw();
        }
    }

    reset(grid) {
        const identityTransform = this.createIdentityTransform();
        this.transforms.set(grid.id, identityTransform);
        this.transformStacks.set(grid.id, []);
        grid.draw();
    }

    getTransformParams(target) {
        const transform = this.getTransform(target);
        return {
            translateX: transform.translate.x.toFixed(2),
            translateY: transform.translate.y.toFixed(2),
            scaleX: transform.scale.x.toFixed(2),
            scaleY: transform.scale.y.toFixed(2),
            rotate: (transform.rotate * 180 / Math.PI).toFixed(2),
            flipHorizontal: transform.flip.horizontal,
            flipVertical: transform.flip.vertical
        };
    }

    updateTransformInfo(target) {
        const params = this.getTransformParams(target);
        document.getElementById('transformTranslateX').textContent = params.translateX;
        document.getElementById('transformTranslateY').textContent = params.translateY;
        document.getElementById('transformScaleX').textContent = params.scaleX;
        document.getElementById('transformScaleY').textContent = params.scaleY;
        document.getElementById('transformRotate').textContent = params.rotate;
        document.getElementById('transformFlipHorizontal').textContent = params.flipHorizontal;
        document.getElementById('transformFlipVertical').textContent = params.flipVertical;
    }    
}