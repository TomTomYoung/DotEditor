// handler.js

import { WindowManager } from './gui/windowManager.js';
import { ToolManager } from './tool/toolManager.js';
import { BoardManager } from './board/layerBoard/boardManager.js';
import { PrimitivePaletteManager } from './primitivePalette/primitivePaletteManager.js';
import { ViewManager } from './manager/viewManager.js';
import { SelectionManager } from './manager/selectionManager.js';
import { TransformManager } from './manager/transformManager.js';
import { IOManager, handleHeldImage } from './manager/ioManager.js';
import { Color, hexToColor } from './color.js';
import { 
    generateRGColorArray, 
    generateGBColorArray, 
    generateBRColorArray, 
    generateHSBColorArray, 
    generateRandomColorArray,
    applyGaussianNoiseToColorArray,
    generatePerlinNoise1D,
    generatePerlinNoise2D,
    generateRGPlaneWithGaussianHistB2D,
    generateRGPlaneWithGaussianHist,
    generateGaussianRGBPalette
} from './board/grid/palette/paletteGenerator.js';

import { updateInputSizeDisplay, handleHeldingImageProcess, handleInstantPastedImage } from './manager/ioManager.js';
import { applyFilter } from './process/convolution.js';
import { handleUpdatePaletteCountSize,handleUpdatePaletteSize,handleUpdatePaletteCellSize,togglePaletteGridLines,updatePaletteGridLineOpacity } from './primitivePalette/primitivePalette.js';
import { handleTargetChange,handleNewGrid,handleDeleteGrid,toggleGridLines,
    updateGridLineOpacity,handleUpdateGridSize,handleUpdateCellSize,handleAddRowCol,
    handleUpdateGridCountSize,handleAnchorResizeGrid } from './board/layerBoard/layerBoardHandler.js';
import { Board } from './board/layerBoard/board.js';






