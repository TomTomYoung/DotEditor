

//#region Tool

// 基底ツールクラス
class BaseTool {
    constructor(name) {
        this.name = name;   
        this.describe = '';
        this.functions = {};
        this.actionTypes = null;
        this.actionMethods = {
            leftClick: null,
            rightClick: null,
            leftMove: null,
            rightMove: null,
            leftDrag: null,
            rightDrag: null,
            leftOver: null,
            rightOver: null
        };        
        // this.functions = {
        //     defaultLeft: this.defaultLeftDown.bind(this),
        //     defaultRight: this.defaultRightDown.bind(this)
        // };
        // this.leftDownMethod = this.defaultLeftDown;
        // this.rightDownMethod = this.defaultRightDown;
    }
    
    // addFunction(name, func) {
    //     this.functions[name] = func.bind(this);
    // }

    addFunction(name, func, description = '') {
        this.functions[name] = new ToolFunction(name, func, description);
    }

    //操作（マウス操作など）と実行関数の接続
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

    // defaultLeftDown(e, grid, cell) {
    //     // デフォルトの左クリック処理
    // }

    // defaultRightDown(e, grid, cell) {
    //     // デフォルトの右クリック処理
    // }    

    // setLeftDownMethod(method) {
    //     this.leftDownMethod = method;
    // }

    // setRightDownMethod(method) {
    //     this.rightDownMethod = method;
    // }    

    init(){
        //例えばラインツールで始点を選択した後に別のツールに切り替えたとき
        //ラインツールの始点を削除したりする時に使う。
        //それをしない場合、別のツールから戻ってきた時に始点情報が残っている。
    }

    finalize(){
        //終了時
    }

    // handleMouseDown(e, grid, cell) {
    //     // 基本的な実装。サブクラスでオーバーライドする
    // }

    // handleMouseDown(e, grid, cell) {
    //     if (e.button === 0) {
    //         this.leftDownMethod(e, grid, cell);
    //     } else if (e.button === 2) {
    //         this.rightDownMethod(e, grid, cell);
    //     }
    // }    

    // handleMouseMove(e, grid, cell) {
    //     // 基本的な実装。サブクラスでオーバーライドする
    // }

    // handleMouseUp(e, grid, cell) {
    //     // 基本的な実装。サブクラスでオーバーライドする
    // }

    handleMouseDown(e, grid, cell) {
        if (e.button === 0) {
            this.executeAction('leftClick', e, grid, cell);
            this.isDragging = true;
        } else if (e.button === 2) {
            this.executeAction('rightClick', e, grid, cell);
            this.isDragging = true;
        }
    }

    handleMouseMove(e, grid, cell) {
        if (this.isDragging) {
            if (e.buttons === 1) {  // 左ボタンドラッグ
                this.executeAction('leftDrag', e, grid, cell);
            } else if (e.buttons === 2) {  // 右ボタンドラッグ
                this.executeAction('rightDrag', e, grid, cell);
            }
        } else {
            if (e.buttons === 0) {  // ボタンが押されていない場合
                this.executeAction('leftOver', e, grid, cell);
            }
        }
    }

    handleMouseUp(e, grid, cell) {
        this.isDragging = false;
        if (e.button === 0) {
            this.executeAction('leftMove', e, grid, cell);
        } else if (e.button === 2) {
            this.executeAction('rightMove', e, grid, cell);
        }
    }    
}

class BaseColorTool extends BaseTool{
    constructor(name, color = new Color(0, 0, 0)) {
        super(name);

        this.currentColor = color;
    }    

    setColor(color) {
        this.currentColor = color;
    }

    getColor() {
        return this.currentColor;
    }    
}


//#region Color

// ポイントツール
class PointTool extends BaseColorTool {
    constructor() {
        super('point');        
        this.actionTypes = ['leftClick', 'rightClick'];
        // this.functions['setBlackLeftRight']=this.setBlack;   
        this.addFunction('setBlack', this.setBlack.bind(this), 'Set cell color to black');
        this.addFunction('pickColor', this.pickColor.bind(this), 'Pick color from grid');            
    }

