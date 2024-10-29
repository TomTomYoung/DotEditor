
import { BaseLayer, BaseDataLayer, BaseCanvasLayer } from '../../layer/layer.js';
import { Color } from '../../../color.js';
import { GridMixin } from '../gridMixin.js';
import { ToolManager } from '../../../tool/toolManager.js';


export class PaletteBase {
    constructor() {
        this.id = `palette_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this._colors = null;
    }

    get colors() {
        return this._colors;
    }

    validateColor(color) {
        // color が null または undefined でないことを確認
        if (!color) {
            throw new Error('Color object cannot be null or undefined');
        }

        // オブジェクトが必要なプロパティを持っているか確認
        if (!('r' in color) || !('g' in color) || !('b' in color)) {
            throw new Error('Color object must have r, g, and b properties');
        }

        // a がない場合は 255 をデフォルト値とする
        if (!('a' in color)) {
            color.a = 255;
        }

        // 各プロパティが数値型かどうか確認
        if (typeof color.r !== 'number' || typeof color.g !== 'number' || 
            typeof color.b !== 'number' || typeof color.a !== 'number') {
            throw new Error('Color properties must be numbers');
        }

        // 値の範囲チェック (0-255)
        if (color.r < 0 || color.r > 255 || 
            color.g < 0 || color.g > 255 || 
            color.b < 0 || color.b > 255 || 
            color.a < 0 || color.a > 255) {
            throw new Error('Color values must be between 0 and 255');
        }

        return true;
    }

    validateColors(colors) {
        if (!Array.isArray(colors)) {
            throw new Error('Colors must be an array');
        }

        // 配列の次元に応じて検証
        if (Array.isArray(colors[0])) {
            // 2次元配列の場合
            colors.forEach(row => {
                if (!Array.isArray(row)) {
                    throw new Error('Invalid 2D array structure');
                }
                row.forEach(color => this.validateColor(color));
            });
        } else {
            // 1次元配列の場合
            colors.forEach(color => this.validateColor(color));
        }
        return true;
    }

    createColorObject(color) {
        // 色情報を標準化された形式にコピー
        return {
            r: color.r,
            g: color.g,
            b: color.b,
            a: color.a !== undefined ? color.a : 255
        };
    }

    copy() {
        const newPalette = new this.constructor();
        if (Array.isArray(this._colors[0])) {
            // 2次元配列の場合
            newPalette._colors = this._colors.map(row => 
                row.map(color => this.createColorObject(color))
            );
        } else {
            // 1次元配列の場合
            newPalette._colors = this._colors.map(color => 
                this.createColorObject(color)
            );
        }
        return newPalette;
    }

    clear() {
        this._colors = null;
    }
}

export class LinePalette extends PaletteBase {
    constructor() {
        super();
        this._colors = [];
    }

    //データのとっかえ
    setColors(colors) {
        if (this.validateColors(colors)) {
            this._colors = [...colors];
        }
    }

    //末尾に追加
    addColors(colors) {
        if (this.validateColors(colors)) {
            this._colors.push(...colors);
        }
    }

    //間に挿入
    insertColors(colors, index) {
        if (this.validateColors(colors)) {
            if (index < 0 || index > this._colors.length) {
                throw new Error('Invalid index');
            }
            this._colors.splice(index, 0, ...colors);
        }
    }

    delColors(index, count = 1) {
        if (index < 0 || index >= this._colors.length) {
            throw new Error('Invalid index');
        }
        this._colors.splice(index, count);
    }

    getColorAt(index) {
        if (index < 0 || index >= this._colors.length) {
            throw new Error('Invalid index');
        }
        return this._colors[index];
    }

    getColorsAt(index, count = 1) {
        if (index < 0 || index >= this._colors.length) {
            throw new Error('Invalid index');
        }
        if (count < 1) {
            throw new Error('Count must be greater than 0');
        }
        
        // 要求された数が残りの色の数を超えている場合は、
        // 残りの色の数に制限する
        count = Math.min(count, this._colors.length - index);

        // count が 1 の場合は単一の Color オブジェクトを返す
        if (count === 1) {
            return this._colors[index];
        }
        
        // count が 1 より大きい場合は配列を返す
        return this._colors.slice(index, index + count);
    }    

    setColorAt(index, color) {
        if (index < 0 || index >= this._colors.length) {
            throw new Error('Invalid index');
        }
        if (!(color instanceof Color)) {
            throw new Error('Color must be a Color instance');
        }
        this._colors[index] = color;
    }

    setColorsAt(index, colors) {
        if (!this.validateColors(colors)) {
            throw new Error('Invalid colors array');
        }
        if (index < 0 || index >= this._colors.length) {
            throw new Error('Invalid index');
        }

        // 配列の末尾を超えて設定しようとした場合は、
        // 設定可能な範囲のみを設定する
        const insertCount = Math.min(colors.length, this._colors.length - index);
        for (let i = 0; i < insertCount; i++) {
            this._colors[index + i] = colors[i];
        }
    }    
}

export class GridPalette extends PaletteBase {
    constructor(rowCount, colCount) {
        super();
        this._rowCount = rowCount;
        this._colCount = colCount;
        this._colors = Array(rowCount).fill().map(() => 
            Array(colCount).fill().map(() => new Color(0, 0, 0, 0))
        );
    }

    get rowCount() {
        return this._rowCount;
    }

    get colCount() {
        return this._colCount;
    }

    validateGridIndex(rowIndex, colIndex) {
        if (rowIndex < 0 || rowIndex >= this._rowCount || 
            colIndex < 0 || colIndex >= this._colCount) {
            throw new Error('Invalid grid indices');
        }
        return true;
    }

    setColors(colors) {
        if (this.validateColors(colors)) {
            if (colors.length !== this._rowCount || 
                colors[0].length !== this._colCount) {
                throw new Error('Colors array dimensions must match grid size');
            }
            this._colors = colors.map(row => [...row]);
        }
    }

    addColors(colors) {
        throw new Error('Use insertColors with specific position for grid palette');
    }

    insertColors(colors, rowIndex, colIndex) {
        if (this.validateColors(colors)) {
            // colors は2次元配列であることを想定
            const rowCount = colors.length;
            const colCount = colors[0].length;

            if (rowIndex + rowCount > this._rowCount || 
                colIndex + colCount > this._colCount) {
                throw new Error('Colors array exceeds grid boundaries');
            }

            for (let i = 0; i < rowCount; i++) {
                for (let j = 0; j < colCount; j++) {
                    this._colors[rowIndex + i][colIndex + j] = colors[i][j];
                }
            }
        }
    }

    delColors(rowIndex, colIndex, rowCount = 1, colCount = 1) {
        this.validateGridIndex(rowIndex, colIndex);
        if (rowIndex + rowCount > this._rowCount || 
            colIndex + colCount > this._colCount) {
            throw new Error('Delete range exceeds grid boundaries');
        }

        for (let i = 0; i < rowCount; i++) {
            for (let j = 0; j < colCount; j++) {
                this._colors[rowIndex + i][colIndex + j] = new Color(0, 0, 0, 0);
            }
        }
    }

    getColorAt(rowIndex, colIndex) {
        this.validateGridIndex(rowIndex, colIndex);
        return this._colors[rowIndex][colIndex];
    }

    setColorAt(rowIndex, colIndex, color) {
        this.validateGridIndex(rowIndex, colIndex);
        if (!(color instanceof Color)) {
            throw new Error('Color must be a Color instance');
        }
        this._colors[rowIndex][colIndex] = color;
    }

    resize(newRowCount, newColCount) {
        const newColors = Array(newRowCount).fill().map(() => 
            Array(newColCount).fill().map(() => new Color(0, 0, 0, 0))
        );
        
        // 既存の色をコピー
        for (let i = 0; i < Math.min(this._rowCount, newRowCount); i++) {
            for (let j = 0; j < Math.min(this._colCount, newColCount); j++) {
                newColors[i][j] = this._colors[i][j];
            }
        }

        this._rowCount = newRowCount;
        this._colCount = newColCount;
        this._colors = newColors;
    }


    
}


export class PaletteDataLayer extends GridMixin(BaseDataLayer) {
    constructor(name, width, height, colorCount) {
        const temp_rowCount = Math.ceil(Math.sqrt(colorCount));
        const temp_colCount = temp_rowCount;
        super(name, width, height, temp_rowCount, temp_colCount);

        this.id = `palettelayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'palette';
        this.classStructure = 'layer';

        this.colors = Array(colorCount).fill(new Color(255, 255, 255, 0));      
        this._colorCount = colorCount;
    }


