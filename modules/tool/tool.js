// modules/tool/tool.js

import { ToolManager } from './toolManager.js';
import { ToolFunction } from './toolFunctions.js';
import { Color, colorToPicker, hexToPicker, colorToFillStyle, fillStyleToColor } from '../color.js';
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

    putCurrentColor(e, layerHolder, cellCoordinate, functionOptions) {
        if (!layerHolder.sourceType) { return; }
        if (!layerHolder.sourceType === 'layer') { return; }

        const currentLayer = layerHolder.getCurrentLayer();
        //どの設定を優先したいかによる
        const totalOptions = this.getTotalOptions(functionOptions);

        if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, this.currentColor, totalOptions);
            layerHolder.draw();
        }
    }

    getTotalOptions(additionalOptions){
        return {...this.toolOptions, ...additionalOptions};
    }

    putBlack(e, layerHolder, cellCoordinate, functionOptions) {
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;
        const currentLayer = layerHolder.getCurrentLayer();
        if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {
            const totalOptions = this.getTotalOptions(functionOptions);
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0, 0, 0), totalOptions);
            layerHolder.draw();
        }
    }

    putWhite(e, layerHolder, cellCoordinate, functionOptions) {
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;
        const currentLayer = layerHolder.getCurrentLayer();
        if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {
            const totalOptions = this.getTotalOptions(functionOptions);
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(255, 255, 255), totalOptions);
            layerHolder.draw();
        }
    }

    putTransparent(e, layerHolder, cellCoordinate, functionOptions) {
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;
        const currentLayer = layerHolder.getCurrentLayer();
        if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {
            const totalOptions = this.getTotalOptions(functionOptions);
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0, 0, 0, 0), totalOptions);
            layerHolder.draw();
        }
    }

    pickColor(e, layerHolder, cellCoordinate, functionOptions) {
        if (!layerHolder.sourceType) { return; }
        if (!layerHolder.sourceType === 'layer') { return; }
        const currentLayer = layerHolder.getCurrentLayer();
        if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {
            const totalOptions = this.getTotalOptions(functionOptions);
            const color = currentLayer.getColorAtIndex(cellCoordinate.row, cellCoordinate.col, totalOptions);
            this.currentColor = color;
            const toolManager = ToolManager.getInstance();
            toolManager.updateColorPicker(color);
            toolManager.updateCurrentToolDisplay();
        }
    }
}//BaseColorTool









export class BaseGridTool extends BaseColorTool {
    constructor(name, color = new Color(0, 0, 0)) {
        super(name, color);
        this.defaultOptions = {
            drawMethod: GridDrawMethod.drawSquareCell,
            drawBorder: false,
            lineColor: 'black'
        };
    }

    drawCell(layerHolder, cellCoordinate, options) {
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;
        const currentLayer = layerHolder.getCurrentLayer();
        if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, this.currentColor, options);
            layerHolder.draw();
        }
    }

    getFunctionOptionsUI(methodName) {
        //functionOptions:現在のoption
        //optionUpdateCallback:optionを更新するための関数
        //optionUpdateCallback(newOption)のように使用される
        return (optionsContainer, functionOptions, optionUpdateCallback) => {
            optionsContainer.innerHTML = '';

            // Draw method selector
            const drawMethodSelect = document.createElement('select');
            drawMethodSelect.innerHTML = `
                <option value="drawSquareCell" ${functionOptions.drawMethod === GridDrawMethod.drawSquareCell ? 'selected' : ''}>Square</option>
                <option value="drawCircularCell" ${functionOptions.drawMethod === GridDrawMethod.drawCircularCell ? 'selected' : ''}>Circle</option>
                <option value="drawDiamondCell" ${functionOptions.drawMethod === GridDrawMethod.drawDiamondCell ? 'selected' : ''}>Diamond</option>
                <option value="drawStarCell" ${functionOptions.drawMethod === GridDrawMethod.drawStarCell ? 'selected' : ''}>Star</option>
            `;
            drawMethodSelect.addEventListener('change', (e) => {
                optionUpdateCallback({ drawMethod: GridDrawMethod[e.target.value] });
            });

            // Draw border checkbox
            const drawBorderCheck = document.createElement('input');
            drawBorderCheck.type = 'checkbox';
            drawBorderCheck.checked = functionOptions.drawBorder;
            drawBorderCheck.addEventListener('change', (e) => {
                optionUpdateCallback({ drawBorder: e.target.checked });
            });

            // Line color input
            const lineColorInput = document.createElement('input');
            lineColorInput.type = 'color';
            lineColorInput.value = functionOptions.lineColor || '#000000';
            lineColorInput.addEventListener('change', (e) => {
                optionUpdateCallback({ lineColor: e.target.value });
            });

            // Labels
            const drawMethodLabel = document.createElement('label');
            drawMethodLabel.textContent = 'Draw Method:';
            const drawBorderLabel = document.createElement('label');
            drawBorderLabel.textContent = 'Draw Border:';
            const lineColorLabel = document.createElement('label');
            lineColorLabel.textContent = 'Border Color:';

            // Append all elements
            optionsContainer.appendChild(drawMethodLabel);
            optionsContainer.appendChild(drawMethodSelect);
            optionsContainer.appendChild(drawBorderLabel);
            optionsContainer.appendChild(drawBorderCheck);
            optionsContainer.appendChild(lineColorLabel);
            optionsContainer.appendChild(lineColorInput);
        };
    }
}//BaseGridTool

// GridPointTool.js
export class GridPointTool extends BaseGridTool {
    constructor(name = 'gridPoint', color = new Color(0, 0, 0)) {
        super(name, color);
        this.actionTypes = ['LeftClick', 'RightClick'];
        this.addFunction('drawPoint', this.drawPoint.bind(this), 'Draw a single point');
    }

    init() {
        super.init();
        this.setActionMethod('LeftClick', 'drawPoint', this.defaultOptions);
        this.setActionMethod('RightClick', 'pickColor');
    }

    drawPoint(e, layerHolder, cellCoordinate, functionOptions) {
        this.drawCell(layerHolder, cellCoordinate, functionOptions);
    }
}

// GridPenTool.js
export class GridPenTool extends BaseGridTool {
    constructor(name = 'gridPen', color = new Color(0, 0, 0)) {
        super(name, color);
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick'];

        this.isDrawing = false;
        this.lastCell = null;

        this.addFunction('penStart', this.penStart.bind(this), 'pen start');
        this.addFunction('penDraw', this.penDraw.bind(this), 'pen draw');
        this.addFunction('penEnd', this.penEnd.bind(this), 'pen end');
    }

    init() {
        super.init();
        this.setActionMethod('LeftDown', 'penStart', this.defaultOptions);
        this.setActionMethod('LeftDrag', 'penDraw', this.defaultOptions);
        this.setActionMethod('LeftUp', 'penEnd');
        this.setActionMethod('RightClick', 'pickColor');
    }

    penStart(e, layerHolder, cell, functionOptions) {
        this.drawCell(layerHolder, cell, functionOptions);
        this.isDrawing = true;
        this.lastCell = cell;
    }

    penDraw(e, layerHolder, cell, functionOptions) {
        if (this.isDrawing && this.lastCell && (cell.row !== this.lastCell.row || cell.col !== this.lastCell.col)) {
            this.drawGridLine(layerHolder, this.lastCell, cell, functionOptions);
            this.lastCell = cell;
        }
    }

