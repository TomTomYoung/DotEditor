// handler.js

import { GUIManager, handleApplyArrangeGroup } from './gui/guiManager.js';
import { WindowManager } from './gui/windowManager.js';
import { ToolManager } from './tool/toolManager.js';
import { ViewFunctions } from './tool/toolFunctions.js';
import { BoardManager } from './board/layerBoard/boardManager.js';


import { paletteControlsParseDOMInputs } from './board/grid/palette/paletteManager.js';

import { PrimitivePaletteManager } from './primitivePalette/primitivePaletteManager.js';
import { ViewManager } from './manager/viewManager.js';

import { SelectionManager } from './manager/selectionManager.js';
import { TransformManager } from './manager/transformManager.js';
import { 
    IOManager, 
    handleHeldImage, 
    handLoadString2CurrentLayer, 
    handleLoadString2CurrentBoard, 
    handleLoadString2Target,
    
} from './manager/ioManager.js';

import { Color, hexToPicker } from './color.js';


import * as paletteGenerator from './board/grid/palette/paletteGenerator.js';

import { 
    updateInputControlsDisplay,
    handleHeldingImageProcess,
    handleInstantPastedImage
} from './manager/ioManager.js';

import { applyFilter } from './process/convolution.js';


import { 
    handleUpdatePaletteCountSize,
    handleUpdatePaletteSize,
    handleUpdatePaletteCellSize,
    togglePaletteGridLines,
    updatePaletteGridLineOpacity 
} from './primitivePalette/primitivePalette.js';

import { 
    handleTargetChange,
    handleNewGrid,
    handleDeleteGrid,
    toggleGridLines,
    updateGridLineOpacity,
    handleUpdateGridSize,
    handleUpdateCellSize,
    handleAddRowCol,
    handleUpdateGridCountSize,
    handleAnchorResizeGrid 
} from './board/layerBoard/layerBoardHandler.js';


import { Board } from './board/layerBoard/board.js';


import { LayerManager } from './board/layer/layerManager.js';


import * as layerModule from './board/layer/layer.js';