    //eventDispatcherが振り分けてくる
    //tool, board, layerなどがハンドラをもつ。
    handleLayerAction(action, e, coordinate) {
        switch (action) {
            case 'LeftClick':
            case 'LeftDown':
                this.handleColorSelection(coordinate);
                break;
            // case 'RightClick':
            //     this.handleContextMenu(e, coordinate);
            //     break;
            // case 'LeftDrag':
            //     this.handleColorDrag(coordinate);
            //     break;
            // 他のパレット固有のアクションを追加...
        }
    }    

    handleColorSelection(coordinate) {

        // console.log('handleColorSelection');
        // console.log(coordinate);

        //const selectedColor = this.getColorAtCoordinate(coordinate);
        const selectedColor = this.getColorAtIndex(coordinate);

        console.log(selectedColor);

        if (selectedColor) {
            // 選択された色を現在の色として設定
            const toolManager = ToolManager.getInstance();
            toolManager.setCurrentColor(selectedColor);
            toolManager.updateCurrentToolDisplay();
            toolManager.updateColorPicker(selectedColor);
            // 必要に応じて他の更新処理を行う
        }
    }

    handleContextMenu(e, coordinate) {
        e.preventDefault();
        // パレット固有のコンテキストメニューを表示
        // 例: 色の編集、削除など
    }

    handleColorDrag(coordinate) {
        // ドラッグ操作による色の並び替えなどの処理
    }

    getColorAtCoordinate(coordinate) {
        // 座標から色を取得する処理
        // この実装は、パレットの構造によって異なります
    }



