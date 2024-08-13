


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

// class TransformManager {
//     constructor(grid) {
//         this.grid = grid;
//         this.transformStack = [];
//         this.currentTransform = this.createIdentityTransform();
//     }

//     createIdentityTransform() {
//         return {
//             translate: { x: 0, y: 0 },
//             scale: { x: 1, y: 1 },
//             rotate: 0,
//             flip: { horizontal: false, vertical: false }
//         };
//     }

//     translate(dx, dy, target = 'current') {
//         const transform = { ...this.currentTransform, translate: { x: dx, y: dy } };
//         this.applyTransform(transform, target);
//     }

//     scale(sx, sy, centerX, centerY, target = 'current') {
//         const transform = {
//             ...this.currentTransform,
//             scale: { x: sx, y: sy },
//             translate: {
//                 x: centerX - centerX * sx,
//                 y: centerY - centerY * sy
//             }
//         };
//         this.applyTransform(transform, target);
//     }

//     rotate(angle, centerX, centerY, target = 'current') {
//         const transform = {
//             ...this.currentTransform,
//             rotate: angle,
//             translate: {
//                 x: centerX - centerX * Math.cos(angle) + centerY * Math.sin(angle),
//                 y: centerY - centerX * Math.sin(angle) - centerY * Math.cos(angle)
//             }
//         };
//         this.applyTransform(transform, target);
//     }

//     flip(horizontal, vertical, target = 'current') {
//         const transform = {
//             ...this.currentTransform,
//             flip: { horizontal, vertical }
//         };
//         this.applyTransform(transform, target);
//     }

//     applyTransform(transform, target = 'current') {
//         this.transformStack.push(this.currentTransform);
//         this.currentTransform = transform;

//         let targetLayer;
//         if (target === 'current') {
//             targetLayer = this.grid.layerManager.getCurrentLayer();
//         } else if (target === 'all') {
//             this.grid.layerManager.layers.forEach(layer => this.transformLayer(layer, transform));
//             this.grid.draw();
//             return;
//         } else {
//             targetLayer = this.grid.layerManager.getLayer(target);
//         }

//         if (targetLayer) {
//             this.transformLayer(targetLayer, transform);
//             this.grid.draw();
//         }
//     }

//     transformLayer(layer, transform) {
//         const newCells = Array(this.grid.rowCount).fill().map(() => 
//             Array(this.grid.colCount).fill(new Color(255, 255, 255, 0))
//         );

//         for (let y = 0; y < this.grid.rowCount; y++) {
//             for (let x = 0; x < this.grid.colCount; x++) {
//                 const { sourceX, sourceY } = this.getSourceCoordinates(x, y, transform);
//                 if (this.grid.isValidIndex(sourceY, sourceX)) {
//                     newCells[y][x] = layer.cells[sourceY][sourceX];
//                 }
//             }
//         }

//         layer.cells = newCells;
//     }

//     getSourceCoordinates(x, y, transform) {
//         // 変換の逆適用
//         let sourceX = x - transform.translate.x;
//         let sourceY = y - transform.translate.y;

//         // 回転の逆適用
//         const cosTheta = Math.cos(-transform.rotate);
//         const sinTheta = Math.sin(-transform.rotate);
//         const rotatedX = sourceX * cosTheta - sourceY * sinTheta;
//         const rotatedY = sourceX * sinTheta + sourceY * cosTheta;
//         sourceX = rotatedX;
//         sourceY = rotatedY;

//         // スケーリングの逆適用
//         sourceX /= transform.scale.x;
//         sourceY /= transform.scale.y;

//         // 反転の適用
//         if (transform.flip.horizontal) {
//             sourceX = this.grid.colCount - 1 - sourceX;
//         }
//         if (transform.flip.vertical) {
//             sourceY = this.grid.rowCount - 1 - sourceY;
//         }

//         return { sourceX: Math.round(sourceX), sourceY: Math.round(sourceY) };
//     }

//     previewTransform(grid, transform, target = 'current') {
//         // プレビュー用の一時的なキャンバスを作成
//         const previewCanvas = document.createElement('canvas');
//         previewCanvas.width = grid.width;
//         previewCanvas.height = grid.height;
//         const ctx = previewCanvas.getContext('2d');

