import { BaseLayer, BaseDataLayer, BaseCanvasLayer } from '../layer/layer.js';
import { Color } from '../../color.js';
import { GridMixin } from './gridMixin.js';

//◎基本はこっち
export class PixelDataLayer extends GridMixin(BaseDataLayer){
    constructor(name, width, height, rowCount, colCount) {
        super(name, width, height, rowCount, colCount);

        //ID
        this.id = `layer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'grid';
        this.classIdentifier = 'layer';

        //Data
        this.cells = Array(rowCount).fill().map(() => Array(colCount).fill(new Color(255, 255, 255, 0)));
        
        // this.blendMode = 'normal';
        // this.visible = true;
        // this.opacity = 1;
        // this.locked = false;        

        // this.isSquareCell = true;
        // this._width = width;
        // this._height = height;
        // this._rowCount = rowCount;
        // this._colCount = colCount;
        // this._cellWidth = width/colCount;  // 初期値、後で調整可能
        // this._cellHeight = height/rowCount; // 初期値、後で調整可能        
    }

    //#region get / set

    // get width(){ return this._width; }
    // get height(){ return this._height; }
    // get rowCount(){ return this._rowCount; }
    // get colCount(){ return this._colCount; }
    // get cellWidth() { return this.isSquareCell ? this.lowerEdge : this._cellWidth; }
    // get cellHeight() { return this.isSquareCell ? this.lowerEdge : this._cellHeight; }       
    // get lowerEdge() {
    //     const cw = this.width / this.colCount;
    //     const ch = this.height / this.rowCount;
    //     return Math.min(cw, ch);
    // }

    // get gridWidth() { return this.cellWidth * this.colCount; }
    // get gridHeight() { return this.cellHeight * this.rowCount; }    

    //#endregion get / set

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

    draw(ctx, layerBoar) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        const cellWidth = this.cellWidth;
        const cellHeight = this.cellHeight;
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
        const newLayer = new PixelDataLayer(`${this.name} (Copy)`, this.width, this.height, this.cells.length, this.cells[0].length);
        newLayer.cells = JSON.parse(JSON.stringify(this.cells));
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        newLayer.opacity = this.opacity;
        return newLayer;
    }

    resize(newRowCount, newColCount) {
        const newCells = Array(newRowCount).fill().map(() => Array(newColCount).fill(new Color(255, 255, 255, 0)));
        for (let row = 0; row < Math.min(this.rowCount, newRowCount); row++) {
            for (let col = 0; col < Math.min(this.colCount, newColCount); col++) {
                newCells[row][col] = this.cells[row][col];
            }
        }
        this.cells = newCells;
        this.rowCount = newRowCount;
        this.colCount = newColCount;
    }



    // rename(newName) {
    //     this.name = newName;
    // }

    // toggleVisibility() {
    //     this.visible = !this.visible;
    // }

    // setOpacity(opacity) {
    //     this.opacity = Math.max(0, Math.min(1, opacity));
    // }


}

export class PixelCanvasLayer extends GridMixin(BaseCanvasLayer){
    constructor(name, width, height, rowCount, colCount) {
        super(name, width, height, rowCount, colCount) ;

        //ID
        this.id = `layer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'pixel';
        this.classIdentifier = 'layer';

        //Data
        this.cells = Array(rowCount).fill().map(() => Array(colCount).fill(new Color(255, 255, 255, 0)));
        
        // //Canvas
        // this.canvas = document.createElement('canvas');
        // this.canvas.width = width;
        // this.canvas.height = height;
        // this.ctx = this.canvas.getContext('2d');        

        // this.blendMode = 'normal';
        // this.visible = true;
        // this.opacity = 1;
        // this.locked = false;

        // this.isSquareCell = true;
        // // this._width = width;
        // // this._height = height;
        // this._rowCount = rowCount;
        // this._colCount = colCount;
        // this._cellWidth = width/colCount;  // 初期値、後で調整可能
        // this._cellHeight = height/rowCount; // 初期値、後で調整可能        
    }

    //#region get / set

    get width(){ return this.canvas.width; }
    get height(){ return this.canvas.height; }
    get rowCount(){ return this._rowCount; }
    get colCount(){ return this._colCount; }
    get cellWidth() { return this.isSquareCell ? this.lowerEdge : this._cellWidth; }
    get cellHeight() { return this.isSquareCell ? this.lowerEdge : this._cellHeight;}    
    get lowerEdge() {
        const cw = this.width / this.colCount;
        const ch = this.height / this.rowCount;
        return Math.min(cw, ch);
    }  

    //#endregion get / set

    isValidIndex(row, col) {
        return row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount;
    }

    setColorAtIndex(row, col, color) {
        if (!this.isValidIndex(row, col)) return false;   
        if (row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount) {
            this.cells[row][col] = color;
            this.drawCell(row, col, color);
        }
    }

    getColorAtIndex(row, col) {
        if (!this.isValidIndex(row, col)) return null;
        if (row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount) {
            return this.cells[row][col];
        }
        return null;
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

    clearCanvas(){
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    clearData() {
        this.cells = this.cells.map(row => row.map(() => new Color(255, 255, 255, 0)));
    }


    // copy() {
    //     const newLayer = new GridDataLayer(this.width, this.height, this.cells.length, this.cells[0].length, `${this.name} (Copy)`);
    //     newLayer.cells = JSON.parse(JSON.stringify(this.cells));
    //     newLayer.blendMode = this.blendMode;
    //     newLayer.visible = this.visible;
    //     newLayer.opacity = this.opacity;
    //     return newLayer;
    // }

    copy() {
        const newLayer = new PixelCanvasLayer(`${this.name} (Copy)`, this.canvas.width, this.canvas.height, this.rowCount, this.colCount);
        
        // Canvasの内容をコピー
        newLayer.ctx.drawImage(this.canvas, 0, 0);        
        // cellsの内容をディープコピー
        newLayer.cells = this.cells.map(row => row.map(color => new Color(color.r, color.g, color.b, color.a)));
        
        // その他のプロパティをコピー
        newLayer.opacity = this.opacity;
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        
        return newLayer;
    }    

    resize(newWidth, newHeight, newRowCount, newColCount) {

        //canvasのコピー
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.canvas.width;
        tempCanvas.height = this.canvas.height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(this.canvas, 0, 0);

        //新しいcells
        const newCells = Array(newRowCount).fill().map(() => Array(newColCount).fill(new Color(255, 255, 255, 0)));
        for (let row = 0; row < Math.min(this.rowCount, newRowCount); row++) {
            for (let col = 0; col < Math.min(this.colCount, newColCount); col++) {
                newCells[row][col] = this.cells[row][col];
            }
        }
        this.cells = newCells;

        //プロパティの更新
        this.canvas.width = newWidth;
        this.canvas.height = newHeight;        
        this.rowCount = newRowCount;
        this.colCount = newColCount;
        this._cellWidth = newWidth/newRowCount;
        this._cellHeight = newHeight/newColCount;        

        //canvasをリサイズして転写
        this.ctx.drawImage(tempCanvas, 0, 0, newWidth, newHeight);
    }



}