    get colorCount() { return this._colorCount; }

    //BaseDataLayer
    getData() {
        return this.colors;
    }
    //BaseDataLayer
    setData(data) {
        if (Array.isArray(data) && data.every(color => color instanceof Color)) {
            this.setColors(data);
        }
    }
    //BaseDataLayer
    copyData() {
        return [...this.colors];
    }

    isValidIndex(index) {
        return index >= 0 && index < this.colorCount;
    }

    setColors(colors) {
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
        this.colors.forEach((color, index) => {
            const row = Math.floor(index / Math.ceil(Math.sqrt(this.colorCount)));
            const col = index % Math.ceil(Math.sqrt(this.colorCount));
            ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
            ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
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
        return super.applyProps(newLayer);
    }

    // データ構造的なresize
    // resize(newWidth, newHeight, newColorCount) {
    //     super.resize(newWidth, newHeight, Math.ceil(Math.sqrt(newColorCount)), Math.ceil(newColorCount / Math.ceil(Math.sqrt(newColorCount))));
    //     const newColors = Array(newColorCount).fill(new Color(255, 255, 255, 255));
    //     for (let i = 0; i < Math.min(this.colorCount, newColorCount); i++) {
    //         newColors[i] = this.colors[i];
    //     }
    //     this.colors = newColors;
    //     this._colorCount = newColorCount;
    // }

    

}

export class PaletteCanvasLayer extends GridMixin(BaseCanvasLayer) {
    constructor(name, canvasWidth, canvasHeight, colorCount) {
        const temp_rowCount = Math.ceil(Math.sqrt(colorCount));
        const temp_colCount = temp_rowCount;
        super(name, canvasWidth, canvasHeight, temp_rowCount, temp_colCount);

        this.id = `palettelayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'palette';
        this.classStructure = 'layer';

        this.colors = Array(colorCount).fill(new Color(255, 255, 255, 0));   
        this._colorCount = colorCount;
    }

    get colorCount() { return this._colorCount; }

    //BaseDataLayer
    getData() {
        return this.colors;
    }

    //BaseDataLayer
    setData(data) {
        if (Array.isArray(data) && data.every(color => color instanceof Color)) {
            this.setColors(data);
        }
    }

    //BaseDataLayer
    copyData() {
        return [...this.colors];
    }    

    isValidIndex(index) {
        return index >= 0 && index < this.colorCount;
    }

    setColors(colors) {
        this.colors = colors;
        this._colorCount = this.colors.length;
        this.render();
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
        const row = Math.floor(index / this.colCount);
        const col = index % this.colCount;
        const color = this.colors[index];

        this.ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
        this.ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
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
        this.clearData();
        this.clearCanvas();
        this.render();
    }

    clearData(){
        this.colors = this.colors.map(() => new Color(255, 255, 255, 255));
    }

    // clearCanvas(){
    //     this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);        
    // }

    copy() {
        const newLayer = new PaletteCanvasLayer(`${this.name} (Copy)`, this.canvas.width, this.canvas.height, this.colorCount);
        newLayer.colors = [...this.colors];
        newLayer.render();
        return super.applyProps(newLayer);
    }

    resize(newWidth, newHeight, newColorCount) {
        const newRowCount = Math.ceil(Math.sqrt(newColorCount));
        const newColCount = Math.ceil(newColorCount / newRowCount);
        super.resize(newWidth, newHeight, newRowCount, newColCount);

        const newColors = Array(newColorCount).fill(new Color(255, 255, 255, 255));
        for (let i = 0; i < Math.min(this.colorCount, newColorCount); i++) {
            newColors[i] = this.colors[i];
        }
        this.colors = newColors;
        this._colorCount = newColorCount;
        this.render();
    }
 
    // copy() {
    //     const newLayer = new PaletteCanvasLayer(`${this.name} (Copy)`, this.canvas.width, this.canvas.height, this.colorCount);
    //     newLayer.ctx.drawImage(this.canvas, 0, 0);
    //     newLayer.colors = [...this.colors];
    //     newLayer.blendMode = this.blendMode;
    //     newLayer.visible = this.visible;
    //     newLayer.opacity = this.opacity;
    //     return newLayer;
    // }

    // resize(newWidth, newHeight, newColorCount) {
    //     const tempCanvas = document.createElement('canvas');
    //     tempCanvas.width = this.canvas.width;
    //     tempCanvas.height = this.canvas.height;
    //     const tempCtx = tempCanvas.getContext('2d');
    //     tempCtx.drawImage(this.canvas, 0, 0);

    //     const newColors = Array(newColorCount).fill(new Color(255, 255, 255, 0));
    //     for (let i = 0; i < Math.min(this.colorCount, newColorCount); i++) {
    //         newColors[i] = this.colors[i];
    //     }
    //     this.colors = newColors;

    //     this.canvas.width = newWidth;
    //     this.canvas.height = newHeight;
    //     this._colorCount = newColorCount;

    //     this.ctx.drawImage(tempCanvas, 0, 0, newWidth, newHeight);
    //     this.render();
    // }


}


