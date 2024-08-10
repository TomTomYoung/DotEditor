

//#region Tool

// 基底ツールクラス
class BaseTool {
    constructor(name) {
        this.name = name;   
        this.describe = '';

        //関数名文字とToolFunctionの辞書
        this.functions = {};
        //操作種文字列とToolFunctionの辞書
        this.actionMethods = {};

        //操作種文字列配列
        //toolControlsで使用される。GUI用
        this.actionTypes = null;        
    }

    //関数名文字列とToolFunctionの接続
    addFunction(name, func, description = '') {
        this.functions[name] = new ToolFunction(name, func, description);
    }

    //操作（マウス操作など）とToolFunctionの接続
    //Toolに存在するメソッドが優先
    //なければToolManagerのメソッドを取りに行く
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

    executeAction(action, e, grid, cellCoordinate) {
        const method = this.actionMethods[action];
        if (method) {       
            method.execute(e, grid, cellCoordinate);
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

    putCurrentColor(e, grid, cellCoordinate){
        grid.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, this.currentColor);
    }

    putBlack(e, grid, cellCoordinate) {
        grid.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0, 0, 0));
    }

    putWhite(e, grid, cellCoordinate) {
        grid.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(255,255,255));
    }

    putTransparent(e, grid, cellCoordinate) {
        grid.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0, 0, 0, 255));
    }

    pickColor(e, grid, cellCoordinate) {
        const color = grid.getColorAtIndex(cellCoordinate.row, cellCoordinate.col);        
        this.currentColor = color;
        this.updateColorPicker(color);
        new ToolManager().updateCurrentToolDisplay();
    }        

    // カラーピッカーの表示を更新するメソッド
    updateColorPicker(color) {
        const colorPicker = document.getElementById('colorPicker');
        if (colorPicker) {
            colorPicker.value = colorToHex(color);
        }
    }
    
    
}


class BaseSelectionTool extends BaseTool{
    constructor(name){
        super(name);
        //functions[]への登録
        this.addFunction('addCell', this.addCell.bind(this), 'add cell to selection area');
        this.addFunction('subCell', this.subCell.bind(this), 'sub cell from selection area');
        this.addFunction('toggleCell', this.toggleCell.bind(this), 'toggle cell against selection area');        
    }

    addCell(e, grid, cellCoordinate){    
        grid.selectionManager.addCell(cellCoordinate.row, cellCoordinate.col);
        grid.drawSelectionOverlay();        
    }

    subCell(e, grid, cellCoordinate){     
        grid.selectionManager.subCell(cellCoordinate.row, cellCoordinate.col);
        grid.drawSelectionOverlay();
    }

