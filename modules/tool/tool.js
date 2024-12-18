// modules/tool/tool.js

import { ToolManager } from './toolManager.js';
import { ToolFunction } from './toolFunctions.js';
import { Color, colorToHex, colorToPicker, hexToPicker, colorToFillStyle, fillStyleToColor } from '../color.js';
import { Board } from '../board/layerBoard/board.js';
import { PixelDataLayer, PixelCanvasLayer } from '../board/grid/pixel/pixelLayer.js';
import { RasterCanvasLayer } from '../board/raster/rasterLayer.js';
import { GridDrawMethod } from '../board/grid/gridDrawMethod.js';


//#region Tool

// 基底ツールクラス
export class BaseTool {
    constructor(name) {
        this.name = name;
        this.describe = '';

        this.functions = {};//関数名文字とハンドラに相当するToolFunctionの辞書
        this.actionMethods = {};//入力操作の種類を示す文字列とToolFunctionの辞書

        //操作種文字列配列
        //toolControlsで使用される。GUI用
        this.actionTypes = null;

        //functionと紐付くoptions
        //ToolFunctionの関数名文字とoptionの辞書
        //this.functionOptions = {};

        //Tool自体が持つoptions
        //ToolManagerにあります。
        //this.toolOptions = {};
    }

    //Tool交換時setCurrentTool時に動く
    init() {
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
    }

    //関数名と関数の辞書
    addFunction(name, func, description = '') {
        this.functions[name] = new ToolFunction(name, func, description);
    }

    //操作と関数、関数名とオプションの辞書
    setActionMethod(action, functionName, functionOptions = {}) {
        if (this.functions[functionName]) {
            this.actionMethods[action] = this.functions[functionName];
            //this.functionOptions[functionName] = functionOptions;
            this.setFunctionOptions(functionName, functionOptions);
        } else {
            const globalFunction = ToolManager.getInstance().getGlobalFunction(functionName);
            if (globalFunction) {
                this.actionMethods[action] = globalFunction;
                //this.functionOptions[functionName] = functionOptions;
                this.setFunctionOptions(functionName, functionOptions);
            }
        }
    }

    //#region ToolOptions

    // この実装だとthisでBaseToolが渡る
    // get toolOptions(){
    //     ToolManager.getInstance().getToolOptions(this);
    // }

    // この実装だとthisでBaseToolが渡る
    // set toolOptions(newOptions){
    //     ToolManager.getInstance().setToolOptions(this, newOptions);
    // }

    get toolOptions() {
        //return ToolManager.getInstance().getToolOptions(this.constructor.name);
        //return ToolManager.getInstance().getToolOptions(this);


        // console.log('basetool_get_tooloptions');
        // console.log(this.name);

        //return ToolManager.getInstance().getToolOptionsByName(this.constructor.name);
        return ToolManager.getInstance().getToolOptionsByName(this.name);
    }
    
    set toolOptions(newOptions) {
        //ToolManager.getInstance().setToolOptions(this.constructor.name, newOptions);
        //ToolManager.getInstance().setToolOptions(this, newOptions);

        //console.log('basetool_tooloptions');

        //ToolManager.getInstance().setToolOptionsByName(this.constructor.name, newOptions);
        ToolManager.getInstance().setToolOptionsByName(this.name, newOptions);
    }    

    //toolに固有の設定
    getToolOptions() {

        return ToolManager.getInstance().getToolOptions(this);

        //return this.toolOptions;
    }

    //完全なる置換、換装
    setToolOptions(newOptions){

        ToolManager.getInstance().setToolOptions(this, newOptions);

        //this.toolOptions = newOptions
    }

    //その参照にあるオブジェクトに対して上書き
    assignToolOptions(newOptions) {

        ToolManager.getInstance().assignToolOptions(this, newOptions);

        //Object.assign(this.toolOptions, newOptions);        
    }    

