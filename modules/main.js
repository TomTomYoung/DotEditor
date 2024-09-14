// modules/main.js


import { loadCSS, loadScript } from './loader.js';
import { initHandler } from './handler.js';
import { GUIManager } from './gui/guiManager.js';
import { WindowManager } from './gui/windowManager.js';
import { InputManager } from './manager/inputManager.js';
import { ToolManager } from './tool/toolManager.js';
import { BoardManager } from './board/layerBoard/boardManager.js';
import { PrimitivePaletteManager } from './primitivePalette/primitivePaletteManager.js';
import { ViewManager } from './manager/viewManager.js';

import { generateRGColorArray } from './board/grid/palette/paletteGenerator.js';

//import { CanvasLayerBoard } from './board/layerBoard/context.js';

import { StampPalette } from './primitivePalette/primitivePalette.js';
import { Color } from './color.js';

let guiManager, windowManager, inputManager;
let toolManager;
let boardManager, primitivePaletteManager, viewManager;

async function loadModules() {
    const modules = [
        './modules/color.js',
        './modules/blendMode.js',


        './modules/manager/eventDispatcher.js',
        './modules/manager/inputManager.js',
        './modules/manager/ioManager.js',
        './modules/manager/selectionManager.js',
        './modules/manager/transformManager.js',
        './modules/manager/viewManager.js',

        './modules/board/layer/layer.js',
        './modules/board/layer/layerManager.js',
        './modules/board/layer/layerFactory.js',        



        './modules/board/layerBoard/context.js',
        './modules/board/layerBoard/layerBoard.js',
        './modules/board/layerBoard/boardManager.js',
        './modules/board/layerBoard/layerBoardHandler.js',
        './modules/board/layerBoard/layerBoardFactory.js',

        './modules/board/grid/gridLayerBoard.js',

        './modules/board/grid/gridMixin.js',
        './modules/board/grid/pixel/pixelLayer.js',
        './modules/board/grid/pixel/pixelLayerBoard.js',

        './modules/board/grid/palette/paletteLayer.js',
        './modules/board/grid/palette/paletteLayerBoard.js',
        './modules/board/grid/palette/paletteManager.js',
        './modules/board/grid/palette/paletteGenerator.js',        

        './modules/board/grid/object/objectLayer.js',
        './modules/board/grid/object/objectLayerBoard.js',
        './modules/board/grid/image/imageLayer.js',
        './modules/board/grid/image/imageLayerBoard.js',
        './modules/board/grid/stamp/stampLayer.js',
        './modules/board/grid/stamp/stampLayerBoard.js',

        './modules/board/raster/rasterLayer.js',
        './modules/board/raster/rasterLayerBoard.js',

        './modules/board/text/textLayer.js',
        './modules/board/text/textLayerBoard.js',
        './modules/board/text/textManager.js',
        './modules/board/text/textTool.js',

        './modules/board/vector/vectorObject.js',
        './modules/board/vector/vectorFunctions.js',
        './modules/board/vector/alignmentManager.js',
        './modules/board/vector/guideManager.js',
        './modules/board/vector/symbolManager.js',
        './modules/board/vector/vector2DLayer.js',
        './modules/board/vector/vector3DLayer.js',
        './modules/board/vector/vectorScene.js',
        './modules/board/vector/vectorLayerBoard.js',
        './modules/board/vector/vectorRenderer.js',
        './modules/board/vector/vectorManager.js',
        './modules/board/vector/vectorTool.js',

        './modules/board/threeD/threeDLayer.js',
        './modules/board/threeD/threeDLayerBoard.js',
        './modules/board/threeD/threeDManager.js',


        './modules/tool/tool.js',
        './modules/tool/selectionTool.js',
        './modules/tool/viewTool.js',
        './modules/tool/toolDragGeometory.js',
        './modules/tool/brushTool.js',
        './modules/tool/decayTool.js',
        './modules/tool/toolFunctions.js',

        './modules/gui/zIndexManager.js',
        './modules/gui/guiManager.js',
        './modules/gui/window.js',

        './modules/handler.js',
        './modules/process/process.js',
        './modules/process/convolution.js',
        './modules/process/shift.js',
        './modules/process/kmean.js',
        './modules/tetris.js'
    ];

    for (const module of modules) {
        await loadScript(module);
    }
}

function initializeManagers() {
    guiManager = GUIManager.getInstance();
    windowManager = WindowManager.getInstance();
    inputManager = InputManager.getInstance();
    //toolManager = ToolManager.getInstance();
    
    primitivePaletteManager = PrimitivePaletteManager.getInstance();
    viewManager = ViewManager.getInstance();

    boardManager = BoardManager.getInstance();
}

function createInitialBoards() {
    const lbfactory = boardManager.layerBoardFactory;
    let x = 200, y = 20;
    const canvasWidth = 400, canvasHeight = 400;
    const rowCount = 20, colCount = 20;

    const { gridBoard, window: gridWindow } = lbfactory.createGridWithWindow(
        x, y, canvasWidth, canvasHeight, rowCount, colCount, 'initialGridContainer');
    gridBoard.draw();
    BoardManager.updateDOM(gridBoard);
    x += 20; y += 20;

    const { paletteBoard, window: paletteWindow } = lbfactory.createPaletteWithWindow(
        x, y, canvasWidth, canvasHeight, rowCount * colCount, 'initialPaletteContainer');
    paletteBoard.draw();
    BoardManager.updateDOM(paletteBoard);
    x += 20; y += 20;

    const { rasterBoard, window: canvasWindow } = lbfactory.createRasterWithWindow(
        x, y, canvasWidth, canvasHeight, 'initialCanvasContainer');
    rasterBoard.draw();
    BoardManager.updateDOM(rasterBoard);
    x += 20; y += 20;

    const { vectorBoard, window: vectorWindow } = lbfactory.createVector2DWithWindow(
        x, y, canvasWidth, canvasHeight, 'initialVectorContainer');
    vectorBoard.draw();
    BoardManager.updateDOM(vectorBoard);
    x += 20; y += 20;

    const { threeDBoard, window: threeDWindow } = lbfactory.createThreeDWithWindow(
        x, y, canvasWidth, canvasHeight, 'initial3dContainer');
    threeDBoard.draw();
    BoardManager.updateDOM(threeDBoard);
    x += 20; y += 20;

    const { textBoard, window: textWindow } = lbfactory.createTextWithWindow(
        x, y, canvasWidth, canvasHeight, 'initialTextContainer');
    textBoard.draw();
    BoardManager.updateDOM(textBoard);
}

function initializePalette() {
    const initialPaletteId = primitivePaletteManager.addPalette(32, 32, 200, 200, "Initial Palette", generateRGColorArray(32, 32));
    primitivePaletteManager.setCurrentPalette(initialPaletteId);
    primitivePaletteManager.updatePaletteDisplay();
}

export async function init() {
    await loadModules();
    initializeManagers();
    createInitialBoards();
    initializePalette();
    
    initHandler();
    const toolManager = ToolManager.getInstance();
    toolManager.updateToolButtonStates();

    const stampPalette = new StampPalette(4, 4, 50, 50);
    stampPalette.appendTo(document.getElementById('primitivePaletteContainer'));

    const exampleStamp = [
        [new Color(255, 0, 0), new Color(0, 255, 0), new Color(0, 0, 255)],
        [new Color(255, 255, 0), new Color(255, 0, 255), new Color(0, 255, 255)],
        [new Color(128, 128, 128), new Color(255, 255, 255), new Color(0, 0, 0)]
    ];
    stampPalette.setStamp(0, exampleStamp);

    guiManager.initializeGUI();
}