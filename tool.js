

// 基底ツールクラス
class BaseTool {
    constructor(name, color = new Color(0, 0, 0)) {
        this.name = name;
        this.currentColor = color;
    }

    setColor(color) {
        this.currentColor = color;
    }

    getColor() {
        return this.currentColor;
    }

    handleMouseDown(grid, cell) {
        // 基本的な実装。サブクラスでオーバーライドする
    }

    handleMouseMove(grid, cell) {
        // 基本的な実装。サブクラスでオーバーライドする
    }

    handleMouseUp(grid, cell) {
        // 基本的な実装。サブクラスでオーバーライドする
    }
}

// ポイントツール
class PointTool extends BaseTool {
    constructor() {
        super('point');
    }

    handleMouseDown(grid, cell) {
        grid.setColorAtIndex(cell.row, cell.col, this.getColor());
    }

    // マウスムーブとマウスアップは特に動作しない
    handleMouseMove(grid, cell) {}
    handleMouseUp(grid, cell) {}
}

// ペンツール
class PenTool extends BaseTool {
    constructor() {
        super('pen');
    }

    handleMouseDown(grid, cell) {        
        grid.setColorAtIndex(cell.row, cell.col, this.getColor());        
    }

    handleMouseMove(grid, cell) {
        if (grid.isDrawing) {
            if (cell.row !== grid.lastCell.row || cell.col !== grid.lastCell.col) {
                grid.drawLine(grid.lastCell, cell);
                grid.lastCell = cell;                
            }
        }
    }

    handleMouseUp(grid, cell) {
        grid.isDrawing = false;
    }
}

// 消しゴムツール
class EraserTool extends BaseTool {
    constructor() {
        super('eraser', new Color(255, 255, 255, 0));
    }

    handleMouseDown(grid, cell) {        
        grid.setColorAtIndex(cell.row, cell.col, this.getColor());        
    }

    handleMouseMove(grid, cell) {
        if (grid.isDrawing) {
            if (cell.row !== grid.lastCell.row || cell.col !== grid.lastCell.col) {
                grid.drawLine(grid.lastCell, cell);
                grid.lastCell = cell;                
            }
        }
    }

    handleMouseUp(grid, cell) {
        grid.isDrawing = false;
    }
}

// 線ツール
class LineTool extends BaseTool {
    constructor() {
        super('line');
        this.startCell = null;
    }

    handleMouseDown(grid, cell) {
        if (!this.startCell) {
            this.startCell = cell;
        } else {
            grid.drawLine(this.startCell, cell);
            this.startCell = null;            
        }
    }
}

// 塗りつぶしツール
class FillTool extends BaseTool {
    constructor() {
        super('fill');
    }

    handleMouseDown(grid, cell) {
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

// スポイトツール
class EyedropperTool extends BaseTool {
    constructor() {
        super('eyedropper');
    }

    handleMouseDown(grid, cell) {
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
    handleMouseMove(grid, cell) {}
    handleMouseUp(grid, cell) {}

    // カラーピッカーの表示を更新するメソッド
    updateColorPicker(color) {
        const colorPicker = document.getElementById('colorPicker');
        if (colorPicker) {
            colorPicker.value = colorToHex(color);
        }
    }
}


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

    handleMouseDown(grid, cell) {
        grid.selectionManager.startSelection(cell.row, cell.col);
    }

    handleMouseMove(grid, cell) {
        grid.selectionManager.updateSelection(cell.row, cell.col);
    }

    handleMouseUp(grid, cell) {
        grid.selectionManager.endSelection();
    }
}

// 個別セル選択ツール
class IndividualSelectionTool extends BaseTool {
    constructor() {
        super('individualSelection');
    }

    handleMouseDown(grid, cell) {
        grid.selectionManager.startSelection(cell.row, cell.col);
    }

    handleMouseMove(grid, cell) {
        grid.selectionManager.updateSelection(cell.row, cell.col);
    }

    handleMouseUp(grid, cell) {
        grid.selectionManager.endSelection();
    }
}

// 塗りつぶし選択ツール
class FillSelectionTool extends BaseTool {
    constructor() {
        super('fillSelection');
    }

    handleMouseDown(grid, cell) {
        grid.selectionManager.startSelection(cell.row, cell.col);
        grid.selectionManager.endSelection();
    }
}

// 投げ縄選択ツール
class LassoSelectionTool extends BaseTool {
    constructor() {
        super('lassoSelection');
    }

    handleMouseDown(grid, cell) {
        grid.selectionManager.startSelection(cell.row, cell.col);
    }

    handleMouseMove(grid, cell) {
        grid.selectionManager.updateSelection(cell.row, cell.col);
    }

    handleMouseUp(grid, cell) {
        grid.selectionManager.endSelection();
    }
}

// StampTool class
class StampTool extends BaseTool {
    constructor() {
        super('stamp');
        this.stampData = null;
    }

    setStampData(data) {
        this.stampData = data;
    }

    handleMouseDown(grid, cell) {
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
            stamp: new StampTool()         
        };
        this.currentTool = this.tools.pen;
        ToolManager.instance = this;
    }

    static getInstance() {
        if (!ToolManager.instance) {
            ToolManager.instance = new ToolManager();
        }
        return ToolManager.instance;
    }

    setCurrentTool(toolName) {
        if (this.tools[toolName]) {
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


    updateCurrentToolDisplay() {
        const toolName = this.currentTool.name;
        const color = this.currentTool.getColor();
        const toolInfoElement = document.getElementById('currentToolInfo');
        
        let colorDisplay = '';
        if (color) {
            colorDisplay = `RGB(${color.r}, ${color.g}, ${color.b})`;
            if (color.a !== undefined) {
                colorDisplay += `, A: ${color.a}`;
            }
        }

        toolInfoElement.innerHTML = `
            <strong>Current Tool:</strong> ${toolName}<br>
            <strong>Color:</strong> ${colorDisplay}
            <div id="colorPreview" style="width: 20px; height: 20px; background-color: rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})"></div>
        `;
    }

}


// スポイトツールの実装
class Eyedropper extends Tool {
    constructor() {
        super('eyedropper');
    }

    use(grid, x, y) {
        const color = grid.getColorAtIndex(y, x);
        if (color) {
            ToolManager.getInstance().setCurrentColor(color);
            ToolManager.getInstance().updateCurrentToolDisplay();
        }
    }
}