    //上書きした新規オブジェクトで置換
    spreadMergeToolOptions(newOptions) {

        ToolManager.getInstance().spreadMergeToolOptions(this, newOptions);

        //this.toolOptions = { ...this.toolOptions, ...newOptions };        
        //this.updateActionMethods();
    }    

    //#endregion ToolOptions

    //#region FunctionOptions

    //ハンドラ毎の設定
    getFunctionOptions(functionName) {

        return ToolManager.getInstance().getMethodOptions(this, functionName);

        //return this.functionOptions[functionName] || {};
    }

    //完全なる置換、換装
    setFunctionOptions(functionName, newFunctionOptions) {

        ToolManager.getInstance().setMethodOptions(this, functionName, newFunctionOptions);

        //this.functionOptions[functionName] = newFunctionOptions;
    }

    //その参照にあるオブジェクトに対して上書き
    assignFunctionOptions(functionName, newFunctionOptions) {

        ToolManager.getInstance().assignMethodOptions(this, functionName, newFunctionOptions);

        // if (this.functionOptions[functionName]) {
        //     Object.assign(this.functionOptions[functionName], newFunctionOptions);
        // }
    }

    //上書きした新規オブジェクトで置換
    spreadMergeFunctionOptions(functionName, newFunctionOptions) {

        ToolManager.getInstance().spreadMergeMethodOptions(this, functionName, newFunctionOptions);

        // this.functionOptions[functionName] = {
        //     ...this.functionOptions[functionName],  // 既存のオプション
        //     ...newFunctionOptions                  // 新しいオプションをマージ
        // };
    }

    //#endregion FunctionOptions


    // executeAction(action, e, target, coordinate) {
    //     const method = this.actionMethods[action];
    //     if (method) {
    //         method.execute(e, target, coordinate);
    //     }
    // }

    //ツール固有のDOM生成
    getToolOptionsUI(container, options, updateCallback){
        return null;
    }

    //ハンドラに応じたDOM生成
    getFunctionOptionsUI(methodName) {
        // デフォルトの実装。サブクラスでオーバーライドされることを期待
        return null;
    }

    init() {
        //例えばラインツールで始点を選択した後に別のツールに切り替えたとき
        //ラインツールの始点を削除したりする時に使う。
        //それをしない場合、別のツールから戻ってきた時に始点情報が残っている。
    }

    finalize() {
        //終了時
    }


}//BaseTool

//このツールは色を用いない
export class GUITool extends BaseTool {
    constructor(name) {
        super(name);
    }
}

//色を用いるすべてのツールの元
export class BaseColorTool extends BaseTool {
    constructor(name, mainColor = new Color(0, 0, 0), subColor = new Color(255, 255, 255)) {
        super(name);
        this.currentColor = mainColor;
        this.subColor = subColor;

        //ツール切り替えたときにcurrentColorを継承するか
        //this.inheritColor = true;

        //functions[]への登録
        //addはしたがsetはしてない状態。setしないと使えない。
        this.addFunction('putCurrentColor', this.putCurrentColor.bind(this), 'Set cell color to Curren Color');
        this.addFunction('putBlack', this.putBlack.bind(this), 'Set cell color to black');
        this.addFunction('putWhite', this.putWhite.bind(this), 'Set cell color to white');
        this.addFunction('putTransparent', this.putTransparent.bind(this), 'Set cell color to transparent');
        this.addFunction('pickColor', this.pickColor.bind(this), 'Pick color from grid');


        //this.toolOptions = {};

        //functionOptionsはtool側からハンドラ共通で強制したいなら持てば良い
        //そうでないならinputManagerやeventDispatcherから渡されたものを使う。
        //this.functionOptions = {};
    }

    //Tool交換時setCurrentTool時に動く
    init() {
        super.init();
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする

        const prevTool = ToolManager.getInstance().getPrevTool();
        if (prevTool && prevTool instanceof BaseColorTool) {
            this.currentColor = prevTool.currentColor;
            this.subColor = prevTool.subColor;
        }

        // if(this.inheritColor){
        //     const prevTool = ToolManager.getInstance().getPrevTool();
        //     if(prevTool && prevTool instanceof BaseColorTool){
        //         this.currentColor = prevTool.currentColor;
        //         this.subColor = prevTool.subColor;
        //     }        
        // }
    }