//         // 変換を適用
//         ctx.save();
//         ctx.translate(transform.translate.x, transform.translate.y);
//         ctx.rotate(grid, transform.rotate);
//         ctx.scale(transform.scale.x, transform.scale.y);
//         if (transform.flip.horizontal) ctx.scale(-1, 1);
//         if (transform.flip.vertical) ctx.scale(1, -1);

//         // ターゲットレイヤーを描画
//         let targetLayer;
//         if (target === 'current') {
//             targetLayer = this.grid.layerManager.getCurrentLayer();
//         } else if (target === 'all') {
//             this.grid.layerManager.layers.forEach(layer => this.drawLayer(ctx, layer));
//         } else {
//             targetLayer = this.grid.layerManager.getLayer(target);
//         }

//         if (targetLayer) {
//             this.drawLayer(ctx, targetLayer);
//         }

//         ctx.restore();

//         return previewCanvas;
//     }

//     drawLayer(ctx, layer) {
//         for (let y = 0; y < this.grid.rowCount; y++) {
//             for (let x = 0; x < this.grid.colCount; x++) {
//                 const color = layer.cells[y][x];
//                 ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})`;
//                 ctx.fillRect(x * this.grid.cellWidth, y * this.grid.cellHeight, this.grid.cellWidth, this.grid.cellHeight);
//             }
//         }
//     }

//     undo() {
//         if (this.transformStack.length > 0) {
//             this.currentTransform = this.transformStack.pop();
//             this.grid.draw();
//         }
//     }

//     reset() {
//         this.currentTransform = this.createIdentityTransform();
//         this.transformStack = [];
//         this.grid.draw();
//     }
// }




// class TransformManager {
//     constructor(grid) {
//         this.grid = grid;
//         this.transformStack = [];
//         this.currentTransform = this.createIdentityTransform();
//     }

//     createIdentityTransform() {
//         return {
//             translate: { x: 0, y: 0 },
//             scale: { x: 1, y: 1 },
//             rotate: 0,
//             flip: { horizontal: false, vertical: false }
//         };
//     }

//     translate(dx, dy, target = 'current') {
//         const transform = { ...this.currentTransform, translate: { x: dx, y: dy } };
//         this.applyTransform(transform, target);
//     }

//     scale(sx, sy, centerX, centerY, target = 'current') {
//         const transform = {
//             ...this.currentTransform,
//             scale: { x: sx, y: sy },
//             translate: {
//                 x: centerX - centerX * sx,
//                 y: centerY - centerY * sy
//             }
//         };
//         this.applyTransform(transform, target);
//     }

//     rotate(angle, centerX, centerY, target = 'current') {
//         const transform = {
//             ...this.currentTransform,
//             rotate: angle,
//             translate: {
//                 x: centerX - centerX * Math.cos(angle) + centerY * Math.sin(angle),
//                 y: centerY - centerX * Math.sin(angle) - centerY * Math.cos(angle)
//             }
//         };
//         this.applyTransform(transform, target);
//     }

//     flip(horizontal, vertical, target = 'current') {
//         const transform = {
//             ...this.currentTransform,
//             flip: { horizontal, vertical }
//         };
//         this.applyTransform(transform, target);
//     }

//     applyTransform(transform, target = 'current') {
//         this.transformStack.push(this.currentTransform);
//         this.currentTransform = transform;

//         let targetLayer;
//         if (target === 'current') {
//             targetLayer = this.grid.layerManager.getCurrentLayer();
//         } else if (target === 'all') {
//             this.grid.layerManager.layers.forEach(layer => this.transformLayer(layer, transform));
//             this.grid.draw();
//             return;
//         } else {
//             targetLayer = this.grid.layerManager.getLayer(target);
//         }

//         if (targetLayer) {
//             this.transformLayer(targetLayer, transform);
//             this.grid.draw();
//         }
//     }

//     transformLayer(layer, transform) {
//         const newCells = Array(this.grid.rowCount).fill().map(() => 
//             Array(this.grid.colCount).fill(new Color(255, 255, 255, 0))
//         );