    drawGridLine(layerHolder, startCell, endCell, options) {
        const dx = Math.abs(endCell.col - startCell.col);
        const dy = Math.abs(endCell.row - startCell.row);
        const sx = startCell.col < endCell.col ? 1 : -1;
        const sy = startCell.row < endCell.row ? 1 : -1;
        let err = dx - dy;

        let currentCell = { ...startCell };

        while (true) {
            this.drawCell(layerHolder, currentCell, options);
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

    penEnd(e, layerHolder, cell, functionOptions) {
        this.isDrawing = false;
        this.lastCell = null;
    }

    getFunctionOptionsUI(methodName) {
        if (methodName === 'penStart' || methodName === 'penDraw') {
            //functionOptions:現在のoption
            //optionUpdateCallback:optionを更新するための関数
            //optionUpdateCallback(newOption)のように使用される
            return (optionsContainer, functionOptions, optionUpdateCallback) => {
                super.getFunctionOptionsUI(methodName)(optionsContainer, functionOptions, optionUpdateCallback);

                // Add line width option
                const lineWidthInput = document.createElement('input');
                lineWidthInput.type = 'number';
                lineWidthInput.min = '1';
                lineWidthInput.max = '10';
                lineWidthInput.value = functionOptions.lineWidth || 1;
                lineWidthInput.addEventListener('change', (e) => {
                    optionUpdateCallback({ lineWidth: parseInt(e.target.value) });
                });

                const lineWidthLabel = document.createElement('label');
                lineWidthLabel.textContent = 'Line Width:';

                optionsContainer.appendChild(lineWidthLabel);
                optionsContainer.appendChild(lineWidthInput);
            };
        }
        return null;
    }
}

export class GridEdgeTool extends BaseGridTool {
    constructor(name = 'gridEdge', color = new Color(0, 0, 0)) {
        super(name, color);
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick'];
        this.points = [];

        this.isDrawing = false;
        this.startCell = null;        
        this.endCell = null;

        this.prevCell = null;        
        this.currentCell = null;
        
        this.lastDrawingCell = null;
        this.lastDrawingCellIndex = null;

        this.addFunction('startEdgePen', this.startEdgePen.bind(this), 'Start drawing edge');
        this.addFunction('continueEdgePen', this.continueEdgePen.bind(this), 'Draw edge');
        this.addFunction('endEdgePen', this.endEdgePen.bind(this), 'End drawing edge');
        
    }

    init() {
        super.init();

        //ToolManagerで管理。
        //getter setterはBaseTool
        //コンストラクタでやると無限ループ
        this.toolOptions = {            
            fill: false,
            fillColor: new Color(255, 0, 0, 255),
            lineWidth: 1,
            lineColor: this.currentColor,
            segmentCount: 5,
            tension: 0.5,
            edgeMethod: GridDrawMethod.drawEdgeLine
        };     
        
        this.setActionMethod('LeftDown', 'startEdgePen');
        this.setActionMethod('LeftDrag', 'continueEdgePen');
        this.setActionMethod('LeftUp', 'endEdgePen');
        this.setActionMethod('RightClick', 'pickColor');
    }   

    startEdgePen(e, layerHolder, cell, functionOptions) {
        this.isDrawing = true;
        this.startCell = cell;
        this.currentCell = cell;
        //this.endCell = cell;

        this.points.splice(0, this.points.length);
        this.points.push(cell);

        this.lastDrawingCell = null; 
        this.lastDrawingCellIndex = null;
        
        //this.drawTempEdge(layerHolder, options);

        const currentLayer = layerHolder.getCurrentLayer();
        this.drawEdgeOnLayer(currentLayer, functionOptions);
        layerHolder.draw();        
    }

    continueEdgePen(e, layerHolder, cell, functionOptions) {
        if (this.isDrawing) {

            //console.log('continueEdgePen');

            this.prevCell = this.currentCell;
            this.currentCell = cell;

            //要素が存在したらpushしない（この方法は既存のpointと交差できない）
            // if (!this.points.some(point => point.row === cell.row && point.col === cell.col)) {
            //     this.points.push(cell);
            // } else {
            //     return;
            // }

            //末尾と同じならpushしない
            if (this.points.length === 0 || 
                (this.points[this.points.length - 1].row !== cell.row || 
                 this.points[this.points.length - 1].col !== cell.col)) {
                this.points.push(cell);
            } else {
                return;
            }

            const currentLayer = layerHolder.getCurrentLayer();
            const result = this.drawEdgeOnLayer(currentLayer, functionOptions);

            if (!result || (result && !result.isReadyToDraw)) {
                return;
            }

            layerHolder.draw();
            this.lastDrawingCell = cell;
            this.lastDrawingCellIndex = this.points.length - 1;
        }
    }    

    endEdgePen(e, layerHolder, cell, functionOptions) {
        if (this.isDrawing) {

            //console.log('endEdgePen');

            this.prevCell = this.currentCell;
            this.currentCell = cell;            
            this.endCell = cell;
            //this.points.push(cell);
            
            // if (!this.points.includes(cell)) {
            //     this.points.push(cell);
            // }
            if (!this.points.some(point => point.row === cell.row && point.col === cell.col)) {
                this.points.push(cell);
            }
            //this.drawFinalEdge(layerHolder, options);

            const currentLayer = layerHolder.getCurrentLayer();
            this.drawEdgeOnLayer(currentLayer, functionOptions);
            layerHolder.draw();               

            this.points.splice(0, this.points.length);
            this.isDrawing = false;
            this.startCell = null;
            this.endCell = null;
            this.prevCell = null;
            this.currentCell = null;
            this.lastDrawingCell = null; 
            this.lastDrawingCellIndex = null;
        }
    }

    drawEdgeOnLayer(layer, functionOptions) {

        if (this.points.length > 1) {
            const baseParams = {
                ctx: layer.ctx,
                cellWidth: layer.cellWidth,
                cellHeight: layer.cellHeight,
                lineColor: colorToFillStyle(this.currentColor),
                lineWidth: this.toolOptions.lineWidth,
                fill: this.toolOptions.fill,
                fillColor: colorToFillStyle(this.toolOptions.fillColor),
                segmentCount: this.toolOptions.segmentCount,
                edgeMethod: this.toolOptions.edgeMethod
            };
    
            const additionalOptions = {
                isReadyToDraw: false,
                lastDrawingCell: this.lastDrawingCell,
                lastDrawingCellIndex: this.lastDrawingCellIndex,                
            };
    
            const combinedOptions = {...functionOptions, ...this.toolOptions, ...additionalOptions};
            
            console.log("Combined Options:", combinedOptions);  // デバッグ用ログ
            
            //const edgeMethod = combinedOptions.edgeMethod || this.toolOptions.edgeMethod;
            const edgeMethod = combinedOptions.edgeMethod;
            const methodParams = GridDrawMethod.createMethodSpecificParams(edgeMethod, this.points, combinedOptions);
    
            if (!methodParams.isReadyToDraw) {
                return { ...baseParams, ...methodParams };
            }
    
            const params = { ...baseParams, ...methodParams };
            
            console.log("Final Params:", params);  // デバッグ用ログ
            
            GridDrawMethod.drawEdge(params);
            return params;
        }
    }

 

    //BaseToolにあり、ToolManagerに使用される。
    // getFunctionOptionsUI(methodName) {
    //     return (container, functionOptions, updateCallBack) => {
    //         // container.innerHTML = '';

    //         // // エッジ描画メソッドの選択
    //         // const methodSelect = document.createElement('select');
    //         // methodSelect.innerHTML = `
    //         //     <option value="drawEdgeLine" ${functionOptions.edgeMethod === GridDrawMethod.drawEdgeLine ? 'selected' : ''}>Line</option>
    //         //     <option value="drawEdgeRect" ${functionOptions.edgeMethod === GridDrawMethod.drawEdgeRect ? 'selected' : ''}>Rectangle</option>
    //         //     <option value="drawEdgeEllipse" ${functionOptions.edgeMethod === GridDrawMethod.drawEdgeEllipse ? 'selected' : ''}>Ellipse</option>
    //         //     <option value="drawEdgeArc" ${functionOptions.edgeMethod === GridDrawMethod.drawEdgeArc ? 'selected' : ''}>Arc</option>
    //         //     <option value="drawEdgeQuadraticCurve" ${functionOptions.edgeMethod === GridDrawMethod.drawEdgeQuadraticCurve ? 'selected' : ''}>Quadratic Curve</option>
    //         //     <option value="drawEdgeBezierCurve" ${functionOptions.edgeMethod === GridDrawMethod.drawEdgeBezierCurve ? 'selected' : ''}>Bezier Curve</option>
    //         //     <option value="drawEdgePolygon" ${functionOptions.edgeMethod === GridDrawMethod.drawEdgePolygon ? 'selected' : ''}>Polygon</option>
    //         // `;
    //         // methodSelect.addEventListener('change', (e) => {
    //         //     updateCallBack({ edgeMethod: GridDrawMethod[e.target.value] });
    //         // });

    //         // // 線の色
    //         // const lineColorInput = document.createElement('input');
    //         // lineColorInput.type = 'color';
    //         // lineColorInput.value = functionOptions.lineColor || '#000000';
    //         // lineColorInput.addEventListener('change', (e) => {
    //         //     updateCallBack({ lineColor: e.target.value });
    //         // });

    //         // // 線の幅
    //         // const lineWidthInput = document.createElement('input');
    //         // lineWidthInput.type = 'number';
    //         // lineWidthInput.min = '1';
    //         // lineWidthInput.value = functionOptions.lineWidth || 1;
    //         // lineWidthInput.addEventListener('change', (e) => {
    //         //     updateCallBack({ lineWidth: parseInt(e.target.value) });
    //         // });

    //         // // 塗りつぶし
    //         // const fillCheckbox = document.createElement('input');
    //         // fillCheckbox.type = 'checkbox';
    //         // fillCheckbox.checked = functionOptions.fill || false;
    //         // fillCheckbox.addEventListener('change', (e) => {
    //         //     updateCallBack({ fill: e.target.checked });
    //         // });

    //         // // 塗りつぶしの色
    //         // const fillColorInput = document.createElement('input');
    //         // fillColorInput.type = 'color';
    //         // fillColorInput.value = functionOptions.fillColor || '#ffffff';
    //         // fillColorInput.addEventListener('change', (e) => {
    //         //     updateCallBack({ fillColor: e.target.value });
    //         // });

    //         // container.appendChild(document.createTextNode('Edge Method: '));
    //         // container.appendChild(methodSelect);
    //         // container.appendChild(document.createElement('br'));
    //         // container.appendChild(document.createTextNode('Line Color: '));
    //         // container.appendChild(lineColorInput);
    //         // container.appendChild(document.createElement('br'));
    //         // container.appendChild(document.createTextNode('Line Width: '));
    //         // container.appendChild(lineWidthInput);
    //         // container.appendChild(document.createElement('br'));
    //         // container.appendChild(document.createTextNode('Fill: '));
    //         // container.appendChild(fillCheckbox);
    //         // container.appendChild(document.createElement('br'));
    //         // container.appendChild(document.createTextNode('Fill Color: '));
    //         // container.appendChild(fillColorInput);
    //     };
    // }

    //BaseToolにあり、ToolManagerに使用される。
    getToolOptionsUI(container, toolOptions, updateCallback) {
           
        // エッジ描画メソッドの選択
        const methodSelect = document.createElement('select');
        methodSelect.innerHTML = `
            <option value="drawEdgeLine" ${toolOptions.edgeMethod === GridDrawMethod.drawEdgeLine ? 'selected' : ''}>Line</option>
            <option value="drawEdgeArc" ${toolOptions.edgeMethod === GridDrawMethod.drawEdgeArc ? 'selected' : ''}>Arc</option>
            <option value="drawEdgeRect" ${toolOptions.edgeMethod === GridDrawMethod.drawEdgeRect ? 'selected' : ''}>Rectangle</option>
            <option value="drawEdgeEllipse" ${toolOptions.edgeMethod === GridDrawMethod.drawEdgeEllipse ? 'selected' : ''}>Ellipse</option>
            
            <option value="drawEdgeQuadraticCurve" ${toolOptions.edgeMethod === GridDrawMethod.drawEdgeQuadraticCurve ? 'selected' : ''}>Quadratic Curve</option>
            <option value="drawEdgeCubicCurve" ${toolOptions.edgeMethod === GridDrawMethod.drawEdgeCubicCurve ? 'selected' : ''}>Cubic Curve</option>

            <option value="drawEdgeQuadraticBezierCurve" ${toolOptions.edgeMethod === GridDrawMethod.drawEdgeQuadraticBezierCurve ? 'selected' : ''}>Quad Bezier Curve</option>
            <option value="drawEdgeBezierCurve" ${toolOptions.edgeMethod === GridDrawMethod.drawEdgeBezierCurve ? 'selected' : ''}>Bezier Curve</option>
            <option value="drawEdgePolygon" ${toolOptions.edgeMethod === GridDrawMethod.drawEdgePolygon ? 'selected' : ''}>Polygon</option>

            <option value="drawBSpline" ${toolOptions.edgeMethod === GridDrawMethod.drawBSpline ? 'selected' : ''}>BSpline</option>
            <option value="drawHermiteSpline" ${toolOptions.edgeMethod === GridDrawMethod.drawHermiteSpline ? 'selected' : ''}>HermiteSpline</option>
            <option value="drawCardinalSpline" ${toolOptions.edgeMethod === GridDrawMethod.drawCardinalSpline ? 'selected' : ''}>CardinalSpline</option>
            <option value="drawNURBS" ${toolOptions.edgeMethod === GridDrawMethod.drawNURBS ? 'selected' : ''}>NURBS</option>
        `;
        methodSelect.addEventListener('change', (e) => {

            //ここに入ってくるupdateCallBackはtoolManagerのこれ
            // tool.getToolOptionsUI(toolOptionsContainer, toolOptions, (newOptions) => {                
            //     this.spreadMergeToolOptions(tool, newOptions);
            // });
            

            //新規オブジェクト直投入タイプ。spreadMergeを信頼
            updateCallback({ edgeMethod: GridDrawMethod[e.target.value] });
        });        

        const fillCheckbox = document.createElement('input');
        fillCheckbox.type = 'checkbox';
        fillCheckbox.checked = toolOptions.fill;
        fillCheckbox.addEventListener('change', (e) => {

            //毎回呼ばないと古いOptionsが残ります。
            const currentToolOptions = ToolManager.getInstance().getToolOptions(this);
            currentToolOptions.fill = e.target.checked;
            updateCallback(currentToolOptions);

            // toolOptions.fill = e.target.checked;
            // updateCallback(toolOptions);
        });

        const fillColorInput = document.createElement('input');
        fillColorInput.type = 'color';


        let testhex = colorToPicker(toolOptions.fillColor);
        console.log('testhex', testhex);

        fillColorInput.value = colorToPicker(toolOptions.fillColor);
        fillColorInput.addEventListener('change', (e) => {

            //毎回呼ばないと古いOptionsが残ります。
            const currentToolOptions = ToolManager.getInstance().getToolOptions(this);
            currentToolOptions.fillColor = hexToPicker(e.target.value);
            updateCallback(currentToolOptions);

            // toolOptions.fillColor = e.target.value;
            // updateCallback(toolOptions);
        });

        const lineWidthInput = document.createElement('input');
        lineWidthInput.type = 'number';
        lineWidthInput.min = '1';
        lineWidthInput.value = toolOptions.lineWidth||1;
        lineWidthInput.addEventListener('change', (e) => {

            // console.log('tool_getToolOptionsUI');
            // console.log(toolOptions);
            // console.log(updateCallback);

            //toolOptionsはDOM作成、ハンドラ設定次のtoolOptionsになる
            //最新のOptionsは都度とりよせなければならない
            //要は他のDOMがOptionsを変更してても、
            //新しく触ったDOMに古いOptionsが残っているため
            //他のDOMの変更がキャンセルされてしまう。

            //ハンドラ内で都度新しいOptionsを呼び出すか
            //Optionsを変更した場合、直後に
            //ハンドラを再構築してそれらのOptionsを最新にする必要がある。

            //現行Optionsを変更した直後にハンドラを再構築もやってるが
            //後々ミスらんために両方やることとする。
            //多分こいつが一番やってることがわかりやすい
            const currentToolOptions = ToolManager.getInstance().getToolOptions(this);
            currentToolOptions.lineWidth = parseInt(e.target.value);
            updateCallback(currentToolOptions);

            //あとはupdateCallbackにオブジェクト直に渡す
            //これはspreatMergeを信用する方法
            // updateCallback({lineWidth : parseInt(e.target.value)});

            // toolOptionsを信頼するタイプ。options更新後にこのハンドラ含め
            // DOMを再構築しているなら問題なく通る。
            // toolOptions.lineWidth = parseInt(e.target.value);
            // updateCallback(toolOptions);
        });

        const segmentCountInput = document.createElement('input');
        segmentCountInput.type = 'number';
        segmentCountInput.min = '1';
        segmentCountInput.value = toolOptions.segmentCount||5;
        segmentCountInput.addEventListener('change', (e) => {

            const currentToolOptions = ToolManager.getInstance().getToolOptions(this);
            currentToolOptions.segmentCount = parseInt(e.target.value);
            updateCallback(currentToolOptions);

            // toolOptions.segmentCount = parseInt(e.target.value);
            // updateCallback(toolOptions);
        });

        container.appendChild(document.createTextNode('Edge Type: '));
        container.appendChild(methodSelect);
        container.appendChild(document.createElement('br'));
        container.appendChild(document.createTextNode('Fill: '));
        container.appendChild(fillCheckbox);
        container.appendChild(document.createElement('br'));
        container.appendChild(document.createTextNode('Fill Color: '));
        container.appendChild(fillColorInput);
        container.appendChild(document.createElement('br'));
        container.appendChild(document.createTextNode('Line Width: '));
        container.appendChild(lineWidthInput);

        container.appendChild(document.createTextNode('Segment Count: '));
        container.appendChild(segmentCountInput);

        

        // できてない
        // if (['quadraticCurve', 'bezierCurve'].includes(toolOptions.type)) {
        //     const segmentCountInput = document.createElement('input');
        //     segmentCountInput.type = 'number';
        //     segmentCountInput.min = '2';
        //     segmentCountInput.value = toolOptions.segmentCount;
        //     segmentCountInput.addEventListener('change', (e) => {
        //         toolOptions.segmentCount = parseInt(e.target.value);
        //         updateCallback(toolOptions);
        //     });

        //     container.appendChild(document.createElement('br'));
        //     container.appendChild(document.createTextNode('Segment Count: '));
        //     container.appendChild(segmentCountInput);
        // }
    }    
}

export class GridEdgePenTool extends GridEdgeTool {
    constructor(name = 'gridEdgePen', color = new Color(0, 0, 0)) {
        super(name, color);
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick'];
        this.points = [];

        this.addFunction('startEdgePen', this.startEdgePen.bind(this), 'Start drawing edge with pen');
        this.addFunction('continueEdgePen', this.continueEdgePen.bind(this), 'Continue drawing edge with pen');
        this.addFunction('endEdgePen', this.endEdgePen.bind(this), 'End drawing edge with pen');
    }

    init() {
        super.init();
        const defaultOptions = {
            edgeMethod: GridDrawMethod.drawEdgeLine,
            lineColor: this.currentColor,
            lineWidth: 1,
            smoothing: 0,
            fill: false,
            fillColor: new Color(255, 255, 255),
            curveType: 'line',
            controlPoints: []
        };
        this.setActionMethod('LeftDown', 'startEdgePen', defaultOptions);
        this.setActionMethod('LeftDrag', 'continueEdgePen', defaultOptions);
        this.setActionMethod('LeftUp', 'endEdgePen', defaultOptions);
        this.setActionMethod('RightClick', 'pickColor');
    }

    startEdgePen(e, layerHolder, cell, functionOptions) {
        this.isDrawing = true;
        this.points = [cell];
        this.drawTempEdge(layerHolder, functionOptions);
    }

    continueEdgePen(e, layerHolder, cell, functionOptions) {
        if (this.isDrawing) {
            this.points.push(cell);
            this.drawTempEdge(layerHolder, functionOptions);
        }
    }

    endEdgePen(e, layerHolder, cell, functionOptions) {
        if (this.isDrawing) {
            this.points.push(cell);
            this.drawFinalEdge(layerHolder, functionOptions);
            this.isDrawing = false;
            this.points = [];
        }
    }
}

//2点
export class GridEdgeTwoPointTool extends GridEdgeTool {
    constructor(name = 'gridEdgeTwoPoint', color = new Color(0, 0, 0)) {
        super(name, color);
        this.actionTypes = ['LeftDown', 'LeftUp', 'RightClick'];
        this.firstPoint = null;

        this.addFunction('setFirstPoint', this.setFirstPoint.bind(this), 'Set first point');
        this.addFunction('setSecondPoint', this.setSecondPoint.bind(this), 'Set second point and draw edge');
    }

    init() {
        super.init();
        const defaultOptions = {
            edgeMethod: GridDrawMethod.drawEdgeLine,
            lineColor: this.currentColor,
            lineWidth: 1,
            fill: false,
            fillColor: new Color(255, 255, 255)
        };
        this.setActionMethod('LeftDown', 'setFirstPoint', defaultOptions);
        this.setActionMethod('LeftUp', 'setSecondPoint', defaultOptions);
        this.setActionMethod('RightClick', 'pickColor');
    }

    setFirstPoint(e, layerHolder, cell, functionOptions) {
        this.firstPoint = cell;
        this.drawTempEdge(layerHolder, functionOptions);
    }

    setSecondPoint(e, layerHolder, cell, functionOptions) {
        if (this.firstPoint) {
            this.drawFinalEdge(layerHolder, { ...functionOptions, points: [this.firstPoint, cell] });
            this.firstPoint = null;
        }
    }
}
//3点
export class GridEdgeThreePointTool extends GridEdgeTool {
    constructor(name = 'gridEdgeThreePoint', color = new Color(0, 0, 0)) {
        super(name, color);
        this.actionTypes = ['LeftDown', 'RightClick'];
        this.points = [];
    
        this.addFunction('addPoint', this.addPoint.bind(this), 'Add point');
        this.addFunction('finishEdge', this.finishEdge.bind(this), 'Finish drawing edge');
    }
    
    init() {
        super.init();
        const defaultOptions = {
            edgeMethod: GridDrawMethod.drawEdgeQuadraticCurve,
            lineColor: this.currentColor,
            lineWidth: 1,
            fill: false,
            fillColor: new Color(255, 255, 255)
        };
        this.setActionMethod('LeftDown', 'addPoint', defaultOptions);
        this.setActionMethod('RightClick', 'finishEdge', defaultOptions);
    }
    
    addPoint(e, layerHolder, cell, functionOptions) {
        this.points.push(cell);
        if (this.points.length === 3) {
            this.drawFinalEdge(layerHolder, functionOptions);
            this.points = [];
        } else {
            this.drawTempEdge(layerHolder, functionOptions);
        }
    }
    
    finishEdge(e, layerHolder, cell, functionOptions) {
        if (this.points.length > 0) {
            this.drawFinalEdge(layerHolder, functionOptions);
            this.points = [];
        }
    }
}
//4点
export class GridEdgeFourPointTool extends GridEdgeTool {
    constructor(name = 'gridEdgeFourPoint', color = new Color(0, 0, 0)) {
        super(name, color);
        this.actionTypes = ['LeftDown', 'RightClick'];
        this.points = [];
    
        this.addFunction('addPoint', this.addPoint.bind(this), 'Add point');
        this.addFunction('finishEdge', this.finishEdge.bind(this), 'Finish drawing edge');
    }
    
    init() {
        super.init();
        const defaultOptions = {
            edgeMethod: GridDrawMethod.drawEdgeBezierCurve,
            lineColor: this.currentColor,
            lineWidth: 1,
            fill: false,
            fillColor: new Color(255, 255, 255)
        };
        this.setActionMethod('LeftDown', 'addPoint', defaultOptions);
        this.setActionMethod('RightClick', 'finishEdge', defaultOptions);
    }
    
    addPoint(e, layerHolder, cell, functionOptions) {
        this.points.push(cell);
        if (this.points.length === 4) {
            this.drawFinalEdge(layerHolder, functionOptions);
            this.points = [];
        } else {
            this.drawTempEdge(layerHolder, functionOptions);
        }
    }
    
    finishEdge(e, layerHolder, cell, functionOptions) {
        if (this.points.length > 0) {
            this.drawFinalEdge(layerHolder, functionOptions);
            this.points = [];
        }
    }
}
//N点
export class GridEdgeNPointTool extends GridEdgeTool {
    constructor(name = 'gridEdgeNPoint', color = new Color(0, 0, 0)) {
        super(name, color);
        this.actionTypes = ['LeftDown', 'RightClick'];
        this.points = [];

        this.addFunction('addPoint', this.addPoint.bind(this), 'Add point to edge');
        this.addFunction('finishEdge', this.finishEdge.bind(this), 'Finish drawing edge');
    }

    init() {
        super.init();
        const defaultOptions = {
            edgeMethod: GridDrawMethod.drawEdgeLine,
            lineColor: this.currentColor,
            lineWidth: 1,
            closePath: false,
            fill: false,
            fillColor: new Color(255, 255, 255)
        };
        this.setActionMethod('LeftDown', 'addPoint', defaultOptions);
        this.setActionMethod('RightClick', 'finishEdge', defaultOptions);
    }

    addPoint(e, layerHolder, cell, functionOptions) {
        this.points.push(cell);
        this.drawTempEdge(layerHolder, functionOptions);
    }

    finishEdge(e, layerHolder, cell, functionOptions) {
        if (this.points.length > 1) {
            this.drawFinalEdge(layerHolder, functionOptions);
            this.points = [];
        }
    }
}





//#region Color

// // ポイントツール
// export class GridPointTool extends BaseColorTool {
//     constructor(name = 'gridPoint', color = new Color(0, 0, 0)) {
//         super(name, color);        
//         this.actionTypes = ['LeftClick', 'RightClick'];            

//         this.addFunction('drawPoint', this.drawPoint.bind(this), 'Draw a single point');
//     }

//     //Tool交換時setCurrentTool時に動く
//     // init(){
//     //     super.init();
//     //     //操作と関数の接続
//     //     //コンストラクタでやるとnew ToolManagerでループする
//     //     this.setActionMethod('LeftClick', 'putCurrentColor');
//     //     this.setActionMethod('RightClick', 'pickColor');
//     // }

//     init(){
//         super.init();
//         this.setActionMethod('LeftClick', 'drawPoint', {
//             drawMethod: GridDrawMethod.drawSquareCell,
//             drawBorder: false,
//             lineColor: 'black'
//         });
//         this.setActionMethod('RightClick', 'pickColor');
//     }

//     drawPoint(e, layerHolder, cellCoordinate, options) {
//         if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;
//         const currentLayer = layerHolder.getCurrentLayer();

//         console.log('drawPoint');

//         if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {
//             currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, this.currentColor, options);
//             layerHolder.draw();
//         }
//     }

//     getOptionUI(methodName) {
//         if (methodName === 'drawPoint') {
//             return (container, options, updateOptions) => {
//                 container.innerHTML = '';

//                 // Draw method selector
//                 const drawMethodSelect = document.createElement('select');
//                 drawMethodSelect.innerHTML = `
//                     <option value="drawSquareCell" ${options.drawMethod === GridDrawMethod.drawSquareCell ? 'selected' : ''}>Square</option>
//                     <option value="drawCircularCell" ${options.drawMethod === GridDrawMethod.drawCircularCell ? 'selected' : ''}>Circle</option>
//                     <option value="drawDiamondCell" ${options.drawMethod === GridDrawMethod.drawDiamondCell ? 'selected' : ''}>Diamond</option>
//                     <option value="drawStarCell" ${options.drawMethod === GridDrawMethod.drawStarCell ? 'selected' : ''}>Star</option>

//                     <option value="drawHexagonCell" ${options.drawMethod === GridDrawMethod.drawHexagonCell ? 'selected' : ''}>Hexagon</option>
//                     <option value="drawDotCell" ${options.drawMethod === GridDrawMethod.drawDotCell ? 'selected' : ''}>Dot</option>                    
//                 `;
//                 drawMethodSelect.addEventListener('change', (e) => {
//                     updateOptions({ drawMethod: GridDrawMethod[e.target.value] });
//                 });

//                 // Draw border checkbox
//                 const drawBorderCheck = document.createElement('input');
//                 drawBorderCheck.type = 'checkbox';
//                 drawBorderCheck.checked = options.drawBorder;
//                 drawBorderCheck.addEventListener('change', (e) => {
//                     updateOptions({ drawBorder: e.target.checked });
//                 });

//                 // Line color input
//                 const lineColorInput = document.createElement('input');
//                 lineColorInput.type = 'color';
//                 lineColorInput.value = options.lineColor || '#000000';
//                 lineColorInput.addEventListener('change', (e) => {
//                     updateOptions({ lineColor: e.target.value });
//                 });

//                 // Labels
//                 const drawMethodLabel = document.createElement('label');
//                 drawMethodLabel.textContent = 'Draw Method:';
//                 const drawBorderLabel = document.createElement('label');
//                 drawBorderLabel.textContent = 'Draw Border:';
//                 const lineColorLabel = document.createElement('label');
//                 lineColorLabel.textContent = 'Border Color:';

//                 // Append all elements
//                 container.appendChild(drawMethodLabel);
//                 container.appendChild(drawMethodSelect);
//                 container.appendChild(drawBorderLabel);
//                 container.appendChild(drawBorderCheck);
//                 container.appendChild(lineColorLabel);
//                 container.appendChild(lineColorInput);
//             };
//         }
//         return null;
//     }
// }

// // ペンツール
// export class GridPenTool extends BaseColorTool {
//     constructor(name = 'gridPen', color = new Color(0, 0, 0)) {
//         super(name, color);
//         this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick'];    

//         this.isDrawing = false;
//         this.lastCell = null;

//         //functions[]への登録
//         this.addFunction('penStart', this.penStart.bind(this), 'pen start');
//         this.addFunction('penDraw', this.penDraw.bind(this), 'pen draw');
//         this.addFunction('penEnd', this.penEnd.bind(this), 'pen end');
//     }

//     //Tool交換時setCurrentTool時に動く
//     init(){
//         super.init();
//         //操作と関数の接続
//         //コンストラクタでやるとnew ToolManagerでループする
//         this.setActionMethod('LeftDown', 'penStart');
//         this.setActionMethod('LeftDrag', 'penDraw');
//         this.setActionMethod('LeftUp', 'penEnd');
//         this.setActionMethod('RightClick', 'pickColor');
//     }   

//     penStart(e, layerHolder, cell, options) {     
//         //currentBoardの切り替えは
//         //createBoardWithWindowにてハンドラを設定している
//         if(!(layerHolder instanceof Board)){
//             console.log('penStart : layerBoard is not Board');
//             console.log(layerHolder);
//         }
//         if(!layerHolder.sourceType){
//             console.log(layerHolder);
//             return;
//         }
//         if(!layerHolder.sourceType==='layer'){return;}            

//         const currentLayer = layerHolder.getCurrentLayer();
//         if(currentLayer instanceof PixelDataLayer){
//             currentLayer.setColorAtIndex(cell.row, cell.col, this.getCurrentColor());       
//             this.isDrawing = true;//InputManagerがDrag判定をやってるのでいらん
//             this.lastCell = cell; 
//             layerHolder.draw();
//         }else if(currentLayer instanceof RasterCanvasLayer){
//             this.isDrawing = true;//InputManagerがDrag判定をやってるのでいらん
//             this.lastCell = cell; 
//             layerHolder.draw();
//         }
//     }

//     penDraw(e, layerHolder, cell, options) {

//         console.log('PenTool');


//         if(!(layerHolder instanceof Board)){
//             console.log('penDraw : layerBoard is not Board');
//             console.log(layerHolder);
//         }
//         if(!layerHolder.sourceType)
//         {
//             console.log(layerHolder.sourceType);
//             return;
//         }
//         if(!layerHolder.sourceType==='layer'){
//             console.log(layerHolder.sourceType);
//             return;
//         }            

//         const currentLayer = layerHolder.getCurrentLayer();
//         if(currentLayer instanceof PixelDataLayer) {            
//             if (this.isDrawing && this.lastCell && this.lastCell.row && this.lastCell.col) {
//                 if (cell.row !== this.lastCell.row || cell.col !== this.lastCell.col) {
//                     this.drawGridLine(currentLayer, this.lastCell, cell);
//                     this.lastCell = cell;    
//                     layerHolder.draw();          
//                 }
//             }
//         }
//         if(currentLayer instanceof RasterCanvasLayer) {

//             console.log('PenTool:RasterCanvasLayer');

//             currentLayer.ctx.strokeStyle = `rgba(${this.currentColor.r}, ${this.currentColor.g}, ${this.currentColor.b}, ${this.currentColor.a})`;
//             //currentLayer.ctx.lineWidth = 2;             
//             currentLayer.ctx.beginPath(); // 新しいパスを開始
//             currentLayer.ctx.moveTo(this.lastCell.x, this.lastCell.y); // ペンを (30, 50) へ移動
//             currentLayer.ctx.lineTo(cell.x, cell.y); // 直線を (150, 100) へ描く
//             currentLayer.ctx.stroke(); // パスを描画            
//             this.lastCell = cell;        
//             layerHolder.draw();
//         }
//     }

//     //ブレセンハム使う時点でグリッド確定
//     //ラスターならctx.drawLine()
//     drawGridLine(currentLayer, startCell, endCell) {        
//         const dx = Math.abs(endCell.col - startCell.col);
//         const dy = Math.abs(endCell.row - startCell.row);
//         const sx = startCell.col < endCell.col ? 1 : -1;
//         const sy = startCell.row < endCell.row ? 1 : -1;
//         let err = dx - dy;

//         let currentCell = {...startCell};

//         while (true) {
//             currentLayer.setColorAtIndex(currentCell.row, currentCell.col, this.currentColor);            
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

//     penEnd(e, layerHolder, cell, options) {        
//         this.isDrawing = false;
//         this.lastCell = null;
//         layerHolder.draw();
//     }
// }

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

    thickTheLine(e, layerHolder, cell, functionOptions) {
        this.thickness += functionOptions.increment;
        this.assignFunctionOptions('widePenStart', { thickness: this.thickness });
        this.assignFunctionOptions('widePenDraw', { thickness: this.thickness });
    }

    thinTheLine(e, layerHolder, cell, functionOptions) {
        this.thickness = Math.max(1, this.thickness - functionOptions.increment);
        this.assignFunctionOptions('widePenStart', { thickness: this.thickness });
        this.assignFunctionOptions('widePenDraw', { thickness: this.thickness });
    }

    widePenStart(e, layerHolder, cell, functionOptions) {
        if (!(layerHolder instanceof Board)) {
            console.log('penStart : layerHolder is not Board');
            return;
        }
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;

        this.thickness = functionOptions.thickness;

        const currentLayer = layerHolder.getCurrentLayer();
        if (currentLayer instanceof PixelDataLayer) {
            this.drawThickPoint(currentLayer, cell.row, cell.col);
            this.isDrawing = true;
            this.lastCell = cell;
            layerHolder.draw();
        } else if (currentLayer instanceof RasterCanvasLayer) {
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

    widePenDraw(e, layerHolder, cell, functionOptions) {
        if (!(layerHolder instanceof Board)) return;
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;

        this.thickness = functionOptions.thickness;
        const currentLayer = layerHolder.getCurrentLayer();
        if (currentLayer instanceof PixelDataLayer) {
            if (this.isDrawing && this.lastCell && this.lastCell.row && this.lastCell.col) {
                if (cell.row !== this.lastCell.row || cell.col !== this.lastCell.col) {
                    this.drawThickGridLine(currentLayer, this.lastCell, cell);
                    this.lastCell = cell;
                    layerHolder.draw();
                }
            }
        } else if (currentLayer instanceof RasterCanvasLayer) {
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

    widePenEnd(e, layerHolder, cell, functionOptions) {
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

        let currentCell = { ...startCell };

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
                if (x * x + y * y <= radius * radius) {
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

        this.prevColor = new Color(0, 0, 0);
    }

    init() {
        //initすると基本的に前のツールの色を引き継いでしまう。
        super.init();

        this.prevColor = this.currentColor;
        this.currentColor = new Color(255, 255, 255, 0)
        //this.subColor = prevTool.subColor;                
    }

    finalize() {
        this.currentColor = this.prevColor;
    }
}//EraserTool

// 2点クリック
// 線ツール
export class GridLineTool extends BaseColorTool {
    constructor() {
        super('gridLine');
        this.startCell = null;
        this.subColor = new Color(125, 125, 125);
        this.actionTypes = ['LeftDown', 'Move', 'RightClick'];

        this.addFunction('lineStart', this.lineStart.bind(this), 'Line start');
        this.addFunction('lineMove', this.lineMove.bind(this), 'process line');
    }

    init() {
        super.init();
        //initでsubColor継承される
        this.subColor = new Color(125, 125, 125);

        this.startCell = null;
        this.setActionMethod('LeftDown', 'lineStart', { lineStyle: 'solid', dashLength: 2 });
        this.setActionMethod('Move', 'lineMove', { lineStyle: 'solid', dashLength: 2 });
        this.setActionMethod('RightClick', 'pickColor');
    }

    lineStart(e, layerHolder, cell, functionOptions) {
        const currentLayer = layerHolder.getCurrentLayer();
        const surfaceLayer = layerHolder.getSurfaceLayer();

        if (!(currentLayer instanceof PixelDataLayer)) { return; }

        if (!this.startCell) {
            this.startCell = cell;

            //layerHolder.setSurfaceAtIndex(cell.row, cell.col, this.subColor);

            surfaceLayer.drawCell(cell.row, cell.col, this.currentColor);

            layerHolder.draw();
        } else {
            layerHolder.clearSurface();
            this.drawGridLine(currentLayer, this.startCell, cell, functionOptions);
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
        let currentCell = { ...startCell };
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
        let currentCell = { ...startCell };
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

    lineMove(e, layerHolder, cell, functionOptions) {
        if (this.startCell) {
            layerHolder.clearSurface();
            this.drawSurfaceLine(layerHolder, this.startCell, cell, this.subColor, functionOptions);

            // console.log('lineMove');
            // console.log(layerHolder);

            layerHolder.draw();
        }
    }

    getFunctionOptionsUI(methodName) {
        if (methodName === 'lineStart' || methodName === 'lineMove') {

            //functionOptions:現在のoption
            //optionUpdateCallback:optionを更新するための関数
            //optionUpdateCallback(newOption)のように使用される            
            return (optionsContainer, functionOptions, optionUpdateCallback) => {
                optionsContainer.innerHTML = '';

                // 線のスタイル選択
                const styleSelect = document.createElement('select');
                styleSelect.innerHTML = `
                    <option value="solid" ${functionOptions.lineStyle === 'solid' ? 'selected' : ''}>Solid</option>
                    <option value="dashed" ${functionOptions.lineStyle === 'dashed' ? 'selected' : ''}>Dashed</option>
                `;
                styleSelect.addEventListener('change', (e) => {
                    optionUpdateCallback({ lineStyle: e.target.value });
                });

                // 破線の長さ入力
                const dashLengthInput = document.createElement('input');
                dashLengthInput.type = 'number';
                dashLengthInput.value = functionOptions.dashLength;
                dashLengthInput.addEventListener('change', (e) => {
                    optionUpdateCallback({ dashLength: parseInt(e.target.value) });
                });

                const styleLabel = document.createElement('label');
                styleLabel.textContent = 'Line Style:';

                const dashLabel = document.createElement('label');
                dashLabel.textContent = 'Dash Length:';

                optionsContainer.appendChild(styleLabel);
                optionsContainer.appendChild(styleSelect);
                optionsContainer.appendChild(dashLabel);
                optionsContainer.appendChild(dashLengthInput);
            };
        }
        return null;
    }

}

// 塗りつぶしツール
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

    fill(e, layerHolder, cell, functionOptions) {
        const toolManager = ToolManager.getInstance();
        const row = cell.row;
        const col = cell.col;
        const targetColor = layerHolder.getColorAtIndex(row, col);
        const newColor = toolManager.getCurrentColor();

        const currentLayer = layerHolder.getCurrentLayer();

        if (this.colorEquals(targetColor, newColor, functionOptions)) return;

        const stack = [[row, col]];
        const visited = new Set();
        let filledArea = 0;

        while (stack.length > 0 && filledArea < functionOptions.maxArea) {
            const [r, c] = stack.pop();
            const key = `${r},${c}`;

            if (r < 0 || r >= layerHolder.rowCount || c < 0 || c >= layerHolder.colCount || visited.has(key)) continue;

            visited.add(key);

            const currentColor = layerHolder.getColorAtIndex(r, c);
            if (!this.colorEquals(currentColor, targetColor, functionOptions)) continue;

            const fillColor = this.getFillColor(newColor, functionOptions, r, c);
            currentLayer.setColorAtIndex(r, c, fillColor);
            filledArea++;

            if (functionOptions.fillMethod === '4-way' || functionOptions.fillMethod === '8-way') {
                stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
                if (functionOptions.fillMethod === '8-way') {
                    stack.push([r - 1, c - 1], [r - 1, c + 1], [r + 1, c - 1], [r + 1, c + 1]);
                }
            } else if (functionOptions.fillMethod === 'global' && functionOptions.contiguous === false) {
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
            return Math.sqrt(dr * dr + dg * dg + db * db + (options.respectAlpha ? da * da : 0)) <= options.tolerance;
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

    getFunctionOptionsUI(methodName) {
        if (methodName === 'fill') {

            //functionOptions:現在のoption
            //optionUpdateCallback:optionを更新するための関数
            //optionUpdateCallback(newOption)のように使用される              
            return (optionsContainer, functionOptions, optionUpdateCallback) => {
                optionsContainer.innerHTML = `
                    <label>Fill Method:
                        <select id="fillMethod">
                            <option value="4-way" ${functionOptions.fillMethod === '4-way' ? 'selected' : ''}>4-way</option>
                            <option value="8-way" ${functionOptions.fillMethod === '8-way' ? 'selected' : ''}>8-way</option>
                            <option value="global" ${functionOptions.fillMethod === 'global' ? 'selected' : ''}>Global</option>
                        </select>
                    </label>
                    <label>Color Match:
                        <select id="colorMatchType">
                            <option value="exact" ${functionOptions.colorMatchType === 'exact' ? 'selected' : ''}>Exact</option>
                            <option value="similar" ${functionOptions.colorMatchType === 'similar' ? 'selected' : ''}>Similar</option>
                        </select>
                    </label>
                    <label>Tolerance:
                        <input type="number" id="tolerance" value="${functionOptions.tolerance}" min="0" max="255">
                    </label>
                    <label>Contiguous:
                        <input type="checkbox" id="contiguous" ${functionOptions.contiguous ? 'checked' : ''}>
                    </label>
                    <label>Respect Alpha:
                        <input type="checkbox" id="respectAlpha" ${functionOptions.respectAlpha ? 'checked' : ''}>
                    </label>
                    <label>Fill Opacity:
                        <input type="number" id="fillOpacity" value="${functionOptions.fillOpacity}" min="0" max="1" step="0.1">
                    </label>
                    <label>Max Area:
                        <input type="number" id="maxArea" value="${functionOptions.maxArea === Infinity ? '' : functionOptions.maxArea}" min="1">
                    </label>
                `;

                const updateOption = (key, value) => {
                    optionUpdateCallback({ [key]: value });
                };

                optionsContainer.querySelector('#fillMethod').addEventListener('change', (e) => updateOption('fillMethod', e.target.value));
                optionsContainer.querySelector('#colorMatchType').addEventListener('change', (e) => updateOption('colorMatchType', e.target.value));
                optionsContainer.querySelector('#tolerance').addEventListener('input', (e) => updateOption('tolerance', Number(e.target.value)));
                optionsContainer.querySelector('#contiguous').addEventListener('change', (e) => updateOption('contiguous', e.target.checked));
                optionsContainer.querySelector('#respectAlpha').addEventListener('change', (e) => updateOption('respectAlpha', e.target.checked));
                optionsContainer.querySelector('#fillOpacity').addEventListener('input', (e) => updateOption('fillOpacity', Number(e.target.value)));
                optionsContainer.querySelector('#maxArea').addEventListener('input', (e) => updateOption('maxArea', e.target.value === '' ? Infinity : Number(e.target.value)));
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







// DrawingTools.js

// import { BaseTool } from './tool.js';
// import { Color } from './color.js';
// import { SelectionManager } from './manager/selectionManager.js';

//#region Raster Tools



// Common base tool for raster operations
export class RasterBaseTool extends BaseColorTool {
    constructor(name) {
        super(name);
        this.prevPoint = null;
        this.currentColor = new Color(0, 0, 0, 255);
        this.brushSize = 10;
        this.opacity = 1;
    }
}

export class RasterPenTool extends BaseColorTool {
    constructor(name = 'rasterPen') {
        super(name);
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];
        
        this.currentColor = new Color(0, 0, 0, 255);
        this.prevPoint = null;
        this.isDrawing = false;

        this.addFunction('startDrawing', this.startDrawing.bind(this), 'Start drawing');
        this.addFunction('continueDrawing', this.continueDrawing.bind(this), 'Continue drawing');
        this.addFunction('endDrawing', this.endDrawing.bind(this), 'End drawing');
    }

    init() {
        super.init();
        this.setActionMethod('LeftDown', 'startDrawing');
        this.setActionMethod('LeftDrag', 'continueDrawing');
        this.setActionMethod('LeftUp', 'endDrawing');
    }

    startDrawing(e, layerHolder, coordinate, options) {
        if (!(layerHolder.getCurrentLayer() instanceof RasterCanvasLayer)) return;
        
        this.isDrawing = true;
        this.prevPoint = coordinate;
        
        const layer = layerHolder.getCurrentLayer();
        const ctx = layer.ctx;
        
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${this.currentColor.r}, ${this.currentColor.g}, ${this.currentColor.b}, ${this.currentColor.a / 255})`;
        ctx.lineWidth = 1;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.moveTo(coordinate.x, coordinate.y);
        ctx.lineTo(coordinate.x, coordinate.y);
        ctx.stroke();
        
        layerHolder.draw();
    }

    continueDrawing(e, layerHolder, coordinate, options) {
        if (!this.isDrawing || !this.prevPoint) return;
        if (!(layerHolder.getCurrentLayer() instanceof RasterCanvasLayer)) return;

        const layer = layerHolder.getCurrentLayer();
        const ctx = layer.ctx;

        ctx.beginPath();
        ctx.strokeStyle = `rgba(${this.currentColor.r}, ${this.currentColor.g}, ${this.currentColor.b}, ${this.currentColor.a / 255})`;
        ctx.lineWidth = 1;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.moveTo(this.prevPoint.x, this.prevPoint.y);
        ctx.lineTo(coordinate.x, coordinate.y);
        ctx.stroke();

        this.prevPoint = coordinate;
        layerHolder.draw();
    }

    endDrawing(e, layerHolder, coordinate, options) {
        this.isDrawing = false;
        this.prevPoint = null;
    }
}


//this.actionTypes
//this.addFunction
//this.setActionMethod

// Raster brush tool with pressure sensitivity and brush styles
export class RasterBrushTool extends RasterBaseTool {
    constructor(name) {
        super(name || 'rasterBrush');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];
        this.brushStyle = 'round'; // round, square, textured
        this.pressureSensitive = true;

        this.addFunction('startStroke', this.startStroke.bind(this), 'Start Stroke');
        this.addFunction('continueStroke', this.continueStroke.bind(this), 'Continue Stroke');
        this.addFunction('endStroke', this.endStroke.bind(this), 'End Stroke');        
    }

    init() {
        super.init();
        this.setActionMethod('LeftDown', 'startStroke', {
            brushStyle: this.brushStyle,
            size: this.brushSize,
            opacity: this.opacity,
            pressureSensitive: this.pressureSensitive
        });
        this.setActionMethod('LeftDrag', 'continueStroke');
        this.setActionMethod('LeftUp', 'endStroke');
    }

    startStroke(e, layerHolder, coordinate, options) {
        if (!(layerHolder.getCurrentLayer() instanceof RasterCanvasLayer)) return;
        
        console.log('startStroke');

        const layer = layerHolder.getCurrentLayer();
        this.prevPoint = coordinate;
        
        this.drawBrushStroke(layer, coordinate, coordinate, options);
        layerHolder.draw();
    }

    continueStroke(e, layerHolder, coordinate, options) {
        if (!this.prevPoint || !(layerHolder.getCurrentLayer() instanceof RasterCanvasLayer)) return;
        
        console.log('continueStroke');

        const layer = layerHolder.getCurrentLayer();
        this.drawBrushStroke(layer, this.prevPoint, coordinate, options);
        this.prevPoint = coordinate;
        layerHolder.draw();
    }

    drawBrushStroke(layer, start, end, options) {
        const ctx = layer.ctx;
        ctx.beginPath();
        ctx.lineCap = options.brushStyle;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = `rgba(${this.currentColor.r}, ${this.currentColor.g}, ${this.currentColor.b}, ${this.opacity})`;
        ctx.lineWidth = options.pressureSensitive ? this.brushSize * (end.pressure || 1) : this.brushSize;
        
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
    }

    endStroke() {
        this.prevPoint = null;
    }
}

// Raster eraser tool with variable hardness
export class RasterEraserTool extends RasterBrushTool {
    constructor() {
        super('rasterEraser');
        //this.name = 'rasterEraser';
        this.hardness = 0.5; // 0 = soft, 1 = hard
    }

    drawBrushStroke(layer, start, end, options) {
        const ctx = layer.ctx;
        ctx.globalCompositeOperation = 'destination-out';
        super.drawBrushStroke(layer, start, end, {
            ...options,
            opacity: this.hardness
        });
        ctx.globalCompositeOperation = 'source-over';
    }
}




export class TextureBrushTool extends RasterBrushTool {
    constructor() {
        super('textureBrush');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];

        // 内蔵テクスチャの生成
        this.builtInTextures = {
            'soft-round': BrushTextureGenerator.createCircleTexture(64, 0.2),
            'hard-round': BrushTextureGenerator.createCircleTexture(64, 0.8),
            'square': BrushTextureGenerator.createSquareTexture(64, 0.5),
            'dots': BrushTextureGenerator.createDotTexture(64, 2, 4),
            'cross': BrushTextureGenerator.createCrossTexture(64, 2),
            'noise': BrushTextureGenerator.createNoiseTexture(64, 0.3)
        };

        // 現在のテクスチャ
        this.texture = this.builtInTextures['soft-round'];
        this.textureSpacing = 0.1; // テクスチャの配置間隔（ストロークの長さに対する比率）
        this.textureRotation = 0; // テクスチャの回転角度
        this.textureScale = 1.0; // テクスチャのスケール
        this.randomizeRotation = false; // テクスチャの回転をランダム化するかどうか
        
        this.addFunction('startTexturedStroke', this.startTexturedStroke.bind(this), 'Start Textured Stroke');
        this.addFunction('continueTexturedStroke', this.continueTexturedStroke.bind(this), 'Continue Textured Stroke');
        this.addFunction('endTexturedStroke', this.endTexturedStroke.bind(this), 'End Textured Stroke');
    }

    init() {
        super.init();
        this.setActionMethod('LeftDown', 'startTexturedStroke', {
            spacing: this.textureSpacing,
            rotation: this.textureRotation,
            scale: this.textureScale,
            randomize: this.randomizeRotation
        });
        this.setActionMethod('LeftDrag', 'continueTexturedStroke', {
            spacing: this.textureSpacing,
            rotation: this.textureRotation,
            scale: this.textureScale,
            randomize: this.randomizeRotation
        });
        this.setActionMethod('LeftUp', 'endTexturedStroke');
    }

    // テクスチャのロード
    setTexture(imageUrl) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                this.texture = img;
                resolve(img);
            };
            img.onerror = reject;
            img.src = imageUrl;
        });
    }

    startTexturedStroke(e, layerHolder, coordinate, options) {
        if (!this.texture || !(layerHolder.getCurrentLayer() instanceof RasterCanvasLayer)) return;
        


        this.isDrawing = true;
        this.prevPoint = coordinate;

        const layer = layerHolder.getCurrentLayer();
        this.drawTexturedStroke(layer, coordinate, coordinate, options);

        layerHolder.draw();
    }

    continueTexturedStroke(e, layerHolder, coordinate, options) {
        if (!this.isDrawing || !this.prevPoint) return;
        
        const layer = layerHolder.getCurrentLayer();
        this.drawTexturedStroke(layer, this.prevPoint, coordinate, options);
        this.prevPoint = coordinate;

        layerHolder.draw();

        //console.log('continueTexturedStroke', layerHolder);
    }

    drawTexturedStroke(layer, start, end, options) {

        // console.log('start : ', start);
        // console.log('end : ', end);
        
        // console.log('layer : ', layer);        
        // console.log('layer.ctx : ', layer.ctx);
        // console.log('drawTexturedStroke', this.texture);
        // if (this.texture instanceof HTMLCanvasElement) {
        //     const ctx = this.texture.getContext('2d');
        //     const imageData = ctx.getImageData(0, 0, this.texture.width, this.texture.height);
            
        //     // サンプルとして中央のピクセルの色を確認
        //     const centerX = Math.floor(this.texture.width / 2);
        //     const centerY = Math.floor(this.texture.height / 2);
        //     const centerIndex = (centerY * this.texture.width + centerX) * 4;
            
        //     console.log('Texture color at center:', {
        //         r: imageData.data[centerIndex],
        //         g: imageData.data[centerIndex + 1],
        //         b: imageData.data[centerIndex + 2],
        //         a: imageData.data[centerIndex + 3]
        //     });
        // }


        const ctx = layer.ctx;
        const distance = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2));
        const angle = Math.atan2(end.y - start.y, end.x - start.x);
        
        // テクスチャの配置間隔を計算
        const spacing = distance * options.spacing;
        const count = Math.floor(distance / spacing);


        // console.log('Stroke params:', {
        //     distance,
        //     spacing,
        //     count,
        //     start,
        //     end,
        //     options
        // });        
        
        for (let i = 0; i <= count; i++) {
            const t = i / count;
            const x = start.x + (end.x - start.x) * t;
            const y = start.y + (end.y - start.y) * t;
            
            ctx.save();
            ctx.translate(x, y);
            
            // テクスチャの回転を設定
            let rotation = options.rotation;
            if (options.randomize) {
                rotation += Math.random() * Math.PI * 2;
            } else {
                rotation += angle;
            }
            ctx.rotate(rotation);
            
            // テクスチャのスケールと不透明度を設定
            const scale = options.scale * (this.pressureSensitive ? (end.pressure || 1) : 1);
            ctx.scale(scale, scale);
            
            // テクスチャを描画
            ctx.globalAlpha = this.opacity;
            ctx.globalCompositeOperation = 'source-over';
            
            const width = this.texture.width * scale;
            const height = this.texture.height * scale;
            ctx.drawImage(
                this.texture,
                -width / 2,
                -height / 2,
                width,
                height
            );
            
            ctx.restore();
        }
    }

    endTexturedStroke() {
        this.isDrawing = false;
        this.prevPoint = null;
    }

    // UI作成のオーバーライド
    getFunctionOptionsUI(methodName) {
        if (methodName === 'startTexturedStroke') {

            //functionOptions:現在のoption
            //optionUpdateCallback:optionを更新するための関数
            //optionUpdateCallback(newOption)のように使用される              
            return (optionsContainer, functionOptions, optionUpdateCallback) => {
                optionsContainer.innerHTML = `
                    <div>
                        <label>Texture Spacing:
                            <input type="range" min="0.01" max="1" step="0.01" 
                                value="${functionOptions.spacing}" id="textureSpacing">
                        </label>
                    </div>
                    <div>
                        <label>Texture Scale:
                            <input type="range" min="0.1" max="5" step="0.1" 
                                value="${functionOptions.scale}" id="textureScale">
                        </label>
                    </div>
                    <div>
                        <label>Texture Rotation:
                            <input type="range" min="0" max="360" step="1" 
                                value="${functionOptions.rotation * 180 / Math.PI}" id="textureRotation">
                        </label>
                    </div>
                    <div>
                        <label>Randomize Rotation:
                            <input type="checkbox" ${functionOptions.randomize ? 'checked' : ''} 
                                id="randomizeRotation">
                        </label>
                    </div>
                `;

                // イベントリスナーの設定
                optionsContainer.querySelector('#textureSpacing').addEventListener('input', (e) => {
                    optionUpdateCallback({ spacing: parseFloat(e.target.value) });
                });
                
                optionsContainer.querySelector('#textureScale').addEventListener('input', (e) => {
                    optionUpdateCallback({ scale: parseFloat(e.target.value) });
                });
                
                optionsContainer.querySelector('#textureRotation').addEventListener('input', (e) => {
                    optionUpdateCallback({ rotation: parseFloat(e.target.value) * Math.PI / 180 });
                });
                
                optionsContainer.querySelector('#randomizeRotation').addEventListener('change', (e) => {
                    optionUpdateCallback({ randomize: e.target.checked });
                });
            };
        }
        return null;
    }

    getToolOptionsUI(container, options, updateCallback) {
        container.innerHTML = `
            <div class="textured-brush-controls">
                <div class="texture-selector">
                    <label>Texture Type:</label>
                    <select id="textureType">
                        <option value="soft-round">Soft Round</option>
                        <option value="hard-round">Hard Round</option>
                        <option value="square">Square</option>
                        <option value="dots">Dots</option>
                        <option value="cross">Cross</option>
                        <option value="noise">Noise</option>
                    </select>
                </div>

                <div class="brush-preview">
                    <canvas id="brushPreview" width="64" height="64"></canvas>
                </div>

                <div class="texture-controls">
                    <label>
                        Hardness:
                        <input type="range" id="hardness" min="0" max="1" step="0.1" value="0.5">
                    </label>

                    <label>
                        Size:
                        <input type="range" id="size" min="1" max="100" value="64">
                    </label>

                    <label>
                        Spacing:
                        <input type="range" id="spacing" min="0.1" max="2" step="0.1" value="${this.textureSpacing}">
                    </label>

                    <label>
                        <input type="checkbox" id="randomRotation" ${this.randomizeRotation ? 'checked' : ''}>
                        Random Rotation
                    </label>
                </div>
            </div>
        `;

        // プレビューの更新
        const updatePreview = () => {
            const preview = container.querySelector('#brushPreview');
            const ctx = preview.getContext('2d');
            ctx.clearRect(0, 0, preview.width, preview.height);
            ctx.drawImage(this.texture, 0, 0, preview.width, preview.height);
        };

        // テクスチャタイプの変更
        container.querySelector('#textureType').addEventListener('change', (e) => {
            const type = e.target.value;
            const hardness = parseFloat(container.querySelector('#hardness').value);
            const size = parseInt(container.querySelector('#size').value);

            switch(type) {
                case 'soft-round':
                case 'hard-round':
                    this.texture = BrushTextureGenerator.createCircleTexture(
                        size,
                        type === 'soft-round' ? 0.2 : 0.8
                    );
                    break;
                case 'square':
                    this.texture = BrushTextureGenerator.createSquareTexture(size, hardness);
                    break;
                case 'dots':
                    this.texture = BrushTextureGenerator.createDotTexture(size);
                    break;
                case 'cross':
                    this.texture = BrushTextureGenerator.createCrossTexture(size);
                    break;
                case 'noise':
                    this.texture = BrushTextureGenerator.createNoiseTexture(size);
                    break;
            }
            updatePreview();
            updateCallback({ texture: this.texture });
        });

        // 各種コントロールのイベントハンドラ
        container.querySelector('#hardness').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            const type = container.querySelector('#textureType').value;
            const size = parseInt(container.querySelector('#size').value);
            
            if (['soft-round', 'hard-round', 'square'].includes(type)) {
                this.texture = type === 'square' 
                    ? BrushTextureGenerator.createSquareTexture(size, value)
                    : BrushTextureGenerator.createCircleTexture(size, value);
                updatePreview();
                updateCallback({ texture: this.texture });
            }
        });

        container.querySelector('#spacing').addEventListener('input', (e) => {
            this.textureSpacing = parseFloat(e.target.value);
            updateCallback({ spacing: this.textureSpacing });
        });

        container.querySelector('#randomRotation').addEventListener('change', (e) => {
            this.randomizeRotation = e.target.checked;
            updateCallback({ randomizeRotation: this.randomizeRotation });
        });

        // 初期プレビューの表示
        updatePreview();
    }


}


class BrushTextureGenerator {
    static createCircleTexture(size = 64, hardness = 0.5, color = '#000000') {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        const center = size / 2;
        const radius = size / 2;
        const gradient = ctx.createRadialGradient(
            center, center, 0,
            center, center, radius
        );

        // ハードネスに基づいてグラデーションの中間点を調整
        const midPoint = Math.max(0, Math.min(1, 1 - hardness));
        gradient.addColorStop(0, color);
        gradient.addColorStop(midPoint, color);
        gradient.addColorStop(1, 'transparent');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(center, center, radius, 0, Math.PI * 2);
        ctx.fill();

        return canvas;
    }

    static createSquareTexture(size = 64, hardness = 0.5, color = '#000000') {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // 四角形の外側から内側へのグラデーション
        const gradient = ctx.createLinearGradient(0, 0, size, size);
        const midPoint = Math.max(0, Math.min(1, 1 - hardness));
        gradient.addColorStop(0, color);
        gradient.addColorStop(midPoint, color);
        gradient.addColorStop(1, 'transparent');

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);

        return canvas;
    }

    static createDotTexture(size = 64, dotSize = 2, spacing = 4, color = '#000000') {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = color;
        for (let y = 0; y < size; y += spacing) {
            for (let x = 0; x < size; x += spacing) {
                ctx.beginPath();
                ctx.arc(x, y, dotSize / 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        return canvas;
    }

    static createCrossTexture(size = 64, thickness = 2, angle = 45, color = '#000000') {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        ctx.translate(size/2, size/2);
        ctx.rotate(angle * Math.PI / 180);
        ctx.translate(-size/2, -size/2);

        ctx.strokeStyle = color;
        ctx.lineWidth = thickness;

        // 斜めの線を描画
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(size, size);
        ctx.moveTo(size, 0);
        ctx.lineTo(0, size);
        ctx.stroke();

        return canvas;
    }

    static createNoiseTexture(size = 64, density = 0.3, color = '#000000') {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        const imageData = ctx.createImageData(size, size);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
            if (Math.random() < density) {
                const rgb = parseInt(color.slice(1), 16);
                data[i] = (rgb >> 16) & 255;     // R
                data[i + 1] = (rgb >> 8) & 255;  // G
                data[i + 2] = rgb & 255;         // B
                data[i + 3] = 255 * Math.random(); // A
            }
        }

        ctx.putImageData(imageData, 0, 0);
        return canvas;
    }
}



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