    setCurrentColor(color) {
        this.currentColor = color;
    }

    getCurrentColor() {
        return this.currentColor;
    }

    switchColor() {
        const temp = this.currentColor;
        this.currentColor = this.subColor;
        this.subColor = temp;
    }

    putCurrentColor(e, layerHolder, cellCoordinate, totalOptions) {
        if (!layerHolder.sourceType) { return; }
        if (!layerHolder.sourceType === 'layer') { return; }

        const currentLayer = layerHolder.getCurrentLayer();
        //どの設定を優先したいかによる
        //const totalOptions = this.getTotalOptions(totalOptions);

        if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, this.currentColor, totalOptions);
            layerHolder.draw();
        }
    }

    // getTotalOptions(additionalOptions){
    //     return {...this.toolOptions, ...additionalOptions};
    // }

    putBlack(e, layerHolder, cellCoordinate, totalOptions) {
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;
        const currentLayer = layerHolder.getCurrentLayer();
        if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {
            //const totalOptions = this.getTotalOptions(totalOptions);
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0, 0, 0), totalOptions);
            layerHolder.draw();
        }
    }

    putWhite(e, layerHolder, cellCoordinate, totalOptions) {
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;
        const currentLayer = layerHolder.getCurrentLayer();
        if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {
            //const totalOptions = this.getTotalOptions(totalOptions);
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(255, 255, 255), totalOptions);
            layerHolder.draw();
        }
    }

    putTransparent(e, layerHolder, cellCoordinate, totalOptions) {
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;
        const currentLayer = layerHolder.getCurrentLayer();
        if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {
            //const totalOptions = this.getTotalOptions(totalOptions);
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0, 0, 0, 0), totalOptions);
            layerHolder.draw();
        }
    }

    pickColor(e, layerHolder, cellCoordinate, totalOptions) {
        if (!layerHolder.sourceType) { return; }
        if (!layerHolder.sourceType === 'layer') { return; }
        const currentLayer = layerHolder.getCurrentLayer();
        if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {
            //const totalOptions = this.getTotalOptions(totalOptions);
            const color = currentLayer.getColorAtIndex(cellCoordinate.row, cellCoordinate.col, totalOptions);
            this.currentColor = color;
            const toolManager = ToolManager.getInstance();
            toolManager.updateColorPicker(color);
            toolManager.updateCurrentToolDisplay();
        }
    }
}//BaseColorTool









//#region スポイト

//今の所、特に何をするでもない。
export class EyedropperTool extends BaseColorTool {
    constructor() {
        super('eyedropper');
        this.actionTypes = ['LeftDown'];
    }

    //Tool交換時setCurrentTool時に動く
    init() {
        super.init();
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする           
        this.setActionMethod('LeftDown', 'pickColor');
    }
}

//#endregion スポイト

//#region スタンプ

export class StampTool extends BaseTool {
    constructor() {
        super('stamp');
        this.stampData = null;
    }

    setStampData(data) {
        this.stampData = data;
    }

    handleMouseDown(e, layerHolder, cell, functionOptions) {
        if (!this.stampData) return;

        const stampRows = this.stampData.length;
        const stampCols = this.stampData[0].length;
        const startRow = cell.row - Math.floor(stampRows / 2);
        const startCol = cell.col - Math.floor(stampCols / 2);

        for (let i = 0; i < stampRows; i++) {
            for (let j = 0; j < stampCols; j++) {
                const gridRow = startRow + i;
                const gridCol = startCol + j;
                if (layerHolder.isValidIndex(gridRow, gridCol)) {
                    layerHolder.setColorAtIndex(gridRow, gridCol, this.stampData[i][j]);
                }
            }
        }
    }
}

//#endregion スタンプ



