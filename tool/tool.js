

//#region Tool

// 基底ツールクラス
// class BaseTool {
//     constructor(name) {
//         this.name = name;   
//         this.describe = '';

//         //関数名文字とToolFunctionの辞書
//         this.functions = {};
//         //操作種文字列とToolFunctionの辞書
//         this.actionMethods = {};

//         //操作種文字列配列
//         //toolControlsで使用される。GUI用
//         this.actionTypes = null;        
//     }

//     //関数名文字列とToolFunctionの接続
//     addFunction(name, func, description = '') {
//         this.functions[name] = new ToolFunction(name, func, description);
//     }

//     //操作（マウス操作など）とToolFunctionの接続
//     //Toolに存在するメソッドが優先
//     //なければToolManagerのメソッドを取りに行く
//     setActionMethod(action, functionName) {
//         if (this.functions[functionName]) {
//             this.actionMethods[action] = this.functions[functionName];
//         } else {
//             const globalFunction = ToolManager.getInstance().getGlobalFunction(functionName);
//             if (globalFunction) {
//                 this.actionMethods[action] = globalFunction;
//             }
//         }
//     }

//     executeAction(action, e, grid, cellCoordinate) {
//         const method = this.actionMethods[action];
//         if (method) {       
//             method.execute(e, grid, cellCoordinate);
//         }
//     }    

//     init(){
//         //例えばラインツールで始点を選択した後に別のツールに切り替えたとき
//         //ラインツールの始点を削除したりする時に使う。
//         //それをしない場合、別のツールから戻ってきた時に始点情報が残っている。
//     }

//     finalize(){
//         //終了時
//     }

// }


class BaseTool {
    constructor(name) {
        this.name = name;
        this.describe = '';
        
        this.functions = {};//関数名文字とToolFunctionの辞書
        this.actionMethods = {};//操作種文字列とToolFunctionの辞書

        //操作種文字列配列
        //toolControlsで使用される。GUI用
        this.actionTypes = null;
    }

    addFunction(name, func, description = '') {
        this.functions[name] = new ToolFunction(name, func, description);
    }

    setActionMethod(action, functionName) {
        if (this.functions[functionName]) {
            this.actionMethods[action] = this.functions[functionName];
        } else {
            const globalFunction = ToolManager.getInstance().getGlobalFunction(functionName);
            if (globalFunction) {
                this.actionMethods[action] = globalFunction;
            }
        }
    }

    executeAction(action, e, target, coordinate) {
        const method = this.actionMethods[action];
        if (method) {
            method.execute(e, target, coordinate);
        }
    }

    init(){
        //例えばラインツールで始点を選択した後に別のツールに切り替えたとき
        //ラインツールの始点を削除したりする時に使う。
        //それをしない場合、別のツールから戻ってきた時に始点情報が残っている。
    }

    finalize(){
        //終了時
    }


}

class BaseColorTool extends BaseTool{
    constructor(name, color = new Color(0, 0, 0)) {
        super(name);
        this.currentColor = color;

        //functions[]への登録
        this.addFunction('putCurrentColor', this.putCurrentColor.bind(this), 'Set cell color to Curren Color');
        this.addFunction('putBlack', this.putBlack.bind(this), 'Set cell color to black');
        this.addFunction('putWhite', this.putWhite.bind(this), 'Set cell color to white');
        this.addFunction('putTransparent', this.putTransparent.bind(this), 'Set cell color to transparent');
        this.addFunction('pickColor', this.pickColor.bind(this), 'Pick color from grid');         
    }    

    setCurrentColor(color) {
        this.currentColor = color;
    }

    getCurrentColor() {
        return this.currentColor;
    }    

    putCurrentColor(e, layerBoard, cellCoordinate){
        const currentLayer = layerBoard.getCurrentLayer();    
        if(currentLayer instanceof GridDataLayer) {    
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, this.currentColor);
            layerBoard.draw();
        }
    }

    putBlack(e, layerBoard, cellCoordinate) {
        const currentLayer = layerBoard.getCurrentLayer();
        if(currentLayer instanceof GridDataLayer) {    
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0, 0, 0));
            layerBoard.draw();
        }
    }

    putWhite(e, layerBoard, cellCoordinate) {
        const currentLayer = layerBoard.getCurrentLayer();
        if(currentLayer instanceof GridDataLayer) {    
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(255,255,255));
            layerBoard.draw();
        }
    }

    putTransparent(e, layerBoard, cellCoordinate) {
        const currentLayer = layerBoard.getCurrentLayer();
        if(currentLayer instanceof GridDataLayer) {    
            currentLayer.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0, 0, 0, 255));
            layerBoard.draw();
        }
    }

    pickColor(e, layerBoard, cellCoordinate) {
        const currentLayer = layerBoard.getCurrentLayer();
        if(currentLayer instanceof GridDataLayer) {            
            const color = currentLayer.getColorAtIndex(cellCoordinate.row, cellCoordinate.col);        
            this.currentColor = color;
            this.updateColorPicker(color);
            new ToolManager().updateCurrentToolDisplay();
        }
    }        

    // カラーピッカーの表示を更新するメソッド
    updateColorPicker(color) {
        const colorPicker = document.getElementById('colorPicker');
        if (colorPicker) {
            colorPicker.value = colorToHex(color);
        }
    }
}//BaseColorTool

