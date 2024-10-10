// modules/tool/tool.js

import { ToolManager } from './toolManager.js';
import { ToolFunction } from './toolFunctions.js';
import { Color } from '../color.js';
import { Board } from '../board/layerBoard/board.js';
import { PixelDataLayer, PixelCanvasLayer } from '../board/grid/pixel/pixelLayer.js';
import { RasterCanvasLayer } from '../board/raster/rasterLayer.js';


//#region Tool

// 基底ツールクラス
export class BaseTool {
    constructor(name) {
        this.name = name;
        this.describe = '';
        
        this.functions = {};//関数名文字とToolFunctionの辞書
        this.actionMethods = {};//操作種文字列とToolFunctionの辞書

        //操作種文字列配列
        //toolControlsで使用される。GUI用
        this.actionTypes = null;

        this.methodOptions = {};
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
    }


    addFunction(name, func, description = '') {
        this.functions[name] = new ToolFunction(name, func, description);
        
    }

    // setActionMethod(action, functionName) {
    //     if (this.functions[functionName]) {
    //         this.actionMethods[action] = this.functions[functionName];
    //     } else {
    //         const globalFunction = ToolManager.getInstance().getGlobalFunction(functionName);
    //         if (globalFunction) {
    //             this.actionMethods[action] = globalFunction;
    //         }
    //     }
    // }

    setActionMethod(action, functionName, options = {}) {
        if (this.functions[functionName]) {
            this.actionMethods[action] = this.functions[functionName];
            this.methodOptions[functionName] = options;
        } else {
            const globalFunction = ToolManager.getInstance().getGlobalFunction(functionName);
            if (globalFunction) {
                this.actionMethods[action] = globalFunction;
                this.methodOptions[functionName] = options;
            }
        }
    }    

    getMethodOptions(functionName) {
        return this.methodOptions[functionName] || {};
    }

    updateMethodOptions(functionName, newOptions) {
        if (this.methodOptions[functionName]) {
            Object.assign(this.methodOptions[functionName], newOptions);
        }
    }    

    // executeAction(action, e, target, coordinate) {
    //     const method = this.actionMethods[action];
    //     if (method) {
    //         method.execute(e, target, coordinate);
    //     }
    // }

    //メソッドに応じたDOM生成
    getOptionUI(methodName) {
        // デフォルトの実装。サブクラスでオーバーライドされることを期待
        return null;
    }

    init(){
        //例えばラインツールで始点を選択した後に別のツールに切り替えたとき
        //ラインツールの始点を削除したりする時に使う。
        //それをしない場合、別のツールから戻ってきた時に始点情報が残っている。
    }

    finalize(){
        //終了時
    }


}//BaseTool

//このツールは色を用いない
export class GUITool extends BaseTool{
    constructor(name){
        super(name);
    }   
}

//色を用いるすべてのツールの元
export class BaseColorTool extends BaseTool{
    constructor(name, mainColor = new Color(0, 0, 0), subColor = new Color(255,255,255)) {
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
    }    

    //Tool交換時setCurrentTool時に動く
    init(){
        super.init();
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
        
        const prevTool = ToolManager.getInstance().getPrevTool();
        if(prevTool && prevTool instanceof BaseColorTool){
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

    switchColor(){
        const temp = this.currentColor;
        this.currentColor = this.subColor;
        this.subColor = temp;
    }

    putCurrentColor(e, layerHolder, cellCoordinate, options){
        if(!layerHolder.sourceType){return;}
        if(!layerHolder.sourceType==='layer'){return;}
        const currentLayer = layerHolder.getCurrentLayer();    
        if(currentLayer instanceof PixelDataLayer) {    
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, this.currentColor);
            layerHolder.draw();
        }
    }

    putBlack(e, layerHolder, cellCoordinate, options) {
        if(!layerHolder.sourceType){return;}
        if(!layerHolder.sourceType==='layer'){return;}
        const currentLayer = layerHolder.getCurrentLayer();
        if(currentLayer instanceof PixelDataLayer) {    
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0, 0, 0));
            layerHolder.draw();
        }
    }

    putWhite(e, layerHolder, cellCoordinate, options) {
        if(!layerHolder.sourceType){return;}
        if(!layerHolder.sourceType==='layer'){return;}        
        const currentLayer = layerHolder.getCurrentLayer();
        if(currentLayer instanceof PixelDataLayer) {    
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(255,255,255));
            layerHolder.draw();
        }
    }

    putTransparent(e, layerHolder, cellCoordinate, options) {
        if(!layerHolder.sourceType){return;}
        if(!layerHolder.sourceType==='layer'){return;}
        const currentLayer = layerHolder.getCurrentLayer();
        if(currentLayer instanceof PixelDataLayer) {    
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0, 0, 0, 255));
            layerHolder.draw();
        }
    }

    pickColor(e, layerHolder, cellCoordinate, options) {
        if(!layerHolder.sourceType){return;}
        if(!layerHolder.sourceType==='layer'){return;}
        const currentLayer = layerHolder.getCurrentLayer();
        if(currentLayer instanceof PixelDataLayer) {            
            const color = currentLayer.getColorAtIndex(cellCoordinate.row, cellCoordinate.col);        
            this.currentColor = color;
            const toolManager = ToolManager.getInstance();
            toolManager.updateColorPicker(color);
            toolManager.updateCurrentToolDisplay();
        }
    }        

    // カラーピッカーの表示を更新するメソッド
    // updateColorPicker(color) {
    //     const colorPicker = document.getElementById('colorPicker');
    //     if (colorPicker) {
    //         colorPicker.value = colorToHex(color);
    //     }
    // }
}//BaseColorTool

//#region Color

// ポイントツール
export class GridPointTool extends BaseColorTool {
    constructor(name = 'gridPoint', color = new Color(0, 0, 0)) {
        super(name, color);        
        this.actionTypes = ['LeftClick', 'RightClick'];                  
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        super.init();
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
        this.setActionMethod('LeftClick', 'putCurrentColor');
        this.setActionMethod('RightClick', 'pickColor');
    }
}

