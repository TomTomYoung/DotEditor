



function handleTargetChange(e) {
    const layerBoardManager = LayerBoardManager.getInstance();
    LayerBoardManager.updateDOM(layerBoardManager.getCurrentLayerBoard());
    updateCommonControlsUI();
}

function handleNewGrid() {

    const canvasWidth = parseInt(document.getElementById('newGridCanvasWidth').value, 10);
    const canvasHeight = parseInt(document.getElementById('newGridCanvasHeight').value, 10);
    const rowCount = parseInt(document.getElementById('newGridRowCount').value, 10);
    const colCount = parseInt(document.getElementById('newGridColCount').value, 10);

    if (isNaN(canvasWidth) || isNaN(canvasHeight) || isNaN(rowCount) || isNaN(colCount)) {
        alert('Please enter valid numbers for all fields.');
        return;
    }

    const layerBoardManager = LayerBoardManager.getInstance();
    const {grid: newGrid, window: newWindow} = layerBoardManager.layerBoardFactory.createGridWithWindow(0, 0, canvasWidth, canvasHeight, rowCount, colCount);
    newGrid.draw();
    LayerBoardManager.updateDOM(newGrid);
}

function handleDeleteGrid() {
    const layerBoardManager = LayerBoardManager.getInstance();
    const currentLayerBoard = layerBoardManager.getCurrentLayerBoard();
    
    if (!currentLayerBoard) {
        console.warn('No current grid to delete.');
        return;
    }

    const currentLayerBoardId = currentLayerBoard.id;

    if (confirm('Are you sure you want to delete this grid?')) {
        // グリッドとそのウィンドウを破棄
        layerBoardManager.destroyLayerBoardAndWindow(currentLayerBoardId);

        const remainingLayerBoardIds = layerBoardManager.getAllLayerBoardIds();
        if (remainingLayerBoardIds.length > 0) {
            // 残りのグリッドの中から新しい現在のグリッドを設定
            const newCurrentLayerBoardId = remainingLayerBoardIds[0];
            layerBoardManager.setCurrentLayerBoard(newCurrentLayerBoardId);            
        } else {
            // グリッドが残っていない場合、UIをクリア
            //clearGridUI();
        }

        // グリッド一覧の更新など、必要に応じて追加の UI 更新を行う
        //updateGridList();
        LayerBoardManager.updateDOM(layerBoardManager.getCurrentLayerBoard());
    }
}

function handleUpdateGridCountSize() {
    const newRows = parseInt(document.getElementById('rowInput').value);
    const newCols = parseInt(document.getElementById('colInput').value);

    if (newRows > 0 && newCols > 0) {
        const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
        currentLayerBoard.resize(currentLayerBoard.width, currentLayerBoard.height, newRows, newCols);
    } else {
        alert("Invalid grid size. Please enter positive numbers.");
    }
}

function handleUpdateGridSize() {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();

    let newWidth = parseInt(document.getElementById('gridWidth').value);
    let newHeight = parseInt(document.getElementById('gridHeight').value);
    const rowCount = currentLayerBoard.rowCount;
    const colCount = currentLayerBoard.colCount;

    let cellWidth, cellHeight;

    if (currentLayerBoard.isSquareCell) {
        // 正方形のセルを維持
        const cellSize = Math.min(newWidth / colCount, newHeight / rowCount);
        cellWidth = cellHeight = cellSize;
        newWidth = cellSize * colCount;
        newHeight = cellSize * rowCount;
    } else {
        cellWidth = newWidth / colCount;
        cellHeight = newHeight / rowCount;
    }

    currentLayerBoard.resize(newWidth, newHeight, rowCount, colCount);

    // 更新された値を入力フィールドに反映
    updateGridSizeInputs(currentLayerBoard);
}

function handleUpdateCellSize() {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();

    let cellWidth = parseFloat(document.getElementById('cellWidth').value);
    let cellHeight = parseFloat(document.getElementById('cellHeight').value);
    const rowCount = currentLayerBoard.rowCount;
    const colCount = currentLayerBoard.colCount;

    if (currentLayerBoard.isSquareCell) {
        // セルを正方形に保つ
        const cellSize = Math.min(cellWidth, cellHeight);
        cellWidth = cellHeight = cellSize;
    }

    const width = cellWidth * colCount;
    const height = cellHeight * rowCount;

    currentLayerBoard.resize(width, height, rowCount, colCount);

    // 更新された値を入力フィールドに反映
    updateGridSizeInputs(currentLayerBoard);
}

function toggleGridLines() {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const showGridLines = document.getElementById('showGridLines').checked;

    currentLayerBoard.onGridLine = showGridLines;
    currentLayerBoard.draw();
}

function updateGridLineOpacity() {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const opacity = parseFloat(document.getElementById('gridLineOpacity').value);

    currentLayerBoard.lineColor = `rgba(0, 0, 0, ${opacity})`;
    currentLayerBoard.draw();
}

function handleAddRowCol() {
    const count = parseInt(document.getElementById('addCount').value) || 1;
    const addTop = document.getElementById('addTop').checked;
    const addBottom = document.getElementById('addBottom').checked;
    const addLeft = document.getElementById('addLeft').checked;
    const addRight = document.getElementById('addRight').checked;

    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();

    let newRowCount = currentLayerBoard.rowCount;
    let newColCount = currentLayerBoard.colCount;

    if (addTop || addBottom) newRowCount += count;
    if (addLeft || addRight) newColCount += count;

    const rowOffset = addTop ? count : 0;
    const colOffset = addLeft ? count : 0;

    currentLayerBoard.resize(currentLayerBoard.width, currentLayerBoard.height, newRowCount, newColCount);

    //セルの内容を新しい位置に移動
    for (let layerIndex = currentLayerBoard.layers.length - 1; layerIndex >= 0; layerIndex--) {
        for (let row = currentLayerBoard.rowCount - 1; row >= 0; row--) {
            for (let col = currentLayerBoard.colCount - 1; col >= 0; col--) {
                const oldRow = row - rowOffset;
                const oldCol = col - colOffset;
                if (oldRow >= 0 && oldRow < currentLayerBoard.rowCount - count &&
                    oldCol >= 0 && oldCol < currentLayerBoard.colCount - count) {
                    currentLayerBoard.getLayer(layerIndex).cells[row][col] = currentLayerBoard.getLayer(layerIndex).cells[oldRow][oldCol];
                } else {
                    currentLayerBoard.getLayer(layerIndex).cells[row][col] = new Color(255, 255, 255, 0);
                }
            }
        }
    }

    currentLayerBoard.draw();
    this.layerManager.updateLayerList(currentLayerBoard);
    GridLayerBoard.updateDOM(currentLayerBoard);
}

function handleAnchorResizeGrid() {
    const newRowCount = parseInt(document.getElementById('rowInput').value);
    const newColCount = parseInt(document.getElementById('colInput').value);

    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();

    if (newRowCount <= 0 || newColCount <= 0) {
        alert("無効なグリッドサイズです。正の数を入力してください。");
        return;
    }

    const anchor = document.querySelector('#anchorResizeControls .direction-selector input:checked').id.replace('resize', '').toLowerCase();

    currentLayerBoard.anchorResize(anchor, currentLayerBoard.width, currentLayerBoard.height, newRowCount, newColCount);
}