export function initHandler(){

    //#region Top

    document.getElementById('colorPicker').addEventListener('input', (event) => {
        const newColor = hexToColor(event.target.value);
        const toolManager = ToolManager.getInstance();
        toolManager.setCurrentColor(newColor);
        toolManager.updateCurrentToolDisplay();
    });

    document.getElementById('undoBtn').addEventListener('click', () => grid.undo());

    document.getElementById('redoBtn').addEventListener('click', () => grid.redo());

    //#endregion Top

    //#region GUI

    document.getElementById('resizeBarVisibility').addEventListener('change', (e) => {
        const windowManager = WindowManager.getInstance();
        windowManager.setResizeBarVisibility(e.target.checked);
    });
    document.getElementById('resizeBarEnabled').addEventListener('change', (e) => {
        const windowManager = WindowManager.getInstance();
        windowManager.setResizeEnabled(e.target.checked);
    });

    // スタイル制御のハンドラー
    document.getElementById('setBarBackgroundColor').addEventListener('click', () => {
        const windowManager = WindowManager.getInstance();
        const value = document.getElementById('barBackgroundColorInput').value;
        windowManager.setBarBackgroundColor(value);
    });
    
    document.getElementById('setBackgroundColor').addEventListener('click', () => {
        const windowManager = WindowManager.getInstance();
        const value = document.getElementById('backgroundColorInput').value;
        windowManager.setBackgroundColor(value);
    });

    document.getElementById('setBorderWidth').addEventListener('click', () => {
        const windowManager = WindowManager.getInstance();
        const value = document.getElementById('borderWidthInput').value;
        windowManager.setBorderWidth(value);
    });

    document.getElementById('setBorderStyle').addEventListener('click', () => {
        const windowManager = WindowManager.getInstance();
        const value = document.getElementById('borderStyleInput').value;
        windowManager.setBorderStyle(value);
    });
    document.getElementById('setBorderColor').addEventListener('click', () => {
        const windowManager = WindowManager.getInstance();
        const value = document.getElementById('borderColorInput').value;
        windowManager.setBorderColor(value);
    });


    //#endregion GUI

    //#region I/O

    //#region botu
    // document.getElementById('inputTargetSelect').addEventListener('change', function() {
    //     if (this.value.includes('layer')) {
    //         document.getElementById('boardSelectorContainer').style.display = 'block';
    //         BoardManager.updateBoardSelector();
    //     } else {
    //         document.getElementById('boardSelectorContainer').style.display = 'none';
    //     }
    // });

    // document.getElementById('inputTargetSelect').addEventListener('change', function () {
    //     const selectedValue = this.value;

    //     // 既存のボードセレクタ表示制御
    //     if (selectedValue.includes('layer')) {
    //         document.getElementById('boardSelectorContainer').style.display = 'block';

    //         const boardSelecterValue = document.getElementById('boardSelector').value;
    //         // ラジオボタンの表示制御
    //         if (boardSelecterValue.toLowerCase().includes('grid') || boardSelecterValue.toLowerCase().includes('raster')) {
    //             document.getElementById('sizeRadioContainer').style.display = 'block';
    //         } else {
    //             document.getElementById('sizeRadioContainer').style.display = 'none';
    //         }            
    //         BoardManager.updateBoardSelector();
    //     } else {
    //         document.getElementById('boardSelectorContainer').style.display = 'none';
    //     }
    // });

    // // ラジオボタンとボードセレクタの表示制御を行う関数
    // function updateInputSizeDisplay() {
    //     const selectedValue = document.getElementById('inputTargetSelect').value;

    //     // 既存のボードセレクタ表示制御
    //     if (selectedValue.includes('layer')) {
    //         document.getElementById('boardSelectorContainer').style.display = 'block';

    //         const boardSelecterValue = document.getElementById('boardSelector').value;
    //         // ラジオボタンの表示制御
    //         if (boardSelecterValue.toLowerCase().includes('grid') || boardSelecterValue.toLowerCase().includes('raster')) {
    //             document.getElementById('sizeRadioContainer').style.display = 'block';
    //         } else {
    //             document.getElementById('sizeRadioContainer').style.display = 'none';                
    //         }            
    //         //BoardManager.updateBoardSelector();
    //     } else {
    //         document.getElementById('boardSelectorContainer').style.display = 'none';
    //     }
    // }
    // updateInputSizeDisplay();

    // // inputTargetSelect の変更時に発動
    // document.getElementById('inputTargetSelect').addEventListener('change', updateInputSizeDisplay);

    // document.getElementById('boardSelector').addEventListener('change', updateInputSizeDisplay);

    // // ラジオボタンの選択によってサイズコンテナを表示する
    // document.querySelectorAll('input[name="inputSizeOption"]').forEach(radio => {
    //     radio.addEventListener('change', function () {
    //         if (this.value === 'input') {
    //             const selectedValue = document.getElementById('boardSelector').value;
    
    //             // gridの場合
    //             if (selectedValue.toLowerCase().includes('grid')) {
    //                 document.getElementById('inputGridSizeContainer').style.display = 'block';
    //                 document.getElementById('inputImageSizeContainer').style.display = 'none';
    //             }
    //             // rasterの場合
    //             else if (selectedValue.toLowerCase().includes('raster')) {
    //                 document.getElementById('inputImageSizeContainer').style.display = 'block';
    //                 document.getElementById('inputGridSizeContainer').style.display = 'none';
    //             }
    //         } else {
    //             // ラジオボタンが他の値の場合はどちらのサイズコンテナも非表示
    //             document.getElementById('inputGridSizeContainer').style.display = 'none';
    //             document.getElementById('inputImageSizeContainer').style.display = 'none';
    //         }
    //     });
    // });
    //#endregion botu    



    // 各セレクタとラジオボタンの変更時に同じ関数を呼び出す
    document.getElementById('inputTargetSelect').addEventListener('change', updateInputSizeDisplay);
    document.getElementById('boardSelector').addEventListener('change', updateInputSizeDisplay);
    document.querySelectorAll('input[name="inputSizeOption"]').forEach(radio => {
        radio.addEventListener('change', updateInputSizeDisplay);
    });

    document.getElementById('instantImagePasteArea').addEventListener('paste', handleInstantPastedImage);

    // tempImagePasteAreaのペーストイベントリスナー
    document.getElementById('tempImagePasteArea').addEventListener('paste', (e) => {
        const items = e.clipboardData.items;
        for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf('image') !== -1) {
                const blob = items[i].getAsFile();
                handleHeldImage(blob);
            }
        }
    });

    // imageInputの変更イベントリスナー
    document.getElementById('imageInput').addEventListener('change', (event) => {
        if (event.target.files && event.target.files[0]) {
            handleHeldImage(event.target.files[0]);
        }
    });

    document.getElementById('extractMethod').addEventListener('change', function() {
        const method = this.value;
        document.querySelectorAll('#methodParams > div').forEach(div => div.style.display = 'none');
        document.getElementById(`${method}Params`).style.display = 'block';
        // if (method !== 'simple') {
        //     document.getElementById(`${method}Params`).style.display = 'block';
        // }
    });

    //document.getElementById('processInputImageButton').addEventListener('click',handleHeldingImageProcess);





    document.getElementById('loadStringButton').addEventListener('click', () => {
        const input = document.getElementById('stringInput').value.trim();
        const targetOption = document.getElementById('inputTargetSelect').value;

        // グリッドセレクターから選択されたグリッドを取得
        const boardManager = BoardManager.getInstance();
        const selectedGridId = document.getElementById('boardSelector').value;
        const selectedGrid = boardManager.getBoard(selectedGridId);

        let colors;
        try {
            const parsedInput = JSON.parse(input);

            if (Array.isArray(parsedInput)) {
                if (typeof parsedInput[0] === 'string') {
                    // hex形式の配列
                    colors = parsedInput.map(hexToColor);
                } else if (typeof parsedInput[0] === 'number') {
                    // 2値形式の配列
                    colors = parsedInput.map(v => v === 0 ? new Color(255, 255, 255, 255) : new Color(0, 0, 0, 255));
                } else if (typeof parsedInput[0] === 'object') {
                    // オブジェクト形式の配列
                    colors = parsedInput.map(c => new Color(c.r, c.g, c.b, c.a !== undefined ? c.a : 255));
                } else {
                    throw new Error('配列の要素が認識できない形式です。');
                }
            } else {
                throw new Error('入力は配列形式である必要があります。');
            }
        } catch (e) {
            alert('無効な入力形式です: ' + e.message);
            return;
        }
        const [target, mode] = targetOption.split('_');

        switch (target) {
            case 'layer':
                if (mode === 'Current') {
                    // 現在のレイヤーに適用
                    const currentLayer = selectedGrid.currentLayer;
                    
                    //console.log(currentLayer);

                    if (currentLayer) {
                        for (let i = 0; i < colors.length && i < currentLayer.cells.length * currentLayer.cells[0].length; i++) {
                            const row = Math.floor(i / currentLayer.cells[0].length);
                            const col = i % currentLayer.cells[0].length;
                            currentLayer.cells[row][col] = colors[i];
                        }
                        selectedGrid.draw();
                    }
                } else if (mode === 'new') {
                    // 新しいレイヤーを作成して色を適用
                    const {newLayer, newLayerId} = selectedGrid.addLayer();                    
                    for (let i = 0; i < colors.length && i < newLayer.cells.length * newLayer.cells[0].length; i++) {
                        const row = Math.floor(i / newLayer.cells[0].length);
                        const col = i % newLayer.cells[0].length;
                        newLayer.cells[row][col] = colors[i];
                    }
                    selectedGrid.draw();
                }
                break;

            case 'palette':
                const primitivePaletteManager = PrimitivePaletteManager.getInstance();
                if (mode === 'Current') {
                    // 現在のパレットに適用                    
                    const currentPalette = primitivePaletteManager.getCurrentPalette();
                    if (currentPalette) {
                        currentPalette.setColors(colors);
                        primitivePaletteManager.updatePaletteDisplay();
                    }
                } else if (mode === 'new') {
                    // 新しいパレットを作成して色を適用
                    const rowCount = Math.ceil(Math.sqrt(colors.length));
                    const colCount = Math.ceil(colors.length / rowCount);
                    primitivePaletteManager.addPalette(rowCount, colCount, 200, 200, '新しいパレット', colors);
                    primitivePaletteManager.updatePaletteDisplay();
                }
                break;
        }
    });

    document.getElementById('copyJsonBtn').addEventListener('click', () => {
        const output = document.getElementById('jsonOutput');
        output.select();
        document.execCommand('copy');
        alert("カラーオブジェクトデータがクリップボードにコピーされました！");
    });

    document.getElementById('exportJsonBtn').addEventListener('click', () => {
        const output = document.getElementById('jsonOutput').value;
        const blob = new Blob([output], {type: 'application/json'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'grid_colors.json';
        a.click();
        URL.revokeObjectURL(url);
    });

    document.getElementById('copyHexBtn').addEventListener('click', () => {
        const output = document.getElementById('hexOutput');
        output.select();
        document.execCommand('copy');
        alert("16進数配列データがクリップボードにコピーされました！");
    });

    document.getElementById('exportHexBtn').addEventListener('click', () => {
        const output = document.getElementById('hexOutput').value;
        const blob = new Blob([output], {type: 'text/plain'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'grid_colors_hex.txt';
        a.click();
        URL.revokeObjectURL(url);
    });

    //#endregion I/O




    document.getElementById('exportBtn').addEventListener('click', () => {
    
        // グリッドセレクターから選択されたグリッドを取得
        const boardManager = BoardManager.getInstance();
        const dataURL = IOManager.getInstance().exportAsImage(boardManager.currentBoard, boardManager.currentBoard.cellWidth);
        const link = document.createElement('a');
        link.href = dataURL;
        link.download = 'exported_image.png'; // ダウンロードするファイル名を指定
        document.body.appendChild(link); // リンクを一時的にドキュメントに追加
        link.click(); // リンクをクリックしてダウンロードを開始
        document.body.removeChild(link); // リンクをドキュメントから削除
    });
    
    document.getElementById('exportPixelBtn').addEventListener('click', () => {
        
        // グリッドセレクターから選択されたグリッドを取得
        const boardManager = BoardManager.getInstance();
        const dataURL = IOManager.getInstance().exportAsImage(boardManager.currentBoard, 1);
        const link = document.createElement('a');
        link.href = dataURL;
        link.download = 'exported_pixel_image.png'; // ダウンロードするファイル名を指定
        document.body.appendChild(link); // リンクを一時的にドキュメントに追加
        link.click(); // リンクをクリックしてダウンロードを開始
        document.body.removeChild(link); // リンクをドキュメントから削除
    });

    // Event listener for the process button
    document.getElementById('processInputImageButton').addEventListener('click', handleHeldingImageProcess);







    //#region Convolution

    document.getElementById('applyFilterBtn').addEventListener('click', applyFilter);
    document.querySelectorAll('.filterBtn').forEach(btn => {
        btn.addEventListener('click', (e) => outputFilterToTextArea(e.target.dataset.filter));
    });

    document.getElementById('generateGaussianBtn').addEventListener('click', () => {
        const size = parseInt(document.getElementById('gaussianSize').value);
        const sigma = parseFloat(document.getElementById('gaussianSigma').value);

        try {
            const gaussianFilter = generateGaussianFilter(size, sigma);
            const filterText = gaussianFilter.map(row => row.map(v => v.toFixed(6)).join(', ')).join('\n');
            document.getElementById('filterInput').value = filterText;
        } catch (error) {
            alert(error.message);
        }
    });    

    //#endregion Convolution

    //#region Shift

    // Event listeners
    document.getElementById('applyShiftBtn').addEventListener('click', () => {
        const input = document.getElementById('shiftInput').value.split(',').map(Number);
        const direction = document.getElementById('shiftDirection').value;
        shiftGrid(grid, input, direction);
    });

    document.getElementById('applyColorAdjustBtn').addEventListener('click', () => {
        const input = JSON.parse(document.getElementById('colorAdjustInput').value);
        const channel = document.getElementById('colorChannel').value;
        adjustColor(grid, input, channel);
    });

    document.getElementById('generateArrayBtn').addEventListener('click', () => {
        const type = document.getElementById('arrayType').value;
        const size = parseInt(document.getElementById('arraySize').value);
        const param1 = parseFloat(document.getElementById('arrayParam1').value);
        const param2 = parseFloat(document.getElementById('arrayParam2').value);
        const dimension = document.getElementById('arrayDimension').value;
        
        const result = dimension === '1d' 
            ? generateArray1D(type, size, param1, param2)
            : generateArray2D(type, size, param1, param2);
        
        document.getElementById('generatedArrayOutput').value = JSON.stringify(result);
    });

    //#endregion Shift

    //#region View Controls

    //#region zoom

    document.getElementById('zoomFactor').addEventListener('change', (e)=>{
        const zoomFactor = parseFloat(e.target.value); 
        ToolFunctions.zoomFactor = zoomFactor;
    });

    document.getElementById('zoomIn').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const viewManager = ViewManager.getInstance();        
        const board = boardManager.getCurrentBoard();
        const zoomFactor = parseFloat(document.getElementById('zoomFactor').value);        
        viewManager.zoom(board, zoomFactor, board.width / 2, board.height / 2);
        viewManager.updateViewportInfo(board);
    });

    document.getElementById('zoomOut').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const viewManager = ViewManager.getInstance();
        const board = boardManager.getCurrentBoard();
        const zoomFactor = parseFloat(document.getElementById('zoomFactor').value);
        viewManager.zoom(board, 1 / zoomFactor, board.width / 2, board.height / 2);
        viewManager.updateViewportInfo(board);
    });    

    //#endregion zoom

    //#region pan

    document.getElementById('panDistance').addEventListener('change', (e)=>{
        const panDistance = parseInt(e.target.value); 
        ToolFunctions.panDistance = panDistance;
    });

    document.getElementById('panLeft').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const viewManager = ViewManager.getInstance();        
        const board = boardManager.getCurrentBoard();
        viewManager.pan(board, -ToolFunctions.panDistance, 0);
        viewManager.updateViewportInfo(board);
    });

    document.getElementById('panRight').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const viewManager = ViewManager.getInstance();
        const board = boardManager.getCurrentBoard();
        viewManager.pan(board, ToolFunctions.panDistance, 0);
        viewManager.updateViewportInfo(board);
    });

    document.getElementById('panUp').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const viewManager = ViewManager.getInstance();
        const board = boardManager.getCurrentBoard();
        viewManager.pan(board, 0, -ToolFunctions.panDistance);
        viewManager.updateViewportInfo(board);
    });

    document.getElementById('panDown').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const viewManager = ViewManager.getInstance();
        const board = boardManager.getCurrentBoard();
        viewManager.pan(board, 0, ToolFunctions.panDistance);
        viewManager.updateViewportInfo(board);
    });

    //#endregion pan

    //#region rot

    document.getElementById('rotateClockwise').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const viewManager = ViewManager.getInstance();
        const board = boardManager.getCurrentBoard();
        const angle = parseFloat(document.getElementById('rotationAngle').value) * Math.PI / 180;
        viewManager.rotate(board, angle);
        viewManager.updateViewportInfo(board);
    });
    
    document.getElementById('rotateCounterClockwise').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const viewManager = ViewManager.getInstance();
        const board = boardManager.getCurrentBoard();
        const angle = parseFloat(document.getElementById('rotationAngle').value) * Math.PI / 180;
        viewManager.rotate(board, -angle);
        viewManager.updateViewportInfo(board);
    });

    //#endregion rot

    document.getElementById('resetView').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const viewManager = ViewManager.getInstance();
        const board = boardManager.getCurrentBoard();
        viewManager.reset(board);
        viewManager.updateViewportInfo(board);
    });

    document.getElementById('zoomTool').addEventListener('click', () => {
        ToolManager.setCurrentTool('zoom');
    });

    document.getElementById('panTool').addEventListener('click', () => {
        ToolManager.setCurrentTool('pan');
    });

    document.getElementById('rotateTool').addEventListener('click', () => {
        ToolManager.setCurrentTool('rotate');
    });

    //#endregion View Controls

    //#region Palette

    document.getElementById('addRGPlaneGaussianHistB2DPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const centerR = rows / 2;
        const centerG = cols / 2;
        const sigma = Math.min(rows, cols) / 6; // この値を調整して濃淡の広がりを制御

        const colors = generateRGPlaneWithGaussianHistB2D(rows, cols, centerR, centerG, sigma);
        const name = `Concentric Gaussian RG Plane Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });
 
    document.getElementById('addRGPlaneGaussianHistBPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const mean = parseInt(document.getElementById('gaussianMean').value);
        const stdDev = parseInt(document.getElementById('gaussianStdDev').value);
        const colors = generateRGPlaneWithGaussianHist(rows, cols, mean, stdDev, false, false, true);
        const name = `RG Plane with Gaussian Hist B Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });    
    document.getElementById('addGBPlaneGaussianHistRPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const mean = parseInt(document.getElementById('gaussianMean').value);
        const stdDev = parseInt(document.getElementById('gaussianStdDev').value);
        const colors = generateRGPlaneWithGaussianHist(rows, cols, mean, stdDev, true, false, false);
        const name = `GB Plane with Gaussian Hist R Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });   
    document.getElementById('addBRPlaneGaussianHistGPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const mean = parseInt(document.getElementById('gaussianMean').value);
        const stdDev = parseInt(document.getElementById('gaussianStdDev').value);
        const colors = generateRGPlaneWithGaussianHist(rows, cols, mean, stdDev, false, true, false);
        const name = `BR Plane with Gaussian Hist G Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });           


    //任意
    document.getElementById('addGaussianRGBHistPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const mean = parseInt(document.getElementById('gaussianMean').value);
        const stdDev = parseInt(document.getElementById('gaussianStdDev').value);
        const applyToR = document.getElementById('applyToR').checked;
        const applyToG = document.getElementById('applyToG').checked;
        const applyToB = document.getElementById('applyToB').checked;
    
        const colors = generateRGPlaneWithGaussianHist(rows, cols, mean, stdDev, applyToR, applyToG, applyToB);
        const name = `Gaussian RGB Histogram Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });    

    document.getElementById('addRGPlaneGaussianBPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const mean = parseInt(document.getElementById('gaussianMean').value);
        const stdDev = parseInt(document.getElementById('gaussianStdDev').value);

        const colors = generateGaussianRGBPalette(rows, cols, mean, stdDev, false, false, true);
        const name = `RG Plane with Gaussian B Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });    
    document.getElementById('addGBPlaneGaussianRPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const mean = parseInt(document.getElementById('gaussianMean').value);
        const stdDev = parseInt(document.getElementById('gaussianStdDev').value);

        const colors = generateGaussianRGBPalette(rows, cols, mean, stdDev, true, false, false);
        const name = `GB Plane with Gaussian R Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });        
    document.getElementById('addBRPlaneGaussianGPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const mean = parseInt(document.getElementById('gaussianMean').value);
        const stdDev = parseInt(document.getElementById('gaussianStdDev').value);

        const colors = generateGaussianRGBPalette(rows, cols, mean, stdDev, false, true, false);
        const name = `BR Plane with Gaussian G Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });        

    document.getElementById('addGaussianRGBPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const mean = parseInt(document.getElementById('gaussianMean').value);
        const stdDev = parseInt(document.getElementById('gaussianStdDev').value);
        const applyToR = document.getElementById('applyToR').checked;
        const applyToG = document.getElementById('applyToG').checked;
        const applyToB = document.getElementById('applyToB').checked;
    
        const colors = generateGaussianRGBPalette(rows, cols, mean, stdDev, applyToR, applyToG, applyToB);
        const name = `Gaussian RGB Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });
    //#endregion Gaussian Value

    document.getElementById('add1DPerlinNoisePaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const noise = generatePerlinNoise1D(rows * cols);
        const colors = noise.map(n => new Color(
            Math.floor(n * 255),
            Math.floor(n * 255),
            Math.floor(n * 255)
        ));
        const name = `1D Perlin Noise Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('add2DPerlinNoisePaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const noise = generatePerlinNoise2D(cols, rows);
        const colors = noise.flat().map(n => new Color(
            Math.floor(n * 255),
            Math.floor(n * 255),
            Math.floor(n * 255)
        ));
        const name = `2D Perlin Noise Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });



    document.getElementById('add2DGaussianNoisePaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const centerR = rows / 2;
        const centerG = cols / 2;
        const sigma = Math.min(rows, cols) / 4; // この値を調整して濃淡の広がりを制御

        //const noisyColors = apply2DGaussianNoiseToColorArray(rows, cols, centerR, centerG, sigma);
        const noisyColors = applyGaussian2DNoiseToColorArray(rows, cols, centerR, centerG, sigma);
        const name = `2D Gaussian Noise Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, noisyColors);
        primitivePaletteManager.updatePaletteDisplay();
    });



    // ボタンとハンドラーの追加
    document.getElementById('addRandomPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const colors = generateRandomColorArray(rows * cols);
        const name = `Random Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('add1DGaussianNoisePaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const baseColors = generateRGColorArray(rows, cols);
        const noisyColors = applyGaussianNoiseToColorArray(baseColors, 20);
        const name = `1D Gaussian Noise Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, noisyColors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('addRGPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const colors = generateRGColorArray(rows, cols);
        const name = `RG Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('setRGPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        //row, colパレットから取得
        const palette = primitivePaletteManager.getCurrentPalette();
        const rows = palette.rowCount;
        const cols = palette.colCount;

        primitivePaletteManager.clearPalettes();

        const colors = generateRGColorArray(rows, cols);
        const name = `RB Palette ${primitivePaletteManager.nextId}`;

        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('addGBPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const colors = generateGBColorArray(rows, cols);
        const name = `GB Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('setGBPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();

        //row, col入力
        // const rows = parseInt(document.getElementById('paletteRows').value);
        // const cols = parseInt(document.getElementById('paletteCols').value);

        //row, colパレットから取得
        const palette = primitivePaletteManager.getCurrentPalette();
        const rows = palette.rowCount;
        const cols = palette.colCount;

        primitivePaletteManager.clearPalettes();

        const colors = generateGBColorArray(rows, cols);
        const name = `GB Palette ${primitivePaletteManager.nextId}`;

        //これでもいいがIDがごちゃる
        // paletteManager.replaceColors(colors);

        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('addBRPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const colors = generateBRColorArray(rows, cols);
        const name = `BR Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('setBRPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        //row, colパレットから取得
        const palette = primitivePaletteManager.getCurrentPalette();
        const rows = palette.rowCount;
        const cols = palette.colCount;

        primitivePaletteManager.clearPalettes();

        const colors = generateBRColorArray(rows, cols);
        const name = `BR Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('addRGBSplitPaletteButton').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const colors = [
            ...generateRGColorArray(rows, cols),
            ...generateGBColorArray(rows, cols),
            ...generateBRColorArray(rows, cols)
        ];
        const name = `RGB Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows * 3, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('addRGBSetPaletteButton').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const rgcolors = generateRGColorArray(rows, cols);
        const rgname = `RG Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, rgname, rgcolors);
        const gbcolors = generateGBColorArray(rows, cols);
        const gbname = `GB Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, gbname, gbcolors);
        const brcolors = generateBRColorArray(rows, cols);
        const brname = `BR Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, brname, brcolors);                
        primitivePaletteManager.updatePaletteDisplay();        
    
    });

    document.getElementById('addHSBPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const colors = generateHSBColorArray(rows, cols);
        const name = `HSB Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('addBlankPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);

        if (isNaN(rows) || isNaN(cols) || rows <= 0 || cols <= 0) {
            alert("行数と列数に有効な正の数を入力してください。");
            return;
        }

        const blankColors = Array(rows * cols).fill(new Color(255, 255, 255, 255));
        const name = `palette_${primitivePaletteManager.nextId}`;
        const newPaletteId = primitivePaletteManager.addPalette(rows, cols, 200, 200, name, blankColors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('primitivePaletteContainer').addEventListener('click', (e) => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        if (e.target.classList.contains('remove-palette-btn')) {
            const id = e.target.dataset.id;
            primitivePaletteManager.removePalette(id);
            primitivePaletteManager.updatePaletteDisplay();
        }
    });

    //#endregion Palette

    //#region Palette Size

    document.getElementById('updatePaletteCountSizeBtn').addEventListener('click', handleUpdatePaletteCountSize);
    document.getElementById('updatePaletteSizeBtn').addEventListener('click', handleUpdatePaletteSize);
    document.getElementById('updatePaletteCellSizeBtn').addEventListener('click', handleUpdatePaletteCellSize);
    document.getElementById('showPaletteGridLines').addEventListener('change', togglePaletteGridLines);
    document.getElementById('paletteGridLineOpacity').addEventListener('input', updatePaletteGridLineOpacity);

    //#endregion Palette Size



    //#region Grid Controls


    document.getElementById('gridTargetSelect').addEventListener('change', handleTargetChange);

    document.getElementById('newGridBtn').addEventListener('click', handleNewGrid);
    document.getElementById('deleteGridBtn').addEventListener('click', handleDeleteGrid);




    document.getElementById('isSquareCell').addEventListener('change', function() {
        grid.isSquareCell = this.checked;
    });
    document.getElementById('showGridLines').addEventListener('change', toggleGridLines);
    
    document.getElementById('gridLineOpacity').addEventListener('input', updateGridLineOpacity);

    document.getElementById('gridResizeButton').addEventListener('click', handleUpdateGridSize);
    document.getElementById('cellResizeButton').addEventListener('click', handleUpdateCellSize);

    document.getElementById('addRowColButton').addEventListener('click', handleAddRowCol);
    document.getElementById('cellResizeLTButton').addEventListener('click', handleUpdateGridCountSize);
    document.getElementById('anchorResizeButton').addEventListener('click', handleAnchorResizeGrid);

    // Ensure only one checkbox is checked in each direction selector
    document.querySelectorAll('.direction-selector').forEach(selector => {
        selector.addEventListener('change', (event) => {
            if (event.target.checked) {
                selector.querySelectorAll('input').forEach(checkbox => {
                    if (checkbox !== event.target) checkbox.checked = false;
                });
            }
        });
    });
    // Initialize with center checkbox checked for resize
    document.getElementById('resizeCenter').checked = true;

    //#endregion Grid Controls

    //#region Process

    document.getElementById('invertBtn').addEventListener('click', () => {
        const targetObj = getProcessSelectedTarget();
        if (targetObj) {
            invertColors(targetObj);
        } else {
            alert('Please select a valid target (grid, layer, palette, or selection).');
        }
    });

    document.getElementById('colorScaleBtn').addEventListener('click', () => {
        const targetObj = getProcessSelectedTarget();
        if (targetObj) {
            const factor = parseFloat(document.getElementById('scaleParam').value);
            if (isNaN(factor)) {
                alert('Please enter a valid scale factor');
                return;
            }
            if (targetObj.type === 'layer') {
                //const layerIndex = layerManager.currentLayerIndex;
                grid.currentLayer.cells = grid.layers[layerIndex].cells.map(row => row.map(color => scaleColors([color], factor)[0]));
                grid.draw();
            }
            else if (targetObj.type === 'palette') {
                const primitivePaletteManager = PrimitivePaletteManager.getInstance();
                const palette = primitivePaletteManager.getCurrentPalette();
                if (palette) {
                    palette.setColors(scaleColors(palette.colors, factor));
                    primitivePaletteManager.updatePaletteDisplay();
                }
            }
            //scaleColors(targetObj, factor);
        } else {
            alert('Please select a valid target (grid, layer, palette, or selection).');
        }
    });

    document.getElementById('reduceColorsBtn').addEventListener('click', () => {
        const targetObj = getProcessSelectedTarget();
        if (targetObj) {
            const k = parseInt(document.getElementById('reduceParam').value);
            if (isNaN(k) || k <= 0) {
                alert('Please enter a valid number of colors');
                return;
            }
            reduceColors(targetObj, k);
        } else {
            alert('Please select a valid target (grid, layer, palette, or selection).');
        }
    });

    // 新しいボタンのイベントリスナー
    document.getElementById('reduceToBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();        
        const target = getProcessSelectedTarget();
        if (!target) return;

        const paletteId = document.getElementById('palettePicker').value;
        if (!paletteId) {
            alert('Please select a palette');
            return;
        }

        const palette = primitivePaletteManager.getPalette(paletteId);
        if (!palette) return;

        const includeWhite = document.getElementById('includeWhite').checked;

        if (target.type === 'grid') {
            grid.layers.forEach(layer => {
                layer.cells = layer.cells.map(row => row.map(color =>
                    reduceTopalette([color], palette.colors, includeWhite)[0]
                ));
            });
            grid.draw();
        } else if (target.type === 'layer') {
            //const layerIndex = parseInt(target.id.split('_')[1]);
            //const layerIndex = layerManager.currentLayerIndex;
            grid.currentLayer.cells = grid.currentLayer.cells.map(row =>
                row.map(color => reduceTopalette([color], palette.colors, includeWhite)[0])
            );
            // grid.layers[layerIndex].cells = grid.layers[layerIndex].cells.map(row =>
            //     row.map(color => reduceTopalette([color], palette.colors, includeWhite)[0])
            // );
            grid.draw();
        } else if (target.type === 'palette') {
            const targetPalette = primitivePaletteManager.getPalette(target.id);
            if (targetPalette) {
                targetPalette.setColors(reduceTopalette(targetPalette.colors, palette.colors, includeWhite));
                primitivePaletteManager.updatePaletteDisplay();
            }
        }
    });

    document.getElementById('colorRotateBtn').addEventListener('click', () => {
        const target = getProcessSelectedTarget();
        if (!target) return;

        const or = parseInt(document.getElementById('rotateRParam').value);
        const og = parseInt(document.getElementById('rotateGParam').value);
        const ob = parseInt(document.getElementById('rotateBParam').value);
        const angle1 = parseFloat(document.getElementById('rotateAngle1').value) * Math.PI / 180;
        const angle2 = parseFloat(document.getElementById('rotateAngle2').value) * Math.PI / 180;

        const origin = { r: or, g: og, b: ob };

        if (target.type === 'grid') {
            grid.layers.forEach(layer => {
                layer.cells = layer.cells.map(row => row.map(color =>
                    rotateColor(color, origin, angle1, angle2)
                ));
            });
            grid.draw();
        } else if (target.type === 'layer') {
            //const layerIndex = parseInt(target.id.split('_')[1]);
            //const layerIndex = layerManager.currentLayerIndex;
            // grid.layers[layerIndex].cells = grid.layers[layerIndex].cells.map(row =>
            //     row.map(color => rotateColor(color, origin, angle1, angle2))
            // );
            grid.currentLayer.cells = grid.currentLayer.cells.map(row =>
                row.map(color => rotateColor(color, origin, angle1, angle2))
            );
            grid.draw();
        } else if (target.type === 'palette') {
            const palette = primitivePaletteManager.getPalette(target.id);
            if (palette) {
                palette.setColors(palette.colors.map(color => rotateColor(color, origin, angle1, angle2)));
                primitivePaletteManager.updatePaletteDisplay();
            }
        }
    });

    document.getElementById('planeRotateBtn').addEventListener('click', () => {
        const target = getProcessSelectedTarget();
        if (!target) return;

        const plane = document.getElementById('planePicker').value;
        const ox = parseInt(document.getElementById('planeRotateX').value);
        const oy = parseInt(document.getElementById('planeRotateY').value);
        const angle = parseFloat(document.getElementById('planeRotateAngle').value) * Math.PI / 180;

        let rotateFunction;
        let origin;

        switch (plane) {
            case 'rg':
                rotateFunction = rotateRG;
                origin = { r: ox, g: oy };
                break;
            case 'gb':
                rotateFunction = rotateGB;
                origin = { g: ox, b: oy };
                break;
            case 'br':
                rotateFunction = rotateBR;
                origin = { b: ox, r: oy };
                break;
        }

        if (target.type === 'grid') {
            grid.layers.forEach(layer => {
                layer.cells = layer.cells.map(row => row.map(color =>
                    rotateFunction(color, origin, angle)
                ));
            });
            grid.draw();
        } else if (target.type === 'layer') {
            //const layerIndex = parseInt(target.id.split('_')[1]);
            // const layerIndex = layerManager.currentLayerIndex;
            // grid.layers[layerIndex].cells = grid.layers[layerIndex].cells.map(row =>
            //     row.map(color => rotateFunction(color, origin, angle))
            // );
            grid.currentLayer.cells = grid.currentLayer.cells.map(row =>
                row.map(color => rotateFunction(color, origin, angle))
            );
            grid.draw();
        } else if (target.type === 'palette') {
            const palette = primitivePaletteManager.getPalette(target.id);
            if (palette) {
                palette.setColors(palette.colors.map(color => rotateFunction(color, origin, angle)));
                primitivePaletteManager.updatePaletteDisplay();
            }
        }
    });

    // イベントリスナーの設定
    document.querySelectorAll('.slider').forEach(slider => {
        slider.addEventListener('input', () => updateSliderValue(slider.id));
    });

    document.querySelectorAll('.reset-btn').forEach(button => {
        button.addEventListener('click', () => resetSlider(button.dataset.target));
    });

    document.getElementById('applyColorAdjustment').addEventListener('click', () => {
        const targetObj = getProcessSelectedTarget();
        if (targetObj) {
            applyColorAdjustment(targetObj);
        } else {
            alert('Please select a valid target (grid, layer, palette, or selection).');
        }
    });

    //#endregion Process

    //#region Transform

    document.getElementById('translateBtn').addEventListener('click', () => {
        const dx = parseInt(document.getElementById('translateX').value);
        const dy = parseInt(document.getElementById('translateY').value);
        const target = getProcessSelectedTarget();
        if (target) {
            const transformManager = TransformManager.getInstance();
            transformManager.translate(target, dx, dy);
            grid.draw();
        }
    });

    document.getElementById('scaleBtn').addEventListener('click', () => {
        const originX = parseInt(document.getElementById('scaleOriginX').value);
        const originY = parseInt(document.getElementById('scaleOriginY').value);
        const scaleX = parseFloat(document.getElementById('scaleX').value);
        const scaleY = parseFloat(document.getElementById('scaleY').value);
        const target = getProcessSelectedTarget();
        if (target) {
            const transformManager = TransformManager.getInstance();
            transformManager.scale(target, originY, originX, scaleX, scaleY);
            grid.draw();
        }
    });

    document.getElementById('rotateBtn').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const grid = boardManager.getCurrentBoard();
        const originX = parseInt(document.getElementById('rotateOriginX').value);
        const originY = parseInt(document.getElementById('rotateOriginY').value);
        const angle = parseFloat(document.getElementById('rotateAngle').value) * Math.PI / 180;
        const target = getProcessSelectedTarget();
        if (target) {
            const transformManager = TransformManager.getInstance();
            transformManager.rotate(grid, target, originY, originX, angle);
            grid.draw();
        }
    });

    document.getElementById('flipBtn').addEventListener('click', () => {
        const x1 = parseInt(document.getElementById('flipX1').value);
        const y1 = parseInt(document.getElementById('flipY1').value);
        const x2 = parseInt(document.getElementById('flipX2').value);
        const y2 = parseInt(document.getElementById('flipY2').value);
        const target = getProcessSelectedTarget();
        if (target) {
            const transformManager = TransformManager.getInstance();
            transformManager.flip(target, x1, y1, x2, y2);
            grid.draw();
        }
    });

    document.getElementById('deleteSelectionBtn').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const currentBoard = boardManager.getCurrentBoard();
        currentBoard.deleteSelection();
    });
    // JavaScript にイベントリスナーを追加
    document.getElementById('copySelectionBtn').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const currentBoard = boardManager.getCurrentBoard();
        const selectionManager = SelectionManager.getInstance();
        currentBoard.copiedSelection = selectionManager.copySelection(currentBoard);
    });

    document.getElementById('pasteSelectionBtn').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const currentBoard = boardManager.getCurrentBoard();   
        const selectionManager = SelectionManager.getInstance();     
        if (currentBoard.copiedSelection) {
            const targetRow = parseInt(prompt("Enter target row:", "0"));
            const targetCol = parseInt(prompt("Enter target column:", "0"));
            selectionManager.pasteSelection(currentBoard.copiedSelection, targetRow, targetCol);
        }
    });

    //#endregion Transform

    document.querySelectorAll('.toolSelectButton').forEach(btn => {
        btn.addEventListener('click', (event) => {
            const clickedButton = event.currentTarget;
            //カスタムデータ属性
            const toolName = clickedButton.dataset.tool;
            const toolManager = ToolManager.getInstance();
            toolManager.setCurrentTool(toolName);

            //CSSのtoggle, CurrentToolのdisplay
            toolManager.updateToolButtonStates();
        });
    });

    document.getElementById('clearSelectionBtn').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const selectionManager = new SelectionManager();
        const currentBoard = boardManager.getCurrentBoard();

        selectionManager.clearSelection(currentBoard);
        selectionManager.drawSelectionOverlay(currentBoard);
        
        //drawはdrawSelectionOverlayがやります。
        //currentBoard.draw();
    });    

}//initHandler
