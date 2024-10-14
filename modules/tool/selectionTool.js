// modules/tool/selectionTool.js

import { BaseColorTool } from './tool.js';
import { SelectionManager } from '../manager/selectionManager.js';
import { Color } from '../color.js';

//#region 選択ツール


export class BaseGridSelectionTool extends BaseColorTool{
    constructor(name){
        super(name);
        this.actionTypes = ['CtrlKeyDown', 'RightClick'];

        this.isSelecting = false;
        this.startCell = null;
        this.endCell = null;
        this.lastCell = null;

        this.initFunctions();
    }

    initFunctions(){
        //functions[]への登録
        this.addFunction('addCell', this.addCell.bind(this), 'add cell to selection area');
        this.addFunction('subCell', this.subCell.bind(this), 'sub cell from selection area');
        this.addFunction('toggleCell', this.toggleCell.bind(this), 'toggle cell against selection area');        

        this.addFunction('startSelection', this.startSelection.bind(this), 'start selection area');        
        this.addFunction('endSelection', this.endSelection.bind(this), 'end selection area');        
        this.addFunction('updateRectangleSelection', this.updateRectangleSelection.bind(this), 'update rect selection area');                
        this.addFunction('fillSelection', this.fillSelection.bind(this), 'Fill the canvas with the correct color');          
        this.addFunction('fillAreaSelection', this.fillAreaSelection.bind(this), 'Fill the canvas with the selection area');          

        //浸食
        this.addFunction('erodeSelection', this.erodeSelection.bind(this), 'erode selection area');          
        //太らす
        this.addFunction('dilateSelection', this.dilateSelection.bind(this), 'dilate selection area');          

        this.addFunction('invertSelection', this.invertSelection.bind(this), 'invert selection area');          
        this.addFunction('borderSelection', this.borderSelection.bind(this), 'border selection area');          
        this.addFunction('growSelection', this.growSelection.bind(this), 'grow selection area');          
        this.addFunction('shrinkSelection', this.shrinkSelection.bind(this), 'shrink selection area');          


        this.addFunction('fillColor', this.fillColor.bind(this), 'fillColor');       
        this.addFunction('clearSelection', this.clearSelection.bind(this), 'clearSelection');       
        this.addFunction('handleKeyDown', this.handleKeyDown.bind(this), 'Ctrl+F:fill, Ctrl+D:clear');       
    }

    //initはTool交換時setCurrentTool時に動く
    //しかしオーバーライドされるからsuper.initすること
    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする        
        this.setActionMethod('CtrlKeyDown', 'handleKeyDown');     
        this.setActionMethod('RightClick', 'pickColor');     
        