//         for (let y = 0; y < this.grid.rowCount; y++) {
//             for (let x = 0; x < this.grid.colCount; x++) {
//                 const { sourceX, sourceY } = this.getSourceCoordinates(x, y, transform);
//                 if (this.grid.isValidIndex(sourceY, sourceX)) {
//                     newCells[y][x] = layer.cells[sourceY][sourceX];
//                 }
//             }
//         }

//         layer.cells = newCells;
//     }

//     getSourceCoordinates(x, y, transform) {
//         // 変換の逆適用
//         let sourceX = x - transform.translate.x;
//         let sourceY = y - transform.translate.y;

//         // 回転の逆適用
//         const cosTheta = Math.cos(-transform.rotate);
//         const sinTheta = Math.sin(-transform.rotate);
//         const rotatedX = sourceX * cosTheta - sourceY * sinTheta;
//         const rotatedY = sourceX * sinTheta + sourceY * cosTheta;
//         sourceX = rotatedX;
//         sourceY = rotatedY;

//         // スケーリングの逆適用
//         sourceX /= transform.scale.x;
//         sourceY /= transform.scale.y;

//         // 反転の適用
//         if (transform.flip.horizontal) {
//             sourceX = this.grid.colCount - 1 - sourceX;
//         }
//         if (transform.flip.vertical) {
//             sourceY = this.grid.rowCount - 1 - sourceY;
//         }

//         return { sourceX: Math.round(sourceX), sourceY: Math.round(sourceY) };
//     }

//     previewTransform(grid, transform, target = 'current') {
//         // プレビュー用の一時的なキャンバスを作成
//         const previewCanvas = document.createElement('canvas');
//         previewCanvas.width = grid.width;
//         previewCanvas.height = grid.height;
//         const ctx = previewCanvas.getContext('2d');

//         // 変換を適用
//         ctx.save();
//         ctx.translate(transform.translate.x, transform.translate.y);
//         ctx.rotate(grid, transform.rotate);
//         ctx.scale(transform.scale.x, transform.scale.y);
//         if (transform.flip.horizontal) ctx.scale(-1, 1);
//         if (transform.flip.vertical) ctx.scale(1, -1);

//         // ターゲットレイヤーを描画
//         let targetLayer;
//         if (target === 'current') {
//             targetLayer = this.grid.layerManager.getCurrentLayer();
//         } else if (target === 'all') {
//             this.grid.layerManager.layers.forEach(layer => this.drawLayer(ctx, layer));
//         } else {
//             targetLayer = this.grid.layerManager.getLayer(target);
//         }

//         if (targetLayer) {
//             this.drawLayer(ctx, targetLayer);
//         }

//         ctx.restore();

//         return previewCanvas;
//     }

//     drawLayer(ctx, layer) {
//         for (let y = 0; y < this.grid.rowCount; y++) {
//             for (let x = 0; x < this.grid.colCount; x++) {
//                 const color = layer.cells[y][x];
//                 ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})`;
//                 ctx.fillRect(x * this.grid.cellWidth, y * this.grid.cellHeight, this.grid.cellWidth, this.grid.cellHeight);
//             }
//         }
//     }

//     undo() {
//         if (this.transformStack.length > 0) {
//             this.currentTransform = this.transformStack.pop();
//             this.grid.draw();
//         }
//     }

//     reset() {
//         this.currentTransform = this.createIdentityTransform();
//         this.transformStack = [];
//         this.grid.draw();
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

//     getTransform(grid) {
//         const id = grid.id;
//         if (!this.transforms.has(id)) {
//             this.transforms.set(id, this.createIdentityTransform());
//         }
//         return this.transforms.get(id);
//     }

//     getTransformStack(grid) {
//         const id = grid.id;
//         if (!this.transformStacks.has(id)) {
//             this.transformStacks.set(id, []);
//         }
//         return this.transformStacks.get(id);
//     }

//     createIdentityTransform() {
//         return {
//             translate: { x: 0, y: 0 },
//             scale: { x: 1, y: 1 },
//             rotate: 0,
//             flip: { horizontal: false, vertical: false }
//         };
//     }

//     translate(grid, dx, dy, target = 'current') {
//         const transform = { ...this.getTransform(grid), translate: { x: dx, y: dy } };
//         this.applyTransform(grid, transform, target);
//     }