// ペンツール
export class GridPenTool extends BaseColorTool {
    constructor(name = 'gridPen', color = new Color(0, 0, 0)) {
        super(name, color);
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick'];    

        this.isDrawing = false;
        this.lastCell = null;

        //functions[]への登録
        this.addFunction('penStart', this.penStart.bind(this), 'pen start');
        this.addFunction('penDraw', this.penDraw.bind(this), 'pen draw');
        this.addFunction('penEnd', this.penEnd.bind(this), 'pen end');
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        super.init();
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
        this.setActionMethod('LeftDown', 'penStart');
        this.setActionMethod('LeftDrag', 'penDraw');
        this.setActionMethod('LeftUp', 'penEnd');
        this.setActionMethod('RightClick', 'pickColor');
    }   

    penStart(e, layerHolder, cell, options) {     
        //currentBoardの切り替えは
        //createBoardWithWindowにてハンドラを設定している
        if(!(layerHolder instanceof Board)){
            console.log('penStart : layerBoard is not Board');
            console.log(layerHolder);
        }
        if(!layerHolder.sourceType){
            console.log(layerHolder);
            return;
        }
        if(!layerHolder.sourceType==='layer'){return;}            

        const currentLayer = layerHolder.getCurrentLayer();
        if(currentLayer instanceof PixelDataLayer){
            currentLayer.setColorAtIndex(cell.row, cell.col, this.getCurrentColor());       
            this.isDrawing = true;//InputManagerがDrag判定をやってるのでいらん
            this.lastCell = cell; 
            layerHolder.draw();
        }else if(currentLayer instanceof RasterCanvasLayer){
            this.isDrawing = true;//InputManagerがDrag判定をやってるのでいらん
            this.lastCell = cell; 
            layerHolder.draw();
        }
    }

    penDraw(e, layerHolder, cell, options) {

        console.log('PenTool');
        
        
        if(!(layerHolder instanceof Board)){
            console.log('penDraw : layerBoard is not Board');
            console.log(layerHolder);
        }
        if(!layerHolder.sourceType)
        {
            console.log(layerHolder.sourceType);
            return;
        }
        if(!layerHolder.sourceType==='layer'){
            console.log(layerHolder.sourceType);
            return;
        }            

        const currentLayer = layerHolder.getCurrentLayer();
        if(currentLayer instanceof PixelDataLayer) {            
            if (this.isDrawing && this.lastCell && this.lastCell.row && this.lastCell.col) {
                if (cell.row !== this.lastCell.row || cell.col !== this.lastCell.col) {
                    this.drawGridLine(currentLayer, this.lastCell, cell);
                    this.lastCell = cell;    
                    layerHolder.draw();          
                }
            }
        }
        if(currentLayer instanceof RasterCanvasLayer) {

            console.log('PenTool:RasterCanvasLayer');

            currentLayer.ctx.strokeStyle = `rgba(${this.currentColor.r}, ${this.currentColor.g}, ${this.currentColor.b}, ${this.currentColor.a})`;
            //currentLayer.ctx.lineWidth = 2;             
            currentLayer.ctx.beginPath(); // 新しいパスを開始
            currentLayer.ctx.moveTo(this.lastCell.x, this.lastCell.y); // ペンを (30, 50) へ移動
            currentLayer.ctx.lineTo(cell.x, cell.y); // 直線を (150, 100) へ描く
            currentLayer.ctx.stroke(); // パスを描画            
            this.lastCell = cell;        
            layerHolder.draw();
        }
    }

    //ブレセンハム使う時点でグリッド確定
    //ラスターならctx.drawLine()
    drawGridLine(currentLayer, startCell, endCell) {        
        const dx = Math.abs(endCell.col - startCell.col);
        const dy = Math.abs(endCell.row - startCell.row);
        const sx = startCell.col < endCell.col ? 1 : -1;
        const sy = startCell.row < endCell.row ? 1 : -1;
        let err = dx - dy;

        let currentCell = {...startCell};

        while (true) {
            currentLayer.setColorAtIndex(currentCell.row, currentCell.col, this.currentColor);            
            if (currentCell.col === endCell.col && currentCell.row === endCell.row) break;
            const e2 = 2 * err;
            if (e2 > -dy) {
                err -= dy;
                currentCell.col += sx;
            }
            if (e2 < dx) {
                err += dx;
                currentCell.row += sy;
            }            
        }        
    }

    penEnd(e, layerHolder, cell, options) {        
        this.isDrawing = false;
        this.lastCell = null;
        layerHolder.draw();
    }
}

export class GridWidePenTool extends BaseColorTool {
    constructor(name = 'gridWidePen', color = new Color(0, 0, 0)) {
        super(name, color);
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick', 'WheelScrollUp', 'WheelScrollDown'];    

        this.isDrawing = false;
        this.lastCell = null;
        this.thickness = 2; // 新しいプロパティ: ペンの太さ

        this.addFunction('widePenStart', this.widePenStart.bind(this), 'wide pen start');
        this.addFunction('widePenDraw', this.widePenDraw.bind(this), 'wide pen draw');
        this.addFunction('widePenEnd', this.widePenEnd.bind(this), 'wide pen end');
        this.addFunction('thickTheLine', this.thickTheLine.bind(this), 'tick the line');
        this.addFunction('thinTheLine', this.thinTheLine.bind(this), 'tin the line');
    }

     //Tool交換時setCurrentTool時に動く
    //  init(){
    //     super.init();
    //     //操作と関数の接続
    //     //コンストラクタでやるとnew ToolManagerでループする
    //     this.setActionMethod('LeftDown', 'widePenStart');
    //     this.setActionMethod('LeftDrag', 'widePenDraw');
    //     this.setActionMethod('LeftUp', 'widePenEnd');
    //     this.setActionMethod('RightClick', 'pickColor');

