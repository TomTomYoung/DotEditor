import { BaseLayer, BaseDataLayer, BaseCanvasLayer } from '../../layer/layer.js';
import { Color } from '../../../color.js';
import { GridMixin } from '../gridMixin.js';

//◎基本はこっち
export class PixelDataLayer extends GridMixin(BaseDataLayer){
    constructor(name, width, height, rowCount, colCount) {
        super(name, width, height, rowCount, colCount);

        //ID
        this.id = `PixelLayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'grid';
        this.classStructure = 'layer';

        //Data
        this.cells = Array(rowCount).fill().map(() => Array(colCount).fill(new Color(255, 255, 255, 0)));
    }

    //BaseDataLayer
    getData() {
        return this.cells;
    }

    //BaseDataLayer
    setData(data) {
        if (Array.isArray(data) && 
            data.every(row => Array.isArray(row) && row.every(color => color instanceof Color))) {
            this.cells = data;
            this._rowCount = data.length;
            this._colCount = data[0].length;
        }
    }

    //BaseDataLayer
    copyData() {
        return this.cells.map(row => row.map(color => new Color(color.r, color.g, color.b, color.a)));
    }    

    isValidIndex(row, col) {
        return row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount;
    }

    setColorAtIndex(row, col, color) {
        if (!this.isValidIndex(row, col)) return false;   
        if (row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount) {
            this.cells[row][col] = color;
        }
    }

    getColorAtIndex(row, col) {
        if (!this.isValidIndex(row, col)) return null;
        if (row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount) {
            return this.cells[row][col];
        }
        return null;
    }

    drawCell(ctx, row, col, color) {
        ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
        ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
    }

    draw(ctx, layerBoard) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;        
        for (let row = 0; row < this.rowCount; row++) {
            for (let col = 0; col < this.colCount; col++) {
                const color = this.cells[row][col];                        
                if (color && color.a > 0) {
                    // ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
                    // ctx.fillRect(col * cellWidth, row * cellHeight, cellWidth, cellHeight);
                    this.drawCell(ctx, row, col, color);
                }
            }
        }        
    }

    clear(){
        this.clearData();
    }
    
    clearData() {
        this.cells = this.cells.map(row => row.map(() => new Color(255, 255, 255, 0)));
    }

    copy() {
        const newLayer = new PixelDataLayer(`${this.name} (Copy)`, this.width, this.height, this.rowCount, this.colCount);
        newLayer.cells = this.cells.map(row => row.map(color => new Color(color.r, color.g, color.b, color.a)));
        return super.applyProps(newLayer);
    }

    // データ構造的なresize
    // resize(newRowCount, newColCount) {
    //     const newCells = Array(newRowCount).fill().map(() => Array(newColCount).fill(new Color(255, 255, 255, 0)));
    //     for (let row = 0; row < Math.min(this.rowCount, newRowCount); row++) {
    //         for (let col = 0; col < Math.min(this.colCount, newColCount); col++) {
    //             newCells[row][col] = this.cells[row][col];
    //         }
    //     }
    //     this.cells = newCells;
    //     this.rowCount = newRowCount;
    //     this.colCount = newColCount;
    // }
}

export class PixelCanvasLayer extends GridMixin(BaseCanvasLayer){
    constructor(name, width, height, rowCount, colCount) {
        super(name, width, height, rowCount, colCount) ;

        //ID
        this.id = `PixelLayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'pixel';
        this.classStructure = 'layer';

        //Data
        this.cells = Array(rowCount).fill().map(() => Array(colCount).fill(new Color(255, 255, 255, 0)));     
    }

    getData() {
        return this.cells;
    }    

    setData(data) {
        if (Array.isArray(data) && 
            data.every(row => Array.isArray(row) && row.every(color => color instanceof Color))) {
            this.cells = data;
            this._rowCount = data.length;
            this._colCount = data[0].length;
            this.resize(this.width, this.height, this._rowCount, this._colCount);
            this.render();
        }
    }

    copyData() {
        return this.cells.map(row => row.map(color => new Color(color.r, color.g, color.b, color.a)));
    }    

    isValidIndex(row, col) {
        return row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount;
    }

    setColorAtIndex(row, col, color) {
        if (!this.isValidIndex(row, col)) return false;   
        this.cells[row][col] = color;
        this.drawCell(row, col, color);
        return true;
    }    

    getColorAtIndex(row, col) {
        if (!this.isValidIndex(row, col)) return null;
        return this.cells[row][col];
    }

    drawCell(row, col, color) {
        this.ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
        this.ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.globalAlpha = this.opacity;
        this.ctx.globalCompositeOperation = this.blendMode;
        for (let row = 0; row < this.rowCount; row++) {
            for (let col = 0; col < this.colCount; col++) {
                const color = this.cells[row][col];                        
                if (color.a > 0) {
                    this.drawCell(row, col, color);
                }
            }
        }        
    }

    draw(ctx, layerHolder) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        ctx.drawImage(this.canvas, 0, 0);
    }    
    
    clear(){
        this.clearData();
        this.clearCanvas();
    }

    // clearCanvas(){
    //     this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    // }

    clearData() {
        this.cells = this.cells.map(row => row.map(() => new Color(255, 255, 255, 0)));
    }

    copy() {
        const newLayer = new PixelCanvasLayer(`${this.name} (Copy)`, this.canvas.width, this.canvas.height, this.rowCount, this.colCount);
        newLayer.cells = this.cells.map(row => row.map(color => new Color(color.r, color.g, color.b, color.a)));
        newLayer.render();
        return super.applyProps(newLayer);
    }

    resize(newWidth, newHeight, newRowCount, newColCount) {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.canvas.width;
        tempCanvas.height = this.canvas.height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(this.canvas, 0, 0);

        const newCells = Array(newRowCount).fill().map(() => Array(newColCount).fill(new Color(255, 255, 255, 0)));
        for (let row = 0; row < Math.min(this.rowCount, newRowCount); row++) {
            for (let col = 0; col < Math.min(this.colCount, newColCount); col++) {
                newCells[row][col] = this.cells[row][col];
            }
        }
        this.cells = newCells;

        super.resize(newWidth, newHeight, newRowCount, newColCount);
        this.ctx.drawImage(tempCanvas, 0, 0, newWidth, newHeight);
        this.render();
    }

    // resize(newWidth, newHeight, newRowCount, newColCount) {

    //     //canvasのコピー
    //     const tempCanvas = document.createElement('canvas');
    //     tempCanvas.width = this.canvas.width;
    //     tempCanvas.height = this.canvas.height;
    //     const tempCtx = tempCanvas.getContext('2d');
    //     tempCtx.drawImage(this.canvas, 0, 0);

    //     //新しいcells
    //     const newCells = Array(newRowCount).fill().map(() => Array(newColCount).fill(new Color(255, 255, 255, 0)));
    //     for (let row = 0; row < Math.min(this.rowCount, newRowCount); row++) {
    //         for (let col = 0; col < Math.min(this.colCount, newColCount); col++) {
    //             newCells[row][col] = this.cells[row][col];
    //         }
    //     }
    //     this.cells = newCells;

    //     //プロパティの更新
    //     this.canvas.width = newWidth;
    //     this.canvas.height = newHeight;        
    //     this.rowCount = newRowCount;
    //     this.colCount = newColCount;
    //     this._cellWidth = newWidth/newRowCount;
    //     this._cellHeight = newHeight/newColCount;        

    //     //canvasをリサイズして転写
    //     this.ctx.drawImage(tempCanvas, 0, 0, newWidth, newHeight);
    // }
}