    init(){
        // this.addFunction('setBlack', (e, grid, cellCoordinate) => {
        //     grid.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0, 0, 0));
        // }, 'Set cell color to black');
        // this.setActionMethod('leftClick', 'setBlack');
        // this.setActionMethod('rightClick', 'pickColor'); // グローバル関数を使用 

        this.setActionMethod('leftClick', 'setBlack');
        this.setActionMethod('rightClick', 'pickColor');
    }

    setBlack(e, grid, cellCoordinate) {
        grid.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0, 0, 0));
    }

    pickColor(e, grid, cellCoordinate) {
        const color = grid.getColorAtIndex(cellCoordinate.row, cellCoordinate.col);
        // 現在のツールの色を更新する処理
        // 例: this.toolManager.setCurrentColor(color);
    }    

    // setBlack(e, grid, cellCoordinate){
    //     grid.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0,0,0));
    // }

    // defaultLeftDown(e, grid, cellCoordinate) {
    //     // デフォルトの左クリック処理
    //     grid.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, this.getColor());
    // }

    // defaultRightDown(e, grid, cellCoordinate) {
    //     // デフォルトの右クリック処理
    // }    


    // handleMouseDown(e, grid, cellCoordinate) {
    //     grid.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, this.getColor());
    // }

    // マウスムーブとマウスアップは特に動作しない
    handleMouseMove(e, grid, cellCoordinate) {}
    handleMouseUp(e, grid, cellCoordinate) {}
}

// ペンツール
class PenTool extends BaseColorTool {
    constructor() {
        super('pen');
    }

    handleMouseDown(e, grid, cell) {        
        grid.setColorAtIndex(cell.row, cell.col, this.getColor());        
    }

    handleMouseMove(e, grid, cell) {
        if (grid.isDrawing) {
            if (cell.row !== grid.lastCell.row || cell.col !== grid.lastCell.col) {
                grid.drawLine(grid.lastCell, cell);
                grid.lastCell = cell;                
            }
        }
    }

    handleMouseUp(e, grid, cell) {
        grid.isDrawing = false;
    }
}

// 消しゴムツール
class EraserTool extends BaseColorTool {
    constructor() {
        super('eraser', new Color(255, 255, 255, 0));
    }

    handleMouseDown(e, grid, cell) {        
        grid.setColorAtIndex(cell.row, cell.col, this.getColor());        
    }

    handleMouseMove(e, grid, cell) {
        if (grid.isDrawing) {
            if (cell.row !== grid.lastCell.row || cell.col !== grid.lastCell.col) {
                grid.drawLine(grid.lastCell, cell);
                grid.lastCell = cell;                
            }
        }
    }

    handleMouseUp(e, grid, cell) {
        grid.isDrawing = false;
    }
}

// 線ツール
class LineTool extends BaseColorTool {
    constructor() {
        super('line');
        this.startCell = null;
    }

    init(){
        this.startCell = null;
    }

    handleMouseDown(e, grid, cell) {
        if (!this.startCell) {
            this.startCell = cell;
        } else {
            grid.drawLine(this.startCell, cell);
            this.startCell = null;            
        }
    }
}

// 塗りつぶしツール
class FillTool extends BaseColorTool {
    constructor() {
        super('fill');
    }

    handleMouseDown(e, grid, cell) {
        this.fill(grid, cell.row, cell.col);                
    }

    fill(grid, row, col) {
        const targetColor = grid.getColorAtIndex(row, col);
        const newColor = grid.toolManager.getCurrentColor();
        const stack = [[row, col]];

        while (stack.length > 0) {
            const [r, c] = stack.pop();
            if (r < 0 || r >= grid.rowCount || c < 0 || c >= grid.colCount) continue;
            if (!grid.colorEquals(grid.getColorAtIndex(r, c), targetColor)) continue;

            grid.setColorAtIndex(r, c, newColor);

            stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
        }

        //grid.draw();
    }    
}