    //     this.setActionMethod('WheelScrollUp', 'thickTheLine');
    //     this.setActionMethod('WheelScrollDown', 'thinTheLine');
    // }   

    //Tool交換時setCurrentTool時に動く
    init() {
        super.init();
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
        this.setActionMethod('LeftDown', 'widePenStart', { thickness: this.thickness });
        this.setActionMethod('LeftDrag', 'widePenDraw', { thickness: this.thickness });
        this.setActionMethod('LeftUp', 'widePenEnd');
        this.setActionMethod('RightClick', 'pickColor');
        this.setActionMethod('WheelScrollUp', 'thickTheLine', { increment: 1 });
        this.setActionMethod('WheelScrollDown', 'thinTheLine', { increment: 1 });
    }    

    // thickTheLine(){
    //     this.thickness+=1;
    // }

    // thinTheLine(){
    //     this.thickness=Math.max(this.thickness-1,0);
    // }

    thickTheLine(e, layerHolder, cell, options) {
        this.thickness += options.increment;
        this.updateMethodOptions('widePenStart', { thickness: this.thickness });
        this.updateMethodOptions('widePenDraw', { thickness: this.thickness });
    }

    thinTheLine(e, layerHolder, cell, options) {
        this.thickness = Math.max(1, this.thickness - options.increment);
        this.updateMethodOptions('widePenStart', { thickness: this.thickness });
        this.updateMethodOptions('widePenDraw', { thickness: this.thickness });
    }        

    widePenStart(e, layerHolder, cell, options) {     
        if(!(layerHolder instanceof Board)) {
            console.log('penStart : layerHolder is not Board');
            return;
        }
        if(!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;            

        this.thickness = options.thickness;

        const currentLayer = layerHolder.getCurrentLayer();
        if(currentLayer instanceof PixelDataLayer) {
            this.drawThickPoint(currentLayer, cell.row, cell.col);
            this.isDrawing = true;
            this.lastCell = cell; 
            layerHolder.draw();
        } else if(currentLayer instanceof RasterCanvasLayer) {
            currentLayer.ctx.strokeStyle = `rgba(${this.currentColor.r}, ${this.currentColor.g}, ${this.currentColor.b}, ${this.currentColor.a})`;
            currentLayer.ctx.lineWidth = this.thickness;
            currentLayer.ctx.lineCap = 'round';
            currentLayer.ctx.lineJoin = 'round';
            currentLayer.ctx.beginPath();
            currentLayer.ctx.arc(cell.x, cell.y, this.thickness / 2, 0, Math.PI * 2);
            currentLayer.ctx.fill();
            this.isDrawing = true;
            this.lastCell = cell; 
            layerHolder.draw();
        }
    }

    widePenDraw(e, layerHolder, cell, options) {
        if(!(layerHolder instanceof Board)) return;
        if(!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;            

        this.thickness = options.thickness;
        const currentLayer = layerHolder.getCurrentLayer();
        if(currentLayer instanceof PixelDataLayer) {            
            if (this.isDrawing && this.lastCell && this.lastCell.row && this.lastCell.col) {
                if (cell.row !== this.lastCell.row || cell.col !== this.lastCell.col) {
                    this.drawThickGridLine(currentLayer, this.lastCell, cell);
                    this.lastCell = cell;    
                    layerHolder.draw();          
                }
            }
        } else if(currentLayer instanceof RasterCanvasLayer) {
            currentLayer.ctx.strokeStyle = `rgba(${this.currentColor.r}, ${this.currentColor.g}, ${this.currentColor.b}, ${this.currentColor.a})`;
            currentLayer.ctx.lineWidth = this.thickness; // 太さを設定
            currentLayer.ctx.lineCap = 'round'; // 線の端を丸くする
            currentLayer.ctx.lineJoin = 'round'; // 線の接続部分を丸くする
            currentLayer.ctx.beginPath();
            currentLayer.ctx.moveTo(this.lastCell.x, this.lastCell.y);
            currentLayer.ctx.lineTo(cell.x, cell.y);
            currentLayer.ctx.stroke();            
            this.lastCell = cell;        
            layerHolder.draw();
        }
    }

    widePenEnd(e, layerHolder, cell, options) {        
        this.isDrawing = false;
        this.lastCell = null;
        layerHolder.draw();
    }

    drawThickGridLine(currentLayer, startCell, endCell) {
        const dx = Math.abs(endCell.col - startCell.col);
        const dy = Math.abs(endCell.row - startCell.row);
        const sx = startCell.col < endCell.col ? 1 : -1;
        const sy = startCell.row < endCell.row ? 1 : -1;
        let err = dx - dy;

        let currentCell = {...startCell};

        while (true) {
            this.drawThickPoint(currentLayer, currentCell.row, currentCell.col);
            if (currentCell.col === endCell.col && currentCell.row === endCell.row) break;
            const e2 = 2 * err;
            if (e2 > -dy) {
                err -= dy;
                currentCell.col += sx;
            }
            if (e2 < dx) {
                err += dx;
                currentCell.row += sy;
            }            
        }
    }

    drawThickPoint(currentLayer, row, col) {
        const radius = Math.floor(this.thickness / 2);
        for (let y = -radius; y <= radius; y++) {
            for (let x = -radius; x <= radius; x++) {
                if (x*x + y*y <= radius*radius) {
                    const newRow = row + y;
                    const newCol = col + x;
                    if (currentLayer.isValidIndex(newRow, newCol)) {
                        currentLayer.setColorAtIndex(newRow, newCol, this.currentColor);
                    }
                }
            }
        }
    }

    setThickness(thickness) {
        this.thickness = Math.max(1, thickness); // 最小値を1に設定
    }


}

// 消しゴムツール
export class GridEraserTool extends GridWidePenTool {
    constructor(name = 'gridEraser', color = new Color(255, 255, 255, 0)) {
        super(name, color);
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];    
        this.isDrawing = false;
        this.lastCell = null;     

        //this.inheritColor = false;

        this.prevColor = new Color(0,0,0);
    }

    init(){
        //initすると基本的に前のツールの色を引き継いでしまう。
        super.init();

        this.prevColor = this.currentColor;
        this.currentColor = new Color(255, 255, 255, 0)
        //this.subColor = prevTool.subColor;                
    }

    finalize(){
        this.currentColor = this.prevColor;
    }

    
}//EraserTool


// 2点クリック
// 線ツール
// export class LineTool extends BaseColorTool {
//     constructor() {
//         super('line');
//         this.startCell = null;
//         this.subColor = new Color(125,125,125);
//         this.actionTypes = ['LeftDown', 'Move', 'RightClick'];   

//         this.addFunction('lineStart', this.lineStart.bind(this), 'Line start');
//         this.addFunction('lineMove', this.lineMove.bind(this), 'process line');
//     }

//      //Tool交換時setCurrentTool時に動く
//      init(){
//         super.init();
//         this.startCell = null;
//         //操作と関数の接続
//         //コンストラクタでやるとnew ToolManagerでループする
//         this.setActionMethod('LeftDown', 'lineStart');
//         this.setActionMethod('Move', 'lineMove');
//         this.setActionMethod('RightClick', 'pickColor');
//     }       

//     lineStart(e, layerHolder, cell, options) {
//         const currentLayer = layerHolder.getCurrentLayer();
//         if(!(currentLayer instanceof PixelDataLayer)){return;}

//         if (!this.startCell) {
//             this.startCell = cell;
//             layerHolder.setSurfaceAtIndex(cell.row, cell.col, this.subColor);
//             layerHolder.draw();//Surface系はdrawしないからすれ
//         } else {
//             layerHolder.clearSurface();
//             this.drawGridLine(currentLayer, this.startCell, cell);
//             this.startCell = null;         
//             layerHolder.draw();
//         }
//     }

//     drawGridLine(currentGridLayer, startCell, endCell) {
//         const dx = Math.abs(endCell.col - startCell.col);
//         const dy = Math.abs(endCell.row - startCell.row);
//         const sx = startCell.col < endCell.col ? 1 : -1;
//         const sy = startCell.row < endCell.row ? 1 : -1;
//         let err = dx - dy;
//         let currentCell = {...startCell};
//         while (true) {
//             currentGridLayer.setColorAtIndex(currentCell.row, currentCell.col, this.currentColor);
//             if (currentCell.col === endCell.col && currentCell.row === endCell.row) break;
//             const e2 = 2 * err;
//             if (e2 > -dy) {
//                 err -= dy;
//                 currentCell.col += sx;
//             }
//             if (e2 < dx) {
//                 err += dx;
//                 currentCell.row += sy;
//             }
//         }
//     }

//     drawSurfaceLine(layerHolder, startCell, endCell, color) {
//         const dx = Math.abs(endCell.col - startCell.col);
//         const dy = Math.abs(endCell.row - startCell.row);
//         const sx = startCell.col < endCell.col ? 1 : -1;
//         const sy = startCell.row < endCell.row ? 1 : -1;
//         let err = dx - dy;

//         let currentCell = {...startCell};

//         while (true) {
//             layerHolder.setSurfaceAtIndex(currentCell.row, currentCell.col, color);
//             if (currentCell.col === endCell.col && currentCell.row === endCell.row) break;
//             const e2 = 2 * err;
//             if (e2 > -dy) {
//                 err -= dy;
//                 currentCell.col += sx;
//             }
//             if (e2 < dx) {
//                 err += dx;
//                 currentCell.row += sy;
//             }
//         }
//     }       

//     lineMove(e, layerHolder, cell, options) {
//         if (this.startCell) {
//             layerHolder.clearSurface();
//             this.drawSurfaceLine(layerHolder, this.startCell, cell, this.subColor);
//             layerHolder.draw();//Surface系はdrawしないからすれ
//         }
//     }
// }

export class GridLineTool extends BaseColorTool {
    constructor() {
        super('gridLine');
        this.startCell = null;
        this.subColor = new Color(125,125,125);
        this.actionTypes = ['LeftDown', 'Move', 'RightClick'];   

        this.addFunction('lineStart', this.lineStart.bind(this), 'Line start');
        this.addFunction('lineMove', this.lineMove.bind(this), 'process line');
    }

