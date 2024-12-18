
import { ToolManager } from './toolManager.js';
import { ToolFunction } from './toolFunctions.js';
import { Color, colorToPicker, hexToPicker, colorToFillStyle, fillStyleToColor } from '../color.js';
import { Board } from '../board/layerBoard/board.js';
import { PixelDataLayer, PixelCanvasLayer } from '../board/grid/pixel/pixelLayer.js';
import { RasterCanvasLayer } from '../board/raster/rasterLayer.js';
import { GridDrawMethod } from '../board/grid/gridDrawMethod.js';

import { BaseColorTool } from './tool.js';





export class BaseGridTool extends BaseColorTool {
    constructor(name, color = new Color(0, 0, 0)) {
        super(name, color);
        this.defaultOptions = {
            drawMethod: GridDrawMethod.drawSquareCell,
            drawBorder: false,
            borderColor: 'black',
            borderWidth: 1,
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

            //#region Draw method selector
            const drawMethodLabel = document.createElement('label');
            drawMethodLabel.textContent = 'Draw Method:';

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
            //#endregion Draw method selector

            //#region Draw border checkbox
            const drawBorderLabel = document.createElement('label');
            drawBorderLabel.textContent = 'Draw Border:';
            const drawBorderCheck = document.createElement('input');
            drawBorderCheck.type = 'checkbox';
            drawBorderCheck.checked = functionOptions.drawBorder;
            drawBorderCheck.addEventListener('change', (e) => {
                optionUpdateCallback({ drawBorder: e.target.checked });
            });
            //#endregion Draw border checkbox

            //#region Border color input
            const borderColorLabel = document.createElement('label');
            borderColorLabel.textContent = 'Border Color:';
            const borderColorInput = document.createElement('input');
            borderColorInput.type = 'color';
            borderColorInput.value = functionOptions.borderColor || '#000000';
            borderColorInput.addEventListener('change', (e) => {
                optionUpdateCallback({ borderColor: e.target.value });
            });
            //#endregion Border color input

            //#region Border width input
            const borderWidthLabel = document.createElement('label');
            borderWidthLabel.textContent = 'Border Width:';  
            const borderWidthInput = document.createElement('input');
            borderWidthInput.type = 'number';
            borderWidthInput.min = '1';
            borderWidthInput.max = '10';
            borderWidthInput.value = functionOptions.borderWidth || 1;
            borderWidthInput.addEventListener('change', (e) => {
                optionUpdateCallback({ borderWidth: parseInt(e.target.value) });
            });            
            //#endregion Border width input
         
            // Append all elements
            optionsContainer.appendChild(drawMethodLabel);
            optionsContainer.appendChild(drawMethodSelect);
            optionsContainer.appendChild(drawBorderLabel);
            optionsContainer.appendChild(drawBorderCheck);
            optionsContainer.appendChild(borderColorLabel);
            optionsContainer.appendChild(borderColorInput);
            optionsContainer.appendChild(borderWidthLabel);
            optionsContainer.appendChild(borderWidthInput);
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

    drawPoint(e, layerHolder, cellCoordinate, totalOptions) {
        this.drawCell(layerHolder, cellCoordinate, totalOptions);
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

    penStart(e, layerHolder, cellCoordinate, totalOptions) {
        this.drawCell(layerHolder, cellCoordinate, totalOptions);
        this.isDrawing = true;
        this.lastCell = cellCoordinate;
    }

    penDraw(e, layerHolder, cellCoordinate, totalOptions) {
        if (this.isDrawing && this.lastCell && (cellCoordinate.row !== this.lastCell.row || cellCoordinate.col !== this.lastCell.col)) {
            this.drawGridLine(layerHolder, this.lastCell, cellCoordinate, totalOptions);
            this.lastCell = cellCoordinate;
        }
    }

    drawGridLine(layerHolder, startCellCoordinate, endCellCoordinate, options) {
        const dx = Math.abs(endCellCoordinate.col - startCellCoordinate.col);
        const dy = Math.abs(endCellCoordinate.row - startCellCoordinate.row);
        const sx = startCellCoordinate.col < endCellCoordinate.col ? 1 : -1;
        const sy = startCellCoordinate.row < endCellCoordinate.row ? 1 : -1;
        let err = dx - dy;

        let currentCell = { ...startCellCoordinate };

        while (true) {
            this.drawCell(layerHolder, currentCell, options);
            if (currentCell.col === endCellCoordinate.col && currentCell.row === endCellCoordinate.row) break;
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

    penEnd(e, layerHolder, cellCoordinate, totalOptions) {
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

    startEdgePen(e, layerHolder, cell, totalOptions) {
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
        this.drawEdgeOnLayer(currentLayer, totalOptions);
        layerHolder.draw();        
    }

    continueEdgePen(e, layerHolder, cell, totalOptions) {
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
            const result = this.drawEdgeOnLayer(currentLayer, totalOptions);

            if (!result || (result && !result.isReadyToDraw)) {
                return;
            }

            layerHolder.draw();
            this.lastDrawingCell = cell;
            this.lastDrawingCellIndex = this.points.length - 1;
        }
    }    

    endEdgePen(e, layerHolder, cell, totalOptions) {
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
            this.drawEdgeOnLayer(currentLayer, totalOptions);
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

    drawEdgeOnLayer(layer, totalOptions) {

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
    
            const combinedOptions = {...totalOptions, ...this.toolOptions, ...additionalOptions};
            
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
            ToolManager.getInstance().updateCurrentToolDisplay();
        });        

        const fillCheckbox = document.createElement('input');
        fillCheckbox.type = 'checkbox';
        fillCheckbox.checked = toolOptions.fill;
        fillCheckbox.addEventListener('change', (e) => {

            //毎回呼ばないと古いOptionsが残ります。
            const currentToolOptions = ToolManager.getInstance().getToolOptions(this);
            currentToolOptions.fill = e.target.checked;
            updateCallback(currentToolOptions);
            ToolManager.getInstance().updateCurrentToolDisplay();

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
            ToolManager.getInstance().updateCurrentToolDisplay();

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
            ToolManager.getInstance().updateCurrentToolDisplay();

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
            ToolManager.getInstance().updateCurrentToolDisplay();
            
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

    startEdgePen(e, layerHolder, cell, totalOptions) {
        this.isDrawing = true;
        this.points = [cell];
        this.drawTempEdge(layerHolder, totalOptions);
    }

    continueEdgePen(e, layerHolder, cell, totalOptions) {
        if (this.isDrawing) {
            this.points.push(cell);
            this.drawTempEdge(layerHolder, totalOptions);
        }
    }

    endEdgePen(e, layerHolder, cell, totalOptions) {
        if (this.isDrawing) {
            this.points.push(cell);
            this.drawFinalEdge(layerHolder, totalOptions);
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

    setFirstPoint(e, layerHolder, cell, totalOptions) {
        this.firstPoint = cell;
        this.drawTempEdge(layerHolder, totalOptions);
    }

    setSecondPoint(e, layerHolder, cell, totalOptions) {
        if (this.firstPoint) {
            this.drawFinalEdge(layerHolder, { ...totalOptions, points: [this.firstPoint, cell] });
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
    
    addPoint(e, layerHolder, cell, totalOptions) {
        this.points.push(cell);
        if (this.points.length === 3) {
            this.drawFinalEdge(layerHolder, totalOptions);
            this.points = [];
        } else {
            this.drawTempEdge(layerHolder, totalOptions);
        }
    }
    
    finishEdge(e, layerHolder, cell, totalOptions) {
        if (this.points.length > 0) {
            this.drawFinalEdge(layerHolder, totalOptions);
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
    
    addPoint(e, layerHolder, cell, totalOptions) {
        this.points.push(cell);
        if (this.points.length === 4) {
            this.drawFinalEdge(layerHolder, totalOptions);
            this.points = [];
        } else {
            this.drawTempEdge(layerHolder, totalOptions);
        }
    }
    
    finishEdge(e, layerHolder, cell, totalOptions) {
        if (this.points.length > 0) {
            this.drawFinalEdge(layerHolder, totalOptions);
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

    addPoint(e, layerHolder, cell, totalOptions) {
        this.points.push(cell);
        this.drawTempEdge(layerHolder, totalOptions);
    }

    finishEdge(e, layerHolder, cell, totalOptions) {
        if (this.points.length > 1) {
            this.drawFinalEdge(layerHolder, totalOptions);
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

    thickTheLine(e, layerHolder, cell, totalOptions) {
        this.thickness += totalOptions.increment;
        this.assignFunctionOptions('widePenStart', { thickness: this.thickness });
        this.assignFunctionOptions('widePenDraw', { thickness: this.thickness });

        // 必要と思うがきかん
        //多分デフォルトのDOMだと思うが
        
        // const toolManager = ToolManager.getInstance();
        // toolManager.updateCurrentToolDisplay();
    }

    thinTheLine(e, layerHolder, cell, totalOptions) {
        this.thickness = Math.max(1, this.thickness - totalOptions.increment);
        this.assignFunctionOptions('widePenStart', { thickness: this.thickness });
        this.assignFunctionOptions('widePenDraw', { thickness: this.thickness });


        // const toolManager = ToolManager.getInstance();
        // toolManager.updateCurrentToolDisplay();
    }

    widePenStart(e, layerHolder, cell, totalOptions) {
        if (!(layerHolder instanceof Board)) {
            console.log('penStart : layerHolder is not Board');
            return;
        }
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;

        this.thickness = totalOptions.thickness;

        const currentLayer = layerHolder.getCurrentLayer();
        if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {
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

    widePenDraw(e, layerHolder, cell, totalOptions) {
        if (!(layerHolder instanceof Board)) return;
        if (!layerHolder.sourceType || layerHolder.sourceType !== 'layer') return;

        this.thickness = totalOptions.thickness;
        const currentLayer = layerHolder.getCurrentLayer();
        if (currentLayer instanceof PixelDataLayer || currentLayer instanceof PixelCanvasLayer) {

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

    widePenEnd(e, layerHolder, cell, totalOptions) {
        this.isDrawing = false;
        this.lastCell = null;
        layerHolder.draw();
    }

    //ブレ線ハム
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

    //こいつで線を太らせてる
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

    lineStart(e, layerHolder, cell, totalOptions) {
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
            this.drawGridLine(currentLayer, this.startCell, cell, totalOptions);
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

    lineMove(e, layerHolder, cell, totalOptions) {
        if (this.startCell) {
            layerHolder.clearSurface();
            this.drawSurfaceLine(layerHolder, this.startCell, cell, this.subColor, totalOptions);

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

    fill(e, layerHolder, cell, totalOptions) {
        const toolManager = ToolManager.getInstance();
        const row = cell.row;
        const col = cell.col;
        const targetColor = layerHolder.getColorAtIndex(row, col);
        const newColor = toolManager.getCurrentColor();

        const currentLayer = layerHolder.getCurrentLayer();

        if (this.colorEquals(targetColor, newColor, totalOptions)) return;

        const stack = [[row, col]];
        const visited = new Set();
        let filledArea = 0;

        while (stack.length > 0 && filledArea < totalOptions.maxArea) {
            const [r, c] = stack.pop();
            const key = `${r},${c}`;

            if (r < 0 || r >= layerHolder.rowCount || c < 0 || c >= layerHolder.colCount || visited.has(key)) continue;

            visited.add(key);

            const currentColor = layerHolder.getColorAtIndex(r, c);
            if (!this.colorEquals(currentColor, targetColor, totalOptions)) continue;

            const fillColor = this.getFillColor(newColor, totalOptions, r, c);
            currentLayer.setColorAtIndex(r, c, fillColor);
            filledArea++;

            if (totalOptions.fillMethod === '4-way' || totalOptions.fillMethod === '8-way') {
                stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
                if (totalOptions.fillMethod === '8-way') {
                    stack.push([r - 1, c - 1], [r - 1, c + 1], [r + 1, c - 1], [r + 1, c + 1]);
                }
            } else if (totalOptions.fillMethod === 'global' && totalOptions.contiguous === false) {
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