//     scale(grid, sx, sy, centerX, centerY, target = 'current') {
//         const transform = {
//             ...this.getTransform(grid),
//             scale: { x: sx, y: sy },
//             translate: {
//                 x: centerX - centerX * sx,
//                 y: centerY - centerY * sy
//             }
//         };
//         this.applyTransform(grid, transform, target);
//     }

//     rotate(grid, angle, centerX, centerY, target = 'current') {
//         const transform = {
//             ...this.getTransform(grid),
//             rotate: angle,
//             translate: {
//                 x: centerX - centerX * Math.cos(angle) + centerY * Math.sin(angle),
//                 y: centerY - centerX * Math.sin(angle) - centerY * Math.cos(angle)
//             }
//         };
//         this.applyTransform(grid, transform, target);
//     }

//     flip(grid, horizontal, vertical, target = 'current') {
//         const transform = {
//             ...this.getTransform(grid),
//             flip: { horizontal, vertical }
//         };
//         this.applyTransform(grid, transform, target);
//     }

//     applyTransform(grid, transform, target = 'current') {
//         const transformStack = this.getTransformStack(grid);
//         transformStack.push(this.getTransform(grid));
//         this.transforms.set(grid.id, transform);

//         let targetLayer;
//         if (target === 'current') {
//             targetLayer = grid.layerManager.getCurrentLayer();
//         } else if (target === 'all') {
//             grid.layerManager.layers.forEach(layer => this.transformLayer(grid, layer, transform));
//             grid.draw();
//             return;
//         } else {
//             targetLayer = grid.layerManager.getLayer(target);
//         }

//         if (targetLayer) {
//             this.transformLayer(grid, targetLayer, transform);
//             grid.draw();
//         }
//     }

//     transformLayer(grid, layer, transform) {
//         const newCells = Array(grid.rowCount).fill().map(() => 
//             Array(grid.colCount).fill(new Color(255, 255, 255, 0))
//         );

//         for (let y = 0; y < grid.rowCount; y++) {
//             for (let x = 0; x < grid.colCount; x++) {
//                 const { sourceX, sourceY } = this.getSourceCoordinates(x, y, transform);
//                 if (grid.isValidIndex(sourceY, sourceX)) {
//                     newCells[y][x] = layer.cells[sourceY][sourceX];
//                 }
//             }
//         }

//         layer.cells = newCells;
//     }

//     getSourceCoordinates(x, y, transform) {
//         // 変換の逆適用
//         let sourceX = x - transform.translate.x;
//         let sourceY = y - transform.translate.y;

//         // 回転の逆適用
//         const cosTheta = Math.cos(-transform.rotate);
//         const sinTheta = Math.sin(-transform.rotate);
//         const rotatedX = sourceX * cosTheta - sourceY * sinTheta;
//         const rotatedY = sourceX * sinTheta + sourceY * cosTheta;
//         sourceX = rotatedX;
//         sourceY = rotatedY;

//         // スケーリングの逆適用
//         sourceX /= transform.scale.x;
//         sourceY /= transform.scale.y;

//         // 反転の適用
//         if (transform.flip.horizontal) {
//             sourceX = this.grid.colCount - 1 - sourceX;
//         }
//         if (transform.flip.vertical) {
//             sourceY = this.grid.rowCount - 1 - sourceY;
//         }

//         return { sourceX: Math.round(sourceX), sourceY: Math.round(sourceY) };
//     }

//     previewTransform(grid, transform, target = 'current') {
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

//         let targetLayer;
//         if (target === 'current') {
//             targetLayer = grid.layerManager.getCurrentLayer();
//         } else if (target === 'all') {
//             grid.layerManager.layers.forEach(layer => this.drawLayer(ctx, layer));
//         } else {
//             targetLayer = grid.layerManager.getLayer(target);
//         }

//         if (targetLayer) {
//             this.drawLayer(ctx, targetLayer);
//         }

//         ctx.restore();

//         return previewCanvas;
//     }