    init(){
        super.init();
        //initでsubColor継承される
        this.subColor = new Color(125,125,125);

        this.startCell = null;
        this.setActionMethod('LeftDown', 'lineStart', { lineStyle: 'solid', dashLength: 2 });
        this.setActionMethod('Move', 'lineMove', { lineStyle: 'solid', dashLength: 2 });
        this.setActionMethod('RightClick', 'pickColor');
    }       

    lineStart(e, layerHolder, cell, options) {
        const currentLayer = layerHolder.getCurrentLayer();        
        const surfaceLayer = layerHolder.getSurfaceLayer();

        if(!(currentLayer instanceof PixelDataLayer)){return;}

        if (!this.startCell) {
            this.startCell = cell;
            
            //layerHolder.setSurfaceAtIndex(cell.row, cell.col, this.subColor);

            surfaceLayer.drawCell(cell.row, cell.col, this.currentColor);

            layerHolder.draw();
        } else {
            layerHolder.clearSurface();
            this.drawGridLine(currentLayer, this.startCell, cell, options);
            this.startCell = null;         
            layerHolder.draw();
        }
    }

    drawGridLine(currentGridLayer, startCell, endCell, options) {
        const dx = Math.abs(endCell.col - startCell.col);
        const dy = Math.abs(endCell.row - startCell.row);
        const sx = startCell.col < endCell.col ? 1 : -1;
        const sy = startCell.row < endCell.row ? 1 : -1;
        let err = dx - dy;
        let currentCell = {...startCell};
        let dashCount = 0;

        while (true) {
            if (options.lineStyle === 'solid' || (options.lineStyle === 'dashed' && Math.floor(dashCount / options.dashLength) % 2 === 0)) {
                currentGridLayer.setColorAtIndex(currentCell.row, currentCell.col, this.currentColor);
            }
            if (currentCell.col === endCell.col && currentCell.row === endCell.row) break;
            const e2 = 2 * err;
            if (e2 > -dy) {
                err -= dy;
                currentCell.col += sx;
                dashCount++;
            }
            if (e2 < dx) {
                err += dx;
                currentCell.row += sy;
                dashCount++;
            }
        }
    }

