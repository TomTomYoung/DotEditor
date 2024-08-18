



function handleTargetChange(e) {
    const layerBoardManager = LayerBoardManager.getInstance();
    LayerBoardManager.updateDOM(layerBoardManager.getCurrentGrid());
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
    const currentGrid = layerBoardManager.getCurrentGrid();
    
    if (!currentGrid) {
        console.warn('No current grid to delete.');
        return;
    }

    const currentGridId = currentGrid.id;

    if (confirm('Are you sure you want to delete this grid?')) {
        // グリッドとそのウィンドウを破棄
        layerBoardManager.destroyGridAndWindow(currentGridId);

        const remainingGridIds = layerBoardManager.getAllGridIds();
        if (remainingGridIds.length > 0) {
            // 残りのグリッドの中から新しい現在のグリッドを設定
            const newCurrentGridId = remainingGridIds[0];
            layerBoardManager.setCurrentGrid(newCurrentGridId);            
        } else {
            // グリッドが残っていない場合、UIをクリア
            //clearGridUI();
        }

        // グリッド一覧の更新など、必要に応じて追加の UI 更新を行う
        //updateGridList();
        LayerBoardManager.updateDOM(layerBoardManager.getCurrentGrid());
    }
}

function handleUpdateGridCountSize() {
    const newRows = parseInt(document.getElementById('rowInput').value);
    const newCols = parseInt(document.getElementById('colInput').value);

    if (newRows > 0 && newCols > 0) {
        const currentGrid = LayerBoardManager.getInstance().getCurrentGrid();
        currentGrid.resize(newRows, newCols, currentGrid.width, currentGrid.height);
    } else {
        alert("Invalid grid size. Please enter positive numbers.");
    }
}

function handleUpdateGridSize() {
    const currentGrid = LayerBoardManager.getInstance().getCurrentGrid();

    let newWidth = parseInt(document.getElementById('gridWidth').value);
    let newHeight = parseInt(document.getElementById('gridHeight').value);
    const rowCount = currentGrid.rowCount;
    const colCount = currentGrid.colCount;

    let cellWidth, cellHeight;

    if (currentGrid.isSquareCell) {
        // 正方形のセルを維持
        const cellSize = Math.min(newWidth / colCount, newHeight / rowCount);
        cellWidth = cellHeight = cellSize;
        newWidth = cellSize * colCount;
        newHeight = cellSize * rowCount;
    } else {
        cellWidth = newWidth / colCount;
        cellHeight = newHeight / rowCount;
    }

    currentGrid.resize(rowCount, colCount, newWidth, newHeight);

    // 更新された値を入力フィールドに反映
    updateGridSizeInputs(currentGrid);
}

function handleUpdateCellSize() {
    const currentGrid = LayerBoardManager.getInstance().getCurrentGrid();

    let cellWidth = parseFloat(document.getElementById('cellWidth').value);
    let cellHeight = parseFloat(document.getElementById('cellHeight').value);
    const rowCount = currentGrid.rowCount;
    const colCount = currentGrid.colCount;

    if (currentGrid.isSquareCell) {
        // セルを正方形に保つ
        const cellSize = Math.min(cellWidth, cellHeight);
        cellWidth = cellHeight = cellSize;
    }

    const width = cellWidth * colCount;
    const height = cellHeight * rowCount;

    currentGrid.resize(rowCount, colCount, width, height);

    // 更新された値を入力フィールドに反映
    updateGridSizeInputs(currentGrid);
}

function toggleGridLines() {
    const currentGrid = LayerBoardManager.getInstance().getCurrentGrid();
    const showGridLines = document.getElementById('showGridLines').checked;

    currentGrid.onGridLine = showGridLines;
    currentGrid.draw();
}

function updateGridLineOpacity() {
    const currentGrid = LayerBoardManager.getInstance().getCurrentGrid();
    const opacity = parseFloat(document.getElementById('gridLineOpacity').value);

    currentGrid.lineColor = `rgba(0, 0, 0, ${opacity})`;
    currentGrid.draw();
}

function handleAddRowCol() {
    const count = parseInt(document.getElementById('addCount').value) || 1;
    const addTop = document.getElementById('addTop').checked;
    const addBottom = document.getElementById('addBottom').checked;
    const addLeft = document.getElementById('addLeft').checked;
    const addRight = document.getElementById('addRight').checked;

    const currentGrid = LayerBoardManager.getInstance().getCurrentGrid();

    let newRowCount = currentGrid.rowCount;
    let newColCount = currentGrid.colCount;

    if (addTop || addBottom) newRowCount += count;
    if (addLeft || addRight) newColCount += count;

    const rowOffset = addTop ? count : 0;
    const colOffset = addLeft ? count : 0;

    currentGrid.resize(newRowCount, newColCount, currentGrid.width, currentGrid.height);

    //セルの内容を新しい位置に移動
    for (let layerIndex = currentGrid.layers.length - 1; layerIndex >= 0; layerIndex--) {
        for (let row = currentGrid.rowCount - 1; row >= 0; row--) {
            for (let col = currentGrid.colCount - 1; col >= 0; col--) {
                const oldRow = row - rowOffset;
                const oldCol = col - colOffset;
                if (oldRow >= 0 && oldRow < currentGrid.rowCount - count &&
                    oldCol >= 0 && oldCol < currentGrid.colCount - count) {
                    currentGrid.getLayer(layerIndex).cells[row][col] = currentGrid.getLayer(layerIndex).cells[oldRow][oldCol];
                } else {
                    currentGrid.getLayer(layerIndex).cells[row][col] = new Color(255, 255, 255, 0);
                }
            }
        }
    }

    currentGrid.draw();
    this.layerManager.updateLayerList(currentGrid);
    //currentGrid.layerManager.updateLayerList();
    //currentGrid.updateGridOutput();
    GridLayerBoard.updateDOM(currentGrid);
    //updateGridSizeInputs(currentGrid);
}

function handleAnchorResizeGrid() {
    const newRowCount = parseInt(document.getElementById('rowInput').value);
    const newColCount = parseInt(document.getElementById('colInput').value);

    const currentGrid = LayerBoardManager.getInstance().getCurrentGrid();

    if (newRowCount <= 0 || newColCount <= 0) {
        alert("無効なグリッドサイズです。正の数を入力してください。");
        return;
    }

    const anchor = document.querySelector('#anchorResizeControls .direction-selector input:checked').id.replace('resize', '').toLowerCase();

    currentGrid.anchorResize(newRowCount, newColCount, currentGrid.width, currentGrid.height, anchor);
}