//     drawLayer(ctx, layer) {
//         for (let y = 0; y < layer.cells.length; y++) {
//             for (let x = 0; x < layer.cells[y].length; x++) {
//                 const color = layer.cells[y][x];
//                 ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})`;
//                 ctx.fillRect(x * this.grid.cellWidth, y * this.grid.cellHeight, this.grid.cellWidth, this.grid.cellHeight);
//             }
//         }
//     }

//     undo(grid) {
//         const transformStack = this.getTransformStack(grid);
//         if (transformStack.length > 0) {
//             this.transforms.set(grid.id, transformStack.pop());
//             grid.draw();
//         }
//     }

//     reset(grid) {
//         this.transforms.set(grid.id, this.createIdentityTransform());
//         this.transformStacks.set(grid.id, []);
//         grid.draw();
//     }

//     getTransformParams(grid) {
//         const transform = this.getTransform(grid);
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

//     updateTransformInfo(grid) {
//         const params = this.getTransformParams(grid);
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
//         this.transforms = new Map(); // キーは 'gridId_layerId' の形式
//         this.transformStacks = new Map(); // 変換履歴のスタック
//     }

//     static getInstance() {
//         if (!TransformManager.instance) {
//             TransformManager.instance = new TransformManager();
//         }
//         return TransformManager.instance;
//     }

//     getTransform(gridId, layerId = 'grid') {
//         const key = `${gridId}_${layerId}`;
//         if (!this.transforms.has(key)) {
//             this.transforms.set(key, this.createIdentityTransform());
//         }
//         return this.transforms.get(key);
//     }

//     getTransformStack(gridId, layerId = 'grid') {
//         const key = `${gridId}_${layerId}`;
//         if (!this.transformStacks.has(key)) {
//             this.transformStacks.set(key, []);
//         }
//         return this.transformStacks.get(key);
//     }

//     createIdentityTransform() {
//         return {
//             translate: { x: 0, y: 0 },
//             scale: { x: 1, y: 1 },
//             rotate: 0,
//             flip: { horizontal: false, vertical: false }
//         };
//     }

//     translate(grid, dx, dy, layerId = 'grid') {
//         const transform = { 
//             ...this.getTransform(grid.id, layerId), 
//             translate: { 
//                 x: this.getTransform(grid.id, layerId).translate.x + dx, 
//                 y: this.getTransform(grid.id, layerId).translate.y + dy 
//             } 
//         };
//         this.applyTransform(grid, transform, layerId);
//     }

//     scale(grid, sx, sy, centerX, centerY, layerId = 'grid') {
//         const currentTransform = this.getTransform(grid.id, layerId);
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
//         this.applyTransform(grid, transform, layerId);
//     }

//     rotate(grid, angle, centerX, centerY, layerId = 'grid') {
//         const currentTransform = this.getTransform(grid.id, layerId);
//         const newAngle = currentTransform.rotate + angle;
//         const transform = {
//             ...currentTransform,
//             rotate: newAngle,
//             translate: {
//                 x: currentTransform.translate.x + (centerX - centerX * Math.cos(angle) + centerY * Math.sin(angle)),
//                 y: currentTransform.translate.y + (centerY - centerX * Math.sin(angle) - centerY * Math.cos(angle))
//             }
//         };
//         this.applyTransform(grid, transform, layerId);
//     }

//     flip(grid, horizontal, vertical, layerId = 'grid') {
//         const currentTransform = this.getTransform(grid.id, layerId);
//         const transform = {
//             ...currentTransform,
//             flip: { 
//                 horizontal: horizontal ? !currentTransform.flip.horizontal : currentTransform.flip.horizontal,
//                 vertical: vertical ? !currentTransform.flip.vertical : currentTransform.flip.vertical
//             }
//         };
//         this.applyTransform(grid, transform, layerId);
//     }

//     applyTransform(grid, transform, layerId = 'grid') {
//         const transformStack = this.getTransformStack(grid.id, layerId);
//         transformStack.push(this.getTransform(grid.id, layerId));
//         this.transforms.set(`${grid.id}_${layerId}`, transform);

//         if (layerId === 'grid') {
//             grid.layerManager.layers.forEach(layer => this.transformLayer(grid, layer, transform));
//         } else {
//             const targetLayer = grid.layerManager.getLayer(layerId);
//             if (targetLayer) {
//                 this.transformLayer(grid, targetLayer, transform);
//             }
//         }