class BaseSelectionTool extends BaseTool{
    constructor(name){
        super(name);
        //functions[]への登録
        this.addFunction('addCell', this.addCell.bind(this), 'add cell to selection area');
        this.addFunction('subCell', this.subCell.bind(this), 'sub cell from selection area');
        this.addFunction('toggleCell', this.toggleCell.bind(this), 'toggle cell against selection area');        
    }

    addCell(e, layerBoard, cellCoordinate){    
        SelectionManager.getInstance().addCell(layerBoard, cellCoordinate.row, cellCoordinate.col);
        layerBoard.drawSelectionOverlay();        
    }

    subCell(e, layerBoard, cellCoordinate){     
        SelectionManager.getInstance().subCell(layerBoard, cellCoordinate.row, cellCoordinate.col);
        layerBoard.drawSelectionOverlay();
    }

    toggleCell(e, layerBoard, cellCoordinate){     
        SelectionManager.getInstance().toggleCell(layerBoard, cellCoordinate.row, cellCoordinate.col);
        layerBoard.drawSelectionOverlay();
    }

}

//#region Color

// ポイントツール
class PointTool extends BaseColorTool {
    constructor() {
        super('point');        
        this.actionTypes = ['LeftClick', 'RightClick'];                  
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
        this.setActionMethod('LeftClick', 'putCurrentColor');
        this.setActionMethod('RightClick', 'pickColor');
    }
}

class PointSelectionTool extends BaseSelectionTool {
    constructor() {
        super('pointSelection');        
        this.actionTypes = ['LeftClick', 'RightClick'];                  
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
        this.setActionMethod('LeftClick', 'addCell');
        this.setActionMethod('RightClick', 'subCell');
    }
}

// ペンツール
class PenTool extends BaseColorTool {
    constructor(name = 'pen', color = new Color(0, 0, 0)) {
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
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
        this.setActionMethod('LeftDown', 'penStart');
        this.setActionMethod('LeftDrag', 'penDraw');
        this.setActionMethod('LeftUp', 'penEnd');
        this.setActionMethod('RightClick', 'pickColor');
    }   

    penStart(e, layerBoard, cell) {     

        //currentLayerBoardの切り替えは
        //createLayerBoardWithWindowにてハンドラを設定している
        if(!(layerBoard instanceof LayerBoard)){
            console.log('penStart : layerBoard is not LayerBoard');
            console.log(LayerBoard);
        }
        // if(layerBoard instanceof RasterLayerBoard){
        //     console.log('penStart : borad is raster' )
        //     return;
        // }

        //console.log('penStart : cell : ', cell);

        const currentLayer = layerBoard.getCurrentLayer();
        if(currentLayer instanceof GridDataLayer){
            currentLayer.setColorAtIndex(cell.row, cell.col, this.getCurrentColor());       
            this.isDrawing = true;//InputManagerがDrag判定をやってるのでいらん
            this.lastCell = cell; 
            layerBoard.draw();
        }else if(currentLayer instanceof RasterCanvasLayer){
            this.isDrawing = true;//InputManagerがDrag判定をやってるのでいらん
            this.lastCell = cell; 
            //layerBoard.draw();
        }
    }

    penDraw(e, layerBoard, cell) {

        //console.log(layerBoard);

        if(!(layerBoard instanceof LayerBoard)){
            console.log('penDraw : layerBoard is not LayerBoard');
            console.log(layerBoard);
        }

        const currentLayer = layerBoard.getCurrentLayer();
        if(currentLayer instanceof GridDataLayer) {            
            if (this.isDrawing && this.lastCell && this.lastCell.row && this.lastCell.col) {
                if (cell.row !== this.lastCell.row || cell.col !== this.lastCell.col) {
                    this.drawGridLine(currentLayer, this.lastCell, cell);
                    this.lastCell = cell;    
                    layerBoard.draw();            
                }
            }
        }
        if(currentLayer instanceof RasterCanvasLayer) {
            currentLayer.ctx.strokeStyle = `rgba(${this.currentColor.r}, ${this.currentColor.g}, ${this.currentColor.b}, ${this.currentColor.a})`;
            //currentLayer.ctx.lineWidth = 2;             
            currentLayer.ctx.beginPath(); // 新しいパスを開始
            currentLayer.ctx.moveTo(this.lastCell.x, this.lastCell.y); // ペンを (30, 50) へ移動
            currentLayer.ctx.lineTo(cell.x, cell.y); // 直線を (150, 100) へ描く
            currentLayer.ctx.stroke(); // パスを描画            
            this.lastCell = cell;        
            layerBoard.draw();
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


        //layerBoard.toolManager.getCurrentColor()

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

    penEnd(e, layerBoard, cell) {

        //console.log('penEnd', layerBoard);
        
        this.isDrawing = false;
        this.lastCell = null;
        layerBoard.draw();
    }
}

// 消しゴムツール
class EraserTool extends PenTool {
    constructor() {
        super('eraser', new Color(255, 255, 255, 0));
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];    

        this.isDrawing = false;
        this.lastCell = null;     
    }
}//EraserTool


// 2点クリック
// 線ツール
class LineTool extends BaseColorTool {
    constructor() {
        super('line');
        this.startCell = null;
        this.subColor = new Color(125,125,125);
        this.actionTypes = ['LeftDown', 'Move', 'RightClick'];   

        this.addFunction('lineStart', this.lineStart.bind(this), 'Line start');
        this.addFunction('lineMove', this.lineMove.bind(this), 'process line');
    }

