import { Color, colorToPicker } from '../color.js';
import { ToolManager } from '../tool/toolManager.js';

export class StampPalette {
    constructor(rowCount, colCount, cellWidth, cellHeight) {
        this.rowCount = rowCount;
        this.colCount = colCount;
        this.cellWidth = cellWidth;
        this.cellHeight = cellHeight;
        this.stamps = Array(rowCount * colCount).fill(null);
        this.canvas = document.createElement('canvas');
        this.canvas.width = colCount * cellWidth;
        this.canvas.height = rowCount * cellHeight;
        this.ctx = this.canvas.getContext('2d');
        this.setupEventListeners();
    }

    setupEventListeners() {
        this.canvas.addEventListener('click', this.handleClick.bind(this));
    }

    setStamp(index, stampData) {
        this.stamps[index] = stampData;
        this.drawThumbnail(index);
    }

    drawThumbnail(index) {
        const stampData = this.stamps[index];
        if (!stampData) return;

        const row = Math.floor(index / this.colCount);
        const col = index % this.colCount;
        const thumbnailCanvas = document.createElement('canvas');
        thumbnailCanvas.width = this.cellWidth;
        thumbnailCanvas.height = this.cellHeight;
        const thumbnailCtx = thumbnailCanvas.getContext('2d');

        const stampRows = stampData.length;
        const stampCols = stampData[0].length;
        const cellWidth = this.cellWidth / stampCols;
        const cellHeight = this.cellHeight / stampRows;

        for (let i = 0; i < stampRows; i++) {
            for (let j = 0; j < stampCols; j++) {
                const color = stampData[i][j];
                thumbnailCtx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})`;
                thumbnailCtx.fillRect(j * cellWidth, i * cellHeight, cellWidth, cellHeight);
            }
        }

        this.ctx.drawImage(thumbnailCanvas, col * this.cellWidth, row * this.cellHeight);
    }

    handleClick(event) {
        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const col = Math.floor(x / this.cellWidth);
        const row = Math.floor(y / this.cellHeight);
        const index = row * this.colCount + col;

        if (this.stamps[index]) {
            let currentTool = null;
            const toolManager = ToolManager.getInstance();
            if (toolManager) {                
                currentTool = toolManager.getCurrentTool();
            }
            if (currentTool instanceof StampTool) {                
                currentTool.setStampData(this.stamps[index]);
            }
        }
    }

    appendTo(container) {
        container.appendChild(this.canvas);
    }
}

export class PrimitivePalette {
    constructor(rowCount, colCount, canvasWidth, canvasHeight) {
        this.id = `primitivepalette_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.toolManager = ToolManager.getInstance();

        //このキャンバス自体はイベントを発火できないので注意
        //DOMキャンバスからイベントを転送すること
        this.canvas = document.createElement('canvas');
        this.canvas.width = canvasWidth;
        this.canvas.height = canvasHeight;
        this.ctx = this.canvas.getContext("2d");

        this.rowCount = rowCount;
        this.colCount = colCount;
        // this.cellWidth = width / this.colCount;
        // this.cellHeight = height / this.rowCount;

        this.colors = [];

        this.isSquareCell = true;

        //実Canvasにだけ登録しても意味ない
        //DOM Canvas側に登録すること
        //現状DOM Canvas側からイベントを転送してきてるので動く
        this.canvas.addEventListener('click', this.handleClick.bind(this));
        this.canvas.addEventListener('contextmenu', this.handleContextMenu.bind(this));
    }


    //#region props

    get width() {
        return this.canvas.width;
    }
    set width(value) {
        this.canvas.width = value;
    }

    get height() {
        return this.canvas.height;
    }
    set height(value) {
        this.canvas.height = value;
    }

    // get cellWidth(){
    //     return this.width/this.colCount;
    // }
    // get cellHeight(){
    //     return this.height/this.rowCount;
    // }

    get cellWidth() {
        if (this.isSquareCell) {
            return Math.min(this.width / this.colCount, this.height / this.rowCount);
        }
        return this.width / this.colCount;
    }

    get cellHeight() {
        if (this.isSquareCell) {
            return Math.min(this.width / this.colCount, this.height / this.rowCount);
        }
        return this.height / this.rowCount;
    }

    //#endregion

    //#region add remove row/col

    //末尾に追加
    addRow(addCount = 1) {
        const newRowColors = Array(this.colCount * addCount).fill(new Color(255, 255, 255, 255));
        this.colors = [...this.colors, ...newRowColors];
        this.rowCount += addCount;
        this.draw();
    }
    //末尾に追加
    //二次元構造を維持
    //色配列に定点ごとに追加する
    addCol(addCount = 1) {
        const newColors = [];
        for (let i = 0; i < this.colors.length; i++) {
            newColors.push(this.colors[i]);
            if ((i + 1) % this.colCount === 0) {
                for (let j = 0; j < addCount; j++) {
                    newColors.push(new Color(255, 255, 255, 255)); // 白色を追加
                }
            }
        }
        this.colCount += addCount;
        this.colors = newColors;
        this.draw();
    }