//         grid.draw();
//     }

//     transformLayer(grid, layer, transform) {
//         const newCells = Array(grid.rowCount).fill().map(() => 
//             Array(grid.colCount).fill(new Color(255, 255, 255, 0))
//         );

//         for (let y = 0; y < grid.rowCount; y++) {
//             for (let x = 0; x < grid.colCount; x++) {
//                 const { sourceX, sourceY } = this.getSourceCoordinates(grid, x, y, transform);
//                 if (grid.isValidIndex(sourceY, sourceX)) {
//                     newCells[y][x] = layer.cells[sourceY][sourceX];
//                 }
//             }
//         }

//         layer.cells = newCells;
//     }

//     getSourceCoordinates(grid, x, y, transform) {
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

//     previewTransform(grid, transform, layerId = 'grid') {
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

//         if (layerId === 'grid') {
//             grid.layerManager.layers.forEach(layer => this.drawLayer(ctx, grid, layer));
//         } else {
//             const targetLayer = grid.layerManager.getLayer(layerId);
//             if (targetLayer) {
//                 this.drawLayer(ctx, grid, targetLayer);
//             }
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

//     undo(grid, layerId = 'grid') {
//         const transformStack = this.getTransformStack(grid.id, layerId);
//         if (transformStack.length > 0) {
//             const previousTransform = transformStack.pop();
//             this.transforms.set(`${grid.id}_${layerId}`, previousTransform);
//             this.applyTransform(grid, previousTransform, layerId);
//         }
//     }

//     reset(grid, layerId = 'grid') {
//         const identityTransform = this.createIdentityTransform();
//         this.transforms.set(`${grid.id}_${layerId}`, identityTransform);
//         this.transformStacks.set(`${grid.id}_${layerId}`, []);
//         this.applyTransform(grid, identityTransform, layerId);
//     }

//     getTransformParams(grid, layerId = 'grid') {
//         const transform = this.getTransform(grid.id, layerId);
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

//     updateTransformInfo(grid, layerId = 'grid') {
//         const params = this.getTransformParams(grid, layerId);
//         document.getElementById('transformTranslateX').textContent = params.translateX;
//         document.getElementById('transformTranslateY').textContent = params.translateY;
//         document.getElementById('transformScaleX').textContent = params.scaleX;
//         document.getElementById('transformScaleY').textContent = params.scaleY;
//         document.getElementById('transformRotate').textContent = params.rotate;
//         document.getElementById('transformFlipHorizontal').textContent = params.flipHorizontal;
//         document.getElementById('transformFlipVertical').textContent = params.flipVertical;
//     }
// }



class TransformManager {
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

    getTransform(target) {
        if (!this.transforms.has(target.id)) {
            this.transforms.set(target.id, this.createIdentityTransform());
        }
        return this.transforms.get(target.id);
    }

    getTransformStack(target) {
        if (!this.transformStacks.has(target.id)) {
            this.transformStacks.set(target.id, []);
        }
        return this.transformStacks.get(target.id);
    }

    createIdentityTransform() {
        return {
            translate: { x: 0, y: 0 },
            scale: { x: 1, y: 1 },
            rotate: 0,
            flip: { horizontal: false, vertical: false }
        };
    }

    translate(target, dx, dy) {
        const transform = { 
            ...this.getTransform(target), 
            translate: { 
                x: this.getTransform(target).translate.x + dx, 
                y: this.getTransform(target).translate.y + dy 
            } 
        };
        this.applyTransform(target, transform);
    }

    scale(target, sx, sy, centerX, centerY) {
        const currentTransform = this.getTransform(target);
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
        this.applyTransform(target, transform);
    }

    rotate(target, angle, centerX, centerY) {
        const currentTransform = this.getTransform(target);
        const newAngle = currentTransform.rotate + angle;
        const transform = {
            ...currentTransform,
            rotate: newAngle,
            translate: {
                x: currentTransform.translate.x + (centerX - centerX * Math.cos(angle) + centerY * Math.sin(angle)),
                y: currentTransform.translate.y + (centerY - centerX * Math.sin(angle) - centerY * Math.cos(angle))
            }
        };
        this.applyTransform(target, transform);
    }