// RectPen tool
export class RectPen extends BaseTool {
    constructor() {
        super('rectPen');
        this.width = 3;
        this.height = 3;
        this.origin = { x: 0, y: 0 };
        //this.mode = 'fill'; // 'fill' or 'outline'


        //functions[]への登録
        // this.addFunction('penDraw', this.penDraw.bind(this), 'pen draw');
        // this.addFunction('penEnd', this.penEnd.bind(this), 'pen end');        
    }

    handleMouseDown(e, layerHolder, cell, functionOptions) {
        this.origin = { x: cell.col, y: cell.row };
        this.drawRect(layerHolder);
    }

    drawRect(grid) {
        const startX = this.origin.x - Math.floor(this.width / 2);
        const startY = this.origin.y - Math.floor(this.height / 2);

        for (let y = startY; y < startY + this.height; y++) {
            for (let x = startX; x < startX + this.width; x++) {
                if (this.mode === 'fill' ||
                    y === startY || y === startY + this.height - 1 ||
                    x === startX || x === startX + this.width - 1) {
                    grid.setColorAtIndex(y, x, this.getCurrentColor());
                }
            }
        }
    }
}

// CirclePen tool
export class CirclePen extends BaseTool {
    constructor() {
        super('circlePen');
        this.radius = 2;
        this.origin = { x: 0, y: 0 };
        this.mode = 'fill'; // 'fill' or 'outline'
    }

    handleMouseDown(e, layerHolder, cell, functionOptions) {
        this.origin = { x: cell.col, y: cell.row };
        this.drawCircle(layerHolder);
    }

    drawCircle(grid) {
        let x = this.radius;
        let y = 0;
        let err = 0;

        while (x >= y) {
            if (this.mode === 'fill') {
                for (let i = -x; i <= x; i++) {
                    grid.setColorAtIndex(this.origin.y + y, this.origin.x + i, this.getCurrentColor());
                    grid.setColorAtIndex(this.origin.y - y, this.origin.x + i, this.getCurrentColor());
                }
                for (let i = -y; i <= y; i++) {
                    grid.setColorAtIndex(this.origin.y + i, this.origin.x + x, this.getCurrentColor());
                    grid.setColorAtIndex(this.origin.y + i, this.origin.x - x, this.getCurrentColor());
                }
            } else {
                this.setPixel(grid, this.origin.x + x, this.origin.y + y);
                this.setPixel(grid, this.origin.x + y, this.origin.y + x);
                this.setPixel(grid, this.origin.x - y, this.origin.y + x);
                this.setPixel(grid, this.origin.x - x, this.origin.y + y);
                this.setPixel(grid, this.origin.x - x, this.origin.y - y);
                this.setPixel(grid, this.origin.x - y, this.origin.y - x);
                this.setPixel(grid, this.origin.x + y, this.origin.y - x);
                this.setPixel(grid, this.origin.x + x, this.origin.y - y);
            }

            y += 1;
            err += 1 + 2 * y;
            if (2 * (err - x) + 1 > 0) {
                x -= 1;
                err += 1 - 2 * x;
            }
        }
    }

    setPixel(grid, x, y) {
        grid.setColorAtIndex(y, x, this.getCurrentColor());
    }
}



// FilterPen tool
export class FilterPen extends BaseTool {
    constructor() {
        super('filterPen');
        this.width = 3;
        this.height = 3;
        this.filterCells = [
            [1 / 9, 1 / 9, 1 / 9],
            [1 / 9, 1 / 9, 1 / 9],
            [1 / 9, 1 / 9, 1 / 9]
        ]; // Default: box blur
        this.mode = 'single'; // 'single' or 'multiple'
    }

    handleMouseDown(e, layerHolder, cell, functionOptions) {
        this.applyFilter(layerHolder, cell);
    }

    applyFilter(grid, cell) {
        const startX = cell.col - Math.floor(this.width / 2);
        const startY = cell.row - Math.floor(this.height / 2);

        if (this.mode === 'single') {
            this.applySingleFilter(grid, startX, startY);
        } else {
            this.applyMultipleFilter(grid, startX, startY);
        }
    }