    drawSurfaceLine(layerHolder, startCell, endCell, color, options) {

        const currentLayer = layerHolder.getCurrentLayer();
        const surfaceLayer = layerHolder.getSurfaceLayer();
        

        const dx = Math.abs(endCell.col - startCell.col);
        const dy = Math.abs(endCell.row - startCell.row);
        const sx = startCell.col < endCell.col ? 1 : -1;
        const sy = startCell.row < endCell.row ? 1 : -1;
        let err = dx - dy;
        let currentCell = {...startCell};
        let dashCount = 0;

        while (true) {
            if (options.lineStyle === 'solid' || (options.lineStyle === 'dashed' && Math.floor(dashCount / options.dashLength) % 2 === 0)) {
                
                //layerHolder.setSurfaceAtIndex(currentCell.row, currentCell.col, color);

                surfaceLayer.drawCell(currentCell.row, currentCell.col, color);
            }
            if (currentCell.col === endCell.col && currentCell.row === endCell.row) break;
            const e2 = 2 * err;
            if (e2 > -dy) {
                err -= dy;
                currentCell.col += sx;
                dashCount++;
            }
            if (e2 < dx) {
                err += dx;
                currentCell.row += sy;
                dashCount++;
            }
        }
    }       

    lineMove(e, layerHolder, cell, options) {
        if (this.startCell) {
            layerHolder.clearSurface();
            this.drawSurfaceLine(layerHolder, this.startCell, cell, this.subColor, options);

            console.log('lineMove');
            console.log(layerHolder);

            layerHolder.draw();
        }
    }

    getOptionUI(methodName) {
        if (methodName === 'lineStart' || methodName === 'lineMove') {
            return (container, options, updateOptions) => {
                container.innerHTML = '';
                
                // 線のスタイル選択
                const styleSelect = document.createElement('select');
                styleSelect.innerHTML = `
                    <option value="solid" ${options.lineStyle === 'solid' ? 'selected' : ''}>Solid</option>
                    <option value="dashed" ${options.lineStyle === 'dashed' ? 'selected' : ''}>Dashed</option>
                `;
                styleSelect.addEventListener('change', (e) => {
                    updateOptions({ lineStyle: e.target.value });
                });

                // 破線の長さ入力
                const dashLengthInput = document.createElement('input');
                dashLengthInput.type = 'number';
                dashLengthInput.value = options.dashLength;
                dashLengthInput.addEventListener('change', (e) => {
                    updateOptions({ dashLength: parseInt(e.target.value) });
                });

                const styleLabel = document.createElement('label');
                styleLabel.textContent = 'Line Style:';

                const dashLabel = document.createElement('label');
                dashLabel.textContent = 'Dash Length:';

                container.appendChild(styleLabel);
                container.appendChild(styleSelect);
                container.appendChild(dashLabel);
                container.appendChild(dashLengthInput);
            };
        }
        return null;
    }

}

// 塗りつぶしツール
// export class FillTool extends BaseColorTool {
//     constructor() {
//         super('fill');
//         this.actionTypes = ['LeftDown', 'RightClick'];   
//         this.addFunction('fill', this.fill.bind(this), 'fill');    
//     }

//     //Tool交換時setCurrentTool時に動く
//     init(){
//         super.init();
//         //操作と関数の接続
//         //コンストラクタでやるとnew ToolManagerでループする
//         this.setActionMethod('LeftDown', 'fill');        
//         this.setActionMethod('RightClick', 'pickColor');
//     }         

//     // fill(e, layerHolder, cell) {
//     //     const row = cell.row;
//     //     const col = cell.col;
//     //     const targetColor = layerHolder.getColorAtIndex(row, col);
//     //     const newColor = layerHolder.toolManager.getCurrentColor();
//     //     const stack = [[row, col]];

//     //     while (stack.length > 0) {
//     //         const [r, c] = stack.pop();
//     //         if (r < 0 || r >= layerHolder.rowCount || c < 0 || c >= layerHolder.colCount) continue;
//     //         if (!this.colorEquals(layerHolder.getColorAtIndex(r, c), targetColor)) continue;

//     //         layerHolder.setColorAtIndex(r, c, newColor);

//     //         stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
//     //     }
//     // }    

//     fill(e, layerHolder, cell, options) {
//         const toolManager = ToolManager.getInstance();
//         const row = cell.row;
//         const col = cell.col;
//         const targetColor = layerHolder.getColorAtIndex(row, col);
//         const newColor = toolManager.getCurrentColor();
    
//         // targetColorとnewColorが同じ場合、何もする必要がないので終了
//         if (this.colorEquals(targetColor, newColor)) return;
    
//         const stack = [[row, col]];
//         const visited = new Set();  // 訪問済みセルを追跡
    
//         while (stack.length > 0) {
//             const [r, c] = stack.pop();
//             const key = `${r},${c}`;  // 行と列をキーとして使用
    
//             // 範囲外や訪問済みのセルはスキップ
//             if (r < 0 || r >= layerHolder.rowCount || c < 0 || c >= layerHolder.colCount || visited.has(key)) continue;
    
//             // 訪問済みに追加
//             visited.add(key);
    
//             // ターゲット色と異なる場合はスキップ
//             if (!this.colorEquals(layerHolder.getColorAtIndex(r, c), targetColor)) continue;
    
//             // 色を新しい色に変更
//             layerHolder.setColorAtIndex(r, c, newColor);
    
//             // 隣接セルをスタックに追加
//             stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
//         }
//     }
    
//     colorEquals(color1, color2) {
//         return color1.r === color2.r && color1.g === color2.g && color1.b === color2.b && color1.a === color2.a;
//     }    
// }

// 塗りつぶし方法（4方向、8方向、全体）
// 色の一致条件（完全一致、近似色）
// アルファチャンネルの扱い
// 塗りつぶし範囲（連続的または非連続的）
// 塗りつぶしの不透明度
// 最大塗りつぶし面積の制限
// パターン塗りつぶしの基本的なサポート（完全には実装していませんが、拡張可能な形で準備しています）
export class GridFillTool extends BaseColorTool {
    constructor() {
        super('gridFill');
        this.actionTypes = ['LeftDown', 'RightClick'];   
        this.addFunction('fill', this.fill.bind(this), 'fill');    
    }

