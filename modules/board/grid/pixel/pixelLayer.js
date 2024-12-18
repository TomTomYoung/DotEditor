import { BaseLayer, BaseDataLayer, BaseCanvasLayer } from '../../layer/layer.js';
import { Color } from '../../../color.js';
import { GridMixin } from '../gridMixin.js';
import { GridDrawMethod } from '../gridDrawMethod.js';



//◎基本はこっち
export class PixelDataLayer extends GridMixin(BaseDataLayer){
    constructor(name, width, height, rowCount, colCount) {
        super(name, width, height, rowCount, colCount);

        //ID
        this.id = `pixellayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'grid';
        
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

    //#region get/set

    getAsImageDataPerDot(ctx){
        this.getAsImageData(ctx,1,1);
    }

    getAsDataURLPerDot(ctx){
        this.getAsDataURL(ctx,1,1);
    }



    getAsImageData(ctx, cellWidth = this.cellWidth, cellHeight = this.cellHeight) {
        const imageData = ctx.createImageData(this.colCount * cellWidth, this.rowCount * cellHeight);
        for (let row = 0; row < this.rowCount; row++) {
            for (let col = 0; col < this.colCount; col++) {
                const color = this.cells[row][col];
                for (let y = 0; y < cellHeight; y++) {
                    for (let x = 0; x < cellWidth; x++) {
                        const index = ((row * cellHeight + y) * this.colCount * cellWidth + (col * cellWidth + x)) * 4;
                        imageData.data[index] = color.r;
                        imageData.data[index + 1] = color.g;
                        imageData.data[index + 2] = color.b;
                        imageData.data[index + 3] = color.a;
                    }
                }
            }
        }
        return imageData;
    }

    getAsDataURL(ctx, cellWidth = this.cellWidth, cellHeight = this.cellHeight) {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.colCount * cellWidth;
        tempCanvas.height = this.rowCount * cellHeight;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.putImageData(this.getAsImageData(tempCtx, cellWidth, cellHeight), 0, 0);
        return tempCanvas.toDataURL();
    }

    setFromImageData(imageData, cellWidth = this.cellWidth, cellHeight = this.cellHeight) {
        if (imageData.width !== this.colCount * cellWidth || imageData.height !== this.rowCount * cellHeight) {
            throw new Error('ImageData dimensions do not match expected dimensions');
        }
        for (let row = 0; row < this.rowCount; row++) {
            for (let col = 0; col < this.colCount; col++) {
                const index = (row * cellHeight * imageData.width + col * cellWidth) * 4;
                this.cells[row][col] = new Color(
                    imageData.data[index],
                    imageData.data[index + 1],
                    imageData.data[index + 2],
                    imageData.data[index + 3]
                );
            }
        }
    }

    // setFromDataURL method would need to be updated similarly
    setFromDataURL(dataURL, cellWidth = this.cellWidth, cellHeight = this.cellHeight) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = this.colCount * cellWidth;
                tempCanvas.height = this.rowCount * cellHeight;
                const tempCtx = tempCanvas.getContext('2d');
                tempCtx.drawImage(img, 0, 0, tempCanvas.width, tempCanvas.height);
                const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
                this.setFromImageData(imageData, cellWidth, cellHeight);
                resolve();
            };
            img.onerror = reject;
            img.src = dataURL;
        });
    }

    //#endregion get/set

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

    // drawCell(ctx, row, col, color) {
    //     ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
    //     ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
    // }

    //このメソッドはsetColorAtIndexで用いるため外部化に議論がある
    // drawCell(ctx, row, col, color) {
    //     GridDrawMethod.drawCell({
    //         ctx,
    //         row,
    //         col,
    //         color,
    //         cellWidth: this.cellWidth,
    //         cellHeight: this.cellHeight,
    //         drawMethod,
    //         drawBorder,
    //         lineColor
    //     });
    // }    

    drawCell(ctx, row, col, color, options = {}) {
        GridDrawMethod.drawCell({
            ctx,
            row,
            col,
            originX : options.originX || this.x,
            originY : options.originY || this.y,
            offsetX : options.offsetX || 0,
            offsetY : options.offsetY || 0,            
            color,
            cellWidth: options.cellWidth || this.cellWidth,
            cellHeight: options.cellHeight || this.cellHeight,
            drawMethod: options.drawMethod || GridDrawMethod.drawSquareCell,
            drawBorder: options.drawBorder || false,
            lineColor: options.lineColor || 'black'
        });
    }    

    draw(ctx, layerBoard) {

        //console.log('pixelDataLayer.draw');

        if(!this.visible){return;}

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
        this.id = `pixellayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'pixel';
        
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

    //#region get/set

    getAsImageDataPerDot(){
        this.getAsImageData(1,1);
    }

    getAsDataURLPerDot(){
        this.getAsDataURL(1,1);
    }

    getAsImageData(cellWidth = this.cellWidth, cellHeight = this.cellHeight) {
        this.render(cellWidth, cellHeight);
        return this.ctx.getImageData(0, 0, this.colCount * cellWidth, this.rowCount * cellHeight);
    }

    getAsDataURL(type = 'image/png', quality = 0.92, cellWidth = this.cellWidth, cellHeight = this.cellHeight) {
        this.render(cellWidth, cellHeight);
        return this.canvas.toDataURL(type, quality);
    }

    getAsBlob(type = 'image/png', quality = 0.92, cellWidth = this.cellWidth, cellHeight = this.cellHeight) {
        this.render(cellWidth, cellHeight);
        return new Promise(resolve => {
            this.canvas.toBlob(blob => resolve(blob), type, quality);
        });
    }

    setFromImageData(imageData, cellWidth = this.cellWidth, cellHeight = this.cellHeight) {
        if (imageData.width !== this.colCount * cellWidth || imageData.height !== this.rowCount * cellHeight) {
            throw new Error('ImageData dimensions do not match expected dimensions');
        }
        this.canvas.width = imageData.width;
        this.canvas.height = imageData.height;
        this.ctx.putImageData(imageData, 0, 0);
        this.updateCellsFromCanvas(cellWidth, cellHeight);
    }

    // setFromDataURL and setFromBlob methods would need to be updated similarly

    updateCellsFromCanvas(cellWidth = this.cellWidth, cellHeight = this.cellHeight) {
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        for (let row = 0; row < this.rowCount; row++) {
            for (let col = 0; col < this.colCount; col++) {
                const index = (row * cellHeight * imageData.width + col * cellWidth) * 4;
                this.cells[row][col] = new Color(
                    imageData.data[index],
                    imageData.data[index + 1],
                    imageData.data[index + 2],
                    imageData.data[index + 3]
                );
            }
        }
    }

    //#endregion get/set

    copyData() {
        return this.cells.map(row => row.map(color => new Color(color.r, color.g, color.b, color.a)));
    }    

    isValidIndex(row, col) {
        return row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount;
    }

    setColorAtIndex(row, col, color, options) {
        if (!this.isValidIndex(row, col)) return false;   

        this.cells[row][col] = color;
        this.drawCell(row, col, color, options);
        return true;
    }    

    getColorAtIndex(row, col) {
        if (!this.isValidIndex(row, col)) return null;
        return this.cells[row][col];
    }

    // drawCell(row, col, color) {
    //     this.ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
    //     this.ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
    // }

    //row:y, col:x
    drawCell(row, col, color, options = {}) {
        GridDrawMethod.drawCell({
            ctx: options.ctx || this.ctx,
            row,
            col,
            originX : options.originX || this.x,
            originY : options.originY || this.y,
            offsetX : options.offsetX || 0,
            offsetY : options.offsetY || 0,
            color,
            cellWidth: options.cellWidth || this.cellWidth,
            cellHeight: options.cellHeight || this.cellHeight,
            drawMethod: options.drawMethod || GridDrawMethod.drawSquareCell,
            drawBorder: options.drawBorder || false,
            borderColor: options.borderColor || 'black',   
            borderWidth: options.borderWidth || 1,   
            lineColor: options.lineColor || 'black'
        });
    }

    //このメソッドはsetColorAtIndexで用いるため外部化に議論がある
    // drawCell(row, col, color, options) {
    //     GridDrawMethod.drawCell({
    //         ctx: this.ctx,
    //         row,
    //         col,
    //         color,
    //         cellWidth: this.cellWidth,
    //         cellHeight: this.cellHeight,
    //         drawMethod,
    //         drawBorder,
    //         lineColor
    //     });
    // }

    //このメソッドは不要である。toolはsetColorAtIndexを用いて
    //ブレセンハムを組み立てれば良い。
    // drawLine(x0, y0, x1, y1, color) {
    //     GridDrawMethod.drawGridLine({
    //         ctx: this.ctx,
    //         x0,
    //         y0,
    //         x1,
    //         y1,
    //         color,
    //         cellWidth: this.cellWidth,
    //         cellHeight: this.cellHeight
    //     });
    // }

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

        //console.log('pixelCanvasLayer.draw');

        if(!this.visible){return;}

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