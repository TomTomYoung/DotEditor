import { BoardManager } from './boardManager.js';
import { Color } from '../../color.js';

export function handleTargetChange(e) {
    const boardManager = BoardManager.getInstance();
    boardManager.getCurrentBoard().updateDOM();    
}

export function handleNewGrid() {

    const canvasWidth = parseInt(document.getElementById('newGridCanvasWidth').value, 10);
    const canvasHeight = parseInt(document.getElementById('newGridCanvasHeight').value, 10);
    const rowCount = parseInt(document.getElementById('newGridRowCount').value, 10);
    const colCount = parseInt(document.getElementById('newGridColCount').value, 10);

    if (isNaN(canvasWidth) || isNaN(canvasHeight) || isNaN(rowCount) || isNaN(colCount)) {
        alert('Please enter valid numbers for all fields.');
        return;
    }

    const boardManager = BoardManager.getInstance();
    const {grid: newGrid, window: newWindow} = boardManager.layerBoardFactory.createGridWithWindow({
        x:0, y:0, canvasWidth:canvasWidth, canvasHeight:canvasHeight, rowCount:rowCount, colCount:colCount});
    newGrid.draw();
    newGrid.updateDOM();
}

export function handleDeleteGrid() {
    const boardManager = BoardManager.getInstance();
    const currentBoard = boardManager.getCurrentBoard();
    
    if (!currentBoard) {
        console.warn('No current grid to delete.');
        return;
    }

    const currentLayerBoardId = currentBoard.id;

    if (confirm('Are you sure you want to delete this grid?')) {
        // グリッドとそのウィンドウを破棄
        boardManager.destroyLayerBoardAndWindow(currentLayerBoardId);

        const remainingLayerBoardIds = boardManager.getAllLayerBoardIds();
        if (remainingLayerBoardIds.length > 0) {
            // 残りのグリッドの中から新しい現在のグリッドを設定
            const newCurrentLayerBoardId = remainingLayerBoardIds[0];
            boardManager.setCurrentBoard(newCurrentLayerBoardId);            
        } else {
            // グリッドが残っていない場合、UIをクリア
            //clearGridUI();
        }

        // グリッド一覧の更新など、必要に応じて追加の UI 更新を行う
        //updateGridList();
        boardManager.getCurrentBoard().updateDOM();
    }
}

export function handleUpdateGridCountSize() {
    const newRows = parseInt(document.getElementById('rowInput').value);
    const newCols = parseInt(document.getElementById('colInput').value);

    if (newRows > 0 && newCols > 0) {
        const currentBoard = BoardManager.getInstance().getCurrentBoard();
        currentBoard.resize(currentBoard.width, currentBoard.height, newRows, newCols);
    } else {
        alert("Invalid grid size. Please enter positive numbers.");
    }
}

export function handleUpdateGridSize() {
    const currentBoard = BoardManager.getInstance().getCurrentBoard();

    let newWidth = parseInt(document.getElementById('gridWidth').value);
    let newHeight = parseInt(document.getElementById('gridHeight').value);
    const rowCount = currentBoard.rowCount;
    const colCount = currentBoard.colCount;

    let cellWidth, cellHeight;

    if (currentBoard.isSquareCell) {
        // 正方形のセルを維持
        const cellSize = Math.min(newWidth / colCount, newHeight / rowCount);
        cellWidth = cellHeight = cellSize;
        newWidth = cellSize * colCount;
        newHeight = cellSize * rowCount;
    } else {
        cellWidth = newWidth / colCount;
        cellHeight = newHeight / rowCount;
    }

    currentBoard.resize(newWidth, newHeight, rowCount, colCount);

    // 更新された値を入力フィールドに反映
    currentBoard.updateGridSizeInputs();
}

export function handleUpdateCellSize() {
    const currentBoard = BoardManager.getInstance().getCurrentBoard();

    let cellWidth = parseFloat(document.getElementById('cellWidth').value);
    let cellHeight = parseFloat(document.getElementById('cellHeight').value);
    const rowCount = currentBoard.rowCount;
    const colCount = currentBoard.colCount;

    if (currentBoard.isSquareCell) {
        // セルを正方形に保つ
        const cellSize = Math.min(cellWidth, cellHeight);
        cellWidth = cellHeight = cellSize;
    }

    const width = cellWidth * colCount;
    const height = cellHeight * rowCount;

    currentBoard.resize(width, height, rowCount, colCount);

    // 更新された値を入力フィールドに反映
    currentBoard.updateGridSizeInputs();
}

export function toggleGridLines() {
    const currentBoard = BoardManager.getInstance().getCurrentBoard();
    const showGridLines = document.getElementById('showGridLines').checked;

    currentBoard.onGridLine = showGridLines;
    currentBoard.draw();
}

export function updateGridLineOpacity() {
    const currentBoard = BoardManager.getInstance().getCurrentBoard();
    const opacity = parseFloat(document.getElementById('gridLineOpacity').value);

    currentBoard.gridLineColor = new Color(currentBoard.gridLineColor.r,currentBoard.gridLineColor.g,currentBoard.gridLineColor.b,255*opacity);

    currentBoard.draw();
}

export function handleAddRowCol() {
    const count = parseInt(document.getElementById('addCount').value) || 1;
    const addTop = document.getElementById('addTop').checked;
    const addBottom = document.getElementById('addBottom').checked;
    const addLeft = document.getElementById('addLeft').checked;
    const addRight = document.getElementById('addRight').checked;

    const currentBoard = BoardManager.getInstance().getCurrentBoard();

    let newRowCount = currentBoard.rowCount;
    let newColCount = currentBoard.colCount;

    if (addTop || addBottom) newRowCount += count;
    if (addLeft || addRight) newColCount += count;

    const rowOffset = addTop ? count : 0;
    const colOffset = addLeft ? count : 0;

    currentBoard.resize(currentBoard.width, currentBoard.height, newRowCount, newColCount);

    //セルの内容を新しい位置に移動
    for (let layerIndex = currentBoard.layers.length - 1; layerIndex >= 0; layerIndex--) {
        for (let row = currentBoard.rowCount - 1; row >= 0; row--) {
            for (let col = currentBoard.colCount - 1; col >= 0; col--) {
                const oldRow = row - rowOffset;
                const oldCol = col - colOffset;
                if (oldRow >= 0 && oldRow < currentBoard.rowCount - count &&
                    oldCol >= 0 && oldCol < currentBoard.colCount - count) {
                    currentBoard.getLayer(layerIndex).cells[row][col] = currentBoard.getLayer(layerIndex).cells[oldRow][oldCol];
                } else {
                    currentBoard.getLayer(layerIndex).cells[row][col] = new Color(255, 255, 255, 0);
                }
            }
        }
    }

    currentBoard.draw();
    //this.layerManager.updateLayerList(currentBoard);
    currentBoard.updateDOM();
}

export function handleAnchorResizeGrid() {
    const newRowCount = parseInt(document.getElementById('rowInput').value);
    const newColCount = parseInt(document.getElementById('colInput').value);

    const currentBoard = BoardManager.getInstance().getCurrentBoard();

    if (newRowCount <= 0 || newColCount <= 0) {
        alert("無効なグリッドサイズです。正の数を入力してください。");
        return;
    }

    const anchor = document.querySelector('#anchorResizeControls .direction-selector input:checked').id.replace('resize', '').toLowerCase();

    currentBoard.anchorResize(anchor, currentBoard.width, currentBoard.height, newRowCount, newColCount);
}