        // 中身：inputManager
        // setActionMethod(action, functionName) {
        //     if (this.functions[functionName]) {
        //         this.actionMethods[action] = this.functions[functionName];      
    }

    handleKeyDown(e, layerHolder, cellCoordinate, functionOptions){
        switch (e.key) {
            case 'f':
                this.fillColor(e, layerHolder, cellCoordinate);
                break;
            case 'd':
                this.clearSelection(e, layerHolder, cellCoordinate);
                break;
        }
    }

    clearSelection(e, layerHolder, cellCoordinate, functionOptions){

        // Board単位かレイヤー単位か
        // const currentLayer = layerHolder.getCurrentLayer();    

        const selectionManager = SelectionManager.getInstance();
        selectionManager.clearSelection(layerHolder);
        selectionManager.drawSelectionOverlay(layerHolder);  
    }

    //選択領域に色塗る
    fillColor(e, layerHolder, cellCoordinate, functionOptions) {
        const selectionManager = SelectionManager.getInstance();
        const selection = selectionManager.getSelection(layerHolder);
        
        const currentLayer = layerHolder.getCurrentLayer();

        selection.forEach(cellKey => {
            const [row, col] = cellKey.split(',').map(Number);
            currentLayer.setColorAtIndex(row, col, this.currentColor);
        });

        layerHolder.draw();
    }        

    addCell(e, layerHolder, cellCoordinate, functionOptions){    
        const selectionManager = SelectionManager.getInstance();
        selectionManager.addCell(layerHolder, cellCoordinate.row, cellCoordinate.col);
        selectionManager.drawSelectionOverlay(layerHolder);        
    }

    subCell(e, layerHolder, cellCoordinate, functionOptions){     
        const selectionManager = SelectionManager.getInstance();
        selectionManager.subCell(layerHolder, cellCoordinate.row, cellCoordinate.col);
        selectionManager.drawSelectionOverlay(layerHolder);
    }

    toggleCell(e, layerHolder, cellCoordinate, functionOptions){  
        const selectionManager = SelectionManager.getInstance();
        selectionManager.toggleCell(layerHolder, cellCoordinate.row, cellCoordinate.col);
        selectionManager.drawSelectionOverlay(layerHolder);
    }  

    startSelection(e, layerHolder, cellCoordinate, functionOptions) {
        this.isSelecting = true;
        this.startCell = cellCoordinate;
        this.lastCell = cellCoordinate;
        this.endCell = cellCoordinate;

        const selectionManager = SelectionManager.getInstance();
        selectionManager.addCell(layerHolder, cellCoordinate.row, cellCoordinate.col);
        selectionManager.drawSelectionOverlay(layerHolder);        
    }         

    endSelection(e, layerHolder, cellCoordinate, functionOptions) {
        this.isSelecting = false;
        this.endCell = cellCoordinate;
        const selectionManager = SelectionManager.getInstance();
        selectionManager.drawSelectionOverlay(layerHolder);
    }

    updateLastCell(cellCoordinate) {
        this.lastCell = cellCoordinate;
    }    

    updateRectangleSelection(e, layerHolder, cellCoordinate, functionOptions) {
        this.endCell = cellCoordinate;
        const selectionManager = SelectionManager.getInstance();
        const selection = selectionManager.getSelection(layerHolder);
        selection.clear();
        const minRow = Math.min(this.startCell.row, this.endCell.row);
        const maxRow = Math.max(this.startCell.row, this.endCell.row);
        const minCol = Math.min(this.startCell.col, this.endCell.col);
        const maxCol = Math.max(this.startCell.col, this.endCell.col);
        for (let row = minRow; row <= maxRow; row++) {
            for (let col = minCol; col <= maxCol; col++) {
                selection.add(`${row},${col}`);
            }
        }
        selectionManager.drawSelectionOverlay(layerHolder);
    }

    fillSelection(e, layerHolder, cellCoordinate, functionOptions) {
        const row = cellCoordinate.row;
        const col = cellCoordinate.col;     
        const selectionManager = SelectionManager.getInstance();
        const selection = selectionManager.getSelection(layerHolder);
        selection.clear();
        const targetColor = layerHolder.getColorAtIndex(row, col);
        const stack = [[row, col]];

        while (stack.length > 0) {
            const [r, c] = stack.pop();
            if (r < 0 || r >= layerHolder.rowCount || c < 0 || c >= layerHolder.colCount) continue;
            if (selection.has(`${r},${c}`)) continue;
            if (!this.colorEquals(layerHolder.getColorAtIndex(r, c), targetColor)) continue;

            selection.add(`${r},${c}`);
            stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
        }
        selectionManager.drawSelectionOverlay(layerHolder);
    }

    //選択領域をみたfill
    fillAreaSelection(e, layerHolder, cellCoordinate, functionOptions) {

        const row = cellCoordinate.row;
        const col = cellCoordinate.col;
        const selectionManager = SelectionManager.getInstance();
        const currentSelection = selectionManager.getSelection(layerHolder);
        const newSelection = new Set();
    
        if (currentSelection.has(`${row},${col}`)) {
            // クリックした位置が現在の選択領域外の場合は何もしない
            return;
        }
    
        const stack = [[row, col]];
    
        while (stack.length > 0) {
            const [r, c] = stack.pop();
            if (r < 0 || r >= layerHolder.rowCount || c < 0 || c >= layerHolder.colCount) continue;
            const cellKey = `${r},${c}`;
            if (currentSelection.has(cellKey)) continue;
            if (newSelection.has(cellKey)) continue;
    
            newSelection.add(cellKey);
            stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
        }

        selectionManager.addSelection(layerHolder, newSelection);
        selectionManager.drawSelectionOverlay(layerHolder);
    }  

    colorEquals(color1, color2) {
        return color1.r === color2.r && color1.g === color2.g && color1.b === color2.b && color1.a === color2.a;
    }    

    erodeSelection(e, layerHolder, cellCoordinate, functionOptions) {
        const erosionLevel = 1;
        const selectionManager = SelectionManager.getInstance();
        const selection = selectionManager.getSelection(layerHolder);
        const newSelection = new Set();

        selection.forEach(cellKey => {
            const [row, col] = cellKey.split(',').map(Number);
            let keepCell = true;

            for (let i = -erosionLevel; i <= erosionLevel; i++) {
                for (let j = -erosionLevel; j <= erosionLevel; j++) {
                    if (i === 0 && j === 0) continue;
                    const neighborKey = `${row + i},${col + j}`;
                    if (!selection.has(neighborKey)) {
                        keepCell = false;
                        break;
                    }
                }
                if (!keepCell) break;
            }

            if (keepCell) {
                newSelection.add(cellKey);
            }
        });

        selectionManager.setSelection(layerHolder, newSelection);
        selectionManager.drawSelectionOverlay(layerHolder);
    }

    dilateSelection(e, layerHolder, cellCoordinate, functionOptions) {
        const dilationLevel = 1
        const selectionManager = SelectionManager.getInstance();
        const selection = selectionManager.getSelection(layerHolder);
        const newSelection = new Set(selection);

        selection.forEach(cellKey => {
            const [row, col] = cellKey.split(',').map(Number);

            for (let i = -dilationLevel; i <= dilationLevel; i++) {
                for (let j = -dilationLevel; j <= dilationLevel; j++) {
                    const newRow = row + i;
                    const newCol = col + j;
                    if (newRow >= 0 && newRow < layerHolder.rowCount &&
                        newCol >= 0 && newCol < layerHolder.colCount) {
                        newSelection.add(`${newRow},${newCol}`);
                    }
                }
            }
        });

        selectionManager.setSelection(layerHolder, newSelection);
        selectionManager.drawSelectionOverlay(layerHolder);
    }    

    //反転
    invertSelection(e, layerHolder) {
        const selectionManager = SelectionManager.getInstance();
        const currentSelection = selectionManager.getSelection(layerHolder);
        const newSelection = new Set();

        for (let row = 0; row < layerHolder.rowCount; row++) {
            for (let col = 0; col < layerHolder.colCount; col++) {
                const cellKey = `${row},${col}`;
                if (!currentSelection.has(cellKey)) {
                    newSelection.add(cellKey);
                }
            }
        }

        selectionManager.setSelection(layerHolder, newSelection);
        selectionManager.drawSelectionOverlay(layerHolder);
    }

    //境界
    borderSelection(e, layerHolder) {
        const selectionManager = SelectionManager.getInstance();
        const currentSelection = selectionManager.getSelection(layerHolder);
        const borderSelection = new Set();

        currentSelection.forEach(cellKey => {
            const [row, col] = cellKey.split(',').map(Number);
            const neighbors = [
                `${row-1},${col}`, `${row+1},${col}`,
                `${row},${col-1}`, `${row},${col+1}`
            ];

            if (neighbors.some(neighborKey => !currentSelection.has(neighborKey))) {
                borderSelection.add(cellKey);
            }
        });

        selectionManager.setSelection(layerHolder, borderSelection);
        selectionManager.drawSelectionOverlay(layerHolder);
    }

    //色類似拡大
    growSelection(e, layerHolder, threshold = 30) {
        const selectionManager = SelectionManager.getInstance();
        const currentSelection = selectionManager.getSelection(layerHolder);
        const newSelection = new Set(currentSelection);
        const queue = Array.from(currentSelection);

        while (queue.length > 0) {
            const cellKey = queue.shift();
            const [row, col] = cellKey.split(',').map(Number);
            const baseColor = layerHolder.getColorAtIndex(row, col);

            const neighbors = [
                [row-1, col], [row+1, col],
                [row, col-1], [row, col+1]
            ];

            for (const [newRow, newCol] of neighbors) {
                if (newRow >= 0 && newRow < layerHolder.rowCount &&
                    newCol >= 0 && newCol < layerHolder.colCount) {
                    const newKey = `${newRow},${newCol}`;
                    if (!newSelection.has(newKey)) {
                        const newColor = layerHolder.getColorAtIndex(newRow, newCol);
                        if (this.colorDistance(baseColor, newColor) <= threshold) {
                            newSelection.add(newKey);
                            queue.push(newKey);
                        }
                    }
                }
            }
        }

        selectionManager.setSelection(layerHolder, newSelection);
        selectionManager.drawSelectionOverlay(layerHolder);
    }

    //色類似縮小
    shrinkSelection(e, layerHolder, threshold = 30) {
        const selectionManager = SelectionManager.getInstance();
        const currentSelection = selectionManager.getSelection(layerHolder);
        const newSelection = new Set();

        currentSelection.forEach(cellKey => {
            const [row, col] = cellKey.split(',').map(Number);
            const baseColor = layerHolder.getColorAtIndex(row, col);
            let keepCell = true;

            const neighbors = [
                [row-1, col], [row+1, col],
                [row, col-1], [row, col+1]
            ];

            for (const [newRow, newCol] of neighbors) {
                if (newRow >= 0 && newRow < layerHolder.rowCount &&
                    newCol >= 0 && newCol < layerHolder.colCount) {
                    const newKey = `${newRow},${newCol}`;
                    if (!currentSelection.has(newKey)) {
                        const newColor = layerHolder.getColorAtIndex(newRow, newCol);
                        if (this.colorDistance(baseColor, newColor) > threshold) {
                            keepCell = false;
                            break;
                        }
                    }
                }
            }

            if (keepCell) {
                newSelection.add(cellKey);
            }
        });

        selectionManager.setSelection(layerHolder, newSelection);
        selectionManager.drawSelectionOverlay(layerHolder);
    }

    colorDistance(color1, color2) {
        return Math.sqrt(
            Math.pow(color1.r - color2.r, 2) +
            Math.pow(color1.g - color2.g, 2) +
            Math.pow(color1.b - color2.b, 2)
        );
    }

}//BaseSelectionTool

