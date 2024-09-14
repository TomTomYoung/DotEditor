


import { BaseDataLayer, BaseCanvasLayer } from '../../layer/layer.js';
import { GridMixin } from '../gridMixin.js';

export class ObjectDataLayer extends GridMixin(BaseDataLayer) {
    constructor(name, width, height, rowCount, colCount, renderObject) {
        super(name, width, height, rowCount, colCount);

        this.id = `objectLayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'object';
        this.classIdentifier = 'layer';

        this.cells = Array(rowCount).fill().map(() => Array(colCount).fill(null));
        this.renderObject = renderObject || this.defaultRenderObject;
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
        return this.cells.map(row => row.map(obj => obj ? {...obj} : null));
    }

    isValidIndex(row, col) {
        return row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount;
    }

    setObjectAtIndex(row, col, obj) {
        if (!this.isValidIndex(row, col)) return false;   
        this.cells[row][col] = obj;
        return true;
    }

    getObjectAtIndex(row, col) {
        if (!this.isValidIndex(row, col)) return null;
        return this.cells[row][col];
    }

    defaultRenderObject(ctx, obj, x, y, width, height) {
        ctx.fillStyle = 'black';
        ctx.fillText(JSON.stringify(obj), x, y + height / 2);
    }

    setRenderMethod(renderMethod) {
        this.renderObject = renderMethod;
    }

    draw(ctx, layerHolder) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        for (let row = 0; row < this.rowCount; row++) {
            for (let col = 0; col < this.colCount; col++) {
                const obj = this.cells[row][col];
                if (obj !== null) {
                    const x = col * this.cellWidth;
                    const y = row * this.cellHeight;
                    this.renderObject(ctx, obj, x, y, this.cellWidth, this.cellHeight);
                }
            }
        }
    }

    clear() {
        this.cells = this.cells.map(row => row.map(() => null));
    }

    copy() {
        const newLayer = new ObjectDataLayer(`${this.name} (Copy)`, this.width, this.height, this.rowCount, this.colCount, this.renderObject);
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

export class ObjectCanvasLayer extends GridMixin(BaseCanvasLayer) {
    constructor(name, width, height, rowCount, colCount, renderObject) {
        super(name, width, height, rowCount, colCount);

        this.id = `objectLayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'object';
        this.classIdentifier = 'layer';

        this.cells = Array(rowCount).fill().map(() => Array(colCount).fill(null));
        this.renderObject = renderObject || this.defaultRenderObject;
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
        return this.cells.map(row => row.map(obj => obj ? {...obj} : null));
    }

    isValidIndex(row, col) {
        return row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount;
    }

    setObjectAtIndex(row, col, obj) {
        if (!this.isValidIndex(row, col)) return false;   
        this.cells[row][col] = obj;
        this.renderCell(row, col);
        return true;
    }

    getObjectAtIndex(row, col) {
        if (!this.isValidIndex(row, col)) return null;
        return this.cells[row][col];
    }

    defaultRenderObject(ctx, obj, x, y, width, height) {
        ctx.fillStyle = 'black';
        ctx.fillText(JSON.stringify(obj), x, y + height / 2);
    }

    setRenderMethod(renderMethod) {
        this.renderObject = renderMethod;
        this.render();
    }

    renderCell(row, col) {
        const obj = this.cells[row][col];
        const x = col * this.cellWidth;
        const y = row * this.cellHeight;
        if (obj !== null) {
            this.renderObject(this.ctx, obj, x, y, this.cellWidth, this.cellHeight);
        } else {
            this.ctx.clearRect(x, y, this.cellWidth, this.cellHeight);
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
        const newLayer = new ObjectCanvasLayer(`${this.name} (Copy)`, this.canvas.width, this.canvas.height, this.rowCount, this.colCount, this.renderObject);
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


// import { BaseLayer } from './layer.js';

// export class ObjectDataLayer extends BaseLayer {
//     constructor(name, width, height, rowCount, colCount, renderObject) {
//         super(name);

//         this.id = `objectLayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
//         this.layerType = 'object';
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

//         this.renderObject = renderObject || this.defaultRenderObject;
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

//     setObjectAtIndex(row, col, obj) {
//         if (!this.isValidIndex(row, col)) return false;   
//         this.cells[row][col] = obj;
//         return true;
//     }

//     getObjectAtIndex(row, col) {
//         if (!this.isValidIndex(row, col)) return null;
//         return this.cells[row][col];
//     }

//     defaultRenderObject(ctx, obj, x, y, width, height) {
//         // デフォルトの描画方法（例：オブジェクトを文字列として描画）
//         ctx.fillStyle = 'black';
//         ctx.fillText(JSON.stringify(obj), x, y + height / 2);
//     }

//     setRenderMethod(renderMethod) {
//         this.renderObject = renderMethod;
//     }

//     draw(ctx, layerHolder) {
//         ctx.globalAlpha = this.opacity;
//         ctx.globalCompositeOperation = this.blendMode;
//         for (let row = 0; row < this.rowCount; row++) {
//             for (let col = 0; col < this.colCount; col++) {
//                 const obj = this.cells[row][col];
//                 if (obj !== null) {
//                     const x = col * this.cellWidth;
//                     const y = row * this.cellHeight;
//                     this.renderObject(ctx, obj, x, y, this.cellWidth, this.cellHeight);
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
//         const newLayer = new ObjectDataLayer(`${this.name} (Copy)`, this.width, this.height, this.rowCount, this.colCount, this.renderObject);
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

// export class ObjectCanvasLayer extends BaseLayer {
//     constructor(name, width, height, rowCount, colCount, renderObject) {
//         super(name);

//         this.id = `objectLayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
//         this.layerType = 'object';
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

//         this.renderObject = renderObject || this.defaultRenderObject;
//     }

//     get width() { return this.canvas.width; }
//     get height() { return this.canvas.height; }
//     get rowCount() { return this._rowCount; }
//     get colCount() { return this._colCount; }
//     get cellWidth() { return this._cellWidth; }
//     get cellHeight()
// }