    applySingleFilter(grid, startX, startY) {
        let newColor = new Color(0, 0, 0, 0);

        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const gridX = startX + x;
                const gridY = startY + y;
                if (grid.isValidIndex(gridY, gridX)) {
                    const cellColor = grid.getColorAtIndex(gridY, gridX);
                    const weight = this.filterCells[y][x];
                    newColor.r += cellColor.r * weight;
                    newColor.g += cellColor.g * weight;
                    newColor.b += cellColor.b * weight;
                    newColor.a += cellColor.a * weight;
                }
            }
        }

        newColor.r = Math.round(newColor.r);
        newColor.g = Math.round(newColor.g);
        newColor.b = Math.round(newColor.b);
        newColor.a = Math.round(newColor.a);

        grid.setColorAtIndex(startY + Math.floor(this.height / 2), startX + Math.floor(this.width / 2), newColor);
    }

    applyMultipleFilter(grid, startX, startY) {
        const tempGrid = Array(this.height).fill().map(() => Array(this.width).fill(new Color(0, 0, 0, 0)));

        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                tempGrid[y][x] = this.applySingleFilterToCell(grid, startX + x, startY + y);
            }
        }

        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                grid.setColorAtIndex(startY + y, startX + x, tempGrid[y][x]);
            }
        }
    }

    applySingleFilterToCell(grid, centerX, centerY) {
        let newColor = new Color(0, 0, 0, 0);

        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const gridX = centerX + x - Math.floor(this.width / 2);
                const gridY = centerY + y - Math.floor(this.height / 2);
                if (grid.isValidIndex(gridY, gridX)) {
                    const cellColor = grid.getColorAtIndex(gridY, gridX);
                    const weight = this.filterCells[y][x];
                    newColor.r += cellColor.r * weight;
                    newColor.g += cellColor.g * weight;
                    newColor.b += cellColor.b * weight;
                    newColor.a += cellColor.a * weight;
                }
            }
        }

        newColor.r = Math.round(newColor.r);
        newColor.g = Math.round(newColor.g);
        newColor.b = Math.round(newColor.b);
        newColor.a = Math.round(newColor.a);

        return newColor;
    }
}

//#endregion Tool




//#region Raster Tools











// Vector base tool with common vector operations
export class VectorBaseTool extends BaseTool {
    constructor(name) {
        super(name);
        this.currentPath = null;
        this.strokeColor = new Color(0, 0, 0, 255);
        this.fillColor = null;
        this.strokeWidth = 1;
    }
}

// Vector pen tool for creating paths
export class VectorPenTool extends VectorBaseTool {
    constructor() {
        super('vectorPen');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick'];
        this.points = [];
        this.isDrawing = false;
    }

    init() {
        super.init();
        this.setActionMethod('LeftDown', 'startPath');
        this.setActionMethod('LeftDrag', 'continuePath');
        this.setActionMethod('LeftUp', 'endPath');
        this.setActionMethod('RightClick', 'closePath');
    }

    startPath(e, layerHolder, coordinate) {
        if (!(layerHolder.getCurrentLayer() instanceof Vector2DCanvasLayer)) return;
        
        this.isDrawing = true;
        this.points = [coordinate];
        this.drawPath(layerHolder);
    }

    continuePath(e, layerHolder, coordinate) {
        if (!this.isDrawing) return;
        
        this.points.push(coordinate);
        this.drawPath(layerHolder);
    }