    toggleCell(e, grid, cellCoordinate){     
        grid.selectionManager.toggleCell(cellCoordinate.row, cellCoordinate.col);
        grid.drawSelectionOverlay();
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

    penStart(e, grid, cell) {     
        grid.setColorAtIndex(cell.row, cell.col, this.getCurrentColor());       
        this.isDrawing = true;//InputManagerがDrag判定をやってるのでいらん
        this.lastCell = cell; 
    }

    penDraw(e, grid, cell) {
        if (this.isDrawing && this.lastCell) {
            if (cell.row !== this.lastCell.row || cell.col !== this.lastCell.col) {
                this.drawLine(grid, this.lastCell, cell);
                this.lastCell = cell;                
            }
        }
    }

    drawLine(grid, startCell, endCell) {
        const dx = Math.abs(endCell.col - startCell.col);
        const dy = Math.abs(endCell.row - startCell.row);
        const sx = startCell.col < endCell.col ? 1 : -1;
        const sy = startCell.row < endCell.row ? 1 : -1;
        let err = dx - dy;

        let currentCell = {...startCell};

        while (true) {
            grid.setColorAtIndex(currentCell.row, currentCell.col, grid.toolManager.getCurrentColor());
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

    penEnd(e, grid, cell) {
        grid.isDrawing = false;
        this.lastCell = null;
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

    lineStart(e, grid, cell) {
        if (!this.startCell) {
            this.startCell = cell;
            grid.setSurfaceAtIndex(cell.row, cell.col, this.subColor);
            grid.draw();//Surface系はdrawしないからすれ
        } else {
            grid.clearSurface();
            this.drawLine(grid, this.startCell, cell);
            this.startCell = null;                        
        }
    }

    drawLine(grid, startCell, endCell) {
        const dx = Math.abs(endCell.col - startCell.col);
        const dy = Math.abs(endCell.row - startCell.row);
        const sx = startCell.col < endCell.col ? 1 : -1;
        const sy = startCell.row < endCell.row ? 1 : -1;
        let err = dx - dy;

        let currentCell = {...startCell};

        while (true) {
            grid.setColorAtIndex(currentCell.row, currentCell.col, grid.toolManager.getCurrentColor());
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

    drawSurfaceLine(grid, startCell, endCell, color) {
        const dx = Math.abs(endCell.col - startCell.col);
        const dy = Math.abs(endCell.row - startCell.row);
        const sx = startCell.col < endCell.col ? 1 : -1;
        const sy = startCell.row < endCell.row ? 1 : -1;
        let err = dx - dy;

        let currentCell = {...startCell};

        while (true) {
            grid.setSurfaceAtIndex(currentCell.row, currentCell.col, color);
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

    lineMove(e, grid, cell) {
        if (this.startCell) {
            grid.clearSurface();
            this.drawSurfaceLine(grid, this.startCell, cell, this.subColor);
            grid.draw();//Surface系はdrawしないからすれ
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

    fill(e, grid, cell) {
        const row = cell.row;
        const col = cell.col;
        const targetColor = grid.getColorAtIndex(row, col);
        const newColor = grid.toolManager.getCurrentColor();
        const stack = [[row, col]];

        while (stack.length > 0) {
            const [r, c] = stack.pop();
            if (r < 0 || r >= grid.rowCount || c < 0 || c >= grid.colCount) continue;
            if (!this.colorEquals(grid.getColorAtIndex(r, c), targetColor)) continue;

            grid.setColorAtIndex(r, c, newColor);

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

//#region 選択ツール

// 矩形選択ツール

class RectangleSelectionTool extends BaseTool {
    constructor() {
        super('rectangleSelection');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];

        this.addFunction('startSelection', this.startSelection.bind(this), 'start selection');
        this.addFunction('updateSelection', this.updateSelection.bind(this), 'update selection');
        this.addFunction('endSelection', this.endSelection.bind(this), 'end selection');        
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする           
        this.setActionMethod('LeftDown', 'startSelection');
        this.setActionMethod('LeftDrag', 'updateSelection');
        this.setActionMethod('LeftUp', 'endSelection');
    }   

    startSelection(e, grid, cell) {
        grid.selectionManager.startSelection(cell.row, cell.col);
    }

    updateSelection(e, grid, cell) {
        grid.selectionManager.updateSelection(cell.row, cell.col);
    }

    endSelection(e, grid, cell) {
        grid.selectionManager.endSelection();
    }
}

// 個別セル選択ツール
class IndividualSelectionTool extends BaseTool {
    constructor() {
        super('individualSelection');
        this.actionTypes = ['LeftDown'];

        this.addFunction('startSelection', this.startSelection.bind(this), 'start selection');      
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする           
        this.setActionMethod('LeftDown', 'startSelection');
    }   

    startSelection(e, grid, cell) {
        grid.selectionManager.setSelectionMode('individual');
        grid.selectionManager.startSelection(cell.row, cell.col);
    }
}

// 投げ縄選択ツール
class LassoSelectionTool extends BaseTool {
    constructor() {
        super('lassoSelection');
    }

    handleMouseDown(e, grid, cell) {
        grid.selectionManager.startSelection(cell.row, cell.col);
    }

    handleMouseMove(e, grid, cell) {
        grid.selectionManager.updateSelection(cell.row, cell.col);
    }

    handleMouseUp(e, grid, cell) {
        grid.selectionManager.endSelection();
    }
}

// 塗りつぶし選択ツール
class FillSelectionTool extends BaseColorTool {
    constructor() {
        super('fillSelection');
    }

    handleMouseDown(e, grid, cell) {
        grid.selectionManager.startSelection(cell.row, cell.col);
        grid.selectionManager.endSelection();
    }
}

//#endregion 選択ツール

//#region スタンプ
class StampTool extends BaseTool {
    constructor() {
        super('stamp');
        this.stampData = null;
    }

    setStampData(data) {
        this.stampData = data;
    }

    handleMouseDown(e, grid, cell) {
        if (!this.stampData) return;

        const stampRows = this.stampData.length;
        const stampCols = this.stampData[0].length;
        const startRow = cell.row - Math.floor(stampRows / 2);
        const startCol = cell.col - Math.floor(stampCols / 2);

        for (let i = 0; i < stampRows; i++) {
            for (let j = 0; j < stampCols; j++) {
                const gridRow = startRow + i;
                const gridCol = startCol + j;
                if (grid.isValidIndex(gridRow, gridCol)) {
                    grid.setColorAtIndex(gridRow, gridCol, this.stampData[i][j]);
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

    handleMouseDown(e, grid, cell) {
        if (!this.isActive) return;

        const rect = grid.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const element = document.elementFromPoint(x, y);
        this.showElementInfo(element);
    }

    handleMouseMove(e, grid, cell) {
        // マウス移動時の処理（必要に応じて実装）
    }

    handleMouseUp(e, grid, cell) {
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

class DragGeoTool extends BaseColorTool {
    constructor(name) {
        super(name);
        this.actionTypes = ['LeftDown', 'LeftUp', 'RightClick', 'LeftDrag'];    
        this.isDragging = false;
        this.startCell = null;     
        this.endCell = null;   
        this.mode = 'fill'; // 'fill' or 'outline'

        //functions[]への登録
        this.addFunction('startDrag', this.startDrag.bind(this), 'drag start');        
        this.addFunction('updateRect', this.updateRect.bind(this), 'update rect');
        this.addFunction('endRect', this.endRect.bind(this), 'end rect');      

        this.addFunction('updateCircle', this.updateCircle.bind(this), 'update circle');
        this.addFunction('endCircle', this.endCircle.bind(this), 'end circle');         
        this.addFunction('updateCircleOutline', this.updateCircleOutline.bind(this), 'update circle outline');
        this.addFunction('endCircleOutline', this.endCircleOutline.bind(this), 'end circle outline');           

        this.addFunction('updateEllipse', this.updateEllipse.bind(this), 'update ellipse');
        this.addFunction('endEllipse', this.endEllipse.bind(this), 'end ellipse');         
        this.addFunction('updateEllipseOutline', this.updateEllipseOutline.bind(this), 'update ellipse outline');
        this.addFunction('endEllipseOutline', this.endEllipseOutline.bind(this), 'end ellipse outline');         
    }    

    startDrag(e, grid, cell) {
        this.isDragging = true;
        this.startCell = cell;        
    }

    updateRect(e, grid, cell) {
        if (this.isDragging) {
            this.endCell = cell;
            //grid.draw(); // Redraw the grid to show the preview
            grid.clearSurface();
            this.drawSurfaceRectOutline(grid, this.startCell, this.endCell, new Color(125,125,125));
            grid.draw();
        }
    }

    endRect(e, grid, cell) {
        this.endCell = cell;
        grid.clearSurface();
        this.drawRect(grid);
        this.startCell = null;
        this.endCell = null;
    }


    updateCircle(e, grid, cell) {
        if (this.isDragging) {
            this.endCell = cell;
            grid.clearSurface();
            this.drawSurfaceCircle(grid, this.startCell, this.endCell, new Color(125, 125, 125));
            grid.draw();
        }
    }
    
    endCircle(e, grid, cell) {
        this.endCell = cell;
        grid.clearSurface();
        this.drawCircle(grid, this.startCell, this.endCell, this.getCurrentColor());
        this.startCell = null;
        this.endCell = null;
    }

    updateCircleOutline(e, grid, cell) {
        if (this.isDragging) {
            this.endCell = cell;
            grid.clearSurface();
            this.drawSurfaceCircleOutline(grid, this.startCell, this.endCell, new Color(125, 125, 125));
            grid.draw();
        }
    }
    
    endCircleOutline(e, grid, cell) {
        this.endCell = cell;
        grid.clearSurface();
        this.drawCircleOutline(grid, this.startCell, this.endCell, this.getCurrentColor());
        this.startCell = null;
        this.endCell = null;
    }    


    updateEllipse(e, grid, cell) {
        if (this.isDragging) {
            this.endCell = cell;
            grid.clearSurface();
            this.drawSurfaceEllipse(grid, this.startCell, this.endCell, new Color(125, 125, 125));
            grid.draw();
        }
    }
    
    endEllipse(e, grid, cell) {
        this.endCell = cell;
        grid.clearSurface();
        this.drawEllipse(grid, this.startCell, this.endCell, this.getCurrentColor());
        this.startCell = null;
        this.endCell = null;
    }

    updateEllipseOutline(e, grid, cell) {
        if (this.isDragging) {
            this.endCell = cell;
            grid.clearSurface();
            this.drawSurfaceEllipseOutline(grid, this.startCell, this.endCell, new Color(125, 125, 125));
            grid.draw();
        }
    }
    
    endEllipseOutline(e, grid, cell) {
        this.endCell = cell;
        grid.clearSurface();
        this.drawEllipseOutline(grid, this.startCell, this.endCell, this.getCurrentColor());
        this.startCell = null;
        this.endCell = null;
    }    

    // updateEllipse(e, grid, cell) {
    //     if (this.isDragging) {

    //         //console.log("isDragging");

    //         this.endCell = cell;
    //         grid.clearSurface();
    //         this.drawSurfaceEllipse(grid, this.startCell, this.endCell, new Color(125,125,125));
    //         grid.draw();
    //     }
    // }

    // endEllipse(e, grid, cell) {
    //     this.endCell = cell;
    //     grid.clearSurface();
    //     this.drawEllipse(grid);
    //     this.startCell = null;
    //     this.endCell = null;
    // }

    drawRect(grid) {
        if(!this.startCell){return;}
        const minCol = Math.min(this.startCell.col, this.endCell.col);
        const maxCol = Math.max(this.startCell.col, this.endCell.col);
        const minRow = Math.min(this.startCell.row, this.endCell.row);
        const maxRow = Math.max(this.startCell.row, this.endCell.row);

        for (let row = minRow; row <= maxRow; row++) {
            for (let col = minCol; col <= maxCol; col++) {
                if (this.mode === 'fill' || 
                    row === minRow || row === maxRow || 
                    col === minCol || col === maxCol) {
                    grid.setColorAtIndex(row, col, this.getCurrentColor());
                }
            }
        }
    }

    drawSurfaceRect(grid, startCell, endCell, color) {
        const minRow = Math.min(startCell.row, endCell.row);
        const maxRow = Math.max(startCell.row, endCell.row);
        const minCol = Math.min(startCell.col, endCell.col);
        const maxCol = Math.max(startCell.col, endCell.col);
    
        for (let row = minRow; row <= maxRow; row++) {
            for (let col = minCol; col <= maxCol; col++) {
                grid.setSurfaceAtIndex(row, col, color);
            }
        }
    }
    
    drawSurfaceRectOutline(grid, startCell, endCell, color) {
        const minRow = Math.min(startCell.row, endCell.row);
        const maxRow = Math.max(startCell.row, endCell.row);
        const minCol = Math.min(startCell.col, endCell.col);
        const maxCol = Math.max(startCell.col, endCell.col);
    
        // 上辺と下辺
        for (let col = minCol; col <= maxCol; col++) {
            grid.setSurfaceAtIndex(minRow, col, color); // 上辺
            grid.setSurfaceAtIndex(maxRow, col, color); // 下辺
        }
    
        // 左辺と右辺
        for (let row = minRow; row <= maxRow; row++) {
            grid.setSurfaceAtIndex(row, minCol, color); // 左辺
            grid.setSurfaceAtIndex(row, maxCol, color); // 右辺
        }
    }


    //上下切れる
    drawCircleUD(grid, startCell, endCell, color) {
        const radius = Math.round(Math.sqrt(
            Math.pow(endCell.col - startCell.col, 2) +
            Math.pow(endCell.row - startCell.row, 2)
        ));

        let x = radius;
        let y = 0;
        let err = 0;

        while (x >= y) {
            //-radiusから+radiusまでx++
            //それをy=0からradiusに至るまで
            for (let i = -x; i <= x; i++) {
                grid.setColorAtIndex(startCell.row + y, startCell.col + i, color);
                grid.setColorAtIndex(startCell.row - y, startCell.col + i, color);
            }
            for (let i = -y; i <= y; i++) {
                grid.setColorAtIndex(startCell.row + i, startCell.col + x, color);
                grid.setColorAtIndex(startCell.row + i, startCell.col - x, color);
            }

            y += 1;
            err += 1 + 2 * y;
            if (2 * (err - x) + 1 > 0) {
                x -= 1;
                err += 1 - 2 * x;
            }
        }
    }    

    //上下切れる
    drawSurfaceCircleUD(grid, startCell, endCell, color) {
        const radius = Math.round(Math.sqrt(
            Math.pow(endCell.col - startCell.col, 2) +
            Math.pow(endCell.row - startCell.row, 2)
        ));
    
        let x = radius;
        let y = 0;
        let err = 0;
    
        while (x >= y) {
            // 円の輪郭を描画
            //this._plotEllipsePoints(grid, startCell.col, startCell.row, x, y, color);
            
            if (this.mode === 'fill') {
                // 円の内部を塗りつぶす処理
                for (let i = -x; i <= x; i++) {
                    grid.setSurfaceAtIndex(startCell.row + y, startCell.col + i, color);
                    grid.setSurfaceAtIndex(startCell.row - y, startCell.col + i, color);
                }
                for (let i = -y; i <= y; i++) {
                    grid.setSurfaceAtIndex(startCell.row + i, startCell.col + x, color);
                    grid.setSurfaceAtIndex(startCell.row + i, startCell.col - x, color);
                }
            }
    
            y += 1;
            err += 1 + 2 * y;
            if (2 * (err - x) + 1 > 0) {
                x -= 1;
                err += 1 - 2 * x;
            }
        }
    }    


    //#region Circle
    drawCircle(grid, startCell, endCell, color) {
        this._drawCircle(grid.setColorAtIndex.bind(grid), startCell, endCell, color, true);
    }

    drawCircleOutline(grid, startCell, endCell, color) {
        this._drawCircle(grid.setColorAtIndex.bind(grid), startCell, endCell, color, false);
    }

    drawSurfaceCircle(grid, startCell, endCell, color) {
        this._drawCircle(grid.setSurfaceAtIndex.bind(grid), startCell, endCell, color, true);
    }

    drawSurfaceCircleOutline(grid, startCell, endCell, color) {
        this._drawCircle(grid.setSurfaceAtIndex.bind(grid), startCell, endCell, color, false);
    }

    _drawCircle(plotter, startCell, endCell, color, fill = true) {
        const radius = Math.round(Math.sqrt(
            Math.pow(endCell.col - startCell.col, 2) +
            Math.pow(endCell.row - startCell.row, 2)
        ));

        let x = radius;
        let y = 0;
        let err = 0;

        const plotAndFill = (x, y) => {
            this._plotCirclePoints(plotter, startCell.col, startCell.row, x, y, color);
            if (fill) {
                this._fillCirclePoints(plotter, startCell.col, startCell.row, x, y, color);
            }
        };

        while (x >= y) {
            plotAndFill(x, y);

            y += 1;
            err += 1 + 2 * y;
            if (2 * (err - x) + 1 > 0) {
                x -= 1;
                err += 1 - 2 * x;
            }
        }
    }

    _plotCirclePoints(plotter, x0, y0, x, y, color) {
        plotter(y0 + y, x0 + x, color);
        plotter(y0 + y, x0 - x, color);
        plotter(y0 - y, x0 + x, color);
        plotter(y0 - y, x0 - x, color);
        plotter(y0 + x, x0 + y, color);
        plotter(y0 + x, x0 - y, color);
        plotter(y0 - x, x0 + y, color);
        plotter(y0 - x, x0 - y, color);
    }

    _fillCirclePoints(plotter, x0, y0, x, y, color) {
        for (let i = x0 - x; i <= x0 + x; i++) {
            plotter(y0 + y, i, color);
            plotter(y0 - y, i, color);
        }
        if (x !== y) {
            for (let i = x0 - y; i <= x0 + y; i++) {
                plotter(y0 + x, i, color);
                plotter(y0 - x, i, color);
            }
        }
    }


    // drawCircle(grid, startCell, endCell, color) {
    //     const radius = Math.round(Math.sqrt(
    //         Math.pow(endCell.col - startCell.col, 2) +
    //         Math.pow(endCell.row - startCell.row, 2)
    //     ));

    //     let x = radius;
    //     let y = 0;
    //     let err = 0;
    //     while (x >= y) {
    //         this._plotCirclePointsSurface(grid, startCell.col, startCell.row, x, y, color);
    //         if (this.mode === 'fill') {
    //             // 円の内部を塗りつぶす処理
    //             for (let i = startCell.col - x; i <= startCell.col + x; i++) {
    //                 grid.setColorAtIndex(startCell.row + y, i, color);
    //                 grid.setColorAtIndex(startCell.row - y, i, color);
    //             }            
    //             // この部分が修正のポイント
    //             if (x !== y) {
    //                 for (let i = startCell.col - y; i <= startCell.col + y; i++) {
    //                     grid.setColorAtIndex(startCell.row + x, i, color);
    //                     grid.setColorAtIndex(startCell.row - x, i, color);
    //                 }
    //             }
    //         }     

    //         y += 1;
    //         err += 1 + 2 * y;
    //         if (2 * (err - x) + 1 > 0) {
    //             x -= 1;
    //             err += 1 - 2 * x;
    //         }
    //     }
    // }    

    // drawCircleOutline(grid, startCell, endCell, color) {
    //     const radius = Math.round(Math.sqrt(
    //         Math.pow(endCell.col - startCell.col, 2) +
    //         Math.pow(endCell.row - startCell.row, 2)
    //     ));

    //     let x = radius;
    //     let y = 0;
    //     let err = 0;

    //     while (x >= y) {
    //         this._plotCirclePointsSurface(grid, startCell.col, startCell.row, x, y, color);
    //         y += 1;
    //         err += 1 + 2 * y;
    //         if (2 * (err - x) + 1 > 0) {
    //             x -= 1;
    //             err += 1 - 2 * x;
    //         }
    //     }
    // }        

    // drawSurfaceCircle(grid, startCell, endCell, color) {
    //     const radius = Math.round(Math.sqrt(
    //         Math.pow(endCell.col - startCell.col, 2) +
    //         Math.pow(endCell.row - startCell.row, 2)
    //     ));
    
    //     let x = radius;
    //     let y = 0;
    //     let err = 0;
    
    //     while (x >= y) {
    //         // 円の輪郭を描画
    //         this._plotCirclePointsSurface(grid, startCell.col, startCell.row, x, y, color);

    //         // 円の内部を塗りつぶす処理
    //         for (let i = startCell.col - x; i <= startCell.col + x; i++) {
    //             grid.setSurfaceAtIndex(startCell.row + y, i, color);
    //             grid.setSurfaceAtIndex(startCell.row - y, i, color);
    //         }
        
    //         // この部分が修正のポイント
    //         if (x !== y) {
    //             for (let i = startCell.col - y; i <= startCell.col + y; i++) {
    //                 grid.setSurfaceAtIndex(startCell.row + x, i, color);
    //                 grid.setSurfaceAtIndex(startCell.row - x, i, color);
    //             }
    //         }     

    //         // if (this.mode === 'fill') {
    //         //     for (let y = -radius; y <= radius; y++) {
    //         //         for (let x = -radius; x <= radius; x++) {
    //         //             if (x * x + y * y <= radius * radius) {
    //         //                 grid.setSurfaceAtIndex(this.startCell.row + y, this.startCell.col + x, new Color(125,125,125));
    //         //             }
    //         //         }
    //         //     }
    //         // }            
    
    //         y += 1;
    //         err += 1 + 2 * y;
    //         if (2 * (err - x) + 1 > 0) {
    //             x -= 1;
    //             err += 1 - 2 * x;
    //         }
    //     }
    // }    

    // drawSurfaceCircleOutline(grid, startCell, endCell, color) {
    //     const radius = Math.round(Math.sqrt(
    //         Math.pow(endCell.col - startCell.col, 2) +
    //         Math.pow(endCell.row - startCell.row, 2)
    //     ));
    
    //     let x = radius;
    //     let y = 0;
    //     let err = 0;
    
    //     while (x >= y) {
    //         // 円の輪郭を描画
    //         this._plotCirclePointsSurface(grid, startCell.col, startCell.row, x, y, color);
    
    //         y += 1;
    //         err += 1 + 2 * y;
    //         if (2 * (err - x) + 1 > 0) {
    //             x -= 1;
    //             err += 1 - 2 * x;
    //         }
    //     }
    // }

    // _plotCirclePoints(grid, x0, y0, x, y, color) {
    //     grid.setColorAtIndex(y0 + y, x0 + x, color);
    //     grid.setColorAtIndex(y0 + y, x0 - x, color);
    //     grid.setColorAtIndex(y0 - y, x0 + x, color);
    //     grid.setColorAtIndex(y0 - y, x0 - x, color);
    //     grid.setColorAtIndex(y0 + x, x0 + y, color);
    //     grid.setColorAtIndex(y0 + x, x0 - y, color);
    //     grid.setColorAtIndex(y0 - x, x0 + y, color);
    //     grid.setColorAtIndex(y0 - x, x0 - y, color);
    // }    

    // _plotCirclePointsSurface(grid, x0, y0, x, y, color) {
    //     grid.setSurfaceAtIndex(y0 + y, x0 + x, color);
    //     grid.setSurfaceAtIndex(y0 + y, x0 - x, color);
    //     grid.setSurfaceAtIndex(y0 - y, x0 + x, color);
    //     grid.setSurfaceAtIndex(y0 - y, x0 - x, color);
    //     grid.setSurfaceAtIndex(y0 + x, x0 + y, color);
    //     grid.setSurfaceAtIndex(y0 + x, x0 - y, color);
    //     grid.setSurfaceAtIndex(y0 - x, x0 + y, color);
    //     grid.setSurfaceAtIndex(y0 - x, x0 - y, color);
    // }   

    //#endregion Circle

    //#region Ellipse

    drawEllipse(grid, startCell, endCell, color) {
        this._drawEllipse(grid.setColorAtIndex.bind(grid), startCell, endCell, color, true);
    }

    drawEllipseOutline(grid, startCell, endCell, color) {
        this._drawEllipse(grid.setColorAtIndex.bind(grid), startCell, endCell, color, false);
    }

    drawSurfaceEllipse(grid, startCell, endCell, color) {
        this._drawEllipse(grid.setSurfaceAtIndex.bind(grid), startCell, endCell, color, true);
    }

    drawSurfaceEllipseOutline(grid, startCell, endCell, color) {
        this._drawEllipse(grid.setSurfaceAtIndex.bind(grid), startCell, endCell, color, false);
    }    

    _drawEllipse(plotter, startCell, endCell, color, fill = true) {
        const centerX = Math.round((startCell.col + endCell.col) / 2);
        const centerY = Math.round((startCell.row + endCell.row) / 2);
        const radiusX = Math.floor(Math.abs(endCell.col - startCell.col) / 2);
        const radiusY = Math.floor(Math.abs(endCell.row - startCell.row) / 2);
    
        let x = 0;
        let y = radiusY;
        let radiusXSquare = radiusX * radiusX;
        let radiusYSquare = radiusY * radiusY;
        let dx = 2 * radiusYSquare * x;
        let dy = 2 * radiusXSquare * y;
    
        // 初期の決定パラメータ（整数化）
        let d1 = Math.floor(radiusYSquare - (radiusXSquare * radiusY) + (0.25 * radiusXSquare));
    
        // 第一領域 (Region 1)
        while (dx < dy) {
            this._plotEllipsePoints(plotter, centerX, centerY, x, y, color);
            if(fill){
                this._fillEllipsePoints(plotter, centerX, centerY, x, y, color); // 塗りつぶし
            }
            if (d1 < 0) {
                x++;
                dx += 2 * radiusYSquare;
                d1 += dx + radiusYSquare;
            } else {
                x++;
                y--;
                dx += 2 * radiusYSquare;
                dy -= 2 * radiusXSquare;
                d1 += dx - dy + radiusYSquare;
            }
        }
    
        // 第二領域 (Region 2)
        let d2 = Math.floor((radiusYSquare * (x + 0.5) * (x + 0.5)) + (radiusXSquare * (y - 1) * (y - 1)) - (radiusXSquare * radiusYSquare));
    
        while (y >= 0) {
            this._plotEllipsePoints(plotter, centerX, centerY, x, y, color);
            if(fill){
                this._fillEllipsePoints(plotter, centerX, centerY, x, y, color); // 塗りつぶし
            }
            if (d2 > 0) {
                y--;
                dy -= 2 * radiusXSquare;
                d2 += radiusXSquare - dy;
            } else {
                y--;
                x++;
                dx += 2 * radiusYSquare;
                dy -= 2 * radiusXSquare;
                d2 += dx - dy + radiusXSquare;
            }
        }
    }
    
    _plotEllipsePoints(plotter, centerX, centerY, x, y, color) {
        plotter(centerY + y, centerX + x, color);
        plotter(centerY + y, centerX - x, color);
        plotter(centerY - y, centerX + x, color);
        plotter(centerY - y, centerX - x, color);
    }
    
    _fillEllipsePoints(plotter, centerX, centerY, x, y, color) {
        for (let i = centerX - x; i <= centerX + x; i++) {
            plotter(centerY + y, i, color);
            plotter(centerY - y, i, color);
        }
    }

    // drawEllipse(grid, startCell, endCell, color) {
    //     const radiusX = Math.abs(endCell.col - startCell.col);
    //     const radiusY = Math.abs(endCell.row - startCell.row);
    //     const centerX = startCell.col;
    //     const centerY = startCell.row;
    
    //     let x = radiusX;
    //     let y = 0;
    //     let dx = 1 - 2 * radiusX;
    //     let dy = 1;
    //     let err = dx + dy;
    
    //     while (x >= y) {
    //         this._plotCirclePoints(grid, centerX, centerY, x, y, color);
    
    //         // 楕円の内部を塗りつぶす処理
    //         if (this.mode === 'fill') {
    //             for (let i = centerX - x; i <= centerX + x; i++) {
    //                 grid.setColorAtIndex(centerY + y, i, color);
    //                 grid.setColorAtIndex(centerY - y, i, color);
    //             }
    //             if (x !== y) {
    //                 for (let i = centerX - y; i <= centerX + y; i++) {
    //                     grid.setColorAtIndex(centerY + x, i, color);
    //                     grid.setColorAtIndex(centerY - x, i, color);
    //                 }
    //             }
    //         }
    
    //         y++;
    //         err += dy;
    //         dy += 2;
    //         if (2 * err + dx > 0) {
    //             x--;
    //             dx += 2;
    //             err += dx;
    //         }
    //     }
    // }
    
    // drawEllipseOutline(grid, startCell, endCell, color) {
    //     const radiusX = Math.abs(endCell.col - startCell.col);
    //     const radiusY = Math.abs(endCell.row - startCell.row);
    //     const centerX = startCell.col;
    //     const centerY = startCell.row;
    
    //     let x = radiusX;
    //     let y = 0;
    //     let dx = 1 - 2 * radiusX;
    //     let dy = 1;
    //     let err = dx + dy;
    
    //     while (x >= y) {
    //         this._plotCirclePoints(grid, centerX, centerY, x, y, color);
    //         y++;
    //         err += dy;
    //         dy += 2;
    //         if (2 * err + dx > 0) {
    //             x--;
    //             dx += 2;
    //             err += dx;
    //         }
    //     }
    // }
    
    // drawSurfaceEllipse(grid, startCell, endCell, color) {
    //     const radiusX = Math.abs(endCell.col - startCell.col);
    //     const radiusY = Math.abs(endCell.row - startCell.row);
    //     const centerX = startCell.col;
    //     const centerY = startCell.row;
    
    //     let x = radiusX;
    //     let y = 0;
    //     let dx = 1 - 2 * radiusX;
    //     let dy = 1;
    //     let err = dx + dy;
    
    //     while (x >= y) {
    //         this._plotCirclePointsSurface(grid, centerX, centerY, x, y, color);
    
    //         // 楕円の内部を塗りつぶす処理
    //         if (this.mode === 'fill') {
    //             for (let i = centerX - x; i <= centerX + x; i++) {
    //                 grid.setSurfaceAtIndex(centerY + y, i, color);
    //                 grid.setSurfaceAtIndex(centerY - y, i, color);
    //             }
    //             if (x !== y) {
    //                 for (let i = centerX - y; i <= centerX + y; i++) {
    //                     grid.setSurfaceAtIndex(centerY + x, i, color);
    //                     grid.setSurfaceAtIndex(centerY - x, i, color);
    //                 }
    //             }
    //         }
    
    //         y++;
    //         err += dy;
    //         dy += 2;
    //         if (2 * err + dx > 0) {
    //             x--;
    //             dx += 2;
    //             err += dx;
    //         }
    //     }
    // }
    
    // drawSurfaceEllipseOutline(grid, startCell, endCell, color) {
    //     const radiusX = Math.abs(endCell.col - startCell.col);
    //     const radiusY = Math.abs(endCell.row - startCell.row);
    //     const centerX = startCell.col;
    //     const centerY = startCell.row;
    
    //     let x = radiusX;
    //     let y = 0;
    //     let dx = 1 - 2 * radiusX;
    //     let dy = 1;
    //     let err = dx + dy;
        
    //     while (x >= y) {
    //         this._plotCirclePointsSurface(grid, centerX, centerY, x, y, color);
    //         y++;
    //         err += dy;
    //         dy += 2;
    //         if (2 * err + dx > 0) {
    //             x--;
    //             dx += 2;
    //             err += dx;
    //         }
    //     }
    // }    
    
    //#endregion Ellipse



}

// DRectPen tool
class DragRectPen extends DragGeoTool {
    constructor() {
        super('dragRectPen');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick'];    
    }

    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
        this.setActionMethod('LeftDown', 'startDrag');    
        this.setActionMethod('LeftDrag', 'updateRect');                
        this.setActionMethod('LeftUp', 'endRect');
        this.setActionMethod('RightClick', 'pickColor'); 
    }           
}

// DCirclePen tool
class DragEllipsePen extends DragGeoTool {
    constructor() {
        super('dragEllipsePen');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick'];    
    }

    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
        this.setActionMethod('LeftDown', 'startDrag');    
        this.setActionMethod('LeftDrag', 'updateEllipse');                
        this.setActionMethod('LeftUp', 'endEllipse');
        this.setActionMethod('RightClick', 'pickColor'); 
    }             
}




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

//#region View

// class MagnifierTool extends BaseTool {
//     constructor() {
//         super('magnifier');
//         this.isZoomingIn = true;
//         this.zoomFactor = 1.2;
//     }

//     handleMouseDown(e, grid, cell) {
//         const viewManager = ViewManager.getInstance(grid);
//         const rect = grid.canvas.getBoundingClientRect();

//         // マウスの位置をキャンバス上の座標に変換
//         const canvasX = e.clientX - rect.left;
//         const canvasY = e.clientY - rect.top;

//         // キャンバス座標をグリッド座標に変換
//         const gridX = canvasX / viewManager.viewport.scale + viewManager.viewport.x;
//         const gridY = canvasY / viewManager.viewport.scale + viewManager.viewport.y;

//         const factor = this.isZoomingIn ? this.zoomFactor : 1 / this.zoomFactor;
//         viewManager.zoom(factor, gridX, gridY);
//         viewManager.updateViewportInfo();

//         // grid.draw(); // グリッドを再描画
//     }

//     handleMouseMove(e, grid, cell) {
//         // マウスの移動中は特に何もしない
//     }

//     handleMouseUp(e, grid, cell) {
//         // マウスを離した時も特に何もしない
//     }

//     toggleZoomMode() {
//         this.isZoomingIn = !this.isZoomingIn;
//     }

//     setZoomFactor(factor) {
//         if (factor > 1) {
//             this.zoomFactor = factor;
//         }
//     }
// }

class ZoomTool extends BaseTool {
    constructor() {
        super('zoom');
        this.zoomFactor = 1.1;
        this.actionTypes = ['LeftClick','RightClick','WheelScrollUp','WheelScrollDown'];
        // this.addFunction('zoomIn', ToolFunctions.zoomIn.bind(this), 'Zoom in');
        // this.addFunction('zoomOut', ToolFunctions.zoomOut.bind(this), 'Zoom out');
    }

    init() {
        this.initFunctions();
    }

    initFunctions(){

        //1.ToolManagerにGlobalFunctionとして関数を登録する
        //2.actionTypes ツールに可能なアクション・操作を設定する
        //3.アクションと関数を接続する
        this.setActionMethod('LeftClick', 'zoomIn');
        this.setActionMethod('RightClick', 'zoomOut');
        this.setActionMethod('WheelScrollUp', 'zoomIn');
        this.setActionMethod('WheelScrollDown', 'zoomOut');        
    }

    // zoomIn(e, grid, cell) {
    //     const viewManager = ViewManager.getInstance(grid);
    //     const rect = grid.canvas.getBoundingClientRect();
    //     const mouseX = e.clientX - rect.left;
    //     const mouseY = e.clientY - rect.top;
    //     viewManager.zoom(this.zoomFactor, mouseX, mouseY);
    //     viewManager.updateViewportInfo();
    // }

    // zoomOut(e, grid, cell) {
    //     const viewManager = ViewManager.getInstance(grid);
    //     const rect = grid.canvas.getBoundingClientRect();
    //     const mouseX = e.clientX - rect.left;
    //     const mouseY = e.clientY - rect.top;
    //     viewManager.zoom(1 / this.zoomFactor, mouseX, mouseY);
    //     viewManager.updateViewportInfo();
    // }

    setZoomFactor(factor) {
        if (factor > 1) {
            ToolFunctions.zoomFactor = factor;
        }
    }    

    initZoomFactor(){
        ToolFunctions.zoomFactor = 1.1;
    }
}

class PanTool extends BaseTool {
    constructor() {
        super('pan');
        this.actionTypes = ['LeftDown','LeftDrag','LeftUp','WheelDragStart', 'WheelDrag', 'WheelDragEnd'];
    }

    init() {
        this.setActionMethod('LeftDown', 'startPan');
        this.setActionMethod('LeftDrag', 'pan');
        this.setActionMethod('LeftUp', 'endPan');
        this.setActionMethod('WheelDragStart', 'startPan');
        this.setActionMethod('WheelDrag', 'pan');
        this.setActionMethod('WheelDragEnd', 'endPan');
    }
}

class RotationTool extends BaseTool {
    constructor() {
        super('rotation');
        this.actionTypes = ['WheelScrollUp', 'LeftDragStart', 'LeftDrag', 'LeftDragEnd'];
    }

    init() {
        this.setActionMethod('LeftDragStart', 'startRotate');
        this.setActionMethod('LeftDrag', 'rotate');
        this.setActionMethod('LeftDragEnd', 'endRotate');
        this.setActionMethod('WheelScrollUp', 'wheelUpRotate')
        this.setActionMethod('WheelScrollDown', 'wheelDownRotate')
    }
}


// class PanTool extends BaseTool {
//     constructor() {
//         super('pan');
//         this.isPanning = false;
//         this.lastClientX = null;
//         this.lastClientY = null;
//     }

//     handleMouseDown(e, grid, cell) {
//         this.isPanning = true;
//         this.lastClientX = e.clientX;
//         this.lastClientY = e.clientY;
//     }

//     handleMouseMove(e, grid, cell) {
//         if (!this.isPanning) return;

//         const viewManager = ViewManager.getInstance(grid);
//         const dx = e.clientX - this.lastClientX;
//         const dy = e.clientY - this.lastClientY;

//         // ViewManager のスケールを考慮してパン量を調整
//         const scaledDx = dx / viewManager.viewport.scale;
//         const scaledDy = dy / viewManager.viewport.scale;

//         viewManager.pan(-scaledDx, -scaledDy);
//         viewManager.updateViewportInfo();

//         this.lastClientX = e.clientX;
//         this.lastClientY = e.clientY;

//         // grid.draw(); // グリッドを再描画
//     }

//     handleMouseUp(e, grid, cell) {
//         this.isPanning = false;
//         this.lastClientX = null;
//         this.lastClientY = null;
//     }
// }

// class RotationTool extends BaseTool {
//     constructor() {
//         super('rotation');
//         this.startAngle = 0;
//     }

//     handleMouseDown(e, grid, cell) {
//         const rect = grid.canvas.getBoundingClientRect();
//         const centerX = rect.left + rect.width / 2;
//         const centerY = rect.top + rect.height / 2;
//         this.startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
//     }

//     handleMouseMove(e, grid, cell) {
//         if (grid.isDrawing) {
//             const rect = grid.canvas.getBoundingClientRect();
//             const centerX = rect.left + rect.width / 2;
//             const centerY = rect.top + rect.height / 2;
//             const currentAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
//             const rotationAngle = currentAngle - this.startAngle;
            
//             viewManager.rotate(rotationAngle);
//             viewManager.updateViewportInfo();
            
//             this.startAngle = currentAngle;
//         }
//     }

//     handleMouseUp(e, grid, cell) {
//         grid.isDrawing = false;
//     }
// }

//#endregion View


//#endregion Tool