export class PointSelectionTool extends BaseGridSelectionTool {
    constructor() {
        super('pointSelection');        
        //this.actionTypes = ['LeftClick', 'RightClick'];                  
        this.actionTypes = [...this.actionTypes, 'LeftClick'];
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        super.init();
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
        this.setActionMethod('LeftClick', 'addCell');
        this.setActionMethod('RightClick', 'subCell');        
    }
}

export class PenSelectionTool extends BaseGridSelectionTool {
    constructor() {
        super('penSelection');
        this.actionTypes = [...this.actionTypes, 'LeftDown', 'LeftDrag', 'LeftUp'];

        this.addFunction('continuePenSelection', this.continuePenSelection.bind(this), 'Continue pen selection');
    }

    init() {
        super.init();
        this.setActionMethod('LeftDown', 'startSelection');
        this.setActionMethod('LeftDrag', 'continuePenSelection');
        this.setActionMethod('LeftUp', 'endSelection');
        //this.setActionMethod('RightClick', 'clearSelection');
    }

    continuePenSelection(e, layerHolder, cell, functionOptions) {
        if (this.isSelecting && this.lastCell) {
            if (cell.row !== this.lastCell.row || cell.col !== this.lastCell.col) {
                this.addSelectionLine(layerHolder, this.lastCell, cell);
                this.updateLastCell(cell);
            }
        }
    }

