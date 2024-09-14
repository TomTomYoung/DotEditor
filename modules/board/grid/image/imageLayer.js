


import { BaseDataLayer, BaseCanvasLayer } from '../../layer/layer.js';
import { GridMixin } from '../gridMixin.js';

export class ImageDataLayer extends GridMixin(BaseDataLayer) {
    constructor(name, width, height, rowCount, colCount) {
        super(name, width, height, rowCount, colCount);

        this.id = `imageLayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'image';
        this.classIdentifier = 'layer';

        this.cells = Array(rowCount).fill().map(() => Array(colCount).fill(null));
    }

    getData() {
        return this.cells;
    }

    setData(data) {
        if (Array.isArray(data) && data.every(row => Array.isArray(row))) {
            this.cells = data;
            this._rowCount = data.length;
            this._colCount = data[0].length;
        }
    }

    copyData() {
        return this.cells.map(row => [...row]);
    }

    isValidIndex(row, col) {
        return row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount;
    }

    setImageAtIndex(row, col, img) {
        if (!this.isValidIndex(row, col)) return false;   
        this.cells[row][col] = img;
        return true;
    }

    getImageAtIndex(row, col) {
        if (!this.isValidIndex(row, col)) return null;
        return this.cells[row][col];
    }

    draw(ctx, layerHolder) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        for (let row = 0; row < this.rowCount; row++) {
            for (let col = 0; col < this.colCount; col++) {
                const img = this.cells[row][col];
                if (img) {
                    ctx.drawImage(img, col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
                }
            }
        }
    }

    clear() {
        this.cells = this.cells.map(row => row.map(() => null));
    }

    copy() {
        const newLayer = new ImageDataLayer(`${this.name} (Copy)`, this.width, this.height, this.rowCount, this.colCount);
        newLayer.cells = this.copyData();
        return super.applyProps(newLayer);
    }

    resize(newWidth, newHeight, newRowCount, newColCount) {
        const newCells = Array(newRowCount).fill().map(() => Array(newColCount).fill(null));
        for (let row = 0; row < Math.min(this.rowCount, newRowCount); row++) {
            for (let col = 0; col < Math.min(this.colCount, newColCount); col++) {
                newCells[row][col] = this.cells[row][col];
            }
        }
        this.cells = newCells;
        super.resize(newWidth, newHeight, newRowCount, newColCount);
    }
}

export class ImageCanvasLayer extends GridMixin(BaseCanvasLayer) {
    constructor(name, width, height, rowCount, colCount) {
        super(name, width, height, rowCount, colCount);

        this.id = `imageLayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'image';
        this.classIdentifier = 'layer';

        this.cells = Array(rowCount).fill().map(() => Array(colCount).fill(null));
    }

    getData() {
        return this.cells;
    }

    setData(data) {
        if (Array.isArray(data) && data.every(row => Array.isArray(row))) {
            this.cells = data;
            this._rowCount = data.length;
            this._colCount = data[0].length;
            this.render();
        }
    }

    copyData() {
        return this.cells.map(row => [...row]);
    }

    isValidIndex(row, col) {
        return row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount;
    }

    setImageAtIndex(row, col, img) {
        if (!this.isValidIndex(row, col)) return false;   
        this.cells[row][col] = img;
        this.renderCell(row, col);
        return true;
    }

    getImageAtIndex(row, col) {
        if (!this.isValidIndex(row, col)) return null;
        return this.cells[row][col];
    }

    renderCell(row, col) {
        const img = this.cells[row][col];
        if (img) {
            this.ctx.drawImage(img, col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
        } else {
            this.ctx.clearRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
        }
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        for (let row = 0; row < this.rowCount; row++) {
            for (let col = 0; col < this.colCount; col++) {
                this.renderCell(row, col);
            }
        }
    }

    draw(ctx, layerHolder) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        ctx.drawImage(this.canvas, 0, 0);
    }

    clear() {
        this.cells = this.cells.map(row => row.map(() => null));
        this.clearCanvas();
    }

