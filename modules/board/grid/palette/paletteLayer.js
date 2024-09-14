
import { BaseLayer, BaseDataLayer, BaseCanvasLayer } from '../../layer/layer.js';
import { Color } from '../../../color.js';
import { GridMixin } from '../gridMixin.js';

export class PaletteDataLayer extends GridMixin(BaseDataLayer) {
    constructor(name, width, height, colorCount) {
        const temp_rowCount = Math.ceil(Math.sqrt(colorCount));
        const temp_colCount = temp_rowCount;
        super(name, width, height, temp_rowCount, temp_colCount);

        this.id = `paletteLayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'palette';
        this.classIdentifier = 'layer';

        this.colors = Array(colorCount).fill(new Color(255, 255, 255, 0));
      
        // this._width = width;
        // this._height = height;
        this._colorCount = colorCount;
    }

    // get width() { return this._width; }
    // get height() { return this._height; }
    get colorCount() { return this._colorCount; }

    isValidIndex(index) {
        return index >= 0 && index < this.colorCount;
    }

    setColors(colors){
        this.colors = colors;
        this._colorCount = this.colors.length; 
    }

    setColorAtIndex(index, color) {
        if (!this.isValidIndex(index)) return false;   
        this.colors[index] = color;
        return true;
    }

    getColorAtIndex(index) {
        if (!this.isValidIndex(index)) return null;
        return this.colors[index];
    }

    draw(ctx, layerHolder) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        const cellWidth = this.width / Math.ceil(Math.sqrt(this.colorCount));
        const cellHeight = this.height / Math.ceil(Math.sqrt(this.colorCount));

        this.colors.forEach((color, index) => {
            const row = Math.floor(index / Math.ceil(Math.sqrt(this.colorCount)));
            const col = index % Math.ceil(Math.sqrt(this.colorCount));
            ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
            ctx.fillRect(col * cellWidth, row * cellHeight, cellWidth, cellHeight);
        });
    }

    clear() {
        this.clearData();
    }

    clearData(){
        this.colors = this.colors.map(() => new Color(255, 255, 255, 0));
    }

    copy() {
        const newLayer = new PaletteDataLayer(`${this.name} (Copy)`, this.width, this.height, this.colorCount);
        newLayer.colors = [...this.colors];
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        newLayer.opacity = this.opacity;
        return newLayer;
    }

    resize(newWidth, newHeight, newColorCount) {
        const newColors = Array(newColorCount).fill(new Color(255, 255, 255, 0));
        for (let i = 0; i < Math.min(this.colorCount, newColorCount); i++) {
            newColors[i] = this.colors[i];
        }
        this.colors = newColors;
        this._width = newWidth;
        this._height = newHeight;
        this._colorCount = newColorCount;
    }

}

export class PaletteCanvasLayer extends GridMixin(BaseCanvasLayer) {
    constructor(name, canvasWidth, canvasHeight, colorCount) {
        const temp_rowCount = Math.ceil(Math.sqrt(colorCount));
        const temp_colCount = temp_rowCount;
        super(name, canvasWidth, canvasHeight, temp_rowCount, temp_colCount);

        this.id = `paletteLayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'palette';
        this.classIdentifier = 'layer';

        this.colors = Array(colorCount).fill(new Color(255, 255, 255, 0));
        
        // this.canvas = document.createElement('canvas');
        // this.canvas.width = canvasWidth;
        // this.canvas.height = canvasHeight;
        // this.ctx = this.canvas.getContext('2d');        

        this._colorCount = colorCount;
    }

    // get width() { return this.canvas.width; }
    // get height() { return this.canvas.height; }
    get colorCount() { return this._colorCount; }

    isValidIndex(index) {
        return index >= 0 && index < this.colorCount;
    }

    setColorAtIndex(index, color) {
        if (!this.isValidIndex(index)) return false;   
        this.colors[index] = color;
        this.renderColor(index);
        return true;
    }

    getColorAtIndex(index) {
        if (!this.isValidIndex(index)) return null;
        return this.colors[index];
    }

    renderColor(index) {
        const cellWidth = this.width / Math.ceil(Math.sqrt(this.colorCount));
        const cellHeight = this.height / Math.ceil(Math.sqrt(this.colorCount));
        const row = Math.floor(index / Math.ceil(Math.sqrt(this.colorCount)));
        const col = index % Math.ceil(Math.sqrt(this.colorCount));
        const color = this.colors[index];

        this.ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
        this.ctx.fillRect(col * cellWidth, row * cellHeight, cellWidth, cellHeight);
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.colors.forEach((_, index) => this.renderColor(index));
    }

    draw(ctx, layerHolder) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        ctx.drawImage(this.canvas, 0, 0);
    }    
    
    clear() {
        this.colors = this.colors.map(() => new Color(255, 255, 255, 0));
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

 
    copy() {
        const newLayer = new PaletteCanvasLayer(`${this.name} (Copy)`, this.canvas.width, this.canvas.height, this.colorCount);
        newLayer.ctx.drawImage(this.canvas, 0, 0);
        newLayer.colors = [...this.colors];
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        newLayer.opacity = this.opacity;
        return newLayer;
    }

    resize(newWidth, newHeight, newColorCount) {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.canvas.width;
        tempCanvas.height = this.canvas.height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(this.canvas, 0, 0);

        const newColors = Array(newColorCount).fill(new Color(255, 255, 255, 0));
        for (let i = 0; i < Math.min(this.colorCount, newColorCount); i++) {
            newColors[i] = this.colors[i];
        }
        this.colors = newColors;

        this.canvas.width = newWidth;
        this.canvas.height = newHeight;
        this._colorCount = newColorCount;

        this.ctx.drawImage(tempCanvas, 0, 0, newWidth, newHeight);
        this.render();
    }


}