export function initHandler(){

    //#region Top

    function openNewTab() {
        window.open(window.location.href, '_blank');
    }
    
    function openNewInstance() {
        if (typeof require !== 'undefined' && require('electron')) {
            // Electron環境
            const { BrowserWindow } = require('electron').remote;
            let win = new BrowserWindow({
                width: 800,
                height: 600,
                webPreferences: {
                    nodeIntegration: true,
                    contextIsolation: false
                }
            });
            win.loadURL(window.location.href);
        } else {
            // ブラウザ環境
            window.open(window.location.href, '_blank');
        }
    }

    // ボタンにイベントリスナーを追加
    document.getElementById('openNewTabBtn').addEventListener('click', openNewInstance);

    document.getElementById('colorPicker').addEventListener('input', (event) => {
        const newColor = hexToPicker(event.target.value);
        const toolManager = ToolManager.getInstance();
        toolManager.setCurrentColor(newColor);
        toolManager.updateCurrentToolDisplay();
    });

    document.getElementById('undoBtn').addEventListener('click', () => grid.undo());

    document.getElementById('redoBtn').addEventListener('click', () => grid.redo());

    //#endregion Top

    //#region GUI

    document.getElementById('windowApplyArrangeGroup').addEventListener('click', handleApplyArrangeGroup);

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

    //#region InputControls

    document.getElementById('inputControlsApplyTargetSelect').addEventListener('change', updateInputControlsDisplay);
    document.getElementById('inputControlsBoardSelector').addEventListener('change', updateInputControlsDisplay);
    document.getElementById('inputControlsReferToSizeSelecter').addEventListener('change', updateInputControlsDisplay);
    // 即時適用
    document.getElementById('inputControlsInstantImagePasteArea').addEventListener('paste', handleInstantPastedImage);
    // 画像保持
    document.getElementById('inputControlsTempImagePasteArea').addEventListener('paste', (e) => {
        const items = e.clipboardData.items;
        for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf('image') !== -1) {
                const blob = items[i].getAsFile();
                handleHeldImage(blob);
            }
        }
    });
    // ファイルから選択ボタン
    document.getElementById('inputControlsFileImageInput').addEventListener('change', (event) => {
        if (event.target.files && event.target.files[0]) {
            handleHeldImage(event.target.files[0]);
        }
    });
    // 画像からの画素抽出メソッド選択
    document.getElementById('inputControlsExtractMethod').addEventListener('change', function() {
        const method = this.value;
        document.querySelectorAll('#inputControlsMethodParams > div').forEach(div => div.style.display = 'none');
        document.getElementById(`${method}Params`).style.display = 'block';        
    });
    // 保持画像への画素抽出メソッドの適用およびターゲットへの貼り付け処理実行
    document.getElementById('inputControlsProcessInputImageButton').addEventListener('click', handleHeldingImageProcess);
    // 文字列入力
    document.getElementById('inputControlsLoadString2CurrentLayerButton').addEventListener('click',handLoadString2CurrentLayer);
    document.getElementById('inputControlsLoadString2CurrentBoardButton').addEventListener('click',handleLoadString2CurrentBoard);
    document.getElementById('inputControlsLoadString2TargetButton').addEventListener('click',handleLoadString2Target);

    //#endregion Input    

    //#region OutputControls

    document.getElementById('exportBtn').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const currentBoard = boardManager.getCurrentBoard();
        const dataURL = IOManager.getInstance().exportBoardAsGridPixel(currentBoard, currentBoard.cellWidth);
        const link = document.createElement('a');
        link.href = dataURL;
        link.download = 'exported_image.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });
    
    document.getElementById('exportPixelBtn').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const currentBoard = boardManager.getCurrentBoard();
        // スケールを1に設定してグリッドサイズで出力
        const dataURL = IOManager.getInstance().exportBoardAsGridPixel(currentBoard, 1);
        const link = document.createElement('a');
        link.href = dataURL;
        link.download = 'exported_pixel_image.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });    

    //非推奨
    // document.getElementById('copyJsonBtn').addEventListener('click', () => {
    //     const output = document.getElementById('jsonOutput');
    //     output.select();
    //     document.execCommand('copy');
    //     //alert("カラーオブジェクトデータがクリップボードにコピーされました！");
    // });

    document.getElementById('copyJsonBtn').addEventListener('click', () => {
        const output = document.getElementById('jsonOutput');
        
        // テキストを選択してクリップボードにコピー
        navigator.clipboard.writeText(output.value)
            .then(() => {
                console.log('カラーオブジェクトデータがクリップボードにコピーされました！');
                // alert("カラーオブジェクトデータがクリップボードにコピーされました！");
            })
            .catch(err => {
                console.error('コピーに失敗しました: ', err);
            });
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

    // 非推奨
    // document.getElementById('copyHexBtn').addEventListener('click', () => {
    //     const output = document.getElementById('hexOutput');
    //     output.select();
    //     document.execCommand('copy');
    //     //alert("16進数配列データがクリップボードにコピーされました！");
    // });

    document.getElementById('copyHexBtn').addEventListener('click', () => {
        const output = document.getElementById('hexOutput');
    
        // テキストをクリップボードにコピー
        navigator.clipboard.writeText(output.value)
            .then(() => {
                console.log('16進数配列データがクリップボードにコピーされました！');
                // alert("16進数配列データがクリップボードにコピーされました！");
            })
            .catch(err => {
                console.error('コピーに失敗しました: ', err);
            });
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

    //#endregion OutputControls

    //#endregion I/O


    //#region LayerControls

    document.getElementById("layerControlsClearLayersButton").addEventListener("click", layerModule.handleClearLayers);
    document.getElementById("layerControlsClearCurrentLayerButton").addEventListener("click", layerModule.handleClearCurrentLayer);
    document.getElementById("layerControlsAddLayerButton").addEventListener("click", layerModule.handleAddLayer);
    document.getElementById("layerControlsAddLayerGroupButton").addEventListener("click", layerModule.handleAddLayerGroup);
    document.getElementById("layerControlsRemoveLayerButton").addEventListener("click", layerModule.handleRemoveLayer);
    document.getElementById("layerControlsShowOnlySelectedLayerButton").addEventListener("click", layerModule.handleShowOnlySelectedLayer);
    document.getElementById("layerControlsRenameCurrentLayerButton").addEventListener("click", layerModule.handleRenameCurrentLayer);
    document.getElementById("layerControlsCopyCurrentLayerButton").addEventListener("click", layerModule.handleCopyCurrentLayer);
    document.getElementById("layerControlsMergeCurrentLayerButton").addEventListener("click", layerModule.handleMergeCurrentLayer);  

    //#endregion LayerControls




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
        ViewManager.zoomFactor = zoomFactor;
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
        ViewManager.panDistance = panDistance;
    });

    document.getElementById('panLeft').addEventListener('click', () => {

        //console.log(ViewFunctions.panDistance);

        const boardManager = BoardManager.getInstance();
        const viewManager = ViewManager.getInstance();        
        const board = boardManager.getCurrentBoard();
        viewManager.pan(board, ViewManager.panDistance, 0);
        viewManager.updateViewportInfo(board);
    });

    document.getElementById('panRight').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const viewManager = ViewManager.getInstance();
        const board = boardManager.getCurrentBoard();
        viewManager.pan(board, -ViewManager.panDistance, 0);
        viewManager.updateViewportInfo(board);
    });

    document.getElementById('panUp').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const viewManager = ViewManager.getInstance();
        const board = boardManager.getCurrentBoard();
        viewManager.pan(board, 0, -ViewManager.panDistance);
        viewManager.updateViewportInfo(board);
    });

    document.getElementById('panDown').addEventListener('click', () => {
        const boardManager = BoardManager.getInstance();
        const viewManager = ViewManager.getInstance();
        const board = boardManager.getCurrentBoard();
        viewManager.pan(board, 0, ViewManager.panDistance);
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
        ToolManager.getInstance().setCurrentTool('zoom');
    });

    document.getElementById('panTool').addEventListener('click', () => {
        ToolManager.getInstance().setCurrentTool('pan');
    });

    document.getElementById('rotateTool').addEventListener('click', () => {
        ToolManager.getInstance().setCurrentTool('rotate');
    });

    //#endregion View Controls

    //#region Palette


    document.getElementById('paletteControlsApplyTargetSelect').addEventListener('change', updatePaletteControlsDisplay);

    function updatePaletteControlsDisplay(){
        const applyTarget = document.getElementById('paletteControlsApplyTargetSelect').value.toLowerCase();        

        if (applyTarget.includes('layer')) {
            document.getElementById('paletteControlsBoardSelectorContainer').style.display = 'block';                
        } else {
            document.getElementById('paletteControlsBoardSelectorContainer').style.display = 'none';                
        }
    };


    document.getElementById('addBlankPaletteBtn').addEventListener('click', () => {

        //const config = paletteControlsParseDOMInputs();
        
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


    //#region RGB

    document.getElementById('addRGPaletteBtn').addEventListener('click', () => {
        const config = paletteControlsParseDOMInputs();
        
        const colors = paletteGenerator.generateRGColorArray(config.rows, config.cols);
        
        //これで判定できる
        if(config.isPrimitive){
            const primitivePaletteManager = PrimitivePaletteManager.getInstance();        
            const name = `RG Palette ${primitivePaletteManager.nextId}`;
            primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, name, colors);
            primitivePaletteManager.updatePaletteDisplay();  
        } else {
            if(config.targetBoardID.includes('palette')){
                const boardManager = BoardManager.getInstance();
                const layerManager = LayerManager.getInstance();

                const currentBoard = boardManager.getCurrentBoard();
                currentBoard.addLayer('new', {colors});
            }
        }
      
    });

    document.getElementById('setRGPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        //パレットからrow, colを取得
        const palette = primitivePaletteManager.getCurrentPalette();
        const rows = palette.rowCount;
        const cols = palette.colCount;

        primitivePaletteManager.clearPalettes();

        const colors = paletteGenerator.generateRGColorArray(rows, cols);
        const name = `RB Palette ${primitivePaletteManager.nextId}`;

        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('addGBPaletteBtn').addEventListener('click', () => {
        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const colors = paletteGenerator.generateGBColorArray(config.rows, config.cols);
        const name = `GB Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('setGBPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        //パレットからrow, colを取得
        const palette = primitivePaletteManager.getCurrentPalette();
        const rows = palette.rowCount;
        const cols = palette.colCount;

        primitivePaletteManager.clearPalettes();

        const colors = paletteGenerator.generateGBColorArray(rows, cols);
        const name = `GB Palette ${primitivePaletteManager.nextId}`;

        //これでもいいがIDがごちゃる
        // paletteManager.replaceColors(colors);

        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('addBRPaletteBtn').addEventListener('click', () => {
        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const colors = paletteGenerator.generateBRColorArray(config.rows, config.cols);
        const name = `BR Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('setBRPaletteBtn').addEventListener('click', () => {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        //パレットからrow, colを取得
        const palette = primitivePaletteManager.getCurrentPalette();
        const rows = palette.rowCount;
        const cols = palette.colCount;

        primitivePaletteManager.clearPalettes();

        const colors = paletteGenerator.generateBRColorArray(rows, cols);
        const name = `BR Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(rows, cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });



    document.getElementById('addRGBSplitPaletteButton').addEventListener('click', () => {

        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();

        const colors = [
            ...paletteGenerator.generateRGColorArray(config.rows, config.cols),
            ...paletteGenerator.generateGBColorArray(config.rows, config.cols),
            ...paletteGenerator.generateBRColorArray(config.rows, config.cols)
        ];
        const name = `RGB Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows * 3, config.cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    //3つセットのadd
    document.getElementById('addRGB3SetPaletteButton').addEventListener('click', () => {

        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();

        const rgcolors = paletteGenerator.generateRGColorArray(config.rows, config.cols);
        const rgname = `RG Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, rgname, rgcolors);
        const gbcolors = paletteGenerator.generateGBColorArray(config.rows, config.cols);
        const gbname = `GB Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, gbname, gbcolors);
        const brcolors = paletteGenerator.generateBRColorArray(config.rows, config.cols);
        const brname = `BR Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, brname, brcolors);                
        primitivePaletteManager.updatePaletteDisplay();        
    
    });

    document.getElementById('addHSBPaletteBtn').addEventListener('click', () => {

        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();

        const colors = paletteGenerator.generateHSBColorArray(config.rows, config.cols);
        const name = `HSB Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('addRandomPaletteBtn').addEventListener('click', () => {

        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();

        const colors = paletteGenerator.generateRandomColorArray(config.rows * config.cols);
        const name = `Random Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });    

    //#endregion RGB

    document.getElementById('add1DPerlinNoisePaletteBtn').addEventListener('click', () => {

        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const noise = paletteGenerator.generatePerlinNoise1D(config.rows * config.cols);
        const colors = noise.map(n => new Color(
            Math.floor(n * 255),
            Math.floor(n * 255),
            Math.floor(n * 255)
        ));
        const name = `1D Perlin Noise Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('add2DPerlinNoisePaletteBtn').addEventListener('click', () => {

        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const noise = paletteGenerator.generatePerlinNoise2D(config.cols, config.rows);
        const colors = noise.flat().map(n => new Color(
            Math.floor(n * 255),
            Math.floor(n * 255),
            Math.floor(n * 255)
        ));
        const name = `2D Perlin Noise Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });


    document.getElementById('add1DGaussianNoisePaletteBtn').addEventListener('click', () => {

        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();

        // const rows = parseInt(document.getElementById('paletteRows').value);
        // const cols = parseInt(document.getElementById('paletteCols').value);

        const baseColors = paletteGenerator.generateRGColorArray(config.rows, config.cols);
        const noisyColors = paletteGenerator.applyGaussianNoiseToColorArray(baseColors, 20);
        const name = `1D Gaussian Noise Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, name, noisyColors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    document.getElementById('add2DGaussianNoisePaletteBtn').addEventListener('click', () => {

        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        // const sigma = Math.min(config.rows, config.cols) / 4; // この値を調整して濃淡の広がりを制御

        //const noisyColors = apply2DGaussianNoiseToColorArray(rows, cols, centerR, centerG, sigma);
        const noisyColors = paletteGenerator.applyGaussian2DNoiseToColorArray(
            config.rows, config.cols, config.center.row, config.center.col, config.stdDev);
        const name = `2D Gaussian Noise Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, name, noisyColors);
        primitivePaletteManager.updatePaletteDisplay();
    });





    document.getElementById('addRGPlaneGaussianBPaletteBtn').addEventListener('click', () => {
        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const colors = paletteGenerator.generateGaussianRGBPalette(config.rows, config.cols, config.mean, config.stdDev, false, false, true);
        const name = `RG Plane with Gaussian B Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });    
    document.getElementById('addGBPlaneGaussianRPaletteBtn').addEventListener('click', () => {
        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const colors = paletteGenerator.generateGaussianRGBPalette(config.rows, config.cols, config.mean, config.stdDev, true, false, false);
        const name = `GB Plane with Gaussian R Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });        
    document.getElementById('addBRPlaneGaussianGPaletteBtn').addEventListener('click', () => {
        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const colors = paletteGenerator.generateGaussianRGBPalette(config.rows, config.cols, config.mean, config.stdDev, false, true, false);
        const name = `BR Plane with Gaussian G Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });        
 
    document.getElementById('addRGPlaneGaussianHistBPaletteBtn').addEventListener('click', () => {
        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const colors = paletteGenerator.generateRGPlaneWithGaussianHist(config.rows, config.cols, config.mean, config.stdDev, false, false, true);
        const name = `RG Plane with Gaussian Hist B Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });    
    document.getElementById('addGBPlaneGaussianHistRPaletteBtn').addEventListener('click', () => {
        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const colors = paletteGenerator.generateRGPlaneWithGaussianHist(config.rows, config.cols, config.mean, config.stdDev, true, false, false);
        const name = `GB Plane with Gaussian Hist R Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });   
    document.getElementById('addBRPlaneGaussianHistGPaletteBtn').addEventListener('click', () => {
        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const colors = paletteGenerator.generateRGPlaneWithGaussianHist(config.rows, config.cols, config.mean, config.stdDev, false, true, false);
        const name = `BR Plane with Gaussian Hist G Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });           



    document.getElementById('addGaussianRGBPaletteBtn').addEventListener('click', () => {
        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const colors = paletteGenerator.generateGaussianRGBPalette(config.rows, config.cols, config.mean, config.stdDev, config.applyToR, config.applyToG, config.applyToB);
        const name = `Gaussian RGB Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });

    //任意
    document.getElementById('addGaussianRGBHistPaletteBtn').addEventListener('click', () => {
        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        const colors = paletteGenerator.generateRGPlaneWithGaussianHist(config.rows, config.cols, config.mean, config.stdDev, config.applyToR, config.applyToG, config.applyToB);
        const name = `Gaussian RGB Histogram Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, 200, 200, name, colors);
        primitivePaletteManager.updatePaletteDisplay();
    });        


    document.getElementById('addRGPlaneGaussianHistB2DPaletteBtn').addEventListener('click', () => {
        
        console.log('addRGPlaneGaussianHistB2DPaletteBtn');

        const config = paletteControlsParseDOMInputs();
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();

        // const rows = parseInt(document.getElementById('paletteRows').value);
        // const cols = parseInt(document.getElementById('paletteCols').value);
        // const centerR = config.rows / 2;
        // const centerG = config.cols / 2;

        // stdDevは5-10とかそのへんが妥当
        // const sigma = Math.min(config.rows, config.cols) / 6; // この値を調整して濃淡の広がりを制御

        const colors = paletteGenerator.generateRGPlaneWithGaussianHistB2D(
            config.rows, config.cols, config.center.row, config.center.col, config.stdDev);
        const name = `Concentric Gaussian RG Plane Palette ${primitivePaletteManager.nextId}`;
        primitivePaletteManager.addPalette(config.rows, config.cols, config.width, config.height, name, colors);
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