//#endregion Color

//#region スポイト
class EyedropperTool extends BaseTool {
    constructor() {
        super('eyedropper');
    }

    handleMouseDown(e, grid, cell) {
        const pickedColor = grid.getColorAtIndex(cell.row, cell.col);
        if (pickedColor) {
            this.setColor(pickedColor);
            // ToolManagerの現在の色を更新
            // スポイト自体がツールなので、この色はスポイトにセットされる。
            grid.toolManager.setCurrentColor(pickedColor);
            // カラーピッカーの表示を更新（もしあれば）
            this.updateColorPicker(pickedColor);
        }
    }

    // マウスムーブとマウスアップは特に動作しない
    handleMouseMove(e, grid, cell) {}
    handleMouseUp(e, grid, cell) {}

    // カラーピッカーの表示を更新するメソッド
    updateColorPicker(color) {
        const colorPicker = document.getElementById('colorPicker');
        if (colorPicker) {
            colorPicker.value = colorToHex(color);
        }
    }
}

// // スポイトツールの実装
// class Eyedropper extends Tool {
//     constructor() {
//         super('eyedropper');
//     }

//     use(grid, x, y) {
//         const color = grid.getColorAtIndex(y, x);
//         if (color) {
//             ToolManager.getInstance().setCurrentColor(color);
//             ToolManager.getInstance().updateCurrentToolDisplay();
//         }
//     }
// }

//#endregion スポイト

//#region 選択ツール

// 選択ツール
// class SelectionTool extends BaseTool {
//     constructor() {
//         super('selection');
//     }

//     handleMouseDown(grid, cell) {
//         grid.selectionManager.startSelection(cell.row, cell.col);
//         grid.draw();
//     }

//     handleMouseMove(grid, cell) {
//         if (grid.selectionManager.isSelecting) {
//             grid.selectionManager.updateSelection(cell.row, cell.col);
//             grid.draw();
//         }
//     }

//     handleMouseUp(grid, cell) {
//         grid.selectionManager.endSelection();
//         grid.draw();
//     }
// }