    init() {
        super.init();
        this.setActionMethod('LeftDown', 'fill', {
            fillMethod: '4-way',
            colorMatchType: 'exact',
            alphaThreshold: 0,
            tolerance: 0,
            contiguous: true,
            respectAlpha: true,
            fillOpacity: 1,
            maxArea: Infinity,
            pattern: null
        });        
        this.setActionMethod('RightClick', 'pickColor');
    }         

    fill(e, layerHolder, cell, options) {
        const toolManager = ToolManager.getInstance();
        const row = cell.row;
        const col = cell.col;
        const targetColor = layerHolder.getColorAtIndex(row, col);
        const newColor = toolManager.getCurrentColor();

        const currentLayer = layerHolder.getCurrentLayer();
    
        if (this.colorEquals(targetColor, newColor, options)) return;
    
        const stack = [[row, col]];
        const visited = new Set();
        let filledArea = 0;
    
        while (stack.length > 0 && filledArea < options.maxArea) {
            const [r, c] = stack.pop();
            const key = `${r},${c}`;
    
            if (r < 0 || r >= layerHolder.rowCount || c < 0 || c >= layerHolder.colCount || visited.has(key)) continue;
    
            visited.add(key);
    
            const currentColor = layerHolder.getColorAtIndex(r, c);
            if (!this.colorEquals(currentColor, targetColor, options)) continue;
    
            const fillColor = this.getFillColor(newColor, options, r, c);
            currentLayer.setColorAtIndex(r, c, fillColor);
            filledArea++;
    
            if (options.fillMethod === '4-way' || options.fillMethod === '8-way') {
                stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
                if (options.fillMethod === '8-way') {
                    stack.push([r - 1, c - 1], [r - 1, c + 1], [r + 1, c - 1], [r + 1, c + 1]);
                }
            } else if (options.fillMethod === 'global' && options.contiguous === false) {
                for (let i = 0; i < layerHolder.rowCount; i++) {
                    for (let j = 0; j < layerHolder.colCount; j++) {
                        if (!visited.has(`${i},${j}`)) {
                            stack.push([i, j]);
                        }
                    }
                }
            }
        }
        
        layerHolder.draw();
    }
    
    colorEquals(color1, color2, options) {
        if (options.colorMatchType === 'exact') {
            return color1.r === color2.r && color1.g === color2.g && color1.b === color2.b && 
                   (options.respectAlpha ? color1.a === color2.a : true);
        } else if (options.colorMatchType === 'similar') {
            const dr = Math.abs(color1.r - color2.r);
            const dg = Math.abs(color1.g - color2.g);
            const db = Math.abs(color1.b - color2.b);
            const da = Math.abs(color1.a - color2.a);
            return Math.sqrt(dr*dr + dg*dg + db*db + (options.respectAlpha ? da*da : 0)) <= options.tolerance;
        }
        return false;
    }

    getFillColor(baseColor, options, row, col) {
        if (options.pattern) {
            const patternRow = row % options.pattern.length;
            const patternCol = col % options.pattern[0].length;
            return options.pattern[patternRow][patternCol];
        }
        return new Color(
            baseColor.r,
            baseColor.g,
            baseColor.b,
            Math.round(baseColor.a * options.fillOpacity)
        );
    }

    getOptionUI(methodName) {
        if (methodName === 'fill') {
            return (container, options, updateOptions) => {
                container.innerHTML = `
                    <label>Fill Method:
                        <select id="fillMethod">
                            <option value="4-way" ${options.fillMethod === '4-way' ? 'selected' : ''}>4-way</option>
                            <option value="8-way" ${options.fillMethod === '8-way' ? 'selected' : ''}>8-way</option>
                            <option value="global" ${options.fillMethod === 'global' ? 'selected' : ''}>Global</option>
                        </select>
                    </label>
                    <label>Color Match:
                        <select id="colorMatchType">
                            <option value="exact" ${options.colorMatchType === 'exact' ? 'selected' : ''}>Exact</option>
                            <option value="similar" ${options.colorMatchType === 'similar' ? 'selected' : ''}>Similar</option>
                        </select>
                    </label>
                    <label>Tolerance:
                        <input type="number" id="tolerance" value="${options.tolerance}" min="0" max="255">
                    </label>
                    <label>Contiguous:
                        <input type="checkbox" id="contiguous" ${options.contiguous ? 'checked' : ''}>
                    </label>
                    <label>Respect Alpha:
                        <input type="checkbox" id="respectAlpha" ${options.respectAlpha ? 'checked' : ''}>
                    </label>
                    <label>Fill Opacity:
                        <input type="number" id="fillOpacity" value="${options.fillOpacity}" min="0" max="1" step="0.1">
                    </label>
                    <label>Max Area:
                        <input type="number" id="maxArea" value="${options.maxArea === Infinity ? '' : options.maxArea}" min="1">
                    </label>
                `;

                const updateOption = (key, value) => {
                    updateOptions({ [key]: value });
                };

                container.querySelector('#fillMethod').addEventListener('change', (e) => updateOption('fillMethod', e.target.value));
                container.querySelector('#colorMatchType').addEventListener('change', (e) => updateOption('colorMatchType', e.target.value));
                container.querySelector('#tolerance').addEventListener('input', (e) => updateOption('tolerance', Number(e.target.value)));
                container.querySelector('#contiguous').addEventListener('change', (e) => updateOption('contiguous', e.target.checked));
                container.querySelector('#respectAlpha').addEventListener('change', (e) => updateOption('respectAlpha', e.target.checked));
                container.querySelector('#fillOpacity').addEventListener('input', (e) => updateOption('fillOpacity', Number(e.target.value)));
                container.querySelector('#maxArea').addEventListener('input', (e) => updateOption('maxArea', e.target.value === '' ? Infinity : Number(e.target.value)));
            };
        }
        return null;
    }
}


//#endregion Color

//#region スポイト

//今の所、特に何をするでもない。
export class EyedropperTool extends BaseColorTool {
    constructor() {
        super('eyedropper');
        this.actionTypes = ['LeftDown'];
    }