    drawPath(layerHolder) {
        const layer = layerHolder.getCurrentLayer();
        const ctx = layer.ctx;
        
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${this.strokeColor.r}, ${this.strokeColor.g}, ${this.strokeColor.b}, ${this.strokeColor.a})`;
        ctx.lineWidth = this.strokeWidth;
        
        ctx.moveTo(this.points[0].x, this.points[0].y);
        for (let i = 1; i < this.points.length; i++) {
            if (i < this.points.length - 2) {
                const xc = (this.points[i].x + this.points[i + 1].x) / 2;
                const yc = (this.points[i].y + this.points[i + 1].y) / 2;
                ctx.quadraticCurveTo(this.points[i].x, this.points[i].y, xc, yc);
            } else {
                ctx.lineTo(this.points[i].x, this.points[i].y);
            }
        }
        
        if (this.fillColor) {
            ctx.fillStyle = `rgba(${this.fillColor.r}, ${this.fillColor.g}, ${this.fillColor.b}, ${this.fillColor.a})`;
            ctx.fill();
        }
        ctx.stroke();
        layerHolder.draw();
    }

    endPath() {
        this.isDrawing = false;
        this.currentPath = null;
    }

    closePath(e, layerHolder) {
        if (this.points.length > 2) {
            this.points.push(this.points[0]);
            this.drawPath(layerHolder);
            this.endPath();
        }
    }
}

// Vector shape tool for creating basic shapes
export class VectorShapeTool extends VectorBaseTool {
    constructor() {
        super('vectorShape');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];
        this.shapeType = 'rectangle'; // rectangle, ellipse, polygon
        this.start = null;
        this.end = null;
    }

    init() {
        super.init();
        this.setActionMethod('LeftDown', 'startShape');
        this.setActionMethod('LeftDrag', 'updateShape');
        this.setActionMethod('LeftUp', 'endShape');
    }

    startShape(e, layerHolder, coordinate) {
        if (!(layerHolder.getCurrentLayer() instanceof Vector2DCanvasLayer)) return;
        
        this.start = coordinate;
        this.end = coordinate;
        this.drawShape(layerHolder);
    }

    updateShape(e, layerHolder, coordinate) {
        if (!this.start) return;
        
        this.end = coordinate;
        this.drawShape(layerHolder);
    }

    drawShape(layerHolder) {
        const layer = layerHolder.getCurrentLayer();
        const ctx = layer.ctx;
        
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${this.strokeColor.r}, ${this.strokeColor.g}, ${this.strokeColor.b}, ${this.strokeColor.a})`;
        ctx.lineWidth = this.strokeWidth;
        
        switch (this.shapeType) {
            case 'rectangle':
                this.drawRectangle(ctx);
                break;
            case 'ellipse':
                this.drawEllipse(ctx);
                break;
            case 'polygon':
                this.drawPolygon(ctx);
                break;
        }
        
        if (this.fillColor) {
            ctx.fillStyle = `rgba(${this.fillColor.r}, ${this.fillColor.g}, ${this.fillColor.b}, ${this.fillColor.a})`;
            ctx.fill();
        }
        ctx.stroke();
        layerHolder.draw();
    }

    drawRectangle(ctx) {
        const width = this.end.x - this.start.x;
        const height = this.end.y - this.start.y;
        ctx.rect(this.start.x, this.start.y, width, height);
    }

    drawEllipse(ctx) {
        const centerX = (this.start.x + this.end.x) / 2;
        const centerY = (this.start.y + this.end.y) / 2;
        const radiusX = Math.abs(this.end.x - this.start.x) / 2;
        const radiusY = Math.abs(this.end.y - this.start.y) / 2;
        ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
    }

    drawPolygon(ctx) {
        const sides = 6; // Hexagon by default
        const radius = Math.sqrt(
            Math.pow(this.end.x - this.start.x, 2) + 
            Math.pow(this.end.y - this.start.y, 2)
        );
        
        ctx.moveTo(
            this.start.x + radius * Math.cos(0),
            this.start.y + radius * Math.sin(0)
        );
        
        for (let i = 1; i <= sides; i++) {
            const angle = (i * 2 * Math.PI) / sides;
            ctx.lineTo(
                this.start.x + radius * Math.cos(angle),
                this.start.y + radius * Math.sin(angle)
            );
        }
    }

    endShape() {
        this.start = null;
        this.end = null;
    }
}