     //Tool交換時setCurrentTool時に動く
     init(){
        this.startCell = null;
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
        this.setActionMethod('LeftDown', 'lineStart');
        this.setActionMethod('Move', 'lineMove');
        this.setActionMethod('RightClick', 'pickColor');
    }       

    lineStart(e, layerBoard, cell) {
        const currentLayer = layerBoard.getCurrentLayer();
        if(!(currentLayer instanceof GridDataLayer)){return;}

        if (!this.startCell) {
            this.startCell = cell;
            layerBoard.setSurfaceAtIndex(cell.row, cell.col, this.subColor);
            layerBoard.draw();//Surface系はdrawしないからすれ
        } else {
            layerBoard.clearSurface();
            this.drawLine(currentLayer, this.startCell, cell);
            this.startCell = null;         
            layerBoard.draw();
        }
    }

    drawLine(currentLayer, startCell, endCell) {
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
        //layerBoard.draw();  
    }

    drawSurfaceLine(layerBoard, startCell, endCell, color) {
        const dx = Math.abs(endCell.col - startCell.col);
        const dy = Math.abs(endCell.row - startCell.row);
        const sx = startCell.col < endCell.col ? 1 : -1;
        const sy = startCell.row < endCell.row ? 1 : -1;
        let err = dx - dy;

        let currentCell = {...startCell};

        while (true) {
            layerBoard.setSurfaceAtIndex(currentCell.row, currentCell.col, color);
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

    lineMove(e, layerBoard, cell) {
        if (this.startCell) {
            layerBoard.clearSurface();
            this.drawSurfaceLine(layerBoard, this.startCell, cell, this.subColor);
            layerBoard.draw();//Surface系はdrawしないからすれ
        }
    }
}


// 塗りつぶしツール
class FillTool extends BaseColorTool {
    constructor() {
        super('fill');
        this.actionTypes = ['LeftDown', 'RightClick'];   
        this.addFunction('fill', this.fill.bind(this), 'fill');    
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
        this.setActionMethod('LeftDown', 'fill');        
        this.setActionMethod('RightClick', 'pickColor');
    }         

    fill(e, layerBoard, cell) {
        const row = cell.row;
        const col = cell.col;
        const targetColor = layerBoard.getColorAtIndex(row, col);
        const newColor = layerBoard.toolManager.getCurrentColor();
        const stack = [[row, col]];

        while (stack.length > 0) {
            const [r, c] = stack.pop();
            if (r < 0 || r >= layerBoard.rowCount || c < 0 || c >= layerBoard.colCount) continue;
            if (!this.colorEquals(layerBoard.getColorAtIndex(r, c), targetColor)) continue;

            layerBoard.setColorAtIndex(r, c, newColor);

            stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
        }

        //grid.draw();
    }    

    colorEquals(color1, color2) {
        return color1.r === color2.r && color1.g === color2.g && color1.b === color2.b && color1.a === color2.a;
    }    
}

//#endregion Color

//#region スポイト

//今の所、特に何をするでもない。
class EyedropperTool extends BaseColorTool {
    constructor() {
        super('eyedropper');
        this.actionTypes = ['LeftDown'];
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする           
        this.setActionMethod('LeftDown', 'pickColor');
    }      
}

//#endregion スポイト


//#region スタンプ
class StampTool extends BaseTool {
    constructor() {
        super('stamp');
        this.stampData = null;
    }

    setStampData(data) {
        this.stampData = data;
    }

    handleMouseDown(e, layerBoard, cell) {
        if (!this.stampData) return;

        const stampRows = this.stampData.length;
        const stampCols = this.stampData[0].length;
        const startRow = cell.row - Math.floor(stampRows / 2);
        const startCol = cell.col - Math.floor(stampCols / 2);

        for (let i = 0; i < stampRows; i++) {
            for (let j = 0; j < stampCols; j++) {
                const gridRow = startRow + i;
                const gridCol = startCol + j;
                if (layerBoard.isValidIndex(gridRow, gridCol)) {
                    layerBoard.setColorAtIndex(gridRow, gridCol, this.stampData[i][j]);
                }
            }
        }
    }
}

//#endregion スタンプ

//#region DOM

// DOMPickerTool クラスを定義
class GridCanvasDOMPickerTool extends BaseTool {
    constructor() {
        super('domPicker');
        this.isActive = true;
    }

    handleMouseDown(e, layerBoard, cell) {
        if (!this.isActive) return;

        const rect = layerBoard.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const element = document.elementFromPoint(x, y);
        this.showElementInfo(element);
    }

    handleMouseMove(e, layerBoard, cell) {
        // マウス移動時の処理（必要に応じて実装）
    }

    handleMouseUp(e, layerBoard, cell) {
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

class DOMPickerTool extends BaseTool {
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
class RectPen extends BaseTool {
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

    handleMouseDown(e, grid, cell) {
        this.origin = { x: cell.col, y: cell.row };
        this.drawRect(grid);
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
class CirclePen extends BaseTool {
    constructor() {
        super('circlePen');
        this.radius = 2;
        this.origin = { x: 0, y: 0 };
        this.mode = 'fill'; // 'fill' or 'outline'
    }

    handleMouseDown(e, grid, cell) {
        this.origin = { x: cell.col, y: cell.row };
        this.drawCircle(grid);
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
class FilterPen extends BaseTool {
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

    handleMouseDown(e, grid, cell) {
        this.applyFilter(grid, cell);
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




// class TextTool extends BaseTool {
//     constructor() {
//         super('textTool');
//         this.actionTypes = ['LeftClick', 'Move', 'KeyDown'];
//         this.isEditing = false;
//         this.text = '';
//         this.position = { x: 0, y: 0 };
//         this.caretPosition = 0;
//         this.selectedRange = null;

//         //functions[]への登録
//         this.addFunction('startEditing', this.startEditing.bind(this), 'startEditing');
//         this.addFunction('moveText', this.moveText.bind(this), 'moveText');
//         this.addFunction('handleKeyInput', this.handleKeyInput.bind(this), 'handleKeyInput');        
//     }

//     init() {
//         this.setActionMethod('LeftClick', 'startEditing');
//         this.setActionMethod('Move', 'moveText');
//         this.setActionMethod('KeyDown', 'handleKeyInput');
//     }

//     startEditing(e, layerBoard, coordinate) {

//         console.log("startEditing");

//         this.isEditing = true;
//         this.position = { x: coordinate.x, y: coordinate.y };
//         this.caretPosition = this.text.length;
//         layerBoard.draw();
//         this.drawTextOnLayer(layerBoard);
//     }

//     moveText(e, layerBoard, coordinate) {
//         if (this.isEditing) {
//             this.position = { x: coordinate.x, y: coordinate.y };
//             layerBoard.draw();
//             this.drawTextOnLayer(layerBoard);
//         }
//     }

//     handleKeyInput(e, layerBoard) {
//         if (this.isEditing) {
//             if (e.key === 'Enter') {
//                 this.isEditing = false;
//                 this.applyTextToLayer(layerBoard);
//             } else if (e.key === 'Backspace') {
//                 this.text = this.text.slice(0, -1);
//                 this.caretPosition = Math.max(0, this.caretPosition - 1);
//             } else if (e.key.length === 1) {
//                 this.text += e.key;
//                 this.caretPosition++;
//             }
//             layerBoard.draw();
//             this.drawTextOnLayer(layerBoard);
//         }
//     }

//     drawTextOnLayer(layerBoard) {

//         console.log("drawTextOnLayer");

//         const ctx = layerBoard.ctx;
//         ctx.font = '16px Arial';
//         ctx.fillStyle = 'black';
//         ctx.fillText(this.text, this.position.x, this.position.y);
        
//         // キャレットの描画
//         const textWidth = ctx.measureText(this.text.substring(0, this.caretPosition)).width;
//         ctx.beginPath();
//         ctx.moveTo(this.position.x + textWidth, this.position.y - 16);
//         ctx.lineTo(this.position.x + textWidth, this.position.y);
//         ctx.stroke();
//     }

//     applyTextToLayer(layerBoard) {
//         const currentLayer = layerBoard.getCurrentLayer();
//         if (currentLayer && typeof currentLayer.addText === 'function') {
//             currentLayer.addText(this.text, this.position.x, this.position.y);
//         }
//         this.text = '';
//         layerBoard.draw();
//     }
// }

class TextTool extends BaseTool {
    constructor() {
        super('textTool');

        // this.actionTypes = ['LeftClick', 'Move', 'KeyDown'];
        // this.isEditing = false;
        // this.text = '';
        // this.position = { x: 0, y: 0 };
        // this.caretPosition = 0;
        // this.selectedRange = null;

        this.actionTypes = ['LeftClick', 'Move', 'KeyDown', 'KeyUp'];
        this.isEditing = false;
        this.isShiftPressed = false;
        this.caretPosition = { textObjectIndex: -1, caretIndex: 0 };
        this.selectionStart = null;
        this.selectionEnd = null;

        // this.caretPosition = { row: 0, col: 0 };
        // this.selectionStart = null;
        // this.selectionEnd = null;
        this.lastActionTime = 0; // DoS対策のため、最後のアクション時間を記録
        this.actionInterval = 50; // ミリ秒単位でのアクション間隔


        //functions[]への登録
        this.addFunction('handleClick', this.handleClick.bind(this), 'handleClick');
        this.addFunction('handleMove', this.handleMove.bind(this), 'handleMove');
        this.addFunction('handleKeyDown', this.handleKeyDown.bind(this), 'handleKeyDown');
        this.addFunction('handleKeyUp', this.handleKeyUp.bind(this), 'handleKeyUp');
            
        //this.addFunction('handlePaste', this.handlePaste.bind(this), 'handlePaste');        
    }

    // init() {
    //     this.setActionMethod('LeftClick', 'startEditing');
    //     this.setActionMethod('Move', 'moveText');
    //     this.setActionMethod('KeyDown', 'handleKeyInput');
    // }

    init() {
        this.setActionMethod('LeftClick', 'handleClick');
        this.setActionMethod('Move', 'handleMove');
        this.setActionMethod('KeyDown', 'handleKeyDown');
        this.setActionMethod('KeyUp', 'handleKeyUp');
    }    

    // startEditing(e, layerBoard, coordinate) {

    //     console.log("startEditing");

    //     this.isEditing = true;
    //     this.position = { x: coordinate.x, y: coordinate.y };
    //     this.caretPosition = this.text.length;
    //     layerBoard.draw();
    //     this.drawTextOnLayer(layerBoard);
    // }

    // moveText(e, layerBoard, coordinate) {
    //     if (this.isEditing) {
    //         this.position = { x: coordinate.x, y: coordinate.y };
    //         layerBoard.draw();
    //         this.drawTextOnLayer(layerBoard);
    //     }
    // }

    // handleClick(e, layerBoard, coordinate) {
    //     const currentLayer = layerBoard.getCurrentLayer();
    //     if (currentLayer instanceof TextCanvasLayer) {

    //         console.log("handleClick");

    //         this.isEditing = true;
    //         this.caretPosition = currentLayer.getCaretPositionFromCoordinate(coordinate.x, coordinate.y);
    //         if (!this.isShiftPressed) {
    //             this.selectionStart = null;
    //             this.selectionEnd = null;
    //         } else if (!this.selectionStart) {
    //             this.selectionStart = { ...this.caretPosition };
    //         }
    //         layerBoard.draw();
    //         this.drawCaret(layerBoard);
    //     }
    // }

    // handleMove(e, layerBoard, coordinate) {
    //     if (this.isEditing && e.buttons === 1) {
    //         const currentLayer = layerBoard.getCurrentLayer();
    //         if (currentLayer instanceof TextCanvasLayer) {
    //             this.caretPosition = currentLayer.getCaretPositionFromCoordinate(coordinate.x, coordinate.y);
    //             if (!this.selectionStart) {
    //                 this.selectionStart = { ...this.caretPosition };
    //             }
    //             this.selectionEnd = { ...this.caretPosition };
    //             layerBoard.draw();
    //             this.drawSelection(layerBoard);
    //             this.drawCaret(layerBoard);
    //         }
    //     }
    // }    

    // handleKeyDown(e, layerBoard) {
    //     const currentLayer = layerBoard.getCurrentLayer();
    //     if (this.isEditing && currentLayer instanceof TextCanvasLayer) {

    //         console.log("handleKeyDown");

    //         if (e.key === 'Shift') {
    //             this.isShiftPressed = true;
    //             if (!this.selectionStart) {
    //                 this.selectionStart = { ...this.caretPosition };
    //             }
    //         } else if (e.key === 'Backspace') {
    //             if (this.selectionStart && this.selectionEnd) {
    //                 this.deleteSelection(currentLayer);
    //             } else {
    //                 currentLayer.removeCharAtCaret(this.caretPosition.row, this.caretPosition.col);
    //                 this.moveCaret(layerBoard, 0, -1);
    //             }
    //         } else if (e.key === 'Delete') {
    //             if (this.selectionStart && this.selectionEnd) {
    //                 this.deleteSelection(currentLayer);
    //             } else {
    //                 currentLayer.removeCharAtCaret(this.caretPosition.row, this.caretPosition.col + 1);
    //             }
    //         } else if (e.key === 'ArrowLeft') {
    //             this.moveCaret(layerBoard, 0, -1);
    //         } else if (e.key === 'ArrowRight') {
    //             this.moveCaret(layerBoard, 0, 1);
    //         } else if (e.key === 'ArrowUp') {
    //             this.moveCaret(layerBoard, -1, 0);
    //         } else if (e.key === 'ArrowDown') {
    //             this.moveCaret(layerBoard, 1, 0);
    //         } else if (e.key === 'Enter') {
    //             currentLayer.insertCharAtCaret('\n', this.caretPosition.row, this.caretPosition.col);
    //             this.moveCaret(layerBoard, 1, -this.caretPosition.col);
    //         } else if (e.key.length === 1) {
    //             if (this.selectionStart && this.selectionEnd) {
    //                 this.deleteSelection(currentLayer);
    //             }
    //             currentLayer.insertCharAtCaret(e.key, this.caretPosition.row, this.caretPosition.col);
    //             this.moveCaret(layerBoard, 0, 1);
    //         } else if (e.key === 'z' && e.ctrlKey) {
    //             currentLayer.undo();
    //         } else if (e.key === 'y' && e.ctrlKey) {
    //             currentLayer.redo();
    //         }
    //         layerBoard.draw();
    //         this.drawSelection(layerBoard);
    //         this.drawCaret(layerBoard);
    //     }
    // }

    // handleKeyUp(e, layerBoard) {
    //     if (e.key === 'Shift') {
    //         this.isShiftPressed = false;
    //     }
    // }

    handleClick(e, layerBoard, coordinate) {
        const currentLayer = layerBoard.getCurrentLayer();
        if (currentLayer instanceof BaseTextLayer) {

            //console.log("handleClick");

            this.isEditing = true;
            // this.caretPosition = currentLayer.getCaretPositionFromCoordinate(coordinate.x, coordinate.y);

            // console.log(this.caretPosition);

            const clickResult = currentLayer.getCaretPositionFromCoordinate(coordinate.x, coordinate.y);
            
            if (clickResult === null) {
                // テキストオブジェクトが存在しない場合、新しいテキストオブジェクトを作成
                const newTextObjectIndex = currentLayer.addTextObject('', coordinate.x, coordinate.y);
                this.caretPosition = {
                    textObjectIndex: newTextObjectIndex,
                    caretIndex: 0
                };
            } else {
                this.caretPosition = clickResult;
            }


            if (!this.isShiftPressed) {
                this.selectionStart = null;
                this.selectionEnd = null;
            } else if (!this.selectionStart) {
                this.selectionStart = { ...this.caretPosition };
            }
            layerBoard.draw();
            this.drawCaret(layerBoard);
        }
    }

    handleMove(e, layerBoard, coordinate) {
        if (this.isEditing && e.buttons === 1) {
            const currentLayer = layerBoard.getCurrentLayer();
            if (currentLayer instanceof BaseTextLayer) {
                this.caretPosition = currentLayer.getCaretPositionFromCoordinate(coordinate.x, coordinate.y);
                if (!this.selectionStart) {
                    this.selectionStart = { ...this.caretPosition };
                }
                this.selectionEnd = { ...this.caretPosition };
                layerBoard.draw();
                this.drawSelection(layerBoard);
                this.drawCaret(layerBoard);
            }
        }
    }

    handleKeyDown(e, layerBoard) {

        // console.log("handleKeyDown");
        // console.log(this.isEditing);
        

        const currentLayer = layerBoard.getCurrentLayer();
        if (this.isEditing && currentLayer instanceof BaseTextLayer) {

            //console.log("handleKeyDown");

            if (e.key === 'Shift') {
                this.isShiftPressed = true;
                if (!this.selectionStart) {
                    this.selectionStart = { ...this.caretPosition };
                }
            } else if (e.key === 'Backspace') {
                if (this.selectionStart && this.selectionEnd) {
                    this.deleteSelection(currentLayer);
                } else {
                    this.deleteChar(currentLayer, -1);
                }
            } else if (e.key === 'Delete') {
                if (this.selectionStart && this.selectionEnd) {
                    this.deleteSelection(currentLayer);
                } else {
                    this.deleteChar(currentLayer, 0);
                }
            } else if (e.key === 'ArrowLeft') {
                this.moveCaret(layerBoard, -1);
            } else if (e.key === 'ArrowRight') {
                this.moveCaret(layerBoard, 1);
            } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                this.moveCaretVertically(layerBoard, e.key === 'ArrowUp' ? -1 : 1);
            } else if (e.key === 'Enter') {
                this.insertText(currentLayer, '\n');
                currentLayer.redraw();
            } else if (e.key.length === 1) {
                if (this.selectionStart && this.selectionEnd) {
                    this.deleteSelection(currentLayer);
                }

                console.log('handleKeyDown');
                console.log(currentLayer);

                this.insertText(currentLayer, e.key);
                currentLayer.redraw();
            } else if (e.key === 'z' && e.ctrlKey) {
                // Undo functionality should be implemented in the layer
            } else if (e.key === 'y' && e.ctrlKey) {
                // Redo functionality should be implemented in the layer
            }
            layerBoard.draw();
            this.drawSelection(layerBoard);
            this.drawCaret(layerBoard);
        }
    }

    handleKeyUp(e, layerBoard) {
        if (e.key === 'Shift') {
            this.isShiftPressed = false;
        }
    }    

    deleteChar(layer, offset) {
        const textObject = layer.textObjects[this.caretPosition.textObjectIndex];
        if (textObject) {
            const newIndex = this.caretPosition.caretIndex + offset;
            const startIndex = Math.min(this.caretPosition.caretIndex, newIndex);
            const endIndex = Math.max(this.caretPosition.caretIndex, newIndex);
            layer.deleteText(this.caretPosition.textObjectIndex, startIndex, endIndex);
            this.moveCaret(layer, offset);
        }
    }

    insertText(layer, text) {

        // console.log('insertText:layer');
        // console.log(layer);
        // console.log('insertText:this.caretPosition');
        // console.log(this.caretPosition);

        const textObject = layer.textObjects[this.caretPosition.textObjectIndex];
        if (textObject) {
            layer.insertText(this.caretPosition.textObjectIndex, this.caretPosition.caretIndex, text);
            this.moveCaret(layer, text.length);
        }
    }

    moveCaret(layer, offset) {
        const textObject = layer.textObjects[this.caretPosition.textObjectIndex];
        if (textObject) {
            this.caretPosition.caretIndex = Math.max(0, Math.min(textObject.text.length, this.caretPosition.caretIndex + offset));
        }
    }

    // moveCaret(layerBoard, rowDelta, colDelta) {
    //     const currentLayer = layerBoard.getCurrentLayer();
    //     if (currentLayer instanceof TextCanvasLayer) {
    //         let newRow = this.caretPosition.row + rowDelta;
    //         let newCol = this.caretPosition.col + colDelta;

    //         newRow = Math.max(0, Math.min(newRow, currentLayer.lines.length - 1));
    //         newCol = Math.max(0, Math.min(newCol, currentLayer.lines[newRow].length));

    //         this.caretPosition = { row: newRow, col: newCol };

    //         if (!this.isShiftPressed) {
    //             this.selectionStart = null;
    //             this.selectionEnd = null;
    //         } else if (!this.selectionStart) {
    //             this.selectionStart = { ...this.caretPosition };
    //         } else {
    //             this.selectionEnd = { ...this.caretPosition };
    //         }
    //     }
    // }

    deleteSelection(layer) {
        if (this.selectionStart && this.selectionEnd) {
            const start = this.getOrderedSelection().start;
            const end = this.getOrderedSelection().end;

            if (start.row === end.row) {
                layer.lines[start.row] = layer.lines[start.row].slice(0, start.col) + layer.lines[start.row].slice(end.col);
            } else {
                layer.lines[start.row] = layer.lines[start.row].slice(0, start.col) + layer.lines[end.row].slice(end.col);
                layer.lines.splice(start.row + 1, end.row - start.row);
            }

            this.caretPosition = { ...start };
            this.selectionStart = null;
            this.selectionEnd = null;
        }
    }

    getOrderedSelection() {
        if (!this.selectionStart || !this.selectionEnd) return null;
        if (this.selectionStart.row < this.selectionEnd.row ||
            (this.selectionStart.row === this.selectionEnd.row && this.selectionStart.col <= this.selectionEnd.col)) {
            return { start: this.selectionStart, end: this.selectionEnd };
        } else {
            return { start: this.selectionEnd, end: this.selectionStart };
        }
    }

    moveCaretVertically(layerBoard, direction) {
        const currentLayer = layerBoard.getCurrentLayer();
        if (currentLayer instanceof BaseTextLayer) {
            const textObject = currentLayer.textObjects[this.caretPosition.textObjectIndex];
            if (textObject) {
                const lines = textObject.text.split('\n');
                let currentLine = 0;
                let currentIndex = 0;
                for (let i = 0; i < lines.length; i++) {
                    if (currentIndex + lines[i].length >= this.caretPosition.caretIndex) {
                        currentLine = i;
                        break;
                    }
                    currentIndex += lines[i].length + 1;
                }
                const targetLine = Math.max(0, Math.min(lines.length - 1, currentLine + direction));
                const xOffset = this.caretPosition.caretIndex - currentIndex;
                currentIndex = lines.slice(0, targetLine).reduce((sum, line) => sum + line.length + 1, 0);
                this.caretPosition.caretIndex = Math.min(currentIndex + Math.min(xOffset, lines[targetLine].length), textObject.text.length);
            }
        }
    }

    deleteSelection(layer) {
        if (this.selectionStart && this.selectionEnd) {
            const startIndex = Math.min(this.selectionStart.caretIndex, this.selectionEnd.caretIndex);
            const endIndex = Math.max(this.selectionStart.caretIndex, this.selectionEnd.caretIndex);
            layer.deleteText(this.caretPosition.textObjectIndex, startIndex, endIndex);
            this.caretPosition.caretIndex = startIndex;
            this.selectionStart = null;
            this.selectionEnd = null;
        }
    }
    drawSelection(layerBoard) {
        // Implementation for drawing the selection
    }


    // drawCaret(layerBoard) {
    //     const ctx = layerBoard.ctx;
    //     const currentLayer = layerBoard.getCurrentLayer();
    //     if (currentLayer instanceof TextCanvasLayer) {
    //         ctx.save();
    //         ctx.beginPath();
    //         const x = currentLayer.position.x + ctx.measureText(currentLayer.lines[this.caretPosition.row].slice(0, this.caretPosition.col)).width;
    //         const y = currentLayer.position.y + this.caretPosition.row * currentLayer.lineHeight;
    //         ctx.moveTo(x, y);
    //         ctx.lineTo(x, y + currentLayer.lineHeight);
    //         ctx.strokeStyle = 'black';
    //         ctx.stroke();
    //         ctx.restore();
    //     }
    // }

    drawCaret(layerBoard) {
        const ctx = layerBoard.ctx;
        const currentLayer = layerBoard.getCurrentLayer();
        if (currentLayer instanceof BaseTextLayer && this.caretPosition && this.caretPosition.textObjectIndex !== -1) {
            const textObject = currentLayer.textObjects[this.caretPosition.textObjectIndex];
            if (!textObject) return;

            console.log(textObject);

            ctx.save();
            ctx.beginPath();

            const lines = textObject.text.split('\n');
            let currentIndex = 0;
            let x = textObject.x;
            let y = textObject.y;

            for (let i = 0; i < lines.length; i++) {
                if (currentIndex + lines[i].length >= this.caretPosition.caretIndex) {
                    const preCaretText = lines[i].slice(0, this.caretPosition.caretIndex - currentIndex);
                    ctx.font = this.getStyleAtIndex(textObject, this.caretPosition.caretIndex).font || '16px Arial';
                    x += ctx.measureText(preCaretText).width;
                    break;
                }
                currentIndex += lines[i].length + 1; // +1 for newline character
                y += this.getLineHeight(ctx);
            }

            ctx.moveTo(x, y);
            ctx.lineTo(x, y + this.getLineHeight(ctx));
            ctx.strokeStyle = 'black';
            ctx.stroke();
            ctx.restore();
        }
    }

    drawSelection(layerBoard) {
        if (!this.selectionStart || !this.selectionEnd) return;

        const ctx = layerBoard.ctx;
        const currentLayer = layerBoard.getCurrentLayer();
        if (currentLayer instanceof AdvancedTextLayer) {
            ctx.save();
            ctx.fillStyle = 'rgba(0, 0, 255, 0.2)';

            const orderedSelection = this.getOrderedSelection();
            const start = orderedSelection.start;
            const end = orderedSelection.end;

            for (let row = start.row; row <= end.row; row++) {
                let startX = currentLayer.position.x;
                let endX = currentLayer.position.x + ctx.measureText(currentLayer.lines[row]).width;

                if (row === start.row) {
                    startX += ctx.measureText(currentLayer.lines[row].slice(0, start.col)).width;
                }
                if (row === end.row) {
                    endX = currentLayer.position.x + ctx.measureText(currentLayer.lines[row].slice(0, end.col)).width;
                }

                const y = currentLayer.position.y + row * currentLayer.lineHeight;
                ctx.fillRect(startX, y, endX - startX, currentLayer.lineHeight);
            }

            ctx.restore();
        }
    }

    getStyleAtIndex(textObject, index) {
        const styles = textObject.getStyleAt(index);
        return styles.reduce((acc, style) => ({ ...acc, ...style }), {});
    }

    getLineHeight(ctx) {
        // フォントサイズを取得（デフォルトは16px）
        const fontSize = parseInt(ctx.font) || 16;
        // 行の高さは通常、フォントサイズの約1.2〜1.5倍
        return fontSize * 1.2;
    }

    getDefaultStyle() {
        return {
            font: '16px Arial',
            fillStyle: 'black',
            textBaseline: 'alphabetic'
        };
    }

    applyStyle(ctx, style) {
        const defaultStyle = this.getDefaultStyle();
        ctx.font = style.font || defaultStyle.font;
        ctx.fillStyle = style.fillStyle || defaultStyle.fillStyle;
        ctx.textBaseline = style.textBaseline || defaultStyle.textBaseline;
    }
}




class TextLayerTool extends BaseTool {
    constructor() {
        super('textLayerTool');
        this.actionTypes = ['LeftClick', 'KeyDown'];
        this.caretPosition = 0;
        this.selectedRange = null;
    }

    init() {
        this.setActionMethod('LeftClick', 'setCaret');
        this.setActionMethod('KeyDown', 'handleKeyInput');
    }

    setCaret(e, layerBoard, coordinate) {
        const currentLayer = layerBoard.getCurrentLayer();
        if (currentLayer instanceof TextLayer) {
            this.caretPosition = currentLayer.getCaretPositionFromCoordinate(coordinate);
            this.selectedRange = null;
            layerBoard.draw();
        }
    }

    handleKeyInput(e, layerBoard) {
        const currentLayer = layerBoard.getCurrentLayer();
        if (currentLayer instanceof TextLayer) {
            if (e.key === 'Backspace') {
                currentLayer.removeCharAtCaret(this.caretPosition);
                this.caretPosition = Math.max(0, this.caretPosition - 1);
            } else if (e.key.length === 1) {
                currentLayer.insertCharAtCaret(e.key, this.caretPosition);
                this.caretPosition++;
            } else if (e.key === 'ArrowLeft') {
                this.caretPosition = Math.max(0, this.caretPosition - 1);
            } else if (e.key === 'ArrowRight') {
                this.caretPosition = Math.min(currentLayer.getText().length, this.caretPosition + 1);
            }
            layerBoard.draw();
        }
    }
}

//#endregion Tool