    addRowCol(addRowCount, addColCount) {
        this.addRow(addRowCount);
        this.addCol(addColCount);
    }

    insertRow(rowIndex, addCount = 1) {
        const newRowColors = Array(this.colCount * addCount).fill(new Color(255, 255, 255, 255));
        this.colors.splice(rowIndex * this.colCount, 0, ...newRowColors);
        this.rowCount += addCount;
        this.draw();
    }

    insertCol(colIndex, addCount = 1) {
        const newColors = [];
        for (let i = 0; i < this.colors.length; i++) {
            if (i % this.colCount === colIndex) {
                for (let j = 0; j < addCount; j++) {
                    newColors.push(new Color(255, 255, 255, 255)); // 白色を挿入
                }
            }
            newColors.push(this.colors[i]);
        }
        this.colCount += addCount;
        this.colors = newColors;
        this.draw();
    }

    removeRow(rowIndex, removeCount = 1) {
        const startIndex = rowIndex * this.colCount;
        const endIndex = startIndex + (removeCount * this.colCount);
        this.colors.splice(startIndex, endIndex - startIndex);
        this.rowCount -= removeCount;
        this.draw();
    }

    removeCol(colIndex, removeCount = 1) {
        const newColors = this.colors.filter((_, index) => {
            const col = index % this.colCount;
            return col < colIndex || col >= colIndex + removeCount;
        });
        this.colCount -= removeCount;
        this.colors = newColors;
        this.draw();
    }
    //#endregion

    //#region resize

    //パレットの二次元構造を維持したresize
    //二次元構造を維持しない、とは。
    //色配列の要素数を単純に変更するresizeで、これは
    //簡単にいうとパレットの色がずれる。
    //また、DOMPaletteのCanvasには関与しないため注意が必要。
    resizeGridCount(newRowCount, newColCount) {
        // 現在の行数と列数を保存
        const oldRowCount = this.rowCount;
        const oldColCount = this.colCount;
        const oldCellWidth = this.cellWidth;
        const oldCellHeight = this.cellHeight;

        // 行数の調整
        if (newRowCount > oldRowCount) {
            // 行を追加
            this.addRow(newRowCount - oldRowCount);
        } else if (newRowCount < oldRowCount) {
            // 行を削除
            this.removeRow(newRowCount, oldRowCount - newRowCount);
        }

        // 列数の調整
        if (newColCount > oldColCount) {
            // 列を追加
            this.addCol(newColCount - oldColCount);
        } else if (newColCount < oldColCount) {
            // 列を削除
            this.removeCol(newColCount, oldColCount - newColCount);
        }

        // 新しいサイズに合わせてcanvasを調整
        this.canvas.width = oldCellWidth * newColCount;
        this.canvas.height = oldCellHeight * newRowCount;

        // this.パレットを再描画
        this.draw();
    }

    //row, colはデータ構造に関係なく、
    //パレットに必要なのは色配列のサイズである。
    //draw時はcolのみ必要。
    resizeColorArray(newRowCount, newColCount, newWidth, newHeight) {

        const oldColors = this.colors;
        // this.rowCount = newRowCount;
        // this.colCount = newColCount;
        // this.colors = Array(this.rowCount * this.colCount).fill(new Color(255, 255, 255, 255));

        this.rowCount = newRowCount;
        this.colCount = newColCount;
        this.canvas.width = newWidth;
        this.canvas.height = newHeight;
        this.colors = Array(this.rowCount * this.colCount).fill(new Color(255, 255, 255, 255));

        // 古い色データを可能な限り保持
        for (let i = 0; i < Math.min(this.colors.length, oldColors.length); i++) {
            this.colors[i] = oldColors[i];
        }

        // this.cellWidth = this.canvas.width / this.colCount;
        // this.cellHeight = this.canvas.height / this.rowCount;

        this.draw(); // パレットを再描画
    }

    //#endregion resize

    setColors(colors) {
        this.colors = colors.slice(0, this.rowCount * this.colCount);
        this.draw();
    }

    //Img入力
    applyColorsFromImg(extractedColors, sourceImgWidth, sourceImgHeight) {
        const newColors = [];

        for (let y = 0; y < this.rowCount; y++) {
            for (let x = 0; x < this.colCount; x++) {
                const sourceX = Math.floor(x * sourceImgWidth / this.colCount);
                const sourceY = Math.floor(y * sourceImgHeight / this.rowCount);
                const index = sourceY * sourceImgWidth + sourceX;

                if (index < extractedColors.length) {
                    newColors.push(extractedColors[index]);
                } else {
                    newColors.push(new Color(255, 255, 255, 0));
                }
            }
        }

        this.setColors(newColors);
    }    

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        //canvas
        for (let i = 0; i < this.colors.length; i++) {
            const row = Math.floor(i / this.colCount);
            const col = i % this.colCount;
            const color = this.colors[i];

            this.ctx.fillStyle = `rgb(${color.r},${color.g},${color.b})`;
            this.ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
        }

