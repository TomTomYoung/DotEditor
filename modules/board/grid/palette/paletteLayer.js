


import { BaseLayer, BaseDataLayer, BaseCanvasLayer } from '../../layer/layer.js';
import { Color } from '../../../color.js';
import { GridMixin } from '../gridMixin.js';
import { ToolManager } from '../../../tool/toolManager.js';
import { LinePalette, LinesPalette, GridPalette } from './palette.js';






//配列直保持。シンプルなので残す。
export class PaletteDataLayer extends GridMixin(BaseDataLayer) {
    constructor(name, width, height, colorCount) {
        const temp_rowCount = Math.ceil(Math.sqrt(colorCount));
        const temp_colCount = temp_rowCount;
        super(name, width, height, temp_rowCount, temp_colCount);

        this.id = `palettelayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'palette';
        this.classStructure = 'layer';

        this.dataDimention = 1;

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

        if(!this.visible){return;}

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

        this.dataDimention = 1;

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

        if(!this.visible){return;}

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



//DataLayerとして使用できるが間にPaletteクラスを介在する
export class PaletteHoldDataLayer extends GridMixin(BaseDataLayer) {
    constructor(name, width, height, colorCount) {
        const temp_rowCount = Math.ceil(Math.sqrt(colorCount));
        const temp_colCount = temp_rowCount;
        super(name, width, height, temp_rowCount, temp_colCount);

        this.id = `paletteholdlayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'palettehold';
        this.classStructure = 'layer';

        this.dataDimention = 2;

        // GridPaletteインスタンスを作成
        this.palette = new GridPalette(temp_rowCount, temp_colCount);
        // デフォルトの透明色で初期化
        this.palette.setColors(Array(temp_rowCount).fill().map(() => 
            Array(temp_colCount).fill(new Color(255, 255, 255, 0))
        ));
    }

    handleLayerAction(action, e, coordinate) {
        switch (action) {
            case 'LeftClick':
            case 'LeftDown':
                this.handleColorSelection(coordinate);
                break;
        }
    }    

    handleColorSelection(coordinate) {
        const row = Math.floor(coordinate / this.colCount);
        const col = coordinate % this.colCount;
        const selectedColor = this.palette.getColorAt(row, col);

        if (selectedColor) {
            const toolManager = ToolManager.getInstance();
            toolManager.setCurrentColor(selectedColor);
            toolManager.updateCurrentToolDisplay();
            toolManager.updateColorPicker(selectedColor);
        }
    }

    // BaseDataLayerの実装
    getData() {
        return this.palette.colors;
    }
    // BaseDataLayerの実装
    setData(data) {
        if (Array.isArray(data) && Array.isArray(data[0])) {
            this.palette.setColors(data);
        }
    }

    copyData() {
        return this.palette.copy().colors;
    }

    draw(ctx, layerHolder) {

        if(!this.visible){return;}

        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        
        for (let row = 0; row < this.rowCount; row++) {
            for (let col = 0; col < this.colCount; col++) {
                const color = this.palette.getColorAt(row, col);
                ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
                ctx.fillRect(
                    col * this.cellWidth,
                    row * this.cellHeight,
                    this.cellWidth,
                    this.cellHeight
                );
            }
        }
    }

    clear() {
        this.palette = new GridPalette(this.rowCount, this.colCount);
    }

    copy() {
        const newLayer = new PaletteHoldDataLayer(
            `${this.name} (Copy)`,
            this.width,
            this.height,
            this.rowCount * this.colCount
        );
        newLayer.palette = this.palette.copy();
        return super.applyProps(newLayer);
    }

    resize(newWidth, newHeight, newRowCount, newColCount) {
        super.resize(newWidth, newHeight, newRowCount, newColCount);
        const newPalette = new GridPalette(newRowCount, newColCount);
        
        // 既存の色をコピー
        for (let i = 0; i < Math.min(this.rowCount, newRowCount); i++) {
            for (let j = 0; j < Math.min(this.colCount, newColCount); j++) {
                const color = this.palette.getColorAt(i, j);
                newPalette.setColorAt(i, j, color);
            }
        }
        
        this.palette = newPalette;
    }
}

