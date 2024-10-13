// modules/tool/tool.js

import { ToolManager } from './toolManager.js';
import { ToolFunction } from './toolFunctions.js';
import { Color, colorToHex, hexToColor } from '../color.js';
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

        this.functions = {};//関数名文字とToolFunctionの辞書
        this.actionMethods = {};//操作種文字列とToolFunctionの辞書

        //操作種文字列配列
        //toolControlsで使用される。GUI用
        this.actionTypes = null;

        this.methodOptions = {};
    }

    //Tool交換時setCurrentTool時に動く
    init() {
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

    putCurrentColor(e, layerHolder, cellCoordinate, options) {
        if (!layerHolder.sourceType) { return; }
        if (!layerHolder.sourceType === 'layer') { return; }
        const currentLayer = layerHolder.getCurrentLayer();
        // if(currentLayer instanceof PixelDataLayer) {    
        //     currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, this.currentColor);
        //     layerHolder.draw();
        // } else if (currentLayer instanceof PixelCanvasLayer){

        //     console.log('putCurrentColor');
        //     console.log(currentLayer);

        //     currentLayer.drawCell(cellCoordinate.row, cellCoordinate.col, this.currentColor, options);
        //     layerHolder.draw();
        // }

        if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, this.currentColor, options);
            layerHolder.draw();
        }
    }

    // putBlack(e, layerHolder, cellCoordinate, options) {
    //     if(!layerHolder.sourceType){return;}
    //     if(!layerHolder.sourceType==='layer'){return;}
    //     const currentLayer = layerHolder.getCurrentLayer();
    //     if(currentLayer instanceof PixelDataLayer) {    
    //         currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0, 0, 0));
    //         layerHolder.draw();
    //     }
    // }

    // putWhite(e, layerHolder, cellCoordinate, options) {
    //     if(!layerHolder.sourceType){return;}
    //     if(!layerHolder.sourceType==='layer'){return;}        
    //     const currentLayer = layerHolder.getCurrentLayer();
    //     if(currentLayer instanceof PixelDataLayer) {    
    //         currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(255,255,255));
    //         layerHolder.draw();
    //     }
    // }

    // putTransparent(e, layerHolder, cellCoordinate, options) {
    //     if(!layerHolder.sourceType){return;}
    //     if(!layerHolder.sourceType==='layer'){return;}
    //     const currentLayer = layerHolder.getCurrentLayer();
    //     if(currentLayer instanceof PixelDataLayer) {    
    //         currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0, 0, 0, 255));
    //         layerHolder.draw();
    //     }
    // }


    putBlack(e, layerHolder, cellCoordinate, options) {
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;
        const currentLayer = layerHolder.getCurrentLayer();
        if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0, 0, 0), options);
            layerHolder.draw();
        }
    }

    putWhite(e, layerHolder, cellCoordinate, options) {
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;
        const currentLayer = layerHolder.getCurrentLayer();
        if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(255, 255, 255), options);
            layerHolder.draw();
        }
    }

    putTransparent(e, layerHolder, cellCoordinate, options) {
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;
        const currentLayer = layerHolder.getCurrentLayer();
        if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0, 0, 0, 0), options);
            layerHolder.draw();
        }
    }

    pickColor(e, layerHolder, cellCoordinate, options) {
        if (!layerHolder.sourceType) { return; }
        if (!layerHolder.sourceType === 'layer') { return; }
        const currentLayer = layerHolder.getCurrentLayer();
        if (currentLayer instanceof PixelDataLayer) {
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

    getOptionUI(methodName) {
        return (container, options, updateOptions) => {
            container.innerHTML = '';

            // Draw method selector
            const drawMethodSelect = document.createElement('select');
            drawMethodSelect.innerHTML = `
                <option value="drawSquareCell" ${options.drawMethod === GridDrawMethod.drawSquareCell ? 'selected' : ''}>Square</option>
                <option value="drawCircularCell" ${options.drawMethod === GridDrawMethod.drawCircularCell ? 'selected' : ''}>Circle</option>
                <option value="drawDiamondCell" ${options.drawMethod === GridDrawMethod.drawDiamondCell ? 'selected' : ''}>Diamond</option>
                <option value="drawStarCell" ${options.drawMethod === GridDrawMethod.drawStarCell ? 'selected' : ''}>Star</option>
            `;
            drawMethodSelect.addEventListener('change', (e) => {
                updateOptions({ drawMethod: GridDrawMethod[e.target.value] });
            });

            // Draw border checkbox
            const drawBorderCheck = document.createElement('input');
            drawBorderCheck.type = 'checkbox';
            drawBorderCheck.checked = options.drawBorder;
            drawBorderCheck.addEventListener('change', (e) => {
                updateOptions({ drawBorder: e.target.checked });
            });

            // Line color input
            const lineColorInput = document.createElement('input');
            lineColorInput.type = 'color';
            lineColorInput.value = options.lineColor || '#000000';
            lineColorInput.addEventListener('change', (e) => {
                updateOptions({ lineColor: e.target.value });
            });

            // Labels
            const drawMethodLabel = document.createElement('label');
            drawMethodLabel.textContent = 'Draw Method:';
            const drawBorderLabel = document.createElement('label');
            drawBorderLabel.textContent = 'Draw Border:';
            const lineColorLabel = document.createElement('label');
            lineColorLabel.textContent = 'Border Color:';

            // Append all elements
            container.appendChild(drawMethodLabel);
            container.appendChild(drawMethodSelect);
            container.appendChild(drawBorderLabel);
            container.appendChild(drawBorderCheck);
            container.appendChild(lineColorLabel);
            container.appendChild(lineColorInput);
        };
    }
}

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

    drawPoint(e, layerHolder, cellCoordinate, options) {
        this.drawCell(layerHolder, cellCoordinate, options);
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

    penStart(e, layerHolder, cell, options) {
        this.drawCell(layerHolder, cell, options);
        this.isDrawing = true;
        this.lastCell = cell;
    }

    penDraw(e, layerHolder, cell, options) {
        if (this.isDrawing && this.lastCell && (cell.row !== this.lastCell.row || cell.col !== this.lastCell.col)) {
            this.drawGridLine(layerHolder, this.lastCell, cell, options);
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

    penEnd(e, layerHolder, cell, options) {
        this.isDrawing = false;
        this.lastCell = null;
    }

    getOptionUI(methodName) {
        if (methodName === 'penStart' || methodName === 'penDraw') {
            return (container, options, updateOptions) => {
                super.getOptionUI(methodName)(container, options, updateOptions);

                // Add line width option
                const lineWidthInput = document.createElement('input');
                lineWidthInput.type = 'number';
                lineWidthInput.min = '1';
                lineWidthInput.max = '10';
                lineWidthInput.value = options.lineWidth || 1;
                lineWidthInput.addEventListener('change', (e) => {
                    updateOptions({ lineWidth: parseInt(e.target.value) });
                });

                const lineWidthLabel = document.createElement('label');
                lineWidthLabel.textContent = 'Line Width:';

                container.appendChild(lineWidthLabel);
                container.appendChild(lineWidthInput);
            };
        }
        return null;
    }
}

// GridEdgeTool.js
// import { BaseGridTool } from './BaseGridTool';
// import { GridDrawMethod } from '../gridDrawMethod';
// import { Color } from '../../color';


// export class GridEdgePenTool extends GridEdgeTool {
//     constructor(name = 'gridEdgePen', color = new Color(0, 0, 0)) {
//         super(name, color);
//         this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick'];
//         this.points = [];

//         this.addFunction('startEdgePen', this.startEdgePen.bind(this), 'Start drawing edge with pen');
//         this.addFunction('continueEdgePen', this.continueEdgePen.bind(this), 'Continue drawing edge with pen');
//         this.addFunction('endEdgePen', this.endEdgePen.bind(this), 'End drawing edge with pen');
//     }

//     init() {
//         super.init();
//         const defaultOptions = {
//             edgeMethod: GridDrawMethod.drawEdgeLine,
//             lineColor: this.colorToRGBAString(this.currentColor),
//             lineWidth: 1,
//             smoothing: 0
//         };
//         this.setActionMethod('LeftDown', 'startEdgePen', defaultOptions);
//         this.setActionMethod('LeftDrag', 'continueEdgePen', defaultOptions);
//         this.setActionMethod('LeftUp', 'endEdgePen', defaultOptions);
//         this.setActionMethod('RightClick', 'pickColor');
//     }

//     startEdgePen(e, layerHolder, cell, options) {
//         this.isDrawing = true;
//         this.points = [cell];
//         this.drawTempEdge(layerHolder, options);
//     }

//     continueEdgePen(e, layerHolder, cell, options) {
//         if (this.isDrawing) {
//             this.points.push(cell);
//             this.drawTempEdge(layerHolder, options);
//         }
//     }

//     endEdgePen(e, layerHolder, cell, options) {
//         if (this.isDrawing) {
//             this.points.push(cell);
//             this.drawFinalEdge(layerHolder, options);
//             this.isDrawing = false;
//             this.points = [];
//         }
//     }

//     drawEdgeOnLayer(layer, options) {
//         if (this.points.length > 1) {
//             const baseParams = {
//                 ctx: layer.ctx,
//                 cellWidth: layer.cellWidth,
//                 cellHeight: layer.cellHeight,
//                 drawMethod: options.edgeMethod,
//                 lineColor: options.lineColor,
//                 lineWidth: options.lineWidth,
//             };

//             for (let i = 1; i < this.points.length; i++) {
//                 const startCell = this.points[i - 1];
//                 const endCell = this.points[i];
//                 const params = {
//                     ...baseParams,
//                     startRow: startCell.row,
//                     startCol: startCell.col,
//                     endRow: endCell.row,
//                     endCol: endCell.col,
//                 };
//                 GridDrawMethod.drawEdge(params);
//             }
//         }
//     }

//     getOptionUI(methodName) {
//         if (['startEdgePen', 'continueEdgePen', 'endEdgePen'].includes(methodName)) {
//             return (container, options, updateOptions) => {
//                 container.innerHTML = '';

//                 const updateAllOptions = (newOptions) => {
//                     ['startEdgePen', 'continueEdgePen', 'endEdgePen'].forEach(method => {
//                         this.updateMethodOptions(method, newOptions);
//                     });
//                     updateOptions(newOptions);
//                 };

//                 // Line color input
//                 const lineColorLabel = document.createElement('label');
//                 lineColorLabel.textContent = 'Line Color:';
//                 const lineColorInput = document.createElement('input');
//                 lineColorInput.type = 'color';
//                 lineColorInput.value = colorToHex(this.currentColor);
//                 lineColorInput.addEventListener('change', (e) => {
//                     const newColor = hexToColor(e.target.value);
//                     this.currentColor = newColor;
//                     updateAllOptions({ lineColor: this.colorToRGBAString(newColor) });
//                 });

//                 // Line width input
//                 const lineWidthLabel = document.createElement('label');
//                 lineWidthLabel.textContent = 'Line Width:';
//                 const lineWidthInput = document.createElement('input');
//                 lineWidthInput.type = 'number';
//                 lineWidthInput.min = '1';
//                 lineWidthInput.max = '10';
//                 lineWidthInput.value = options.lineWidth || 1;
//                 lineWidthInput.addEventListener('change', (e) => {
//                     updateAllOptions({ lineWidth: parseInt(e.target.value) });
//                 });

//                 // Smoothing input
//                 const smoothingLabel = document.createElement('label');
//                 smoothingLabel.textContent = 'Smoothing:';
//                 const smoothingInput = document.createElement('input');
//                 smoothingInput.type = 'range';
//                 smoothingInput.min = '0';
//                 smoothingInput.max = '1';
//                 smoothingInput.step = '0.1';
//                 smoothingInput.value = options.smoothing || 0;
//                 smoothingInput.addEventListener('input', (e) => {
//                     updateAllOptions({ smoothing: parseFloat(e.target.value) });
//                 });

//                 container.appendChild(lineColorLabel);
//                 container.appendChild(lineColorInput);
//                 container.appendChild(lineWidthLabel);
//                 container.appendChild(lineWidthInput);
//                 container.appendChild(smoothingLabel);
//                 container.appendChild(smoothingInput);
//             };
//         }
//         return null;
//     }    
// }

// export class GridEdgePenTool extends GridEdgeTool {
//     constructor(name = 'gridEdgePen', color = new Color(0, 0, 0)) {
//         super(name, color);
//         this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick'];
//         this.points = [];

//         this.addFunction('startEdgePen', this.startEdgePen.bind(this), 'Start drawing edge with pen');
//         this.addFunction('continueEdgePen', this.continueEdgePen.bind(this), 'Continue drawing edge with pen');
//         this.addFunction('endEdgePen', this.endEdgePen.bind(this), 'End drawing edge with pen');
//     }

//     init() {
//         super.init();
//         const defaultOptions = {
//             edgeMethod: GridDrawMethod.drawEdgeLine,
//             lineColor: this.colorToRGBAString(this.currentColor),
//             lineWidth: 1,
//             smoothing: 0,
//             fill: false,
//             fillColor: this.colorToRGBAString(new Color(255, 255, 255)),
//             curveType: 'line',
//             controlPoints: []
//         };
//         this.setActionMethod('LeftDown', 'startEdgePen', defaultOptions);
//         this.setActionMethod('LeftDrag', 'continueEdgePen', defaultOptions);
//         this.setActionMethod('LeftUp', 'endEdgePen', defaultOptions);
//         this.setActionMethod('RightClick', 'pickColor');
//     }

//     startEdgePen(e, layerHolder, cell, options) {
//         this.isDrawing = true;
//         this.points = [cell];
//         this.drawTempEdge(layerHolder, options);
//     }

//     continueEdgePen(e, layerHolder, cell, options) {
//         if (this.isDrawing) {
//             this.points.push(cell);
//             this.drawTempEdge(layerHolder, options);
//         }
//     }

//     endEdgePen(e, layerHolder, cell, options) {
//         if (this.isDrawing) {
//             this.points.push(cell);
//             this.drawFinalEdge(layerHolder, options);
//             this.isDrawing = false;
//             this.points = [];
//         }
//     }

//     // drawEdgeOnLayer(layer, options) {
//     //     if (this.points.length > 1) {
//     //         const baseParams = {
//     //             ctx: layer.ctx,
//     //             cellWidth: layer.cellWidth,
//     //             cellHeight: layer.cellHeight,
//     //             drawMethod: options.edgeMethod,
//     //             lineColor: options.lineColor,
//     //             lineWidth: options.lineWidth,
//     //         };

//     //         for (let i = 1; i < this.points.length; i++) {
//     //             const startCell = this.points[i - 1];
//     //             const endCell = this.points[i];
//     //             const params = {
//     //                 ...baseParams,
//     //                 startRow: startCell.row,
//     //                 startCol: startCell.col,
//     //                 endRow: endCell.row,
//     //                 endCol: endCell.col,
//     //             };
//     //             GridDrawMethod.drawEdge(params);
//     //         }
//     //     }
//     // }

//     drawEdgeOnLayer(layer, options) {
//         if (this.points.length > 1) {
//             const baseParams = {
//                 ctx: layer.ctx,
//                 cellWidth: layer.cellWidth,
//                 cellHeight: layer.cellHeight,
//                 lineColor: options.lineColor,
//                 lineWidth: options.lineWidth,
//                 fill: options.fill,
//                 fillColor: options.fillColor
//             };

//             switch (options.curveType) {
//                 case 'line':
//                     for (let i = 1; i < this.points.length; i++) {
//                         const startCell = this.points[i - 1];
//                         const endCell = this.points[i];
//                         GridDrawMethod.drawEdgeLine({
//                             ...baseParams,
//                             startRow: startCell.row,
//                             startCol: startCell.col,
//                             endRow: endCell.row,
//                             endCol: endCell.col
//                         });
//                     }
//                     break;
//                 case 'arc':
//                     if (this.points.length >= 3) {
//                         const startCell = this.points[0];
//                         const midCell = this.points[Math.floor(this.points.length / 2)];
//                         const endCell = this.points[this.points.length - 1];
//                         const centerCell = this.calculateArcCenter(startCell, midCell, endCell);
//                         const radius = this.calculateDistance(centerCell, startCell);
//                         const startAngle = Math.atan2(startCell.row - centerCell.row, startCell.col - centerCell.col);
//                         const endAngle = Math.atan2(endCell.row - centerCell.row, endCell.col - centerCell.col);
//                         GridDrawMethod.drawEdgeArc({
//                             ...baseParams,
//                             centerRow: centerCell.row,
//                             centerCol: centerCell.col,
//                             radius,
//                             startAngle,
//                             endAngle
//                         });
//                     }
//                     break;
//                 case 'quadraticCurve':
//                 case 'quadraticBezier':
//                     if (this.points.length >= 3) {
//                         const startCell = this.points[0];
//                         const controlCell = this.points[Math.floor(this.points.length / 2)];
//                         const endCell = this.points[this.points.length - 1];
//                         GridDrawMethod.drawEdgeQuadraticCurve({
//                             ...baseParams,
//                             startRow: startCell.row,
//                             startCol: startCell.col,
//                             controlRow: controlCell.row,
//                             controlCol: controlCell.col,
//                             endRow: endCell.row,
//                             endCol: endCell.col
//                         });
//                     }
//                     break;
//                 case 'cubicCurve':
//                 case 'bezier':
//                     if (this.points.length >= 4) {
//                         const startCell = this.points[0];
//                         const control1Cell = this.points[Math.floor(this.points.length / 3)];
//                         const control2Cell = this.points[Math.floor(this.points.length * 2 / 3)];
//                         const endCell = this.points[this.points.length - 1];
//                         GridDrawMethod.drawEdgeBezierCurve({
//                             ...baseParams,
//                             startRow: startCell.row,
//                             startCol: startCell.col,
//                             control1Row: control1Cell.row,
//                             control1Col: control1Cell.col,
//                             control2Row: control2Cell.row,
//                             control2Col: control2Cell.col,
//                             endRow: endCell.row,
//                             endCol: endCell.col
//                         });
//                     }
//                     break;
//             }
//         }
//     }

//     calculateArcCenter(startCell, midCell, endCell) {
//         // Simple circle center calculation, can be improved for better accuracy
//         const x1 = startCell.col, y1 = startCell.row;
//         const x2 = midCell.col, y2 = midCell.row;
//         const x3 = endCell.col, y3 = endCell.row;

//         const ma = (y2 - y1) / (x2 - x1);
//         const mb = (y3 - y2) / (x3 - x2);

//         const centerX = (ma * mb * (y1 - y3) + mb * (x1 + x2) - ma * (x2 + x3)) / (2 * (mb - ma));
//         const centerY = -1 / ma * (centerX - (x1 + x2) / 2) + (y1 + y2) / 2;

//         return { row: Math.round(centerY), col: Math.round(centerX) };
//     }

//     calculateDistance(cell1, cell2) {
//         return Math.sqrt(Math.pow(cell1.row - cell2.row, 2) + Math.pow(cell1.col - cell2.col, 2));
//     }

//     // getOptionUI(methodName) {
//     //     if (['startEdgePen', 'continueEdgePen', 'endEdgePen'].includes(methodName)) {
//     //         return (container, options, updateOptions) => {
//     //             container.innerHTML = '';

//     //             const updateAllOptions = (newOptions) => {
//     //                 ['startEdgePen', 'continueEdgePen', 'endEdgePen'].forEach(method => {
//     //                     this.updateMethodOptions(method, newOptions);
//     //                 });
//     //                 updateOptions(newOptions);
//     //             };

//     //             // Line color input
//     //             const lineColorLabel = document.createElement('label');
//     //             lineColorLabel.textContent = 'Line Color:';
//     //             const lineColorInput = document.createElement('input');
//     //             lineColorInput.type = 'color';
//     //             lineColorInput.value = colorToHex(this.currentColor);
//     //             lineColorInput.addEventListener('change', (e) => {
//     //                 const newColor = hexToColor(e.target.value);
//     //                 this.currentColor = newColor;
//     //                 updateAllOptions({ lineColor: this.colorToRGBAString(newColor) });
//     //             });

//     //             // Line width input
//     //             const lineWidthLabel = document.createElement('label');
//     //             lineWidthLabel.textContent = 'Line Width:';
//     //             const lineWidthInput = document.createElement('input');
//     //             lineWidthInput.type = 'number';
//     //             lineWidthInput.min = '1';
//     //             lineWidthInput.max = '10';
//     //             lineWidthInput.value = options.lineWidth || 1;
//     //             lineWidthInput.addEventListener('change', (e) => {
//     //                 updateAllOptions({ lineWidth: parseInt(e.target.value) });
//     //             });

//     //             // Smoothing input
//     //             const smoothingLabel = document.createElement('label');
//     //             smoothingLabel.textContent = 'Smoothing:';
//     //             const smoothingInput = document.createElement('input');
//     //             smoothingInput.type = 'range';
//     //             smoothingInput.min = '0';
//     //             smoothingInput.max = '1';
//     //             smoothingInput.step = '0.1';
//     //             smoothingInput.value = options.smoothing || 0;
//     //             smoothingInput.addEventListener('input', (e) => {
//     //                 updateAllOptions({ smoothing: parseFloat(e.target.value) });
//     //             });

//     //             container.appendChild(lineColorLabel);
//     //             container.appendChild(lineColorInput);
//     //             container.appendChild(lineWidthLabel);
//     //             container.appendChild(lineWidthInput);
//     //             container.appendChild(smoothingLabel);
//     //             container.appendChild(smoothingInput);
//     //         };
//     //     }
//     //     return null;
//     // }    

//     getOptionUI(methodName) {
//         if (['startEdgePen', 'continueEdgePen', 'endEdgePen'].includes(methodName)) {
//             return (container, options, updateOptions) => {
//                 container.innerHTML = '';

//                 const updateAllOptions = (newOptions) => {
//                     ['startEdgePen', 'continueEdgePen', 'endEdgePen'].forEach(method => {
//                         this.updateMethodOptions(method, newOptions);
//                     });
//                     updateOptions(newOptions);
//                 };

//                 // Curve type selector
//                 const curveTypeLabel = document.createElement('label');
//                 curveTypeLabel.textContent = 'Curve Type:';
//                 const curveTypeSelect = document.createElement('select');
//                 curveTypeSelect.innerHTML = `
//                     <option value="line" ${options.curveType === 'line' ? 'selected' : ''}>Line</option>
//                     <option value="arc" ${options.curveType === 'arc' ? 'selected' : ''}>Arc</option>
//                     <option value="quadraticCurve" ${options.curveType === 'quadraticCurve' ? 'selected' : ''}>Quadratic Curve</option>
//                     <option value="cubicCurve" ${options.curveType === 'cubicCurve' ? 'selected' : ''}>Cubic Curve</option>
//                     <option value="quadraticBezier" ${options.curveType === 'quadraticBezier' ? 'selected' : ''}>Quadratic Bezier</option>
//                     <option value="bezier" ${options.curveType === 'bezier' ? 'selected' : ''}>Cubic Bezier</option>
//                 `;
//                 curveTypeSelect.addEventListener('change', (e) => {
//                     updateAllOptions({ curveType: e.target.value });
//                 });

//                 // Line color input
//                 const lineColorLabel = document.createElement('label');
//                 lineColorLabel.textContent = 'Line Color:';
//                 const lineColorInput = document.createElement('input');
//                 lineColorInput.type = 'color';
//                 lineColorInput.value = colorToHex(this.currentColor);
//                 lineColorInput.addEventListener('change', (e) => {
//                     const newColor = hexToColor(e.target.value);
//                     this.currentColor = newColor;
//                     updateAllOptions({ lineColor: this.colorToRGBAString(newColor) });
//                 });

//                 // Line width input
//                 const lineWidthLabel = document.createElement('label');
//                 lineWidthLabel.textContent = 'Line Width:';
//                 const lineWidthInput = document.createElement('input');
//                 lineWidthInput.type = 'number';
//                 lineWidthInput.min = '1';
//                 lineWidthInput.max = '10';
//                 lineWidthInput.value = options.lineWidth || 1;
//                 lineWidthInput.addEventListener('change', (e) => {
//                     updateAllOptions({ lineWidth: parseInt(e.target.value) });
//                 });

//                 // Smoothing input
//                 const smoothingLabel = document.createElement('label');
//                 smoothingLabel.textContent = 'Smoothing:';
//                 const smoothingInput = document.createElement('input');
//                 smoothingInput.type = 'range';
//                 smoothingInput.min = '0';
//                 smoothingInput.max = '1';
//                 smoothingInput.step = '0.1';
//                 smoothingInput.value = options.smoothing || 0;
//                 smoothingInput.addEventListener('input', (e) => {
//                     updateAllOptions({ smoothing: parseFloat(e.target.value) });
//                 });

//                 // Fill checkbox
//                 const fillLabel = document.createElement('label');
//                 fillLabel.textContent = 'Fill:';
//                 const fillCheckbox = document.createElement('input');
//                 fillCheckbox.type = 'checkbox';
//                 fillCheckbox.checked = options.fill || false;
//                 fillCheckbox.addEventListener('change', (e) => {
//                     updateAllOptions({ fill: e.target.checked });
//                 });

//                 // Fill color input
//                 const fillColorLabel = document.createElement('label');
//                 fillColorLabel.textContent = 'Fill Color:';
//                 const fillColorInput = document.createElement('input');
//                 fillColorInput.type = 'color';
//                 fillColorInput.value = colorToHex(hexToColor(options.fillColor));
//                 fillColorInput.addEventListener('change', (e) => {
//                     updateAllOptions({ fillColor: this.colorToRGBAString(hexToColor(e.target.value)) });
//                 });

//                 container.appendChild(curveTypeLabel);
//                 container.appendChild(curveTypeSelect);
//                 container.appendChild(lineColorLabel);
//                 container.appendChild(lineColorInput);
//                 container.appendChild(lineWidthLabel);
//                 container.appendChild(lineWidthInput);
//                 container.appendChild(smoothingLabel);
//                 container.appendChild(smoothingInput);
//                 container.appendChild(fillLabel);
//                 container.appendChild(fillCheckbox);
//                 container.appendChild(fillColorLabel);
//                 container.appendChild(fillColorInput);
//             };
//         }
//         return null;
//     }    
// }


// export class GridEdgeTwoPointTool extends GridEdgeTool {
//     constructor(name = 'gridEdgeTwoPoint', color = new Color(0, 0, 0)) {
//         super(name, color);
//         this.actionTypes = ['LeftDown', 'LeftUp', 'RightClick'];
//         this.firstPoint = null;

//         this.addFunction('setFirstPoint', this.setFirstPoint.bind(this), 'Set first point');
//         this.addFunction('setSecondPoint', this.setSecondPoint.bind(this), 'Set second point and draw edge');
//     }

//     init() {
//         super.init();
//         const defaultOptions = {
//             edgeMethod: GridDrawMethod.drawEdgeLine,
//             lineColor: this.colorToRGBAString(this.currentColor),
//             lineWidth: 1,
//             fill: false,
//             fillColor: this.colorToRGBAString(new Color(255, 255, 255))
//         };
//         this.setActionMethod('LeftDown', 'setFirstPoint', defaultOptions);
//         this.setActionMethod('LeftUp', 'setSecondPoint', defaultOptions);
//         this.setActionMethod('RightClick', 'pickColor');
//     }

//     setFirstPoint(e, layerHolder, cell, options) {
//         this.firstPoint = cell;
//         this.drawTempEdge(layerHolder, options);
//     }

//     setSecondPoint(e, layerHolder, cell, options) {
//         if (this.firstPoint) {
//             this.startCell = this.firstPoint;
//             this.endCell = cell;
//             this.drawFinalEdge(layerHolder, options);
//             this.firstPoint = null;
//         }
//     }

//     getOptionUI(methodName) {
//         if (['setFirstPoint', 'setSecondPoint'].includes(methodName)) {
//             return (container, options, updateOptions) => {
//                 container.innerHTML = '';

//                 const updateAllOptions = (newOptions) => {
//                     ['setFirstPoint', 'setSecondPoint'].forEach(method => {
//                         this.updateMethodOptions(method, newOptions);
//                     });
//                     updateOptions(newOptions);
//                 };

//                 // Edge method selector
//                 const edgeMethodLabel = document.createElement('label');
//                 edgeMethodLabel.textContent = 'Edge Method:';
//                 const edgeMethodSelect = document.createElement('select');
//                 edgeMethodSelect.innerHTML = `
//                     <option value="drawEdgeLine" ${options.edgeMethod === GridDrawMethod.drawEdgeLine ? 'selected' : ''}>Line</option>
//                     <option value="drawEdgeRect" ${options.edgeMethod === GridDrawMethod.drawEdgeRect ? 'selected' : ''}>Rectangle</option>
//                     <option value="drawEdgeEllipse" ${options.edgeMethod === GridDrawMethod.drawEdgeEllipse ? 'selected' : ''}>Ellipse</option>
//                 `;
//                 edgeMethodSelect.addEventListener('change', (e) => {
//                     updateAllOptions({ edgeMethod: GridDrawMethod[e.target.value] });
//                 });

//                 // Line color input
//                 const lineColorLabel = document.createElement('label');
//                 lineColorLabel.textContent = 'Line Color:';
//                 const lineColorInput = document.createElement('input');
//                 lineColorInput.type = 'color';
//                 lineColorInput.value = colorToHex(this.currentColor);
//                 lineColorInput.addEventListener('change', (e) => {
//                     const newColor = hexToColor(e.target.value);
//                     this.currentColor = newColor;
//                     updateAllOptions({ lineColor: this.colorToRGBAString(newColor) });
//                 });

//                 // Line width input
//                 const lineWidthLabel = document.createElement('label');
//                 lineWidthLabel.textContent = 'Line Width:';
//                 const lineWidthInput = document.createElement('input');
//                 lineWidthInput.type = 'number';
//                 lineWidthInput.min = '1';
//                 lineWidthInput.max = '10';
//                 lineWidthInput.value = options.lineWidth || 1;
//                 lineWidthInput.addEventListener('change', (e) => {
//                     updateAllOptions({ lineWidth: parseInt(e.target.value) });
//                 });

//                 // Fill checkbox
//                 const fillLabel = document.createElement('label');
//                 fillLabel.textContent = 'Fill:';
//                 const fillCheckbox = document.createElement('input');
//                 fillCheckbox.type = 'checkbox';
//                 fillCheckbox.checked = options.fill || false;
//                 fillCheckbox.addEventListener('change', (e) => {
//                     updateAllOptions({ fill: e.target.checked });
//                 });

//                 // Fill color input
//                 const fillColorLabel = document.createElement('label');
//                 fillColorLabel.textContent = 'Fill Color:';
//                 const fillColorInput = document.createElement('input');
//                 fillColorInput.type = 'color';
//                 fillColorInput.value = colorToHex(hexToColor(options.fillColor));
//                 fillColorInput.addEventListener('change', (e) => {
//                     updateAllOptions({ fillColor: this.colorToRGBAString(hexToColor(e.target.value)) });
//                 });

//                 container.appendChild(edgeMethodLabel);
//                 container.appendChild(edgeMethodSelect);
//                 container.appendChild(lineColorLabel);
//                 container.appendChild(lineColorInput);
//                 container.appendChild(lineWidthLabel);
//                 container.appendChild(lineWidthInput);
//                 container.appendChild(fillLabel);
//                 container.appendChild(fillCheckbox);
//                 container.appendChild(fillColorLabel);
//                 container.appendChild(fillColorInput);
//             };
//         }
//         return null;
//     }    
// }

// // 3点
// export class GridEdgeThreePointTool extends GridEdgeTool {
//     constructor(name = 'gridEdgeThreePoint', color = new Color(0, 0, 0)) {
//         super(name, color);
//         this.actionTypes = ['LeftDown', 'RightClick'];
//         this.points = [];
    
//         this.addFunction('addPoint', this.addPoint.bind(this), 'Add point');
//         this.addFunction('finishEdge', this.finishEdge.bind(this), 'Finish drawing edge');
//     }
    
//     init() {
//         super.init();
//         const defaultOptions = {
//             edgeMethod: GridDrawMethod.drawEdgeQuadraticCurve,
//             lineColor: this.colorToRGBAString(this.currentColor),
//             lineWidth: 1,
//             fill: false,
//             fillColor: this.colorToRGBAString(new Color(255, 255, 255))
//         };
//         this.setActionMethod('LeftDown', 'addPoint', defaultOptions);
//         this.setActionMethod('RightClick', 'finishEdge', defaultOptions);
//     }
    
//     addPoint(e, layerHolder, cell, options) {
//         this.points.push(cell);
//         if (this.points.length === 3) {
//             this.drawFinalEdge(layerHolder, options);
//             this.points = [];
//         } else {
//             this.drawTempEdge(layerHolder, options);
//         }
//     }
    
//     finishEdge(e, layerHolder, cell, options) {
//         if (this.points.length > 0) {
//             this.drawFinalEdge(layerHolder, options);
//             this.points = [];
//         }
//     }
    
//     drawEdgeOnLayer(layer, options) {
//         if (this.points.length === 3) {
//             const baseParams = {
//                 ctx: layer.ctx,
//                 cellWidth: layer.cellWidth,
//                 cellHeight: layer.cellHeight,
//                 lineColor: options.lineColor,
//                 lineWidth: options.lineWidth,
//                 fill: options.fill,
//                 fillColor: options.fillColor
//             };
//             const method = options.edgeMethod;
//             const methodParams = this.createMethodSpecificParams(method, this.points, options);
//             const params = {
//                 ...baseParams,
//                 ...methodParams
//             };
//             method(params);
//         }
//     }

//     getOptionUI(methodName) {
//         if (['addPoint', 'finishEdge'].includes(methodName)) {
//             return (container, options, updateOptions) => {
//                 container.innerHTML = '';
//                 const updateAllOptions = (newOptions) => {
//                     ['addPoint', 'finishEdge'].forEach(method => {
//                         this.updateMethodOptions(method, newOptions);
//                     });
//                     updateOptions(newOptions);
//                 };
//                 // UI elements similar to previous examples
//                 // ...
//             };
//         }
//         return null;
//     }

// }

// // 4点
// export class GridEdgeFourPointTool extends GridEdgeTool {
//     constructor(name = 'gridEdgeFourPoint', color = new Color(0, 0, 0)) {
//         super(name, color);
//         this.actionTypes = ['LeftDown', 'RightClick'];
//         this.points = [];
    
//         this.addFunction('addPoint', this.addPoint.bind(this), 'Add point');
//         this.addFunction('finishEdge', this.finishEdge.bind(this), 'Finish drawing edge');
//     }
    
//     init() {
//         super.init();
//         const defaultOptions = {
//             edgeMethod: GridDrawMethod.drawEdgeBezierCurve,
//             lineColor: this.colorToRGBAString(this.currentColor),
//             lineWidth: 1,
//             fill: false,
//             fillColor: this.colorToRGBAString(new Color(255, 255, 255))
//         };
//         this.setActionMethod('LeftDown', 'addPoint', defaultOptions);
//         this.setActionMethod('RightClick', 'finishEdge', defaultOptions);
//     }
    
//     addPoint(e, layerHolder, cell, options) {
//         this.points.push(cell);
//         if (this.points.length === 4) {
//             this.drawFinalEdge(layerHolder, options);
//             this.points = [];
//         } else {
//             this.drawTempEdge(layerHolder, options);
//         }
//     }
    
//     finishEdge(e, layerHolder, cell, options) {
//         if (this.points.length > 0) {
//             this.drawFinalEdge(layerHolder, options);
//             this.points = [];
//         }
//     }
    
//     drawEdgeOnLayer(layer, options) {
//         if (this.points.length === 4) {
//             const baseParams = {
//                 ctx: layer.ctx,
//                 cellWidth: layer.cellWidth,
//                 cellHeight: layer.cellHeight,
//                 lineColor: options.lineColor,
//                 lineWidth: options.lineWidth,
//                 fill: options.fill,
//                 fillColor: options.fillColor
//             };
//             const method = options.edgeMethod;
//             const methodParams = this.createMethodSpecificParams(method, this.points, options);
//             const params = {
//                 ...baseParams,
//                 ...methodParams
//             };
//             method(params);
//         }
//     }

//     getOptionUI(methodName) {
//         if (['addPoint', 'finishEdge'].includes(methodName)) {
//             return (container, options, updateOptions) => {
//                 container.innerHTML = '';
//                 const updateAllOptions = (newOptions) => {
//                     ['addPoint', 'finishEdge'].forEach(method => {
//                         this.updateMethodOptions(method, newOptions);
//                     });
//                     updateOptions(newOptions);
//                 };
//                 // UI elements similar to previous examples
//                 // ...
//             };
//         }
//         return null;
//     }
// }

// // N点
// export class GridEdgeNPointTool extends GridEdgeTool {
//     constructor(name = 'gridEdgeNPoint', color = new Color(0, 0, 0)) {
//         super(name, color);
//         this.actionTypes = ['LeftDown', 'RightClick'];
//         this.points = [];

//         this.addFunction('addPoint', this.addPoint.bind(this), 'Add point to edge');
//         this.addFunction('finishEdge', this.finishEdge.bind(this), 'Finish drawing edge');
//     }

//     init() {
//         super.init();
//         const defaultOptions = {
//             edgeMethod: GridDrawMethod.drawEdgeLine,
//             lineColor: this.colorToRGBAString(this.currentColor),
//             lineWidth: 1,
//             closePath: false,
//             fill: false,
//             fillColor: this.colorToRGBAString(new Color(255, 255, 255))
//         };
//         this.setActionMethod('LeftDown', 'addPoint', defaultOptions);
//         this.setActionMethod('RightClick', 'finishEdge', defaultOptions);
//     }

//     addPoint(e, layerHolder, cell, options) {
//         this.points.push(cell);
//         this.drawTempEdge(layerHolder, options);
//     }

//     finishEdge(e, layerHolder, cell, options) {
//         if (this.points.length > 1) {
//             this.drawFinalEdge(layerHolder, options);
//             this.points = [];
//         }
//     }

//     drawEdgeOnLayer(layer, options) {
//         if (this.points.length > 1) {
//             const baseParams = {
//                 ctx: layer.ctx,
//                 cellWidth: layer.cellWidth,
//                 cellHeight: layer.cellHeight,
//                 drawMethod: options.edgeMethod,
//                 lineColor: options.lineColor,
//                 lineWidth: options.lineWidth,
//             };

//             for (let i = 1; i < this.points.length; i++) {
//                 const startCell = this.points[i - 1];
//                 const endCell = this.points[i];
//                 const params = {
//                     ...baseParams,
//                     startRow: startCell.row,
//                     startCol: startCell.col,
//                     endRow: endCell.row,
//                     endCol: endCell.col,
//                 };
//                 GridDrawMethod.drawEdge(params);
//             }
//         }
//     }

//     getOptionUI(methodName) {
//         if (['addPoint', 'finishEdge'].includes(methodName)) {
//             return (container, options, updateOptions) => {
//                 container.innerHTML = '';

//                 const updateAllOptions = (newOptions) => {
//                     ['addPoint', 'finishEdge'].forEach(method => {
//                         this.updateMethodOptions(method, newOptions);
//                     });
//                     updateOptions(newOptions);
//                 };

//                 // Line color input
//                 const lineColorLabel = document.createElement('label');
//                 lineColorLabel.textContent = 'Line Color:';
//                 const lineColorInput = document.createElement('input');
//                 lineColorInput.type = 'color';
//                 lineColorInput.value = colorToHex(this.currentColor);
//                 lineColorInput.addEventListener('change', (e) => {
//                     const newColor = hexToColor(e.target.value);
//                     this.currentColor = newColor;
//                     updateAllOptions({ lineColor: this.colorToRGBAString(newColor) });
//                 });

//                 // Line width input
//                 const lineWidthLabel = document.createElement('label');
//                 lineWidthLabel.textContent = 'Line Width:';
//                 const lineWidthInput = document.createElement('input');
//                 lineWidthInput.type = 'number';
//                 lineWidthInput.min = '1';
//                 lineWidthInput.max = '10';
//                 lineWidthInput.value = options.lineWidth || 1;
//                 lineWidthInput.addEventListener('change', (e) => {
//                     updateAllOptions({ lineWidth: parseInt(e.target.value) });
//                 });

//                 // Close path checkbox
//                 const closePathLabel = document.createElement('label');
//                 closePathLabel.textContent = 'Close Path:';
//                 const closePathCheckbox = document.createElement('input');
//                 closePathCheckbox.type = 'checkbox';
//                 closePathCheckbox.checked = options.closePath || false;
//                 closePathCheckbox.addEventListener('change', (e) => {
//                     updateAllOptions({ closePath: e.target.checked });
//                 });

//                 // Fill checkbox
//                 const fillLabel = document.createElement('label');
//                 fillLabel.textContent = 'Fill:';
//                 const fillCheckbox = document.createElement('input');
//                 fillCheckbox.type = 'checkbox';
//                 fillCheckbox.checked = options.fill || false;
//                 fillCheckbox.addEventListener('change', (e) => {
//                     updateAllOptions({ fill: e.target.checked });
//                 });

//                 // Fill color input
//                 const fillColorLabel = document.createElement('label');
//                 fillColorLabel.textContent = 'Fill Color:';
//                 const fillColorInput = document.createElement('input');
//                 fillColorInput.type = 'color';
//                 fillColorInput.value = colorToHex(hexToColor(options.fillColor));
//                 fillColorInput.addEventListener('change', (e) => {
//                     updateAllOptions({ fillColor: this.colorToRGBAString(hexToColor(e.target.value)) });
//                 });

//                 container.appendChild(lineColorLabel);
//                 container.appendChild(lineColorInput);
//                 container.appendChild(lineWidthLabel);
//                 container.appendChild(lineWidthInput);
//                 container.appendChild(closePathLabel);
//                 container.appendChild(closePathCheckbox);
//                 container.appendChild(fillLabel);
//                 container.appendChild(fillCheckbox);
//                 container.appendChild(fillColorLabel);
//                 container.appendChild(fillColorInput);
//             };
//         }
//         return null;
//     }    
// }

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
        const defaultOptions = {
            edgeMethod: GridDrawMethod.drawEdgeLine,
            lineColor: this.colorToRGBAString(this.currentColor),
            lineWidth: 1
        };
        this.setActionMethod('LeftDown', 'startEdgePen', defaultOptions);
        this.setActionMethod('LeftDrag', 'continueEdgePen', defaultOptions);
        this.setActionMethod('LeftUp', 'endEdgePen', defaultOptions);
        this.setActionMethod('RightClick', 'pickColor');
    }

    // Color を RGBA 文字列に変換するメソッド
    colorToRGBAString(color) {
        return `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})`;
    }

    startEdgePen(e, layerHolder, cell, options) {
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
        this.drawEdgeOnLayer(currentLayer, options);
        layerHolder.draw();        
    }

    continueEdgePen(e, layerHolder, cell, options) {
        if (this.isDrawing) {
            this.prevCell = this.currentCell;
            this.currentCell = cell;
            //this.points.push(cell);

            // if (!this.points.includes(cell)) {
            //     this.points.push(cell);
            // }
            if (!this.points.some(point => point.row === cell.row && point.col === cell.col)) {
                this.points.push(cell);
            } else {
                return;
            }

            const currentLayer = layerHolder.getCurrentLayer();
            const result = this.drawEdgeOnLayer(currentLayer, options);

            if (!result || (result && !result.isReadyToDraw)) {
                console.log('continueEdgePen!methodParams.isReadyToDraw');
                return;
            }

            console.log('continueEdgePen');

            layerHolder.draw();       
            this.lastDrawingCell = cell; 
            this.lastDrawingCellIndex = this.points[this.points.length -1];
        
            // this.drawTempEdge(layerHolder, options);
            //this.points.shift();            
        }
    }

    endEdgePen(e, layerHolder, cell, options) {
        if (this.isDrawing) {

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
            this.drawEdgeOnLayer(currentLayer, options);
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

    // drawTempEdge(layerHolder, options) {
    //     const surfaceLayer = layerHolder.getSurfaceLayer();
    //     surfaceLayer.clearCanvas();
    //     this.drawEdgeOnLayer(surfaceLayer, options);
    //     layerHolder.draw();
    // }

    drawFinalEdge(layerHolder, options) {
        const currentLayer = layerHolder.getCurrentLayer();
        this.drawEdgeOnLayer(currentLayer, options);
        layerHolder.getSurfaceLayer().clearCanvas();
        layerHolder.draw();
    }

    // drawEdgeOnLayer(layer, options) {
    //     if (this.startCell && this.endCell) {
    //         GridDrawMethod.drawEdge({
    //             ctx: layer.ctx,
    //             startRow: this.startCell.row,
    //             startCol: this.startCell.col,
    //             endRow: this.endCell.row,
    //             endCol: this.endCell.col,
    //             cellWidth: layer.cellWidth,
    //             cellHeight: layer.cellHeight,
    //             drawMethod: options.edgeMethod,
    //             lineColor: options.lineColor,
    //             lineWidth: options.lineWidth
    //         });
    //     }
    // }

    // getOptionUI(methodName) {
    //     if (['startEdge', 'drawEdge', 'endEdge'].includes(methodName)) {
    //         return (container, options, updateOptions) => {
    //             container.innerHTML = '';

    //             // 省略: ラベルと入力フィールドの作成

    //             // Fill オプション
    //             const fillCheckbox = document.createElement('input');
    //             fillCheckbox.type = 'checkbox';
    //             fillCheckbox.checked = options.fill || false;
    //             fillCheckbox.addEventListener('change', (e) => {
    //                 updateAllOptions({ fill: e.target.checked });
    //             });

    //             // Fill Color
    //             const fillColorInput = document.createElement('input');
    //             fillColorInput.type = 'color';
    //             fillColorInput.value = options.fillColor || '#000000';
    //             fillColorInput.addEventListener('change', (e) => {
    //                 updateAllOptions({ fillColor: e.target.value });
    //             });

    //             // ラベル
    //             const fillLabel = document.createElement('label');
    //             fillLabel.textContent = 'Fill:';
    //             const fillColorLabel = document.createElement('label');
    //             fillColorLabel.textContent = 'Fill Color:';

    //             // Append elements
    //             container.appendChild(edgeMethodLabel);
    //             container.appendChild(edgeMethodSelect);
    //             container.appendChild(lineColorLabel);
    //             container.appendChild(lineColorInput);
    //             container.appendChild(lineWidthLabel);
    //             container.appendChild(lineWidthInput);
    //             container.appendChild(fillLabel);
    //             container.appendChild(fillCheckbox);
    //             container.appendChild(fillColorLabel);
    //             container.appendChild(fillColorInput);
    //         };
    //     }
    //     return null;
    // }

    // drawEdgeOnLayer(layer, options) {
    //     if (this.startCell && this.endCell) {
    //         const baseParams = {
    //             ctx: layer.ctx,
    //             cellWidth: layer.cellWidth,
    //             cellHeight: layer.cellHeight,
    //             drawMethod: options.edgeMethod,
    //             lineColor: options.lineColor,
    //             lineWidth: options.lineWidth,
    //         };

    //         let methodSpecificParams = {};

    //         switch (options.edgeMethod) {
    //             case GridDrawMethod.drawEdgeLine:
    //             case GridDrawMethod.drawEdgeRect:
    //                 methodSpecificParams = {
    //                     startRow: this.startCell.row,
    //                     startCol: this.startCell.col,
    //                     endRow: this.endCell.row,
    //                     endCol: this.endCell.col,
    //                     fill: options.fill || false,
    //                     fillColor: options.fillColor || 'black',
    //                 };
    //                 break;
    //             case GridDrawMethod.drawEdgeEllipse:
    //                 // 楕円の中心と半径を計算
    //                 const centerRow = (this.startCell.row + this.endCell.row) / 2;
    //                 const centerCol = (this.startCell.col + this.endCell.col) / 2;
    //                 const radiusX = Math.abs(this.endCell.col - this.startCell.col + 1) / 2;
    //                 const radiusY = Math.abs(this.endCell.row - this.startCell.row + 1) / 2;

    //                 methodSpecificParams = {
    //                     centerRow,
    //                     centerCol,
    //                     radiusX,
    //                     radiusY,
    //                     fill: options.fill || false,
    //                     fillColor: options.fillColor || 'black',
    //                 };
    //                 break;
    //             // 他の描画メソッドの場合も同様に設定
    //             default:
    //                 console.error('Unsupported edge method:', options.edgeMethod);
    //                 return;
    //         }

    //         const params = { ...baseParams, ...methodSpecificParams };
    //         GridDrawMethod.drawEdge(params);
    //     }
    // }

    // getOptionUI(methodName) {
    //     if (['startEdge', 'drawEdge', 'endEdge'].includes(methodName)) {
    //         return (container, options, updateOptions) => {
    //             container.innerHTML = '';

    //             // 全てのアクションメソッドの options を更新する関数
    //             const updateAllOptions = (newOptions) => {
    //                 ['startEdge', 'drawEdge', 'endEdge'].forEach(method => {
    //                     this.updateMethodOptions(method, newOptions);
    //                 });
    //                 updateOptions(newOptions);
    //             };

    //             // Edge method selector
    //             const edgeMethodLabel = document.createElement('label');
    //             edgeMethodLabel.textContent = 'Edge Method:';
    //             edgeMethodLabel.style.display = 'block';

    //             const edgeMethodSelect = document.createElement('select');
    //             edgeMethodSelect.innerHTML = `
    //                 <option value="drawEdgeLine" ${options.edgeMethod === GridDrawMethod.drawEdgeLine ? 'selected' : ''}>Line</option>
    //                 <option value="drawEdgeRect" ${options.edgeMethod === GridDrawMethod.drawEdgeRect ? 'selected' : ''}>Rectangle</option>
    //                 <option value="drawEdgeEllipse" ${options.edgeMethod === GridDrawMethod.drawEdgeEllipse ? 'selected' : ''}>Ellipse</option>
    //             `;
    //             edgeMethodSelect.addEventListener('change', (e) => {
    //                 updateAllOptions({ edgeMethod: GridDrawMethod[e.target.value] });
    //             });

    //             // Line color input
    //             const lineColorLabel = document.createElement('label');
    //             lineColorLabel.textContent = 'Line Color:';
    //             lineColorLabel.style.display = 'block';

    //             const lineColorInput = document.createElement('input');
    //             lineColorInput.type = 'color';
    //             lineColorInput.value = colorToHex(this.currentColor);
    //             lineColorInput.addEventListener('change', (e) => {
    //                 const newColor = hexToColor(e.target.value);
    //                 this.currentColor = newColor;
    //                 updateAllOptions({ lineColor: this.colorToRGBAString(newColor) });
    //             });

    //             // Line width input
    //             const lineWidthLabel = document.createElement('label');
    //             lineWidthLabel.textContent = 'Line Width:';
    //             lineWidthLabel.style.display = 'block';

    //             const lineWidthInput = document.createElement('input');
    //             lineWidthInput.type = 'number';
    //             lineWidthInput.min = '1';
    //             lineWidthInput.max = '10';
    //             lineWidthInput.value = options.lineWidth || 1;
    //             lineWidthInput.addEventListener('change', (e) => {
    //                 updateAllOptions({ lineWidth: parseInt(e.target.value) });
    //             });

    //             // Fill option
    //             const fillLabel = document.createElement('label');
    //             fillLabel.textContent = 'Fill:';
    //             fillLabel.style.display = 'block';

    //             const fillCheckbox = document.createElement('input');
    //             fillCheckbox.type = 'checkbox';
    //             fillCheckbox.checked = options.fill || false;
    //             fillCheckbox.addEventListener('change', (e) => {
    //                 updateAllOptions({ fill: e.target.checked });
    //             });

    //             // Fill color input
    //             const fillColorLabel = document.createElement('label');
    //             fillColorLabel.textContent = 'Fill Color:';
    //             fillColorLabel.style.display = 'block';

    //             const fillColorInput = document.createElement('input');
    //             fillColorInput.type = 'color';
    //             fillColorInput.value = options.fillColor || '#000000';
    //             fillColorInput.addEventListener('change', (e) => {
    //                 updateAllOptions({ fillColor: e.target.value });
    //             });

    //             // コンテナに要素を追加
    //             container.appendChild(edgeMethodLabel);
    //             container.appendChild(edgeMethodSelect);

    //             container.appendChild(lineColorLabel);
    //             container.appendChild(lineColorInput);

    //             container.appendChild(lineWidthLabel);
    //             container.appendChild(lineWidthInput);

    //             container.appendChild(fillLabel);
    //             container.appendChild(fillCheckbox);

    //             container.appendChild(fillColorLabel);
    //             container.appendChild(fillColorInput);
    //         };
    //     }
    //     return null;
    // }


    // drawEdgeOnLayer(layer, options) {
    //     if (this.startCell && this.endCell) {
    //         const baseParams = {
    //             ctx: layer.ctx,
    //             cellWidth: layer.cellWidth,
    //             cellHeight: layer.cellHeight,
    //             drawMethod: options.edgeMethod,
    //             lineColor: options.lineColor,
    //             lineWidth: options.lineWidth,
    //         };

    //         let methodSpecificParams = {};

    //         switch (options.edgeMethod) {
    //             case GridDrawMethod.drawEdgeLine:
    //             case GridDrawMethod.drawEdgeRect:
    //                 methodSpecificParams = {
    //                     startRow: this.startCell.row,
    //                     startCol: this.startCell.col,
    //                     endRow: this.endCell.row,
    //                     endCol: this.endCell.col,
    //                     fill: options.fill || false,
    //                     fillColor: options.fillColor || 'black',
    //                 };
    //                 break;
    //             case GridDrawMethod.drawEdgeEllipse:
    //                 const centerRow = (this.startCell.row + this.endCell.row) / 2;
    //                 const centerCol = (this.startCell.col + this.endCell.col) / 2;
    //                 const radiusX = Math.abs(this.endCell.col - this.startCell.col + 1) / 2;
    //                 const radiusY = Math.abs(this.endCell.row - this.startCell.row + 1) / 2;
    //                 methodSpecificParams = {
    //                     centerRow,
    //                     centerCol,
    //                     radiusX,
    //                     radiusY,
    //                     fill: options.fill || false,
    //                     fillColor: options.fillColor || 'black',
    //                 };
    //                 break;
    //             case GridDrawMethod.drawEdgeArc:
    //                 const arcCenterRow = (this.startCell.row + this.endCell.row) / 2;
    //                 const arcCenterCol = (this.startCell.col + this.endCell.col) / 2;
    //                 const radius = Math.max(
    //                     Math.abs(this.endCell.col - this.startCell.col),
    //                     Math.abs(this.endCell.row - this.startCell.row)
    //                 ) / 2;
    //                 methodSpecificParams = {
    //                     centerRow: arcCenterRow,
    //                     centerCol: arcCenterCol,
    //                     radius,
    //                     startAngle: options.startAngle || 0,
    //                     endAngle: options.endAngle || 2 * Math.PI,
    //                     fill: options.fill || false,
    //                     fillColor: options.fillColor || 'black',
    //                 };
    //                 break;
    //             case GridDrawMethod.drawEdgeQuadraticCurve:
    //                 methodSpecificParams = {
    //                     startRow: this.startCell.row,
    //                     startCol: this.startCell.col,
    //                     controlRow: options.controlRow || Math.floor((this.startCell.row + this.endCell.row) / 2),
    //                     controlCol: options.controlCol || Math.floor((this.startCell.col + this.endCell.col) / 2),
    //                     endRow: this.endCell.row,
    //                     endCol: this.endCell.col,
    //                 };
    //                 break;
    //             case GridDrawMethod.drawEdgeBezierCurve:
    //                 methodSpecificParams = {
    //                     startRow: this.startCell.row,
    //                     startCol: this.startCell.col,
    //                     control1Row: options.control1Row || Math.floor((this.startCell.row * 2 + this.endCell.row) / 3),
    //                     control1Col: options.control1Col || Math.floor((this.startCell.col * 2 + this.endCell.col) / 3),
    //                     control2Row: options.control2Row || Math.floor((this.startCell.row + this.endCell.row * 2) / 3),
    //                     control2Col: options.control2Col || Math.floor((this.startCell.col + this.endCell.col * 2) / 3),
    //                     endRow: this.endCell.row,
    //                     endCol: this.endCell.col,
    //                 };
    //                 break;
    //             case GridDrawMethod.drawEdgePolygon:
    //                 methodSpecificParams = {
    //                     points: options.points || [
    //                         { row: this.startCell.row, col: this.startCell.col },
    //                         { row: this.startCell.row, col: this.endCell.col },
    //                         { row: this.endCell.row, col: this.endCell.col },
    //                         { row: this.endCell.row, col: this.startCell.col }
    //                     ],
    //                     fill: options.fill || false,
    //                     fillColor: options.fillColor || 'black',
    //                 };
    //                 break;
    //             default:
    //                 console.error('Unsupported edge method:', options.edgeMethod);
    //                 return;
    //         }

    //         const params = { ...baseParams, ...methodSpecificParams };
    //         GridDrawMethod.drawEdge(params);
    //     }
    // }

    // getOptionUI(methodName) {
    //     if (['startEdge', 'drawEdge', 'endEdge'].includes(methodName)) {
    //         return (container, options, updateOptions) => {
    //             container.innerHTML = '';

    //             const updateAllOptions = (newOptions) => {
    //                 ['startEdge', 'drawEdge', 'endEdge'].forEach(method => {
    //                     this.updateMethodOptions(method, newOptions);
    //                 });
    //                 updateOptions(newOptions);
    //             };

    //             // Edge method selector
    //             const edgeMethodLabel = document.createElement('label');
    //             edgeMethodLabel.textContent = 'Edge Method:';
    //             edgeMethodLabel.style.display = 'block';

    //             const edgeMethodSelect = document.createElement('select');
    //             edgeMethodSelect.innerHTML = `
    //                 <option value="drawEdgeLine" ${options.edgeMethod === GridDrawMethod.drawEdgeLine ? 'selected' : ''}>Line</option>
    //                 <option value="drawEdgeRect" ${options.edgeMethod === GridDrawMethod.drawEdgeRect ? 'selected' : ''}>Rectangle</option>
    //                 <option value="drawEdgeEllipse" ${options.edgeMethod === GridDrawMethod.drawEdgeEllipse ? 'selected' : ''}>Ellipse</option>
    //                 <option value="drawEdgeArc" ${options.edgeMethod === GridDrawMethod.drawEdgeArc ? 'selected' : ''}>Arc</option>
    //                 <option value="drawEdgeQuadraticCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeQuadraticCurve ? 'selected' : ''}>Quadratic Curve</option>
    //                 <option value="drawEdgeBezierCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeBezierCurve ? 'selected' : ''}>Bezier Curve</option>
    //                 <option value="drawEdgePolygon" ${options.edgeMethod === GridDrawMethod.drawEdgePolygon ? 'selected' : ''}>Polygon</option>
    //             `;
    //             edgeMethodSelect.addEventListener('change', (e) => {
    //                 updateAllOptions({ edgeMethod: GridDrawMethod[e.target.value] });
    //                 updateUIBasedOnMethod(GridDrawMethod[e.target.value]);
    //             });

    //             // Line color input
    //             const lineColorLabel = document.createElement('label');
    //             lineColorLabel.textContent = 'Line Color:';
    //             lineColorLabel.style.display = 'block';

    //             const lineColorInput = document.createElement('input');
    //             lineColorInput.type = 'color';
    //             lineColorInput.value = colorToHex(this.currentColor);
    //             lineColorInput.addEventListener('change', (e) => {
    //                 const newColor = hexToColor(e.target.value);
    //                 this.currentColor = newColor;
    //                 updateAllOptions({ lineColor: this.colorToRGBAString(newColor) });
    //             });

    //             // Line width input
    //             const lineWidthLabel = document.createElement('label');
    //             lineWidthLabel.textContent = 'Line Width:';
    //             lineWidthLabel.style.display = 'block';

    //             const lineWidthInput = document.createElement('input');
    //             lineWidthInput.type = 'number';
    //             lineWidthInput.min = '1';
    //             lineWidthInput.max = '10';
    //             lineWidthInput.value = options.lineWidth || 1;
    //             lineWidthInput.addEventListener('change', (e) => {
    //                 updateAllOptions({ lineWidth: parseInt(e.target.value) });
    //             });

    //             // Fill option
    //             const fillLabel = document.createElement('label');
    //             fillLabel.textContent = 'Fill:';
    //             fillLabel.style.display = 'block';

    //             const fillCheckbox = document.createElement('input');
    //             fillCheckbox.type = 'checkbox';
    //             fillCheckbox.checked = options.fill || false;
    //             fillCheckbox.addEventListener('change', (e) => {
    //                 updateAllOptions({ fill: e.target.checked });
    //             });

    //             // Fill color input
    //             const fillColorLabel = document.createElement('label');
    //             fillColorLabel.textContent = 'Fill Color:';
    //             fillColorLabel.style.display = 'block';

    //             const fillColorInput = document.createElement('input');
    //             fillColorInput.type = 'color';
    //             fillColorInput.value = options.fillColor || '#000000';
    //             fillColorInput.addEventListener('change', (e) => {
    //                 updateAllOptions({ fillColor: e.target.value });
    //             });

    //             // Additional options container
    //             const additionalOptionsContainer = document.createElement('div');
    //             additionalOptionsContainer.id = 'additionalOptions';

    //             // Function to update UI based on selected method
    //             const updateUIBasedOnMethod = (method) => {
    //                 additionalOptionsContainer.innerHTML = '';
    //                 switch (method) {
    //                     case GridDrawMethod.drawEdgeArc:
    //                         // Add inputs for start and end angles
    //                         const startAngleInput = createNumberInput('Start Angle', options.startAngle || 0, (value) => updateAllOptions({ startAngle: value }));
    //                         const endAngleInput = createNumberInput('End Angle', options.endAngle || Math.PI * 2, (value) => updateAllOptions({ endAngle: value }));
    //                         additionalOptionsContainer.appendChild(startAngleInput);
    //                         additionalOptionsContainer.appendChild(endAngleInput);
    //                         break;
    //                     case GridDrawMethod.drawEdgeQuadraticCurve:
    //                     case GridDrawMethod.drawEdgeBezierCurve:
    //                         // Add inputs for control points
    //                         const controlPointInputs = createControlPointInputs(method, options, updateAllOptions);
    //                         controlPointInputs.forEach(input => additionalOptionsContainer.appendChild(input));
    //                         break;
    //                     case GridDrawMethod.drawEdgePolygon:
    //                         // Add button to add more points
    //                         const addPointButton = document.createElement('button');
    //                         addPointButton.textContent = 'Add Point';
    //                         addPointButton.addEventListener('click', () => {
    //                             const newPoint = { row: 0, col: 0 };
    //                             const newPoints = [...(options.points || []), newPoint];
    //                             updateAllOptions({ points: newPoints });
    //                             updateUIBasedOnMethod(method);
    //                         });
    //                         additionalOptionsContainer.appendChild(addPointButton);
    //                         // Display current points
    //                         if (options.points) {
    //                             options.points.forEach((point, index) => {
    //                                 const pointInputs = createPointInputs(index, point, (newPoint) => {
    //                                     const newPoints = [...options.points];
    //                                     newPoints[index] = newPoint;
    //                                     updateAllOptions({ points: newPoints });
    //                                 });
    //                                 additionalOptionsContainer.appendChild(pointInputs);
    //                             });
    //                         }
    //                         break;
    //                 }
    //             };

    //             // Helper function to create number inputs
    //             const createNumberInput = (label, value, onChange) => {
    //                 const container = document.createElement('div');
    //                 const labelElement = document.createElement('label');
    //                 labelElement.textContent = label;
    //                 const input = document.createElement('input');
    //                 input.type = 'number';
    //                 input.value = value;
    //                 input.addEventListener('change', (e) => onChange(parseFloat(e.target.value)));
    //                 container.appendChild(labelElement);
    //                 container.appendChild(input);
    //                 return container;
    //             };

    //             // Helper function to create control point inputs
    //             const createControlPointInputs = (method, options, updateAllOptions) => {
    //                 const inputs = [];
    //                 if (method === GridDrawMethod.drawEdgeQuadraticCurve) {
    //                     inputs.push(createNumberInput('Control Row', options.controlRow || 0, (value) => updateAllOptions({ controlRow: value })));
    //                     inputs.push(createNumberInput('Control Col', options.controlCol || 0, (value) => updateAllOptions({ controlCol: value })));
    //                 } else if (method === GridDrawMethod.drawEdgeBezierCurve) {
    //                     inputs.push(createNumberInput('Control 1 Row', options.control1Row || 0, (value) => updateAllOptions({ control1Row: value })));
    //                     inputs.push(createNumberInput('Control 1 Col', options.control1Col || 0, (value) => updateAllOptions({ control1Col: value })));
    //                     inputs.push(createNumberInput('Control 2 Row', options.control2Row || 0, (value) => updateAllOptions({ control2Row: value })));
    //                     inputs.push(createNumberInput('Control 2 Col', options.control2Col || 0, (value) => updateAllOptions({ control2Col: value })));
    //                 }
    //                 return inputs;
    //             };

    //             // Helper function to create point inputs for polygon
    //             const createPointInputs = (index, point, onChange) => {
    //                 const container = document.createElement('div');
    //                 container.innerHTML = `Point ${index + 1}:`;
    //                 const rowInput = createNumberInput('Row', point.row, (value) => onChange({ ...point, row: value }));
    //                 const colInput = createNumberInput('Col', point.col, (value) => onChange({ ...point, col: value }));
    //                 container.appendChild(rowInput);
    //                 container.appendChild(colInput);
    //                 return container;
    //             };

    //             // Add all elements to the container
    //             container.appendChild(edgeMethodLabel);
    //             container.appendChild(edgeMethodSelect);
    //             container.appendChild(lineColorLabel);
    //             container.appendChild(lineColorInput);
    //             container.appendChild(lineWidthLabel);
    //             container.appendChild(lineWidthInput);
    //             container.appendChild(fillLabel);
    //             container.appendChild(fillCheckbox);
    //             container.appendChild(fillColorLabel);
    //             container.appendChild(fillColorInput);
    //             container.appendChild(additionalOptionsContainer);

    //             // Initialize UI based on current method
    //             updateUIBasedOnMethod(options.edgeMethod);
    //         };
    //     }
    //     return null;
    // }

    drawEdgeOnLayer(layer, options) {
        if (this.points.length > 1) {

            console.log('drawEdgeOnLayer');
            console.log('lastDrawingCellIndex', this.lastDrawingCellIndex);

            const baseParams = {
                ctx: layer.ctx,
                cellWidth: layer.cellWidth,
                cellHeight: layer.cellHeight,
                lineColor: options.lineColor,
                lineWidth: options.lineWidth,
                fill: options.fill,
                fillColor: options.fillColor,
                drawMethod: options.edgeMethod,                
            };

            options = {...options, ...{isReadyToDraw: false, lastDrawingCell: this.lastDrawingCell, lastDrawingCellIndex: this.lastDrawingCellIndex}}

            const methodParams = GridDrawMethod.createMethodSpecificParams(options.edgeMethod, this.points, options);
            if (!methodParams.isReadyToDraw) {
                return methodParams;
            }

            console.log('methodParams', methodParams)

            const params = { ...baseParams, ...methodParams };

            GridDrawMethod.drawEdge(params);
            return params;
        }
    }

    getOptionUI(methodName) {
        if (['startEdgePen', 'continueEdgePen', 'endEdgePen'].includes(methodName)) {
            return (container, options, updateOptions) => {
                container.innerHTML = '';

                const updateAllOptions = (newOptions) => {
                    ['startEdgePen', 'continueEdgePen', 'endEdgePen'].forEach(method => {
                        this.updateMethodOptions(method, newOptions);
                    });
                    updateOptions(newOptions);
                };

                // Curve type selector
                const curveTypeLabel = document.createElement('label');
                curveTypeLabel.textContent = 'Curve Type:';
                const curveTypeSelect = document.createElement('select');
                curveTypeSelect.innerHTML = `
                    <option value="drawEdgeLine" ${options.edgeMethod === GridDrawMethod.drawEdgeLine ? 'selected' : ''}>Line</option>
                    <option value="drawEdgeArc" ${options.edgeMethod === GridDrawMethod.drawEdgeArc ? 'selected' : ''}>Arc</option>
                    <option value="drawEdgeQuadraticCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeQuadraticCurve ? 'selected' : ''}>Quadratic Curve</option>
                    <option value="drawEdgeCubicCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeCubicCurve ? 'selected' : ''}>Cubic Curve</option>
                    <option value="drawEdgeQuadraticBezierCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeQuadraticBezierCurve ? 'selected' : ''}>Quadratic Bezier</option>
                    <option value="drawEdgeBezierCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeBezierCurve ? 'selected' : ''}>Cubic Bezier</option>
                    <option value="drawEdgeRect" ${options.edgeMethod === GridDrawMethod.drawEdgeRect ? 'selected' : ''}>Rectangle</option>
                    <option value="drawEdgeEllipse" ${options.edgeMethod === GridDrawMethod.drawEdgeEllipse ? 'selected' : ''}>Ellipse</option>
                    <option value="drawEdgePolygon" ${options.edgeMethod === GridDrawMethod.drawEdgePolygon ? 'selected' : ''}>Polygon</option>
                    <option value="drawBSpline" ${options.edgeMethod === GridDrawMethod.drawBSpline ? 'selected' : ''}>B-Spline</option>
                    <option value="drawHermiteSpline" ${options.edgeMethod === GridDrawMethod.drawHermiteSpline ? 'selected' : ''}>Hermite Spline</option>
                    <option value="drawCardinalSpline" ${options.edgeMethod === GridDrawMethod.drawCardinalSpline ? 'selected' : ''}>Cardinal Spline</option>
                    <option value="drawNURBS" ${options.edgeMethod === GridDrawMethod.drawNURBS ? 'selected' : ''}>NURBS</option>
                `;
                curveTypeSelect.addEventListener('change', (e) => {
                    updateAllOptions({ edgeMethod: GridDrawMethod[e.target.value] });
                });

                // Line color input
                const lineColorLabel = document.createElement('label');
                lineColorLabel.textContent = 'Line Color:';
                const lineColorInput = document.createElement('input');
                lineColorInput.type = 'color';
                lineColorInput.value = colorToHex(this.currentColor);
                lineColorInput.addEventListener('change', (e) => {
                    const newColor = hexToColor(e.target.value);
                    this.currentColor = newColor;
                    updateAllOptions({ lineColor: this.colorToRGBAString(newColor) });
                });

                // Line width input
                const lineWidthLabel = document.createElement('label');
                lineWidthLabel.textContent = 'Line Width:';
                const lineWidthInput = document.createElement('input');
                lineWidthInput.type = 'number';
                lineWidthInput.min = '1';
                lineWidthInput.max = '10';
                lineWidthInput.value = options.lineWidth || 1;
                lineWidthInput.addEventListener('change', (e) => {
                    updateAllOptions({ lineWidth: parseInt(e.target.value) });
                });

                // Smoothing input
                const smoothingLabel = document.createElement('label');
                smoothingLabel.textContent = 'Smoothing:';
                const smoothingInput = document.createElement('input');
                smoothingInput.type = 'range';
                smoothingInput.min = '0';
                smoothingInput.max = '1';
                smoothingInput.step = '0.1';
                smoothingInput.value = options.smoothing || 0;
                smoothingInput.addEventListener('input', (e) => {
                    updateAllOptions({ smoothing: parseFloat(e.target.value) });
                });

                // // Fill checkbox
                // const fillLabel = document.createElement('label');
                // fillLabel.textContent = 'Fill:';
                // const fillCheckbox = document.createElement('input');
                // fillCheckbox.type = 'checkbox';
                // fillCheckbox.checked = options.fill || false;
                // fillCheckbox.addEventListener('change', (e) => {
                //     updateAllOptions({ fill: e.target.checked });
                // });

                // // Fill color input
                // const fillColorLabel = document.createElement('label');
                // fillColorLabel.textContent = 'Fill Color:';
                // const fillColorInput = document.createElement('input');
                // fillColorInput.type = 'color';
                // fillColorInput.value = colorToHex(hexToColor(options.fillColor));
                // fillColorInput.addEventListener('change', (e) => {
                //     updateAllOptions({ fillColor: this.colorToRGBAString(hexToColor(e.target.value)) });
                // });

                container.appendChild(curveTypeLabel);
                container.appendChild(curveTypeSelect);
                container.appendChild(lineColorLabel);
                container.appendChild(lineColorInput);
                container.appendChild(lineWidthLabel);
                container.appendChild(lineWidthInput);
                container.appendChild(smoothingLabel);
                container.appendChild(smoothingInput);
                // container.appendChild(fillLabel);
                // container.appendChild(fillCheckbox);
                // container.appendChild(fillColorLabel);
                // container.appendChild(fillColorInput);
            };
        }
        return null;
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
            lineColor: this.colorToRGBAString(this.currentColor),
            lineWidth: 1,
            smoothing: 0,
            fill: false,
            fillColor: this.colorToRGBAString(new Color(255, 255, 255)),
            curveType: 'line',
            controlPoints: []
        };
        this.setActionMethod('LeftDown', 'startEdgePen', defaultOptions);
        this.setActionMethod('LeftDrag', 'continueEdgePen', defaultOptions);
        this.setActionMethod('LeftUp', 'endEdgePen', defaultOptions);
        this.setActionMethod('RightClick', 'pickColor');
    }

    startEdgePen(e, layerHolder, cell, options) {
        this.isDrawing = true;
        this.points = [cell];
        this.drawTempEdge(layerHolder, options);
    }

    continueEdgePen(e, layerHolder, cell, options) {
        if (this.isDrawing) {
            this.points.push(cell);
            this.drawTempEdge(layerHolder, options);
        }
    }

    endEdgePen(e, layerHolder, cell, options) {
        if (this.isDrawing) {
            this.points.push(cell);
            this.drawFinalEdge(layerHolder, options);
            this.isDrawing = false;
            this.points = [];
        }
    }

    drawEdgeOnLayer(layer, options) {
        if (this.points.length > 1) {
            const baseParams = {
                ctx: layer.ctx,
                cellWidth: layer.cellWidth,
                cellHeight: layer.cellHeight,
                lineColor: options.lineColor,
                lineWidth: options.lineWidth,
                fill: options.fill,
                fillColor: options.fillColor
            };

            const methodParams = GridDrawMethod.createMethodSpecificParams(options.edgeMethod, this.points, options);
            const params = { ...baseParams, ...methodParams };

            GridDrawMethod.drawEdge(params);
        }
    }

    getOptionUI(methodName) {
        if (['startEdgePen', 'continueEdgePen', 'endEdgePen'].includes(methodName)) {
            return (container, options, updateOptions) => {
                container.innerHTML = '';

                const updateAllOptions = (newOptions) => {
                    ['startEdgePen', 'continueEdgePen', 'endEdgePen'].forEach(method => {
                        this.updateMethodOptions(method, newOptions);
                    });
                    updateOptions(newOptions);
                };

                // Curve type selector
                const curveTypeLabel = document.createElement('label');
                curveTypeLabel.textContent = 'Curve Type:';
                const curveTypeSelect = document.createElement('select');
                curveTypeSelect.innerHTML = `
                    <option value="drawEdgeLine" ${options.edgeMethod === GridDrawMethod.drawEdgeLine ? 'selected' : ''}>Line</option>
                    <option value="drawEdgeArc" ${options.edgeMethod === GridDrawMethod.drawEdgeArc ? 'selected' : ''}>Arc</option>
                    <option value="drawEdgeQuadraticCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeQuadraticCurve ? 'selected' : ''}>Quadratic Curve</option>
                    <option value="drawEdgeCubicCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeCubicCurve ? 'selected' : ''}>Cubic Curve</option>
                    <option value="drawEdgeQuadraticBezierCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeQuadraticBezierCurve ? 'selected' : ''}>Quadratic Bezier</option>
                    <option value="drawEdgeBezierCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeBezierCurve ? 'selected' : ''}>Cubic Bezier</option>
                    <option value="drawEdgeRect" ${options.edgeMethod === GridDrawMethod.drawEdgeRect ? 'selected' : ''}>Rectangle</option>
                    <option value="drawEdgeEllipse" ${options.edgeMethod === GridDrawMethod.drawEdgeEllipse ? 'selected' : ''}>Ellipse</option>
                    <option value="drawEdgePolygon" ${options.edgeMethod === GridDrawMethod.drawEdgePolygon ? 'selected' : ''}>Polygon</option>
                    <option value="drawBSpline" ${options.edgeMethod === GridDrawMethod.drawBSpline ? 'selected' : ''}>B-Spline</option>
                    <option value="drawHermiteSpline" ${options.edgeMethod === GridDrawMethod.drawHermiteSpline ? 'selected' : ''}>Hermite Spline</option>
                    <option value="drawCardinalSpline" ${options.edgeMethod === GridDrawMethod.drawCardinalSpline ? 'selected' : ''}>Cardinal Spline</option>
                    <option value="drawNURBS" ${options.edgeMethod === GridDrawMethod.drawNURBS ? 'selected' : ''}>NURBS</option>
                `;
                curveTypeSelect.addEventListener('change', (e) => {
                    updateAllOptions({ edgeMethod: GridDrawMethod[e.target.value] });
                });

                // Line color input
                const lineColorLabel = document.createElement('label');
                lineColorLabel.textContent = 'Line Color:';
                const lineColorInput = document.createElement('input');
                lineColorInput.type = 'color';
                lineColorInput.value = colorToHex(this.currentColor);
                lineColorInput.addEventListener('change', (e) => {
                    const newColor = hexToColor(e.target.value);
                    this.currentColor = newColor;
                    updateAllOptions({ lineColor: this.colorToRGBAString(newColor) });
                });

                // Line width input
                const lineWidthLabel = document.createElement('label');
                lineWidthLabel.textContent = 'Line Width:';
                const lineWidthInput = document.createElement('input');
                lineWidthInput.type = 'number';
                lineWidthInput.min = '1';
                lineWidthInput.max = '10';
                lineWidthInput.value = options.lineWidth || 1;
                lineWidthInput.addEventListener('change', (e) => {
                    updateAllOptions({ lineWidth: parseInt(e.target.value) });
                });

                // Smoothing input
                const smoothingLabel = document.createElement('label');
                smoothingLabel.textContent = 'Smoothing:';
                const smoothingInput = document.createElement('input');
                smoothingInput.type = 'range';
                smoothingInput.min = '0';
                smoothingInput.max = '1';
                smoothingInput.step = '0.1';
                smoothingInput.value = options.smoothing || 0;
                smoothingInput.addEventListener('input', (e) => {
                    updateAllOptions({ smoothing: parseFloat(e.target.value) });
                });

                // Fill checkbox
                const fillLabel = document.createElement('label');
                fillLabel.textContent = 'Fill:';
                const fillCheckbox = document.createElement('input');
                fillCheckbox.type = 'checkbox';
                fillCheckbox.checked = options.fill || false;
                fillCheckbox.addEventListener('change', (e) => {
                    updateAllOptions({ fill: e.target.checked });
                });

                // Fill color input
                const fillColorLabel = document.createElement('label');
                fillColorLabel.textContent = 'Fill Color:';
                const fillColorInput = document.createElement('input');
                fillColorInput.type = 'color';
                fillColorInput.value = colorToHex(hexToColor(options.fillColor));
                fillColorInput.addEventListener('change', (e) => {
                    updateAllOptions({ fillColor: this.colorToRGBAString(hexToColor(e.target.value)) });
                });

                container.appendChild(curveTypeLabel);
                container.appendChild(curveTypeSelect);
                container.appendChild(lineColorLabel);
                container.appendChild(lineColorInput);
                container.appendChild(lineWidthLabel);
                container.appendChild(lineWidthInput);
                container.appendChild(smoothingLabel);
                container.appendChild(smoothingInput);
                container.appendChild(fillLabel);
                container.appendChild(fillCheckbox);
                container.appendChild(fillColorLabel);
                container.appendChild(fillColorInput);
            };
        }
        return null;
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
            lineColor: this.colorToRGBAString(this.currentColor),
            lineWidth: 1,
            fill: false,
            fillColor: this.colorToRGBAString(new Color(255, 255, 255))
        };
        this.setActionMethod('LeftDown', 'setFirstPoint', defaultOptions);
        this.setActionMethod('LeftUp', 'setSecondPoint', defaultOptions);
        this.setActionMethod('RightClick', 'pickColor');
    }

    setFirstPoint(e, layerHolder, cell, options) {
        this.firstPoint = cell;
        this.drawTempEdge(layerHolder, options);
    }

    setSecondPoint(e, layerHolder, cell, options) {
        if (this.firstPoint) {
            this.drawFinalEdge(layerHolder, { ...options, points: [this.firstPoint, cell] });
            this.firstPoint = null;
        }
    }

    drawEdgeOnLayer(layer, options) {
        if (options.points && options.points.length === 2) {
            const baseParams = {
                ctx: layer.ctx,
                cellWidth: layer.cellWidth,
                cellHeight: layer.cellHeight,
                lineColor: options.lineColor,
                lineWidth: options.lineWidth,
                fill: options.fill,
                fillColor: options.fillColor
            };

            const methodParams = GridDrawMethod.createMethodSpecificParams(options.edgeMethod, options.points, options);
            const params = { ...baseParams, ...methodParams };

            GridDrawMethod.drawEdge(params);
        }
    }

    getOptionUI(methodName) {
        if (['startEdgePen', 'continueEdgePen', 'endEdgePen'].includes(methodName)) {
            return (container, options, updateOptions) => {
                container.innerHTML = '';

                const updateAllOptions = (newOptions) => {
                    ['startEdgePen', 'continueEdgePen', 'endEdgePen'].forEach(method => {
                        this.updateMethodOptions(method, newOptions);
                    });
                    updateOptions(newOptions);
                };

                // Curve type selector
                const curveTypeLabel = document.createElement('label');
                curveTypeLabel.textContent = 'Curve Type:';
                const curveTypeSelect = document.createElement('select');
                curveTypeSelect.innerHTML = `
                    <option value="drawEdgeLine" ${options.edgeMethod === GridDrawMethod.drawEdgeLine ? 'selected' : ''}>Line</option>
                    <option value="drawEdgeArc" ${options.edgeMethod === GridDrawMethod.drawEdgeArc ? 'selected' : ''}>Arc</option>
                    <option value="drawEdgeQuadraticCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeQuadraticCurve ? 'selected' : ''}>Quadratic Curve</option>
                    <option value="drawEdgeCubicCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeCubicCurve ? 'selected' : ''}>Cubic Curve</option>
                    <option value="drawEdgeQuadraticBezierCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeQuadraticBezierCurve ? 'selected' : ''}>Quadratic Bezier</option>
                    <option value="drawEdgeBezierCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeBezierCurve ? 'selected' : ''}>Cubic Bezier</option>
                    <option value="drawEdgeRect" ${options.edgeMethod === GridDrawMethod.drawEdgeRect ? 'selected' : ''}>Rectangle</option>
                    <option value="drawEdgeEllipse" ${options.edgeMethod === GridDrawMethod.drawEdgeEllipse ? 'selected' : ''}>Ellipse</option>
                    <option value="drawEdgePolygon" ${options.edgeMethod === GridDrawMethod.drawEdgePolygon ? 'selected' : ''}>Polygon</option>
                    <option value="drawBSpline" ${options.edgeMethod === GridDrawMethod.drawBSpline ? 'selected' : ''}>B-Spline</option>
                    <option value="drawHermiteSpline" ${options.edgeMethod === GridDrawMethod.drawHermiteSpline ? 'selected' : ''}>Hermite Spline</option>
                    <option value="drawCardinalSpline" ${options.edgeMethod === GridDrawMethod.drawCardinalSpline ? 'selected' : ''}>Cardinal Spline</option>
                    <option value="drawNURBS" ${options.edgeMethod === GridDrawMethod.drawNURBS ? 'selected' : ''}>NURBS</option>
                `;
                curveTypeSelect.addEventListener('change', (e) => {
                    updateAllOptions({ edgeMethod: GridDrawMethod[e.target.value] });
                });

                // Line color input
                const lineColorLabel = document.createElement('label');
                lineColorLabel.textContent = 'Line Color:';
                const lineColorInput = document.createElement('input');
                lineColorInput.type = 'color';
                lineColorInput.value = colorToHex(this.currentColor);
                lineColorInput.addEventListener('change', (e) => {
                    const newColor = hexToColor(e.target.value);
                    this.currentColor = newColor;
                    updateAllOptions({ lineColor: this.colorToRGBAString(newColor) });
                });

                // Line width input
                const lineWidthLabel = document.createElement('label');
                lineWidthLabel.textContent = 'Line Width:';
                const lineWidthInput = document.createElement('input');
                lineWidthInput.type = 'number';
                lineWidthInput.min = '1';
                lineWidthInput.max = '10';
                lineWidthInput.value = options.lineWidth || 1;
                lineWidthInput.addEventListener('change', (e) => {
                    updateAllOptions({ lineWidth: parseInt(e.target.value) });
                });

                // Smoothing input
                const smoothingLabel = document.createElement('label');
                smoothingLabel.textContent = 'Smoothing:';
                const smoothingInput = document.createElement('input');
                smoothingInput.type = 'range';
                smoothingInput.min = '0';
                smoothingInput.max = '1';
                smoothingInput.step = '0.1';
                smoothingInput.value = options.smoothing || 0;
                smoothingInput.addEventListener('input', (e) => {
                    updateAllOptions({ smoothing: parseFloat(e.target.value) });
                });

                // Fill checkbox
                const fillLabel = document.createElement('label');
                fillLabel.textContent = 'Fill:';
                const fillCheckbox = document.createElement('input');
                fillCheckbox.type = 'checkbox';
                fillCheckbox.checked = options.fill || false;
                fillCheckbox.addEventListener('change', (e) => {
                    updateAllOptions({ fill: e.target.checked });
                });

                // Fill color input
                const fillColorLabel = document.createElement('label');
                fillColorLabel.textContent = 'Fill Color:';
                const fillColorInput = document.createElement('input');
                fillColorInput.type = 'color';
                fillColorInput.value = colorToHex(hexToColor(options.fillColor));
                fillColorInput.addEventListener('change', (e) => {
                    updateAllOptions({ fillColor: this.colorToRGBAString(hexToColor(e.target.value)) });
                });

                container.appendChild(curveTypeLabel);
                container.appendChild(curveTypeSelect);
                container.appendChild(lineColorLabel);
                container.appendChild(lineColorInput);
                container.appendChild(lineWidthLabel);
                container.appendChild(lineWidthInput);
                container.appendChild(smoothingLabel);
                container.appendChild(smoothingInput);
                container.appendChild(fillLabel);
                container.appendChild(fillCheckbox);
                container.appendChild(fillColorLabel);
                container.appendChild(fillColorInput);
            };
        }
        return null;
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
            lineColor: this.colorToRGBAString(this.currentColor),
            lineWidth: 1,
            fill: false,
            fillColor: this.colorToRGBAString(new Color(255, 255, 255))
        };
        this.setActionMethod('LeftDown', 'addPoint', defaultOptions);
        this.setActionMethod('RightClick', 'finishEdge', defaultOptions);
    }
    
    addPoint(e, layerHolder, cell, options) {
        this.points.push(cell);
        if (this.points.length === 3) {
            this.drawFinalEdge(layerHolder, options);
            this.points = [];
        } else {
            this.drawTempEdge(layerHolder, options);
        }
    }
    
    finishEdge(e, layerHolder, cell, options) {
        if (this.points.length > 0) {
            this.drawFinalEdge(layerHolder, options);
            this.points = [];
        }
    }
    
    drawEdgeOnLayer(layer, options) {
        if (this.points.length === 3) {
            const baseParams = {
                ctx: layer.ctx,
                cellWidth: layer.cellWidth,
                cellHeight: layer.cellHeight,
                lineColor: options.lineColor,
                lineWidth: options.lineWidth,
                fill: options.fill,
                fillColor: options.fillColor
            };

            const methodParams = GridDrawMethod.createMethodSpecificParams(options.edgeMethod, this.points, options);
            const params = { ...baseParams, ...methodParams };

            GridDrawMethod.drawEdge(params);
        }
    }

    getOptionUI(methodName) {
        if (['startEdgePen', 'continueEdgePen', 'endEdgePen'].includes(methodName)) {
            return (container, options, updateOptions) => {
                container.innerHTML = '';

                const updateAllOptions = (newOptions) => {
                    ['startEdgePen', 'continueEdgePen', 'endEdgePen'].forEach(method => {
                        this.updateMethodOptions(method, newOptions);
                    });
                    updateOptions(newOptions);
                };

                // Curve type selector
                const curveTypeLabel = document.createElement('label');
                curveTypeLabel.textContent = 'Curve Type:';
                const curveTypeSelect = document.createElement('select');
                curveTypeSelect.innerHTML = `
                    <option value="drawEdgeLine" ${options.edgeMethod === GridDrawMethod.drawEdgeLine ? 'selected' : ''}>Line</option>
                    <option value="drawEdgeArc" ${options.edgeMethod === GridDrawMethod.drawEdgeArc ? 'selected' : ''}>Arc</option>
                    <option value="drawEdgeQuadraticCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeQuadraticCurve ? 'selected' : ''}>Quadratic Curve</option>
                    <option value="drawEdgeCubicCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeCubicCurve ? 'selected' : ''}>Cubic Curve</option>
                    <option value="drawEdgeQuadraticBezierCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeQuadraticBezierCurve ? 'selected' : ''}>Quadratic Bezier</option>
                    <option value="drawEdgeBezierCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeBezierCurve ? 'selected' : ''}>Cubic Bezier</option>
                    <option value="drawEdgeRect" ${options.edgeMethod === GridDrawMethod.drawEdgeRect ? 'selected' : ''}>Rectangle</option>
                    <option value="drawEdgeEllipse" ${options.edgeMethod === GridDrawMethod.drawEdgeEllipse ? 'selected' : ''}>Ellipse</option>
                    <option value="drawEdgePolygon" ${options.edgeMethod === GridDrawMethod.drawEdgePolygon ? 'selected' : ''}>Polygon</option>
                    <option value="drawBSpline" ${options.edgeMethod === GridDrawMethod.drawBSpline ? 'selected' : ''}>B-Spline</option>
                    <option value="drawHermiteSpline" ${options.edgeMethod === GridDrawMethod.drawHermiteSpline ? 'selected' : ''}>Hermite Spline</option>
                    <option value="drawCardinalSpline" ${options.edgeMethod === GridDrawMethod.drawCardinalSpline ? 'selected' : ''}>Cardinal Spline</option>
                    <option value="drawNURBS" ${options.edgeMethod === GridDrawMethod.drawNURBS ? 'selected' : ''}>NURBS</option>
                `;
                curveTypeSelect.addEventListener('change', (e) => {
                    updateAllOptions({ edgeMethod: GridDrawMethod[e.target.value] });
                });

                // Line color input
                const lineColorLabel = document.createElement('label');
                lineColorLabel.textContent = 'Line Color:';
                const lineColorInput = document.createElement('input');
                lineColorInput.type = 'color';
                lineColorInput.value = colorToHex(this.currentColor);
                lineColorInput.addEventListener('change', (e) => {
                    const newColor = hexToColor(e.target.value);
                    this.currentColor = newColor;
                    updateAllOptions({ lineColor: this.colorToRGBAString(newColor) });
                });

                // Line width input
                const lineWidthLabel = document.createElement('label');
                lineWidthLabel.textContent = 'Line Width:';
                const lineWidthInput = document.createElement('input');
                lineWidthInput.type = 'number';
                lineWidthInput.min = '1';
                lineWidthInput.max = '10';
                lineWidthInput.value = options.lineWidth || 1;
                lineWidthInput.addEventListener('change', (e) => {
                    updateAllOptions({ lineWidth: parseInt(e.target.value) });
                });

                // Smoothing input
                const smoothingLabel = document.createElement('label');
                smoothingLabel.textContent = 'Smoothing:';
                const smoothingInput = document.createElement('input');
                smoothingInput.type = 'range';
                smoothingInput.min = '0';
                smoothingInput.max = '1';
                smoothingInput.step = '0.1';
                smoothingInput.value = options.smoothing || 0;
                smoothingInput.addEventListener('input', (e) => {
                    updateAllOptions({ smoothing: parseFloat(e.target.value) });
                });

                // Fill checkbox
                const fillLabel = document.createElement('label');
                fillLabel.textContent = 'Fill:';
                const fillCheckbox = document.createElement('input');
                fillCheckbox.type = 'checkbox';
                fillCheckbox.checked = options.fill || false;
                fillCheckbox.addEventListener('change', (e) => {
                    updateAllOptions({ fill: e.target.checked });
                });

                // Fill color input
                const fillColorLabel = document.createElement('label');
                fillColorLabel.textContent = 'Fill Color:';
                const fillColorInput = document.createElement('input');
                fillColorInput.type = 'color';
                fillColorInput.value = colorToHex(hexToColor(options.fillColor));
                fillColorInput.addEventListener('change', (e) => {
                    updateAllOptions({ fillColor: this.colorToRGBAString(hexToColor(e.target.value)) });
                });

                container.appendChild(curveTypeLabel);
                container.appendChild(curveTypeSelect);
                container.appendChild(lineColorLabel);
                container.appendChild(lineColorInput);
                container.appendChild(lineWidthLabel);
                container.appendChild(lineWidthInput);
                container.appendChild(smoothingLabel);
                container.appendChild(smoothingInput);
                container.appendChild(fillLabel);
                container.appendChild(fillCheckbox);
                container.appendChild(fillColorLabel);
                container.appendChild(fillColorInput);
            };
        }
        return null;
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
            lineColor: this.colorToRGBAString(this.currentColor),
            lineWidth: 1,
            fill: false,
            fillColor: this.colorToRGBAString(new Color(255, 255, 255))
        };
        this.setActionMethod('LeftDown', 'addPoint', defaultOptions);
        this.setActionMethod('RightClick', 'finishEdge', defaultOptions);
    }
    
    addPoint(e, layerHolder, cell, options) {
        this.points.push(cell);
        if (this.points.length === 4) {
            this.drawFinalEdge(layerHolder, options);
            this.points = [];
        } else {
            this.drawTempEdge(layerHolder, options);
        }
    }
    
    finishEdge(e, layerHolder, cell, options) {
        if (this.points.length > 0) {
            this.drawFinalEdge(layerHolder, options);
            this.points = [];
        }
    }
    
    drawEdgeOnLayer(layer, options) {
        if (this.points.length === 4) {
            const baseParams = {
                ctx: layer.ctx,
                cellWidth: layer.cellWidth,
                cellHeight: layer.cellHeight,
                lineColor: options.lineColor,
                lineWidth: options.lineWidth,
                fill: options.fill,
                fillColor: options.fillColor
            };

            const methodParams = GridDrawMethod.createMethodSpecificParams(options.edgeMethod, this.points, options);
            const params = { ...baseParams, ...methodParams };

            GridDrawMethod.drawEdge(params);
        }
    }

    getOptionUI(methodName) {
        if (['startEdgePen', 'continueEdgePen', 'endEdgePen'].includes(methodName)) {
            return (container, options, updateOptions) => {
                container.innerHTML = '';

                const updateAllOptions = (newOptions) => {
                    ['startEdgePen', 'continueEdgePen', 'endEdgePen'].forEach(method => {
                        this.updateMethodOptions(method, newOptions);
                    });
                    updateOptions(newOptions);
                };

                // Curve type selector
                const curveTypeLabel = document.createElement('label');
                curveTypeLabel.textContent = 'Curve Type:';
                const curveTypeSelect = document.createElement('select');
                curveTypeSelect.innerHTML = `
                    <option value="drawEdgeLine" ${options.edgeMethod === GridDrawMethod.drawEdgeLine ? 'selected' : ''}>Line</option>
                    <option value="drawEdgeArc" ${options.edgeMethod === GridDrawMethod.drawEdgeArc ? 'selected' : ''}>Arc</option>
                    <option value="drawEdgeQuadraticCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeQuadraticCurve ? 'selected' : ''}>Quadratic Curve</option>
                    <option value="drawEdgeCubicCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeCubicCurve ? 'selected' : ''}>Cubic Curve</option>
                    <option value="drawEdgeQuadraticBezierCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeQuadraticBezierCurve ? 'selected' : ''}>Quadratic Bezier</option>
                    <option value="drawEdgeBezierCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeBezierCurve ? 'selected' : ''}>Cubic Bezier</option>
                    <option value="drawEdgeRect" ${options.edgeMethod === GridDrawMethod.drawEdgeRect ? 'selected' : ''}>Rectangle</option>
                    <option value="drawEdgeEllipse" ${options.edgeMethod === GridDrawMethod.drawEdgeEllipse ? 'selected' : ''}>Ellipse</option>
                    <option value="drawEdgePolygon" ${options.edgeMethod === GridDrawMethod.drawEdgePolygon ? 'selected' : ''}>Polygon</option>
                    <option value="drawBSpline" ${options.edgeMethod === GridDrawMethod.drawBSpline ? 'selected' : ''}>B-Spline</option>
                    <option value="drawHermiteSpline" ${options.edgeMethod === GridDrawMethod.drawHermiteSpline ? 'selected' : ''}>Hermite Spline</option>
                    <option value="drawCardinalSpline" ${options.edgeMethod === GridDrawMethod.drawCardinalSpline ? 'selected' : ''}>Cardinal Spline</option>
                    <option value="drawNURBS" ${options.edgeMethod === GridDrawMethod.drawNURBS ? 'selected' : ''}>NURBS</option>
                `;
                curveTypeSelect.addEventListener('change', (e) => {
                    updateAllOptions({ edgeMethod: GridDrawMethod[e.target.value] });
                });

                // Line color input
                const lineColorLabel = document.createElement('label');
                lineColorLabel.textContent = 'Line Color:';
                const lineColorInput = document.createElement('input');
                lineColorInput.type = 'color';
                lineColorInput.value = colorToHex(this.currentColor);
                lineColorInput.addEventListener('change', (e) => {
                    const newColor = hexToColor(e.target.value);
                    this.currentColor = newColor;
                    updateAllOptions({ lineColor: this.colorToRGBAString(newColor) });
                });

                // Line width input
                const lineWidthLabel = document.createElement('label');
                lineWidthLabel.textContent = 'Line Width:';
                const lineWidthInput = document.createElement('input');
                lineWidthInput.type = 'number';
                lineWidthInput.min = '1';
                lineWidthInput.max = '10';
                lineWidthInput.value = options.lineWidth || 1;
                lineWidthInput.addEventListener('change', (e) => {
                    updateAllOptions({ lineWidth: parseInt(e.target.value) });
                });

                // Smoothing input
                const smoothingLabel = document.createElement('label');
                smoothingLabel.textContent = 'Smoothing:';
                const smoothingInput = document.createElement('input');
                smoothingInput.type = 'range';
                smoothingInput.min = '0';
                smoothingInput.max = '1';
                smoothingInput.step = '0.1';
                smoothingInput.value = options.smoothing || 0;
                smoothingInput.addEventListener('input', (e) => {
                    updateAllOptions({ smoothing: parseFloat(e.target.value) });
                });

                // Fill checkbox
                const fillLabel = document.createElement('label');
                fillLabel.textContent = 'Fill:';
                const fillCheckbox = document.createElement('input');
                fillCheckbox.type = 'checkbox';
                fillCheckbox.checked = options.fill || false;
                fillCheckbox.addEventListener('change', (e) => {
                    updateAllOptions({ fill: e.target.checked });
                });

                // Fill color input
                const fillColorLabel = document.createElement('label');
                fillColorLabel.textContent = 'Fill Color:';
                const fillColorInput = document.createElement('input');
                fillColorInput.type = 'color';
                fillColorInput.value = colorToHex(hexToColor(options.fillColor));
                fillColorInput.addEventListener('change', (e) => {
                    updateAllOptions({ fillColor: this.colorToRGBAString(hexToColor(e.target.value)) });
                });

                container.appendChild(curveTypeLabel);
                container.appendChild(curveTypeSelect);
                container.appendChild(lineColorLabel);
                container.appendChild(lineColorInput);
                container.appendChild(lineWidthLabel);
                container.appendChild(lineWidthInput);
                container.appendChild(smoothingLabel);
                container.appendChild(smoothingInput);
                container.appendChild(fillLabel);
                container.appendChild(fillCheckbox);
                container.appendChild(fillColorLabel);
                container.appendChild(fillColorInput);
            };
        }
        return null;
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
            lineColor: this.colorToRGBAString(this.currentColor),
            lineWidth: 1,
            closePath: false,
            fill: false,
            fillColor: this.colorToRGBAString(new Color(255, 255, 255))
        };
        this.setActionMethod('LeftDown', 'addPoint', defaultOptions);
        this.setActionMethod('RightClick', 'finishEdge', defaultOptions);
    }

    addPoint(e, layerHolder, cell, options) {
        this.points.push(cell);
        this.drawTempEdge(layerHolder, options);
    }

    finishEdge(e, layerHolder, cell, options) {
        if (this.points.length > 1) {
            this.drawFinalEdge(layerHolder, options);
            this.points = [];
        }
    }

    drawEdgeOnLayer(layer, options) {
        if (this.points.length > 1) {
            const baseParams = {
                ctx: layer.ctx,
                cellWidth: layer.cellWidth,
                cellHeight: layer.cellHeight,
                lineColor: options.lineColor,
                lineWidth: options.lineWidth,
                fill: options.fill,
                fillColor: options.fillColor,
                closePath: options.closePath
            };

            const methodParams = GridDrawMethod.createMethodSpecificParams(options.edgeMethod, this.points, options);
            const params = { ...baseParams, ...methodParams };

            GridDrawMethod.drawEdge(params);
        }
    }

    getOptionUI(methodName) {
        if (['startEdgePen', 'continueEdgePen', 'endEdgePen'].includes(methodName)) {
            return (container, options, updateOptions) => {
                container.innerHTML = '';

                const updateAllOptions = (newOptions) => {
                    ['startEdgePen', 'continueEdgePen', 'endEdgePen'].forEach(method => {
                        this.updateMethodOptions(method, newOptions);
                    });
                    updateOptions(newOptions);
                };

                // Curve type selector
                const curveTypeLabel = document.createElement('label');
                curveTypeLabel.textContent = 'Curve Type:';
                const curveTypeSelect = document.createElement('select');
                curveTypeSelect.innerHTML = `
                    <option value="drawEdgeLine" ${options.edgeMethod === GridDrawMethod.drawEdgeLine ? 'selected' : ''}>Line</option>
                    <option value="drawEdgeArc" ${options.edgeMethod === GridDrawMethod.drawEdgeArc ? 'selected' : ''}>Arc</option>
                    <option value="drawEdgeQuadraticCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeQuadraticCurve ? 'selected' : ''}>Quadratic Curve</option>
                    <option value="drawEdgeCubicCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeCubicCurve ? 'selected' : ''}>Cubic Curve</option>
                    <option value="drawEdgeQuadraticBezierCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeQuadraticBezierCurve ? 'selected' : ''}>Quadratic Bezier</option>
                    <option value="drawEdgeBezierCurve" ${options.edgeMethod === GridDrawMethod.drawEdgeBezierCurve ? 'selected' : ''}>Cubic Bezier</option>
                    <option value="drawEdgeRect" ${options.edgeMethod === GridDrawMethod.drawEdgeRect ? 'selected' : ''}>Rectangle</option>
                    <option value="drawEdgeEllipse" ${options.edgeMethod === GridDrawMethod.drawEdgeEllipse ? 'selected' : ''}>Ellipse</option>
                    <option value="drawEdgePolygon" ${options.edgeMethod === GridDrawMethod.drawEdgePolygon ? 'selected' : ''}>Polygon</option>
                    <option value="drawBSpline" ${options.edgeMethod === GridDrawMethod.drawBSpline ? 'selected' : ''}>B-Spline</option>
                    <option value="drawHermiteSpline" ${options.edgeMethod === GridDrawMethod.drawHermiteSpline ? 'selected' : ''}>Hermite Spline</option>
                    <option value="drawCardinalSpline" ${options.edgeMethod === GridDrawMethod.drawCardinalSpline ? 'selected' : ''}>Cardinal Spline</option>
                    <option value="drawNURBS" ${options.edgeMethod === GridDrawMethod.drawNURBS ? 'selected' : ''}>NURBS</option>
                `;
                curveTypeSelect.addEventListener('change', (e) => {
                    updateAllOptions({ edgeMethod: GridDrawMethod[e.target.value] });
                });

                // Line color input
                const lineColorLabel = document.createElement('label');
                lineColorLabel.textContent = 'Line Color:';
                const lineColorInput = document.createElement('input');
                lineColorInput.type = 'color';
                lineColorInput.value = colorToHex(this.currentColor);
                lineColorInput.addEventListener('change', (e) => {
                    const newColor = hexToColor(e.target.value);
                    this.currentColor = newColor;
                    updateAllOptions({ lineColor: this.colorToRGBAString(newColor) });
                });

                // Line width input
                const lineWidthLabel = document.createElement('label');
                lineWidthLabel.textContent = 'Line Width:';
                const lineWidthInput = document.createElement('input');
                lineWidthInput.type = 'number';
                lineWidthInput.min = '1';
                lineWidthInput.max = '10';
                lineWidthInput.value = options.lineWidth || 1;
                lineWidthInput.addEventListener('change', (e) => {
                    updateAllOptions({ lineWidth: parseInt(e.target.value) });
                });

                // Smoothing input
                const smoothingLabel = document.createElement('label');
                smoothingLabel.textContent = 'Smoothing:';
                const smoothingInput = document.createElement('input');
                smoothingInput.type = 'range';
                smoothingInput.min = '0';
                smoothingInput.max = '1';
                smoothingInput.step = '0.1';
                smoothingInput.value = options.smoothing || 0;
                smoothingInput.addEventListener('input', (e) => {
                    updateAllOptions({ smoothing: parseFloat(e.target.value) });
                });

                // Fill checkbox
                const fillLabel = document.createElement('label');
                fillLabel.textContent = 'Fill:';
                const fillCheckbox = document.createElement('input');
                fillCheckbox.type = 'checkbox';
                fillCheckbox.checked = options.fill || false;
                fillCheckbox.addEventListener('change', (e) => {
                    updateAllOptions({ fill: e.target.checked });
                });

                // Fill color input
                const fillColorLabel = document.createElement('label');
                fillColorLabel.textContent = 'Fill Color:';
                const fillColorInput = document.createElement('input');
                fillColorInput.type = 'color';
                fillColorInput.value = colorToHex(hexToColor(options.fillColor));
                fillColorInput.addEventListener('change', (e) => {
                    updateAllOptions({ fillColor: this.colorToRGBAString(hexToColor(e.target.value)) });
                });

                container.appendChild(curveTypeLabel);
                container.appendChild(curveTypeSelect);
                container.appendChild(lineColorLabel);
                container.appendChild(lineColorInput);
                container.appendChild(lineWidthLabel);
                container.appendChild(lineWidthInput);
                container.appendChild(smoothingLabel);
                container.appendChild(smoothingInput);
                container.appendChild(fillLabel);
                container.appendChild(fillCheckbox);
                container.appendChild(fillColorLabel);
                container.appendChild(fillColorInput);
            };
        }
        return null;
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
        if (!(layerHolder instanceof Board)) {
            console.log('penStart : layerHolder is not Board');
            return;
        }
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;

        this.thickness = options.thickness;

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

    widePenDraw(e, layerHolder, cell, options) {
        if (!(layerHolder instanceof Board)) return;
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;

        this.thickness = options.thickness;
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

    lineStart(e, layerHolder, cell, options) {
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

    lineMove(e, layerHolder, cell, options) {
        if (this.startCell) {
            layerHolder.clearSurface();
            this.drawSurfaceLine(layerHolder, this.startCell, cell, this.subColor, options);

            // console.log('lineMove');
            // console.log(layerHolder);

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

    init() {
        this.activate();
    }

    finalize() {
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
            parent: element.parentElement ? `${element.parentElement.tagName}${element.parentElement.id ? '#' + element.parentElement.id : ''}` : 'None',
            children: Array.from(element.children).map(child => `${child.tagName}${child.id ? '#' + child.id : ''}`).join(', ') || 'None',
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
            [1 / 9, 1 / 9, 1 / 9],
            [1 / 9, 1 / 9, 1 / 9],
            [1 / 9, 1 / 9, 1 / 9]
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