        //line
        this.ctx.strokeStyle = '#000000';
        this.ctx.lineWidth = 1;
        for (let i = 0; i <= this.colCount; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.cellWidth, 0);
            this.ctx.lineTo(i * this.cellWidth, this.canvas.height);
            this.ctx.stroke();
        }
        for (let i = 0; i <= this.rowCount; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.cellHeight);
            this.ctx.lineTo(this.canvas.width, i * this.cellHeight);
            this.ctx.stroke();
        }
    }

    //#region handle
    
    //DOMパレットにイベントリスナを登録し、そこから転送しないと機能しない
    handleContextMenu(e) {
        e.preventDefault();  // コンテキストメニューの表示を防ぐ
        return false;
    }

    //DOMパレットにイベントリスナを登録し、そこから転送しないと機能しない
    handleClick(x, y) {
        const col = Math.floor(x / this.cellWidth);
        const row = Math.floor(y / this.cellHeight);
        const index = row * this.colCount + col;
        if (index < this.colors.length) {
            const selectedColor = this.colors[index];
            this.toolManager.setCurrentColor(selectedColor);
            document.getElementById('colorPicker').value = colorToPicker(selectedColor);
            this.toolManager.updateCurrentToolDisplay();

            // 色が選択されたことを通知するカスタムイベントを発火
            const event = new CustomEvent('colorSelected', { detail: selectedColor });
            document.dispatchEvent(event);
        }
    }

    //#endregion handle

    appendTo(container) {
        container.appendChild(this.canvas);
    }

}//Palette

export function handleUpdatePaletteCountSize() {
    const primitivePaletteManager = PrimitivePaletteManager.getInstance();
    const newRows = parseInt(document.getElementById('paletteRowInput').value);
    const newCols = parseInt(document.getElementById('paletteColInput').value);

    if (newRows > 0 && newCols > 0) {
        const currentPalette = primitivePaletteManager.getCurrentPalette();
        if (currentPalette) {
            currentPalette.resizeGridCount(newRows, newCols);                
            primitivePaletteManager.updatePaletteDisplay();
        }
    } else {
        alert("Invalid palette size. Please enter positive numbers.");
    }
}

export function handleUpdatePaletteSize() {
    const primitivePaletteManager = PrimitivePaletteManager.getInstance();
    const currentPalette = primitivePaletteManager.getCurrentPalette();
    if (!currentPalette) return;

    let newWidth = parseInt(document.getElementById('paletteWidth').value);
    let newHeight = parseInt(document.getElementById('paletteHeight').value);

    if (newWidth > 0 && newHeight > 0) {
        currentPalette.resizePalette(currentPalette.rowCount, currentPalette.colCount, newWidth, newHeight);
        primitivePaletteManager.updatePaletteDisplay();
        primitivePaletteManager.updatePaletteSizeInputs(currentPalette);
    } else {
        alert("Invalid palette size. Please enter positive numbers.");
    }
}

export function handleUpdatePaletteCellSize() {
    const primitivePaletteManager = PrimitivePaletteManager.getInstance();
    const currentPalette = primitivePaletteManager.getCurrentPalette();
    if (!currentPalette) return;

    let cellWidth = parseFloat(document.getElementById('paletteCellWidth').value);
    let cellHeight = parseFloat(document.getElementById('paletteCellHeight').value);

    if (cellWidth > 0 && cellHeight > 0) {
        const width = cellWidth * currentPalette.colCount;
        const height = cellHeight * currentPalette.rowCount;
        currentPalette.resizePalette(currentPalette.rowCount, currentPalette.colCount, width, height);
        primitivePaletteManager.updatePaletteDisplay();
        primitivePaletteManager.updatePaletteSizeInputs(currentPalette);
    } else {
        alert("Invalid cell size. Please enter positive numbers.");
    }
}

export function togglePaletteGridLines() {
    const primitivePaletteManager = PrimitivePaletteManager.getInstance();
    const currentPalette = primitivePaletteManager.getCurrentPalette();
    if (currentPalette) {
        currentPalette.onGridLine = document.getElementById('showPaletteGridLines').checked;
        currentPalette.draw();
    }
}

export function updatePaletteGridLineOpacity() {
    const primitivePaletteManager = PrimitivePaletteManager.getInstance();
    const currentPalette = primitivePaletteManager.getCurrentPalette();
    if (currentPalette) {
        const opacity = parseFloat(document.getElementById('paletteGridLineOpacity').value);
        currentPalette.lineColor = `rgba(0, 0, 0, ${opacity})`;
        currentPalette.draw();
    }
}