    addSelectionLine(layerHolder, startCell, endCell) {
        const dx = Math.abs(endCell.col - startCell.col);
        const dy = Math.abs(endCell.row - startCell.row);
        const sx = startCell.col < endCell.col ? 1 : -1;
        const sy = startCell.row < endCell.row ? 1 : -1;
        let err = dx - dy;

        let currentCell = {...startCell};

        while (true) {
            this.addCell(null, layerHolder, currentCell);
            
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
}

// 矩形選択ツール
export class RectangleSelectionTool extends BaseGridSelectionTool {
    constructor() {
        super('rectangleSelection');
        //this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];    
        this.actionTypes = [...this.actionTypes, 'LeftDown', 'LeftDrag', 'LeftUp']; 
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        super.init();

        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする           
        this.setActionMethod('LeftDown', 'startSelection');
        this.setActionMethod('LeftDrag', 'updateRectangleSelection');
        this.setActionMethod('LeftUp', 'endSelection');

    }   
}

// 個別セル選択ツール(toggle)
export class IndividualSelectionTool extends BaseGridSelectionTool {
    constructor() {
        super('individualSelection');
        this.actionTypes = ['LeftDown'];  
        this.actionTypes = [...this.actionTypes, 'LeftDown'];         
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        super.init();
        
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする           
        this.setActionMethod('LeftDown', 'toggleCell');        
    }   
}

export class RasterLassoSelectionTool extends BaseGridSelectionTool {
    constructor() {
        super('lassoSelection');
        //this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];
        this.actionTypes = [...this.actionTypes, 'LeftDown', 'LeftDrag', 'LeftUp'];                 
        this.lassoPoints = [];
        this.closeMode = 'endToStart'; // 'endToStart' or 'lastIntersection'

        this.addFunction('startLasso', this.startLasso.bind(this), 'start lasso selection');
        this.addFunction('updateLasso', this.updateLasso.bind(this), 'update lasso selection');
        this.addFunction('endLasso', this.endLasso.bind(this), 'end lasso selection');
    }

    init() {
        super.init();
        
        this.setActionMethod('LeftDown', 'startLasso');
        this.setActionMethod('LeftDrag', 'updateLasso');
        this.setActionMethod('LeftUp', 'endLasso');
        
    }

    startLasso(e, layerHolder, cellCoordinate, functionOptions) {
        this.lassoPoints = [cellCoordinate];
        this.isSelecting = true;
    }

    updateLasso(e, layerHolder, cellCoordinate, functionOptions) {
        if (this.isSelecting) {
            this.lassoPoints.push(cellCoordinate);
            this.drawLassoPath(layerHolder);
        }
    }

    endLasso(e, layerHolder, cellCoordinate, functionOptions) {
        if (this.isSelecting) {
            this.isSelecting = false;
            let closedPath;
            if (this.closeMode === 'endToStart') {
                closedPath = this.closeLassoEndToStart();
            } else {
                closedPath = this.closeLassoLastIntersection();
            }
            this.fillLassoSelection(layerHolder, closedPath);
            this.lassoPoints = [];
        }
    }

    drawLassoPath(layerHolder) {
        // レイヤーホルダーのサーフェスレイヤーにパスを描画
        const surfaceLayer = layerHolder.surfaceLayer;
        surfaceLayer.clear();
        surfaceLayer.ctx.beginPath();
        surfaceLayer.ctx.moveTo(this.lassoPoints[0].col * layerHolder.cellWidth, this.lassoPoints[0].row * layerHolder.cellHeight);
        for (let i = 1; i < this.lassoPoints.length; i++) {
            surfaceLayer.ctx.lineTo(this.lassoPoints[i].col * layerHolder.cellWidth, this.lassoPoints[i].row * layerHolder.cellHeight);
        }
        surfaceLayer.ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
        surfaceLayer.ctx.stroke();
        layerHolder.draw();
    }

    closeLassoEndToStart() {
        return [...this.lassoPoints, this.lassoPoints[0]];
    }

    closeLassoLastIntersection() {
        const path = [...this.lassoPoints];
        for (let i = path.length - 2; i >= 0; i--) {
            if (this.lineIntersectsPath(path[path.length - 1], path[i], path.slice(0, i))) {
                return path.slice(0, i + 1);
            }
        }
        return this.closeLassoEndToStart();
    }

    lineIntersectsPath(p1, p2, path) {
        for (let i = 0; i < path.length - 1; i++) {
            if (this.linesIntersect(p1, p2, path[i], path[i + 1])) {
                return true;
            }
        }
        return false;
    }

    linesIntersect(p1, p2, p3, p4) {
        const det = (p2.col - p1.col) * (p4.row - p3.row) - (p4.col - p3.col) * (p2.row - p1.row);
        if (det === 0) return false;
        const lambda = ((p4.row - p3.row) * (p4.col - p1.col) + (p3.col - p4.col) * (p4.row - p1.row)) / det;
        const gamma = ((p1.row - p2.row) * (p4.col - p1.col) + (p2.col - p1.col) * (p4.row - p1.row)) / det;
        return (0 < lambda && lambda < 1) && (0 < gamma && gamma < 1);
    }

    fillLassoSelection(layerHolder, closedPath) {
        const selectionManager = SelectionManager.getInstance();
        const selection = selectionManager.getSelection(layerHolder);
        selection.clear();

        // ポリゴン塗りつぶしアルゴリズム（スキャンライン法）を使用
        const minRow = Math.min(...closedPath.map(p => p.row));
        const maxRow = Math.max(...closedPath.map(p => p.row));

        for (let row = minRow; row <= maxRow; row++) {
            let intersections = [];
            for (let i = 0, j = closedPath.length - 1; i < closedPath.length; j = i++) {
                const p1 = closedPath[i], p2 = closedPath[j];
                if ((p1.row > row !== p2.row > row) && (row - p1.row) * (p2.col - p1.col) / (p2.row - p1.row) + p1.col >= 0) {
                    intersections.push((row - p1.row) * (p2.col - p1.col) / (p2.row - p1.row) + p1.col);
                }
            }
            intersections.sort((a, b) => a - b);

            for (let i = 0; i < intersections.length; i += 2) {
                const start = Math.ceil(intersections[i]);
                const end = Math.floor(intersections[i + 1]);
                for (let col = start; col <= end; col++) {
                    selection.add(`${row},${col}`);
                }
            }
        }

        selectionManager.drawSelectionOverlay(layerHolder);
    }
}

export class LassoSelectionTool extends BaseGridSelectionTool {
    constructor() {
        super('lassoSelection');
        //this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];
        this.actionTypes = [...this.actionTypes, 'LeftDown', 'LeftDrag', 'LeftUp'];                 
        this.lassoPoints = [];
        this.strokeCells = new Set();
        this.closeMode = 'endToStart'; // 'endToStart' or 'lastIntersection'

        this.addFunction('startLasso', this.startLasso.bind(this), 'start lasso selection');
        this.addFunction('updateLasso', this.updateLasso.bind(this), 'update lasso selection');
        this.addFunction('endLasso', this.endLasso.bind(this), 'end lasso selection');
    }

    init() {
        super.init();
        
        this.setActionMethod('LeftDown', 'startLasso');
        this.setActionMethod('LeftDrag', 'updateLasso');
        this.setActionMethod('LeftUp', 'endLasso');
    }

    startLasso(e, layerHolder, cellCoordinate, functionOptions) {
        this.lassoPoints = [cellCoordinate];
        this.strokeCells.clear();
        this.strokeCells.add(`${cellCoordinate.row},${cellCoordinate.col}`);
        this.isSelecting = true;
        this.drawLassoPath(layerHolder);
    }

    updateLasso(e, layerHolder, cellCoordinate, functionOptions) {
        if (this.isSelecting && !this.isSameAsLastPoint(cellCoordinate)) {
            this.lassoPoints.push(cellCoordinate);
            this.drawLassoPath(layerHolder);
        }
    }

    endLasso(e, layerHolder, cellCoordinate, functionOptions) {
        if (this.isSelecting) {
            this.isSelecting = false;
            let closedPath;
            if (this.closeMode === 'endToStart') {
                closedPath = this.closeLassoEndToStart();
            } else {
                closedPath = this.closeLassoLastIntersection();
            }
            this.fillLassoSelection(layerHolder, closedPath);
            layerHolder.surfaceLayer.clear();
            this.lassoPoints = [];
            this.strokeCells.clear();
        }
    }

    isSameAsLastPoint(cellCoordinate) {
        const lastPoint = this.lassoPoints[this.lassoPoints.length - 1];
        return lastPoint && lastPoint.row === cellCoordinate.row && lastPoint.col === cellCoordinate.col;
    }

    drawLassoPath(layerHolder) {
        const surfaceLayer = layerHolder.getSurfaceLayer();
        surfaceLayer.clearCanvas();
        for (let i = 1; i < this.lassoPoints.length; i++) {
            this.drawBresenhamLine(surfaceLayer, this.lassoPoints[i-1], this.lassoPoints[i]);
        }
        layerHolder.draw();
    }

    drawBresenhamLine(gridLayer, start, end) {
        let x0 = start.col, y0 = start.row;
        let x1 = end.col, y1 = end.row;
        let dx = Math.abs(x1 - x0);
        let dy = Math.abs(y1 - y0);
        let sx = (x0 < x1) ? 1 : -1;
        let sy = (y0 < y1) ? 1 : -1;
        let err = dx - dy;

        while(true) {
            gridLayer.setColorAtIndex(y0, x0, new Color(255, 0, 0, 128));

            //gridLayer.surfaceLayer.cells[y0][x0] = new Color(255, 0, 0, 128);

            this.strokeCells.add(`${y0},${x0}`);

            if ((x0 === x1) && (y0 === y1)) break;
            let e2 = 2 * err;
            if (e2 > -dy) { err -= dy; x0 += sx; }
            if (e2 < dx) { err += dx; y0 += sy; }
        }
    }


    //datalayer版
    // drawLassoPath(layerHolder) {
    //     layerHolder.surfaceLayer.clear();
    //     for (let i = 1; i < this.lassoPoints.length; i++) {
    //         this.drawBresenhamLine(layerHolder, this.lassoPoints[i-1], this.lassoPoints[i]);
    //     }
    //     layerHolder.draw();
    // }

    // drawBresenhamLine(layerHolder, start, end) {
    //     let x0 = start.col, y0 = start.row;
    //     let x1 = end.col, y1 = end.row;
    //     let dx = Math.abs(x1 - x0);
    //     let dy = Math.abs(y1 - y0);
    //     let sx = (x0 < x1) ? 1 : -1;
    //     let sy = (y0 < y1) ? 1 : -1;
    //     let err = dx - dy;

    //     while(true) {
    //         layerHolder.surfaceLayer.cells[y0][x0] = new Color(255, 0, 0, 128);
    //         this.strokeCells.add(`${y0},${x0}`);

    //         if ((x0 === x1) && (y0 === y1)) break;
    //         let e2 = 2 * err;
    //         if (e2 > -dy) { err -= dy; x0 += sx; }
    //         if (e2 < dx) { err += dx; y0 += sy; }
    //     }
    // }

    closeLassoEndToStart() {
        return [...this.lassoPoints, this.lassoPoints[0]];
    }

    closeLassoLastIntersection() {
        const path = [...this.lassoPoints];
        for (let i = path.length - 2; i >= 0; i--) {
            if (this.lineIntersectsPath(path[path.length - 1], path[i], path.slice(0, i))) {
                return path.slice(0, i + 1);
            }
        }
        return this.closeLassoEndToStart();
    }

    lineIntersectsPath(p1, p2, path) {
        for (let i = 0; i < path.length - 1; i++) {
            if (this.linesIntersect(p1, p2, path[i], path[i + 1])) {
                return true;
            }
        }
        return false;
    }

    linesIntersect(p1, p2, p3, p4) {
        const det = (p2.col - p1.col) * (p4.row - p3.row) - (p4.col - p3.col) * (p2.row - p1.row);
        if (det === 0) return false;
        const lambda = ((p4.row - p3.row) * (p4.col - p1.col) + (p3.col - p4.col) * (p4.row - p1.row)) / det;
        const gamma = ((p1.row - p2.row) * (p4.col - p1.col) + (p2.col - p1.col) * (p4.row - p1.row)) / det;
        return (0 < lambda && lambda < 1) && (0 < gamma && gamma < 1);
    }


    //旧バージョン、これも動く
    // fillLassoSelection(layerHolder, closedPath) {
    //     const selectionManager = SelectionManager.getInstance();
    //     const selection = selectionManager.getSelection(layerHolder);
    //     selection.clear();

    //     // まずストロークのセルを選択に追加
    //     this.strokeCells.forEach(cellKey => selection.add(cellKey));

    //     const minRow = Math.min(...closedPath.map(p => p.row));
    //     const maxRow = Math.max(...closedPath.map(p => p.row));
    //     const minCol = Math.min(...closedPath.map(p => p.col));
    //     const maxCol = Math.max(...closedPath.map(p => p.col));

    //     for (let row = minRow; row <= maxRow; row++) {
    //         for (let col = minCol; col <= maxCol; col++) {
    //             const cellKey = `${row},${col}`;
    //             if (!this.strokeCells.has(cellKey) && this.isPointInPolygon({row, col}, closedPath)) {
    //                 selection.add(cellKey);
    //             }
    //         }
    //     }

    //     selectionManager.drawSelectionOverlay(layerHolder);
    // }


    //改良バージョン
    fillLassoSelection(layerHolder, closedPath) {
        const selectionManager = SelectionManager.getInstance();
        const selection = selectionManager.getSelection(layerHolder);
        selection.clear();
    
        // ストロークのセルを選択に追加
        this.strokeCells.forEach(cellKey => selection.add(cellKey));
    
        const minRow = Math.min(...closedPath.map(p => p.row));
        const maxRow = Math.max(...closedPath.map(p => p.row));
    
        for (let row = minRow; row <= maxRow; row++) {
            let intersections = [];
            for (let i = 0, j = closedPath.length - 1; i < closedPath.length; j = i++) {
                const yi = closedPath[i].row;
                const yj = closedPath[j].row;
    
                // エッジが現在の行(row)を横切っているか、水平に存在するかチェック
                if ((yi > row !== yj > row) || (yi === row && yj === row)) {
                    const xi = closedPath[i].col;
                    const xj = closedPath[j].col;
    
                    // 水平なエッジの場合、エッジ全体をスキップ
                    if (yi === yj && xi === xj) continue;
    
                    // エッジが垂直の場合はスキップ
                    if (yi === row && yj === row) {
                        intersections.push(xi, xj); // 両方のxを追加
                    } else {
                        // 正確な交差位置の計算
                        const intersectionX = xi + ((row - yi) / (yj - yi)) * (xj - xi);
                        intersections.push(intersectionX);
                    }
                }
            }
    
            // 交点をソート
            intersections.sort((a, b) => a - b);
    
            // ペアの交点で範囲を選択
            for (let i = 0; i < intersections.length; i += 2) {
                if (i + 1 >= intersections.length) break; // 奇数の場合を無視
                const start = Math.ceil(intersections[i]);
                const end = Math.floor(intersections[i + 1]);
    
                for (let col = start; col <= end; col++) {
                    const cellKey = `${row},${col}`;
                    if (!this.strokeCells.has(cellKey)) {
                        selection.add(cellKey);
                    }
                }
            }
        }
    
        selectionManager.drawSelectionOverlay(layerHolder);
    }
    
    

    isPointInPolygon(point, polygon) {
        let inside = false;
        for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
            const xi = polygon[i].col, yi = polygon[i].row;
            const xj = polygon[j].col, yj = polygon[j].row;
            
            const intersect = ((yi > point.row) !== (yj > point.row))
                && (point.col < (xj - xi) * (point.row - yi) / (yj - yi) + xi);
            if (intersect) inside = !inside;
        }
        return inside;
    }
}

// 塗りつぶし選択ツール
export class FillSelectionTool extends BaseGridSelectionTool {
    constructor() {
        super('fillSelection');
        this.actionTypes = [...this.actionTypes, 'LeftDown'];                         
    }

    init(){
        super.init();

        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする           
        this.setActionMethod('LeftDown', 'fillSelection');
    }       
}

//#endregion 選択ツール
