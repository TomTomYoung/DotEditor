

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

// RectPen tool
class RectPen extends BaseTool {
    constructor() {
        super('rectPen');
        this.width = 3;
        this.height = 3;
        this.origin = { x: 0, y: 0 };
        this.mode = 'fill'; // 'fill' or 'outline'
    }

    handleMouseDown(grid, cell) {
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

    handleMouseDown(grid, cell) {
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

    handleMouseDown(grid, cell) {
        this.startCell = cell;
    }

    handleMouseMove(grid, cell) {
        if (grid.isDrawing) {
            this.endCell = cell;
            grid.draw(); // Redraw the grid to show the preview
            this.drawPreview(grid);
        }
    }

    handleMouseUp(grid, cell) {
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

    handleMouseDown(grid, cell) {
        this.centerCell = cell;
    }

    handleMouseMove(grid, cell) {
        if (grid.isDrawing) {
            this.radiusCell = cell;
            grid.draw(); // Redraw the grid to show the preview
            this.drawPreview(grid);
        }
    }

    handleMouseUp(grid, cell) {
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

    handleMouseDown(grid, cell) {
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



// 虫眼鏡ツール
class MagnifierTool extends BaseTool {
    constructor() {
        super('magnifier');
        this.isZoomingIn = true;
    }

    handleMouseDown(grid, cell) {
        const viewManager = ViewManager.getInstance(grid);
        const factor = this.isZoomingIn ? 1.2 : 1 / 1.2;
        const centerX = cell.col * grid.cellWidth;
        const centerY = cell.row * grid.cellHeight;
        viewManager.zoom(factor, centerX, centerY);
    }

    toggleZoomMode() {
        this.isZoomingIn = !this.isZoomingIn;
    }
}

// 平行移動ツール
class PanTool extends BaseTool {
    constructor() {
        super('pan');
        this.lastX = null;
        this.lastY = null;
    }

    handleMouseDown(grid, cell) {
        this.lastX = cell.col * grid.cellWidth;
        this.lastY = cell.row * grid.cellHeight;
    }

    handleMouseMove(grid, cell) {
        if (grid.isDrawing) {
            const viewManager = ViewManager.getInstance(grid);
            const currentX = cell.col * grid.cellWidth;
            const currentY = cell.row * grid.cellHeight;
            const dx = this.lastX - currentX;
            const dy = this.lastY - currentY;
            viewManager.pan(dx, dy);
            this.lastX = currentX;
            this.lastY = currentY;
        }
    }

    handleMouseUp(grid, cell) {
        this.lastX = null;
        this.lastY = null;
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
            stamp: new StampTool(),
            
            magnifier: new MagnifierTool(),
            pan: new PanTool()        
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