    flip(target, horizontal, vertical) {
        const currentTransform = this.getTransform(target);
        const transform = {
            ...currentTransform,
            flip: { 
                horizontal: horizontal ? !currentTransform.flip.horizontal : currentTransform.flip.horizontal,
                vertical: vertical ? !currentTransform.flip.vertical : currentTransform.flip.vertical
            }
        };
        this.applyTransform(target, transform);
    }

    applyTransform(target, transform) {
        const transformStack = this.getTransformStack(target);
        transformStack.push(this.getTransform(target));
        this.transforms.set(target.id, transform);

        if (target.identifier === 'grid') {
            target.layerManager.layers.forEach(layer => this.transformLayer(target, layer, transform));
        } else if (target.identifier === 'layer') {
            this.transformLayer(target.grid, target, transform);
        }

        if (target.identifier === 'grid' || target.grid) {
            (target.grid || target).draw();
        }
    }

    transformLayer(grid, layer, transform) {
        const newCells = Array(grid.rowCount).fill().map(() => 
            Array(grid.colCount).fill(new Color(255, 255, 255, 0))
        );

        for (let y = 0; y < grid.rowCount; y++) {
            for (let x = 0; x < grid.colCount; x++) {
                const { sourceX, sourceY } = this.getSourceCoordinates(grid, x, y, transform);
                if (grid.isValidIndex(sourceY, sourceX)) {
                    newCells[y][x] = layer.cells[sourceY][sourceX];
                }
            }
        }

        layer.cells = newCells;
    }

    getSourceCoordinates(grid, x, y, transform) {
        let sourceX = x - transform.translate.x;
        let sourceY = y - transform.translate.y;

        const cosTheta = Math.cos(-transform.rotate);
        const sinTheta = Math.sin(-transform.rotate);
        const rotatedX = sourceX * cosTheta - sourceY * sinTheta;
        const rotatedY = sourceX * sinTheta + sourceY * cosTheta;
        sourceX = rotatedX;
        sourceY = rotatedY;

        sourceX /= transform.scale.x;
        sourceY /= transform.scale.y;

        if (transform.flip.horizontal) {
            sourceX = grid.colCount - 1 - sourceX;
        }
        if (transform.flip.vertical) {
            sourceY = grid.rowCount - 1 - sourceY;
        }

        return { sourceX: Math.round(sourceX), sourceY: Math.round(sourceY) };
    }

    previewTransform(target, transform) {
        const grid = target.identifier === 'grid' ? target : target.grid;
        const previewCanvas = document.createElement('canvas');
        previewCanvas.width = grid.width;
        previewCanvas.height = grid.height;
        const ctx = previewCanvas.getContext('2d');

        ctx.save();
        ctx.translate(transform.translate.x, transform.translate.y);
        ctx.rotate(transform.rotate);
        ctx.scale(transform.scale.x, transform.scale.y);
        if (transform.flip.horizontal) ctx.scale(-1, 1);
        if (transform.flip.vertical) ctx.scale(1, -1);

        if (target.identifier === 'grid') {
            target.layerManager.layers.forEach(layer => this.drawLayer(ctx, grid, layer));
        } else if (target.identifier === 'layer') {
            this.drawLayer(ctx, grid, target);
        }

        ctx.restore();

        return previewCanvas;
    }

    drawLayer(ctx, grid, layer) {
        for (let y = 0; y < layer.cells.length; y++) {
            for (let x = 0; x < layer.cells[y].length; x++) {
                const color = layer.cells[y][x];
                ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})`;
                ctx.fillRect(x * grid.cellWidth, y * grid.cellHeight, grid.cellWidth, grid.cellHeight);
            }
        }
    }

    undo(target) {
        const transformStack = this.getTransformStack(target);
        if (transformStack.length > 0) {
            const previousTransform = transformStack.pop();
            this.transforms.set(target.id, previousTransform);
            this.applyTransform(target, previousTransform);
        }
    }

    reset(target) {
        const identityTransform = this.createIdentityTransform();
        this.transforms.set(target.id, identityTransform);
        this.transformStacks.set(target.id, []);
        this.applyTransform(target, identityTransform);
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