    copy() {
        const newLayer = new ImageCanvasLayer(`${this.name} (Copy)`, this.canvas.width, this.canvas.height, this.rowCount, this.colCount);
        newLayer.cells = this.copyData();
        newLayer.render();
        return super.applyProps(newLayer);
    }

    resize(newWidth, newHeight, newRowCount, newColCount) {
        const newCells = Array(newRowCount).fill().map(() => Array(newColCount).fill(null));
        for (let row = 0; row < Math.min(this.rowCount, newRowCount); row++) {
            for (let col = 0; col < Math.min(this.colCount, newColCount); col++) {
                newCells[row][col] = this.cells[row][col];
            }
        }
        this.cells = newCells;
        super.resize(newWidth, newHeight, newRowCount, newColCount);
        this.render();
    }
}



// export class ImageDataLayer extends BaseLayer {
//     constructor(name, width, height, rowCount, colCount) {
//         super(name);

//         this.id = `imageLayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
//         this.layerType = 'image';
//         this.classIdentifier = 'layer';

//         this.cells = Array(rowCount).fill().map(() => Array(colCount).fill(null));
        
//         this.blendMode = 'normal';
//         this.visible = true;
//         this.opacity = 1;
//         this.locked = false;        

//         this._width = width;
//         this._height = height;
//         this._rowCount = rowCount;
//         this._colCount = colCount;
//         this._cellWidth = width / colCount;
//         this._cellHeight = height / rowCount;
//     }

//     get width() { return this._width; }
//     get height() { return this._height; }
//     get rowCount() { return this._rowCount; }
//     get colCount() { return this._colCount; }
//     get cellWidth() { return this._cellWidth; }
//     get cellHeight() { return this._cellHeight; }

//     isValidIndex(row, col) {
//         return row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount;
//     }

//     setImageAtIndex(row, col, img) {
//         if (!this.isValidIndex(row, col)) return false;   
//         this.cells[row][col] = img;
//         return true;
//     }

//     getImageAtIndex(row, col) {
//         if (!this.isValidIndex(row, col)) return null;
//         return this.cells[row][col];
//     }

//     draw(ctx, layerHolder) {
//         ctx.globalAlpha = this.opacity;
//         ctx.globalCompositeOperation = this.blendMode;
//         for (let row = 0; row < this.rowCount; row++) {
//             for (let col = 0; col < this.colCount; col++) {
//                 const img = this.cells[row][col];
//                 if (img) {
//                     ctx.drawImage(img, col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
//                 }
//             }
//         }
//     }

//     clear() {
//         this.cells = this.cells.map(row => row.map(() => null));
//     }

//     rename(newName) {
//         this.name = newName;
//     }

//     copy() {
//         const newLayer = new ImageDataLayer(`${this.name} (Copy)`, this.width, this.height, this.rowCount, this.colCount);
//         newLayer.cells = this.cells.map(row => [...row]);
//         newLayer.blendMode = this.blendMode;
//         newLayer.visible = this.visible;
//         newLayer.opacity = this.opacity;
//         return newLayer;
//     }

//     resize(newWidth, newHeight, newRowCount, newColCount) {
//         const newCells = Array(newRowCount).fill().map(() => Array(newColCount).fill(null));
//         for (let row = 0; row < Math.min(this.rowCount, newRowCount); row++) {
//             for (let col = 0; col < Math.min(this.colCount, newColCount); col++) {
//                 newCells[row][col] = this.cells[row][col];
//             }
//         }
//         this.cells = newCells;
//         this._width = newWidth;
//         this._height = newHeight;
//         this._rowCount = newRowCount;
//         this._colCount = newColCount;
//         this._cellWidth = newWidth / newColCount;
//         this._cellHeight = newHeight / newRowCount;
//     }

//     toggleVisibility() {
//         this.visible = !this.visible;
//     }

//     setOpacity(opacity) {
//         this.opacity = Math.max(0, Math.min(1, opacity));
//     }
// }

// export class ImageCanvasLayer extends BaseLayer {
//     constructor(name, width, height, rowCount, colCount) {
//         super(name);