// 矩形選択ツール
class RectangleSelectionTool extends BaseTool {
    constructor() {
        super('rectangleSelection');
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

// 個別セル選択ツール
class IndividualSelectionTool extends BaseTool {
    constructor() {
        super('individualSelection');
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


// RectPen tool
class RectPen extends BaseTool {
    constructor() {
        super('rectPen');
        this.width = 3;
        this.height = 3;
        this.origin = { x: 0, y: 0 };
        this.mode = 'fill'; // 'fill' or 'outline'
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
                    grid.setColorAtIndex(y, x, this.getColor());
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
                    grid.setColorAtIndex(this.origin.y + y, this.origin.x + i, this.getColor());
                    grid.setColorAtIndex(this.origin.y - y, this.origin.x + i, this.getColor());
                }
                for (let i = -y; i <= y; i++) {
                    grid.setColorAtIndex(this.origin.y + i, this.origin.x + x, this.getColor());
                    grid.setColorAtIndex(this.origin.y + i, this.origin.x - x, this.getColor());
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
        grid.setColorAtIndex(y, x, this.getColor());
    }
}

// DRectPen tool
class DRectPen extends BaseTool {
    constructor() {
        super('dRectPen');
        this.startCell = null;
        this.endCell = null;
        this.mode = 'fill'; // 'fill' or 'outline'
    }

    handleMouseDown(e, grid, cell) {
        this.startCell = cell;
    }

    handleMouseMove(e, grid, cell) {
        if (grid.isDrawing) {
            this.endCell = cell;
            grid.draw(); // Redraw the grid to show the preview
            this.drawPreview(grid);
        }
    }

    handleMouseUp(e, grid, cell) {
        this.endCell = cell;
        this.drawRect(grid);
        this.startCell = null;
        this.endCell = null;
    }

    drawPreview(grid) {
        if (this.startCell && this.endCell) {
            const ctx = grid.ctx;
            const startX = Math.min(this.startCell.col, this.endCell.col) * grid.cellWidth;
            const startY = Math.min(this.startCell.row, this.endCell.row) * grid.cellHeight;
            const width = Math.abs(this.endCell.col - this.startCell.col + 1) * grid.cellWidth;
            const height = Math.abs(this.endCell.row - this.startCell.row + 1) * grid.cellHeight;

            ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
            ctx.lineWidth = 2;
            ctx.strokeRect(startX, startY, width, height);
        }
    }

    drawRect(grid) {
        const minCol = Math.min(this.startCell.col, this.endCell.col);
        const maxCol = Math.max(this.startCell.col, this.endCell.col);
        const minRow = Math.min(this.startCell.row, this.endCell.row);
        const maxRow = Math.max(this.startCell.row, this.endCell.row);

        for (let row = minRow; row <= maxRow; row++) {
            for (let col = minCol; col <= maxCol; col++) {
                if (this.mode === 'fill' || 
                    row === minRow || row === maxRow || 
                    col === minCol || col === maxCol) {
                    grid.setColorAtIndex(row, col, this.getColor());
                }
            }
        }
    }
}

// DCirclePen tool
class DCirclePen extends BaseTool {
    constructor() {
        super('dCirclePen');
        this.centerCell = null;
        this.radiusCell = null;
        this.mode = 'fill'; // 'fill' or 'outline'
    }

    handleMouseDown(e, grid, cell) {
        this.centerCell = cell;
    }

    handleMouseMove(e, grid, cell) {
        if (grid.isDrawing) {
            this.radiusCell = cell;
            grid.draw(); // Redraw the grid to show the preview
            this.drawPreview(grid);
        }
    }

    handleMouseUp(e, grid, cell) {
        this.radiusCell = cell;
        this.drawCircle(grid);
        this.centerCell = null;
        this.radiusCell = null;
    }

    drawPreview(grid) {
        if (this.centerCell && this.radiusCell) {
            const ctx = grid.ctx;
            const centerX = (this.centerCell.col + 0.5) * grid.cellWidth;
            const centerY = (this.centerCell.row + 0.5) * grid.cellHeight;
            const radius = Math.sqrt(
                Math.pow((this.radiusCell.col - this.centerCell.col) * grid.cellWidth, 2) +
                Math.pow((this.radiusCell.row - this.centerCell.row) * grid.cellHeight, 2)
            );

            ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
            ctx.stroke();
        }
    }

    drawCircle(grid) {
        const radius = Math.round(Math.sqrt(
            Math.pow(this.radiusCell.col - this.centerCell.col, 2) +
            Math.pow(this.radiusCell.row - this.centerCell.row, 2)
        ));

        let x = radius;
        let y = 0;
        let err = 0;

        while (x >= y) {
            if (this.mode === 'fill') {
                for (let i = -x; i <= x; i++) {
                    grid.setColorAtIndex(this.centerCell.row + y, this.centerCell.col + i, this.getColor());
                    grid.setColorAtIndex(this.centerCell.row - y, this.centerCell.col + i, this.getColor());
                }
                for (let i = -y; i <= y; i++) {
                    grid.setColorAtIndex(this.centerCell.row + i, this.centerCell.col + x, this.getColor());
                    grid.setColorAtIndex(this.centerCell.row + i, this.centerCell.col - x, this.getColor());
                }
            } else {
                this.setPixel(grid, this.centerCell.col + x, this.centerCell.row + y);
                this.setPixel(grid, this.centerCell.col + y, this.centerCell.row + x);
                this.setPixel(grid, this.centerCell.col - y, this.centerCell.row + x);
                this.setPixel(grid, this.centerCell.col - x, this.centerCell.row + y);
                this.setPixel(grid, this.centerCell.col - x, this.centerCell.row - y);
                this.setPixel(grid, this.centerCell.col - y, this.centerCell.row - x);
                this.setPixel(grid, this.centerCell.col + y, this.centerCell.row - x);
                this.setPixel(grid, this.centerCell.col + x, this.centerCell.row - y);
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
        grid.setColorAtIndex(y, x, this.getColor());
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

// 虫眼鏡ツール
// class MagnifierTool extends BaseTool {
//     constructor() {
//         super('magnifier');
//         this.isZoomingIn = true;
//     }

//     handleMouseDown(grid, cell) {
//         const viewManager = ViewManager.getInstance(grid);
//         const factor = this.isZoomingIn ? 1.2 : 1 / 1.2;
//         const centerX = cell.col * grid.cellWidth;
//         const centerY = cell.row * grid.cellHeight;
//         viewManager.zoom(factor, centerX, centerY);
//     }

//     toggleZoomMode() {
//         this.isZoomingIn = !this.isZoomingIn;
//     }
// }

//View対応
// class MagnifierTool extends BaseTool {
//     constructor() {
//         super('magnifier');
//         this.isZoomingIn = true;
//     }

//     handleMouseDown(grid, cell) {
//         const viewManager = ViewManager.getInstance(grid);
//         const factor = this.isZoomingIn ? 1.2 : 1 / 1.2;
        
//         // セルの中心座標を計算（グリッド座標）
//         const centerX = (cell.col * grid.cellWidth) + (grid.cellWidth / 2);
//         const centerY = (cell.row * grid.cellHeight) + (grid.cellHeight / 2);
        
//         viewManager.zoom(factor, centerX, centerY);
//     }

//     toggleZoomMode() {
//         this.isZoomingIn = !this.isZoomingIn;
//     }
// }

class MagnifierTool extends BaseTool {
    constructor() {
        super('magnifier');
        this.isZoomingIn = true;
        this.zoomFactor = 1.2;
    }

    handleMouseDown(e, grid, cell) {
        const viewManager = ViewManager.getInstance(grid);
        const rect = grid.canvas.getBoundingClientRect();

        // マウスの位置をキャンバス上の座標に変換
        const canvasX = e.clientX - rect.left;
        const canvasY = e.clientY - rect.top;

        // キャンバス座標をグリッド座標に変換
        const gridX = canvasX / viewManager.viewport.scale + viewManager.viewport.x;
        const gridY = canvasY / viewManager.viewport.scale + viewManager.viewport.y;

        const factor = this.isZoomingIn ? this.zoomFactor : 1 / this.zoomFactor;
        viewManager.zoom(factor, gridX, gridY);
        viewManager.updateViewportInfo();

        // grid.draw(); // グリッドを再描画
    }

    handleMouseMove(e, grid, cell) {
        // マウスの移動中は特に何もしない
    }

    handleMouseUp(e, grid, cell) {
        // マウスを離した時も特に何もしない
    }

    toggleZoomMode() {
        this.isZoomingIn = !this.isZoomingIn;
    }

    setZoomFactor(factor) {
        if (factor > 1) {
            this.zoomFactor = factor;
        }
    }
}


// 平行移動ツール
// class PanTool extends BaseTool {
//     constructor() {
//         super('pan');
//         this.lastX = null;
//         this.lastY = null;
//     }

//     handleMouseDown(grid, cell) {
//         this.lastX = cell.col * grid.cellWidth;
//         this.lastY = cell.row * grid.cellHeight;
//     }

//     handleMouseMove(grid, cell) {
//         if (grid.isDrawing) {
//             const viewManager = ViewManager.getInstance(grid);
//             const currentX = cell.col * grid.cellWidth;
//             const currentY = cell.row * grid.cellHeight;
//             const dx = this.lastX - currentX;
//             const dy = this.lastY - currentY;
//             viewManager.pan(dx, dy);
//             this.lastX = currentX;
//             this.lastY = currentY;
//         }
//     }

//     handleMouseUp(grid, cell) {
//         this.lastX = null;
//         this.lastY = null;
//     }
// }

// class PanTool extends BaseTool {
//     constructor() {
//         super('pan');
//         this.lastX = null;
//         this.lastY = null;
//     }

//     handleMouseDown(grid, cell) {
//         const viewManager = ViewManager.getInstance(grid);
//         this.lastX = cell.col * grid.cellWidth + grid.cellWidth / 2;
//         this.lastY = cell.row * grid.cellHeight + grid.cellHeight / 2;
//     }

//     handleMouseMove(grid, cell) {
//         if (grid.isDrawing && this.lastX !== null && this.lastY !== null) {
//             const viewManager = ViewManager.getInstance(grid);
//             const currentX = cell.col * grid.cellWidth + grid.cellWidth / 2;
//             const currentY = cell.row * grid.cellHeight + grid.cellHeight / 2;
//             const dx = currentX - this.lastX;
//             const dy = currentY - this.lastY;
//             viewManager.pan(-dx, -dy);
//             this.lastX = currentX;
//             this.lastY = currentY;
//         }
//     }

//     handleMouseUp(grid, cell) {
//         this.lastX = null;
//         this.lastY = null;
//     }
// }

class PanTool extends BaseTool {
    constructor() {
        super('pan');
        this.isPanning = false;
        this.lastClientX = null;
        this.lastClientY = null;
    }

    handleMouseDown(e, grid, cell) {
        this.isPanning = true;
        this.lastClientX = e.clientX;
        this.lastClientY = e.clientY;
    }

    handleMouseMove(e, grid, cell) {
        if (!this.isPanning) return;

        const viewManager = ViewManager.getInstance(grid);
        const dx = e.clientX - this.lastClientX;
        const dy = e.clientY - this.lastClientY;

        // ViewManager のスケールを考慮してパン量を調整
        const scaledDx = dx / viewManager.viewport.scale;
        const scaledDy = dy / viewManager.viewport.scale;

        viewManager.pan(-scaledDx, -scaledDy);
        viewManager.updateViewportInfo();

        this.lastClientX = e.clientX;
        this.lastClientY = e.clientY;

        // grid.draw(); // グリッドを再描画
    }

    handleMouseUp(e, grid, cell) {
        this.isPanning = false;
        this.lastClientX = null;
        this.lastClientY = null;
    }
}


class RotationTool extends BaseTool {
    constructor() {
        super('rotation');
        this.startAngle = 0;
    }

    handleMouseDown(e, grid, cell) {
        const rect = grid.canvas.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        this.startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
    }

    handleMouseMove(e, grid, cell) {
        if (grid.isDrawing) {
            const rect = grid.canvas.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const currentAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
            const rotationAngle = currentAngle - this.startAngle;
            
            viewManager.rotate(rotationAngle);
            viewManager.updateViewportInfo();
            
            this.startAngle = currentAngle;
        }
    }

    handleMouseUp(e, grid, cell) {
        grid.isDrawing = false;
    }
}


//#endregion View


// class Tool {
//     constructor(name, color = new Color(0, 0, 0)) {
//         this.name = name;
//         this.currentColor = color;
//     }

//     use(grid, x, y) {
//         // このメソッドは各ツールで上書きされます
//     }    

//     setColor(color) {
//         this.currentColor = color;
//     }

//     getColor() {
//         return this.currentColor;
//     }
// }






// ToolManager クラス


//#endregion Tool

class ToolFunction {
    constructor(name, func, description = '') {
        this.name = name;
        this.func = func;
        this.description = description;
    }

    execute(e, grid, cellCoordinate) {
        return this.func(e, grid, cellCoordinate);
    }
}

class ToolManager {
    constructor() {
        if (ToolManager.instance) {
            return ToolManager.instance;
        }
        
        this.tools = {
            point: new PointTool(),

            pen: new PenTool(),
            eraser: new EraserTool(),
            line: new LineTool(),
            fill: new FillTool(),            
            eyedropper: new EyedropperTool(),

            rectangleSelection: new RectangleSelectionTool(),
            individualSelection: new IndividualSelectionTool(),
            fillSelection: new FillSelectionTool(),
            lassoSelection: new LassoSelectionTool(),        
            stamp: new StampTool(),
            
            magnifier: new MagnifierTool(),
            pan: new PanTool(),
            rotate: new RotationTool(),

            domPicker: new DOMPickerTool()
        };
        this.currentTool = this.tools.pen;
        this.globalFunctions = {};
        ToolManager.instance = this;
    }

    static getInstance() {
        if (!ToolManager.instance) {
            ToolManager.instance = new ToolManager();
        }
        return ToolManager.instance;
    }

    registerGlobalFunction(name, func, description = '') {
        this.globalFunctions[name] = new ToolFunction(name, func, description);
    }

    getGlobalFunction(name) {
        return this.globalFunctions[name];
    }

    registerTool(tool) {
        this.tools[tool.name] = tool;
    }

    getTool(name) {
        return this.tools[name];
    }
    
    //#region get/set
    setCurrentTool(toolName) {
        if (this.tools[toolName]) {
            this.currentTool.finalize();
            this.tools[toolName].init();
            this.currentTool = this.tools[toolName];
        }
    }

    getCurrentTool() {
        return this.currentTool;
    }

    setCurrentColor(color) {
        this.currentTool.setColor(color);
    }

    getCurrentColor() {
        return this.currentTool.getColor();
    }

    //#endregion get/set

    //ハンドラでやってもよいが、拡張考えるならマネージャー
    updateToolButtonStates() {
        const currentTool = this.getCurrentTool().name;
        document.querySelectorAll('.toolSelectButton').forEach(button => {
            const toolName = button.dataset.tool;
            button.classList.toggle('active', toolName === currentTool);
        });
        this.updateCurrentToolDisplay();
    }    

    updateCurrentToolDisplay() {
        const toolInfoElement = document.getElementById('currentToolInfo');
        const toolName = this.currentTool.name;
        const describe = this.currentTool.describe;

        let color = null;
        let colorDisplay = '';
        if(this.currentTool instanceof BaseColorTool){
            color = this.currentTool.getColor();
            if (color) {
                colorDisplay = `RGB(${color.r}, ${color.g}, ${color.b})`;
                if (color.a !== undefined) {
                    colorDisplay += `, A: ${color.a}`;
                }
            }
        }
        
        // toolInfoElement.innerHTML = `
        //     <strong>Current Tool:</strong> ${toolName}<br>
        //     <strong>Describe:</strong> ${describe}<br>
        //     <strong>Color:</strong> ${colorDisplay}
        //     <div id="colorPreview" style="width: 20px; height: 20px; background-color: rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})"></div>
        // `;

        // toolInfoElement.innerHTML = `
        //     <strong>Current Tool:</strong> ${toolName}<br>
        //     <strong>Describe:</strong> ${describe}<br>
        //     <strong>Color:</strong> ${colorDisplay}
        //     <div id="colorPreview" style="width: 20px; height: 20px; background-color: rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})"></div>
        //     <select id="leftClickMethod">
        //         <option value="default">Default Left Click</option>
        //         <option value="custom1">Custom Left Click 1</option>
        //         <option value="custom2">Custom Left Click 2</option>
        //     </select>
        //     <select id="rightClickMethod">
        //         <option value="default">Default Right Click</option>
        //         <option value="custom1">Custom Right Click 1</option>
        //         <option value="custom2">Custom Right Click 2</option>
        //     </select>
        // `;        

        // this.setupMethodSelectors();

        // const leftOptions = this.createOptionsList(this.currentTool.functions, 'left');
        // const rightOptions = this.createOptionsList(this.currentTool.functions, 'right');

        // toolInfoElement.innerHTML = `
        //     <strong>Current Tool:</strong> ${toolName}<br>
        //     <strong>Describe:</strong> ${describe}<br>
        //     <strong>Color:</strong> ${colorDisplay}
        //     <div id="colorPreview" style="width: 20px; height: 20px; background-color: rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})"></div>
        //     <select id="leftClickMethod">
        //         ${leftOptions}
        //     </select>
        //     <select id="rightClickMethod">
        //         ${rightOptions}
        //     </select>
        // `;

        // this.setupMethodSelectors();       
        

        let html = `
            <strong>Current Tool:</strong> ${toolName}<br>
            <strong>Description:</strong> ${describe}<br>
            <strong>Color:</strong> ${colorDisplay}
            <div id="colorPreview" style="width: 20px; height: 20px; background-color: rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})"></div>            
        `;

        //const actionTypes = ['leftClick', 'rightClick', 'leftMove', 'rightMove', 'leftDrag', 'rightDrag', 'leftOver', 'rightOver'];
        const actionTypes = this.currentTool.actionTypes;
        if(actionTypes){
            actionTypes.forEach(actionType => {
                html += `
                    <div>
                        <label for="${actionType}Method">${actionType}:</label>
                        <select id="${actionType}Method"></select>
                    </div>
                `;
            });
        }

        toolInfoElement.innerHTML = html;
        this.setupMethodSelectors(this.currentTool);        
    }    

    // setupMethodSelectors() {
    //     const leftSelector = document.getElementById('leftClickMethod');
    //     const rightSelector = document.getElementById('rightClickMethod');
    
    //     leftSelector.addEventListener('change', (e) => {
    //         const method = this.getMethodFromSelection(e.target.value, 'left');
    //         this.currentTool.setLeftDownMethod(method);
    //     });
    
    //     rightSelector.addEventListener('change', (e) => {
    //         const method = this.getMethodFromSelection(e.target.value, 'right');
    //         this.currentTool.setRightDownMethod(method);
    //     });
    // }

    // createOptionsList(functions, clickType) {
    //     return Object.keys(functions)
    //         .filter(key => key.toLowerCase().includes(clickType))
    //         .map(key => `<option value="${key}">${key}</option>`)
    //         .join('');
    // }

    // setupMethodSelectors() {
    //     const leftSelector = document.getElementById('leftClickMethod');
    //     const rightSelector = document.getElementById('rightClickMethod');

    //     leftSelector.addEventListener('change', (e) => {
    //         this.currentTool.setLeftDownMethod(e.target.value);
    //     });

    //     rightSelector.addEventListener('change', (e) => {
    //         this.currentTool.setRightDownMethod(e.target.value);
    //     });
    // }    

    createOptionsList(tool) {
        const options = [];
        
        // デフォルトのオプションを追加
        options.push(`<option value="">Select a method</option>`);

        // ツール固有の関数を追加
        for (const [name, func] of Object.entries(tool.functions)) {
            options.push(`<option value="${name}">${name} - ${func.description}</option>`);
        }
        
        // グローバル関数を追加
        for (const [name, func] of Object.entries(this.globalFunctions)) {
            options.push(`<option value="${name}">${name} - ${func.description} (Global)</option>`);
        }
        
        return options.join('');
    }

    setupMethodSelectors(tool) {
        
        //const actionTypes = ['leftClick', 'rightClick', 'leftMove', 'rightMove', 'leftDrag', 'rightDrag', 'leftOver', 'rightOver'];
        
        const actionTypes = tool.actionTypes;
        if(!actionTypes){return;}

        // actionTypes.forEach(actionType => {
        //     const selector = document.getElementById(`${actionType}Method`);
        //     if (selector) {
        //         selector.innerHTML = this.createOptionsList(tool);
        //         selector.value = tool.actionMethods[actionType] ? tool.actionMethods[actionType].name : '';
                
        //         selector.addEventListener('change', (e) => {
        //             tool.setActionMethod(actionType, e.target.value);
        //         });
        //     }
        // });

        actionTypes.forEach(actionType => {
            const selector = document.getElementById(`${actionType}Method`);
            if (selector) {
                selector.innerHTML = this.createOptionsList(tool, actionType);
                
                selector.addEventListener('change', (e) => {
                    if (e.target.value) {
                        tool.setActionMethod(actionType, e.target.value);
                    } else {
                        tool.setActionMethod(actionType, null); // メソッドをクリア
                    }
                });
            }
        });        
    }

}


