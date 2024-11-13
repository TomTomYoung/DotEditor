


import { BaseDataLayer, BaseCanvasLayer } from '../../layer/layer.js';
import { GridMixin } from '../gridMixin.js';

export class ImageDataLayer extends GridMixin(BaseDataLayer) {
    constructor(name, width, height, rowCount, colCount) {
        super(name, width, height, rowCount, colCount);

        this.id = `imagelayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'image';
        this.classStructure = 'layer';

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

        if(!this.visible){return;}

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

        this.id = `imagelayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'image';
        this.classStructure = 'layer';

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

        if(!this.visible){return;}
        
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