export class PaletteHoldCanvasLayer extends GridMixin(BaseCanvasLayer) {
    constructor(name, canvasWidth, canvasHeight, colorCount) {
        const temp_rowCount = Math.ceil(Math.sqrt(colorCount));
        const temp_colCount = temp_rowCount;
        super(name, canvasWidth, canvasHeight, temp_rowCount, temp_colCount);

        this.id = `paletteholdlayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'palettehold';
        this.classStructure = 'layer';

        this.dataDimention = 2;

        // GridPaletteインスタンスを作成
        this.palette = new GridPalette(temp_rowCount, temp_colCount);
        // デフォルトの透明色で初期化
        // this.palette.setColors(Array(temp_rowCount).fill().map(() => 
        //     Array(temp_colCount).fill(new Color(255, 255, 255, 0))
        // ));

        // console.log('PaletteHoldCanvasLayer');
        // console.log(this.palette.colors);

        this.render();
    }

    handleLayerAction(action, e, coordinate) {
        switch (action) {
            case 'LeftClick':
            case 'LeftDown':
                this.handleColorSelection(coordinate);
                break;
        }
    }    

    handleColorSelection(coordinate) {

        // console.log('handleColorSelection');
        // console.log(coordinate);

        const {row, col}=coordinate;
        // const row = Math.floor(coordinate / this.colCount);
        // const col = coordinate % this.colCount;

        const selectedColor = this.palette.getColorAt(row, col);

        if (selectedColor) {
            const toolManager = ToolManager.getInstance();
            toolManager.setCurrentColor(selectedColor);
            toolManager.updateCurrentToolDisplay();
            toolManager.updateColorPicker(selectedColor);
        }
    }

    setColors(colors){
        this.palette.setColors(colors);
        this.render();
    }

    // BaseDataLayerの実装
    getData() {
        return this.palette.colors;
    }
    // BaseDataLayerの実装
    setData(data) {
        // if (Array.isArray(data) && Array.isArray(data[0])) {
        //     this.palette.setColors(data);
        //     this.render();
        // }

        this.palette.setColors(data);
        this.render();
    }

    copyData() {
        return this.palette.copy().colors;
    }

    renderColor(row, col) {
        const color = this.palette.getColorAt(row, col);
        this.ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
        this.ctx.fillRect(
            col * this.cellWidth,
            row * this.cellHeight,
            this.cellWidth,
            this.cellHeight
        );
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        for (let row = 0; row < this.rowCount; row++) {
            for (let col = 0; col < this.colCount; col++) {
                this.renderColor(row, col);
            }
        }
    }

    draw(ctx, layerHolder) {

        if(!this.visible){return;}
        
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;

        console.log('paletteLayer : ctx.globalAlpha', ctx.globalAlpha);
        console.log('paletteLayer : ctx.globalCompositeOperation', ctx.globalCompositeOperation);

        ctx.drawImage(this.canvas, 0, 0);
    }

    clear() {
        this.palette = new GridPalette(this.rowCount, this.colCount);
        this.clearCanvas();
        this.render();
    }

    copy() {
        const newLayer = new PaletteHoldCanvasLayer(
            `${this.name} (Copy)`,
            this.canvas.width,
            this.canvas.height,
            this.rowCount * this.colCount
        );
        newLayer.palette = this.palette.copy();
        newLayer.render();
        return super.applyProps(newLayer);
    }

    resize(newWidth, newHeight, newRowCount, newColCount) {
        // キャンバスの内容を一時保存
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.canvas.width;
        tempCanvas.height = this.canvas.height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(this.canvas, 0, 0);

        // 基底クラスのリサイズを実行
        super.resize(newWidth, newHeight, newRowCount, newColCount);

        // 新しいパレットを作成
        const newPalette = new GridPalette(newRowCount, newColCount);
        
        // 既存の色をコピー
        for (let i = 0; i < Math.min(this.rowCount, newRowCount); i++) {
            for (let j = 0; j < Math.min(this.colCount, newColCount); j++) {
                const color = this.palette.getColorAt(i, j);
                newPalette.setColorAt(i, j, color);
            }
        }
        
        this.palette = newPalette;

        // キャンバスの内容を新しいサイズに合わせて描画し直す
        this.ctx.drawImage(tempCanvas, 0, 0, newWidth, newHeight);
        this.render();
    }
}