    //Tool交換時setCurrentTool時に動く
    init(){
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

    handleMouseDown(e, layerHolder, cell, options) {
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

//#region DOM

// DOMPickerTool クラスを定義
export class GridCanvasDOMPickerTool extends BaseTool {
    constructor() {
        super('domPicker');
        this.isActive = true;
    }

    handleMouseDown(e, layerHolder, cell, options) {
        if (!this.isActive) return;

        const rect = layerHolder.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const element = document.elementFromPoint(x, y);
        this.showElementInfo(element);
    }

    handleMouseMove(e, layerHolder, cell, options) {
        // マウス移動時の処理（必要に応じて実装）
    }

    handleMouseUp(e, layerHolder, cell, options) {
        // マウスアップ時の処理（必要に応じて実装）
    }

    activate() {
        this.isActive = true;
        grid.canvas.style.cursor = 'crosshair';
    }

    deactivate() {
        this.isActive = false;
        grid.canvas.style.cursor = 'default';
    }

    showElementInfo(element) {
        const info = {
            tag: element.tagName,
            id: element.id,
            classes: element.className,
            text: element.textContent.slice(0, 50) // 最初の50文字のみ
        };

        // 情報表示用のモーダルまたはポップアップを作成
        const infoDiv = document.createElement('div');
        infoDiv.innerHTML = `
            <h3>Element Info</h3>
            <p><strong>Tag:</strong> ${info.tag}</p>
            <p><strong>ID:</strong> ${info.id}</p>
            <p><strong>Classes:</strong> ${info.classes}</p>
            <p><strong>Text:</strong> ${info.text}...</p>
        `;
        infoDiv.style.position = 'absolute';
        infoDiv.style.top = '10px';
        infoDiv.style.right = '10px';
        infoDiv.style.backgroundColor = 'white';
        infoDiv.style.border = '1px solid black';
        infoDiv.style.padding = '10px';
        infoDiv.style.zIndex = '1000';

        document.body.appendChild(infoDiv);

        // 5秒後に情報を消す
        setTimeout(() => {
            document.body.removeChild(infoDiv);
        }, 5000);
    }
}

export class DOMPickerTool extends BaseTool {
    constructor() {
        super('domPicker');
        this.isActive = false;        
    }

    init(){
        this.activate();
    }

    finalize(){
        this.deactivate();
    }

    activate() {
        this.isActive = true;
        document.body.style.cursor = 'crosshair';
        document.addEventListener('click', this.handleClick, true);
    }

    deactivate() {
        this.isActive = false;
        document.body.style.cursor = 'default';
        document.removeEventListener('click', this.handleClick, true);
    }


    handleClick = (e) => {
        if (!this.isActive) return;

        e.preventDefault();
        e.stopPropagation();

        const element = document.elementFromPoint(e.clientX, e.clientY);
        this.showElementInfo(element, e);
    }

    showElementInfo(element, event) {
        const computedStyle = window.getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        const info = {
            // 既存の情報...
            tag: element.tagName,
            id: element.id,
            classes: element.className,
            text: element.textContent.slice(0, 50),
            margin: {
                top: computedStyle.marginTop,
                right: computedStyle.marginRight,
                bottom: computedStyle.marginBottom,
                left: computedStyle.marginLeft
            },
            padding: {
                top: computedStyle.paddingTop,
                right: computedStyle.paddingRight,
                bottom: computedStyle.paddingBottom,
                left: computedStyle.paddingLeft
            },
            boundingClientRect: {
                top: rect.top,
                right: rect.right,
                bottom: rect.bottom,
                left: rect.left,
                width: rect.width,
                height: rect.height
            },
            offset: {
                x: element.offsetLeft,
                y: element.offsetTop,
                width: element.offsetWidth,
                height: element.offsetHeight
            },
            client: {
                width: element.clientWidth,
                height: element.clientHeight
            },
            scroll: {
                width: element.scrollWidth,
                height: element.scrollHeight,
                top: element.scrollTop,
                left: element.scrollLeft
            },
            parent: element.parentElement ? `${element.parentElement.tagName}${element.parentElement.id ? '#'+element.parentElement.id : ''}` : 'None',
            children: Array.from(element.children).map(child => `${child.tagName}${child.id ? '#'+child.id : ''}`).join(', ') || 'None',
            eventOffset: {
                x: event.offsetX,
                y: event.offsetY
            },
            display: computedStyle.display,
            position: computedStyle.position,
            zIndex: computedStyle.zIndex,

            // 新しい情報...
            visibility: computedStyle.visibility,
            opacity: computedStyle.opacity,
            overflow: computedStyle.overflow,
            boxSizing: computedStyle.boxSizing,
            flexboxInfo: computedStyle.display.includes('flex') ? {
                flexDirection: computedStyle.flexDirection,
                justifyContent: computedStyle.justifyContent,
                alignItems: computedStyle.alignItems,
                flexWrap: computedStyle.flexWrap,
            } : null,
            gridInfo: computedStyle.display.includes('grid') ? {
                gridTemplateColumns: computedStyle.gridTemplateColumns,
                gridTemplateRows: computedStyle.gridTemplateRows,
            } : null,
            transform: computedStyle.transform,
            transition: computedStyle.transition,
            animation: computedStyle.animation,
            fontInfo: {
                family: computedStyle.fontFamily,
                size: computedStyle.fontSize,
                weight: computedStyle.fontWeight,
                style: computedStyle.fontStyle,
            },
            colorInfo: {
                color: computedStyle.color,
                backgroundColor: computedStyle.backgroundColor,
            },
            eventListeners: Object.keys(element).filter(key => key.startsWith('on')),
            attributes: Array.from(element.attributes).map(attr => `${attr.name}="${attr.value}"`).join(', '),
            dataset: JSON.stringify(element.dataset),
            ariaAttributes: Array.from(element.attributes)
                .filter(attr => attr.name.startsWith('aria-'))
                .map(attr => `${attr.name}="${attr.value}"`)
                .join(', '),
            role: element.getAttribute('role') || 'None',
            tabIndex: element.tabIndex,
        };

        const infoDiv = document.createElement('div');
        infoDiv.innerHTML = `
            <h3>Element Info</h3>
            <p><strong>Tag:</strong> ${info.tag}</p>
            <p><strong>ID:</strong> ${info.id}</p>
            <p><strong>Classes:</strong> ${info.classes}</p>
            <p><strong>Text:</strong> ${info.text}...</p>
            <p><strong>Margin:</strong> 
               ${info.margin.top} ${info.margin.right} ${info.margin.bottom} ${info.margin.left}</p>
            <p><strong>Padding:</strong> 
               ${info.padding.top} ${info.padding.right} ${info.padding.bottom} ${info.padding.left}</p>
            <p><strong>BoundingClientRect:</strong><br>
               top: ${info.boundingClientRect.top.toFixed(2)}, right: ${info.boundingClientRect.right.toFixed(2)},<br>
               bottom: ${info.boundingClientRect.bottom.toFixed(2)}, left: ${info.boundingClientRect.left.toFixed(2)},<br>
               width: ${info.boundingClientRect.width.toFixed(2)}, height: ${info.boundingClientRect.height.toFixed(2)}</p>
            <p><strong>Offset:</strong> x: ${info.offset.x}, y: ${info.offset.y},<br>
               width: ${info.offset.width}, height: ${info.offset.height}</p>
            <p><strong>Client:</strong> width: ${info.client.width}, height: ${info.client.height}</p>
            <p><strong>Scroll:</strong> width: ${info.scroll.width}, height: ${info.scroll.height},<br>
               top: ${info.scroll.top}, left: ${info.scroll.left}</p>
            <p><strong>Event Offset:</strong> x: ${info.eventOffset.x}, y: ${info.eventOffset.y}</p>
            <p><strong>Display:</strong> ${info.display}</p>
            <p><strong>Position:</strong> ${info.position}</p>
            <p><strong>Z-Index:</strong> ${info.zIndex}</p>
            <p><strong>Visibility:</strong> ${info.visibility}</p>
            <p><strong>Opacity:</strong> ${info.opacity}</p>
            <p><strong>Overflow:</strong> ${info.overflow}</p>
            <p><strong>Box Sizing:</strong> ${info.boxSizing}</p>
            ${info.flexboxInfo ? `
                <p><strong>Flexbox Info:</strong><br>
                   Direction: ${info.flexboxInfo.flexDirection},<br>
                   Justify Content: ${info.flexboxInfo.justifyContent},<br>
                   Align Items: ${info.flexboxInfo.alignItems},<br>
                   Wrap: ${info.flexboxInfo.flexWrap}</p>
            ` : ''}
            ${info.gridInfo ? `
                <p><strong>Grid Info:</strong><br>
                   Template Columns: ${info.gridInfo.gridTemplateColumns},<br>
                   Template Rows: ${info.gridInfo.gridTemplateRows}</p>
            ` : ''}
            <p><strong>Transform:</strong> ${info.transform}</p>
            <p><strong>Transition:</strong> ${info.transition}</p>
            <p><strong>Animation:</strong> ${info.animation}</p>
            <p><strong>Font:</strong> ${info.fontInfo.size} ${info.fontInfo.family} ${info.fontInfo.weight} ${info.fontInfo.style}</p>
            <p><strong>Color:</strong> ${info.colorInfo.color}</p>
            <p><strong>Background Color:</strong> ${info.colorInfo.backgroundColor}</p>
            <p><strong>Event Listeners:</strong> ${info.eventListeners.join(', ')}</p>
            <p><strong>Attributes:</strong> ${info.attributes}</p>
            <p><strong>Dataset:</strong> ${info.dataset}</p>
            <p><strong>ARIA Attributes:</strong> ${info.ariaAttributes}</p>
            <p><strong>Role:</strong> ${info.role}</p>
            <p><strong>Tab Index:</strong> ${info.tabIndex}</p>
            <p><strong>Parent:</strong> ${info.parent}</p>
            <p><strong>Children:</strong> ${info.children}</p>
        `;
        Object.assign(infoDiv.style, {
            position: 'fixed',
            top: '10px',
            right: '10px',
            backgroundColor: 'white',
            border: '1px solid black',
            padding: '10px',
            zIndex: '10000',
            maxWidth: '500px',
            overflowY: 'auto',
            maxHeight: '80vh',
            fontFamily: 'Arial, sans-serif',
            fontSize: '14px',
            lineHeight: '1.4'
        });

        document.body.appendChild(infoDiv);

        setTimeout(() => {
            document.body.removeChild(infoDiv);
        }, 20000);  // 20秒間表示
    }
}

//#endregion DOM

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

    handleMouseDown(e, layerHolder, cell, options) {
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

    handleMouseDown(e, layerHolder, cell, options) {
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
            [1/9, 1/9, 1/9],
            [1/9, 1/9, 1/9],
            [1/9, 1/9, 1/9]
        ]; // Default: box blur
        this.mode = 'single'; // 'single' or 'multiple'
    }

    handleMouseDown(e, layerHolder, cell, options) {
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