//         this.id = `imageLayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
//         this.layerType = 'image';
//         this.classIdentifier = 'layer';

//         this.cells = Array(rowCount).fill().map(() => Array(colCount).fill(null));
        
//         this.canvas = document.createElement('canvas');
//         this.canvas.width = width;
//         this.canvas.height = height;
//         this.ctx = this.canvas.getContext('2d');        

//         this.blendMode = 'normal';
//         this.visible = true;
//         this.opacity = 1;
//         this.locked = false;

//         this._rowCount = rowCount;
//         this._colCount = colCount;
//         this._cellWidth = width / colCount;
//         this._cellHeight = height / rowCount;
//     }

//     get width() { return this.canvas.width; }
//     get height() { return this.canvas.height; }
//     get rowCount() { return this._rowCount; }
//     get colCount() { return this._colCount; }
//     get cellWidth() { return this._cellWidth; }
//     get cellHeight() { return this._cellHeight; }

//     isValidIndex(row, col) {
//         return row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount;
//     }

//     setImageAtIndex(row, col, img) {
//         if (!this.isValidIndex(row, col)) return false;   
//         this.cells[row][col] = img;
//         this.renderCell(row, col);
//         return true;
//     }

//     getImageAtIndex(row, col) {
//         if (!this.isValidIndex(row, col)) return null;
//         return this.cells[row][col];
//     }

//     renderCell(row, col) {
//         const img = this.cells[row][col];
//         if (img) {
//             this.ctx.drawImage(img, col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
//         } else {
//             this.ctx.clearRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
//         }
//     }

//     render() {
//         this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
//         for (let row = 0; row < this.rowCount; row++) {
//             for (let col = 0; col < this.colCount; col++) {
//                 this.renderCell(row, col);
//             }
//         }
//     }

//     draw(ctx, layerHolder) {
//         ctx.globalAlpha = this.opacity;
//         ctx.globalCompositeOperation = this.blendMode;
//         ctx.drawImage(this.canvas, 0, 0);
//     }    
    
//     clear() {
//         this.cells = this.cells.map(row => row.map(() => null));
//         this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
//     }

//     rename(newName) {
//         this.name = newName;
//     }

//     copy() {
//         const newLayer = new ImageCanvasLayer(`${this.name} (Copy)`, this.canvas.width, this.canvas.height, this.rowCount, this.colCount);
//         newLayer.ctx.drawImage(this.canvas, 0, 0);
//         newLayer.cells = this.cells.map(row => [...row]);
//         newLayer.blendMode = this.blendMode;
//         newLayer.visible = this.visible;
//         newLayer.opacity = this.opacity;
//         return newLayer;
//     }

//     resize(newWidth, newHeight, newRowCount, newColCount) {
//         const tempCanvas = document.createElement('canvas');
//         tempCanvas.width = this.canvas.width;
//         tempCanvas.height = this.canvas.height;
//         const tempCtx = tempCanvas.getContext('2d');
//         tempCtx.drawImage(this.canvas, 0, 0);

//         const newCells = Array(newRowCount).fill().map(() => Array(newColCount).fill(null));
//         for (let row = 0; row < Math.min(this.rowCount, newRowCount); row++) {
//             for (let col = 0; col < Math.min(this.colCount, newColCount); col++) {
//                 newCells[row][col] = this.cells[row][col];
//             }
//         }
//         this.cells = newCells;

//         this.canvas.width = newWidth;
//         this.canvas.height = newHeight;
//         this._rowCount = newRowCount;
//         this._colCount = newColCount;
//         this._cellWidth = newWidth / newColCount;
//         this._cellHeight = newHeight / newRowCount;

//         this.ctx.drawImage(tempCanvas, 0, 0, newWidth, newHeight);
//         this.render();
//     }

//     toggleVisibility() {
//         this.visible = !this.visible;
//     }

//     setOpacity(opacity) {
//         this.opacity = Math.max(0, Math.min(1, opacity));
//     }
// }