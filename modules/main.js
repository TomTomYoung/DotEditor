// modules/main.js


import { loadCSS, loadScript } from './loader.js';
import { initHandler } from './handler.js';
import { GUIManager } from './gui/guiManager.js';
import { WindowManager } from './gui/windowManager.js';
import { InputManager } from './manager/inputManager.js';
import { ToolManager } from './tool/toolManager.js';
import { BoardManager } from './layerBoard/boardManager.js';
import { PrimitivePaletteManager } from './primitivePalette/primitivePaletteManager.js';
import { ViewManager } from './manager/viewManager.js';

import { generateRGColorArray } from './palette/paletteGenerator.js';


import { StampPalette } from './primitivePalette/primitivePalette.js';
import { Color } from './color.js';

let guiManager, windowManager, inputManager, toolManager, boardManager, primitivePaletteManager, viewManager;

async function loadModules() {
    const modules = [
        './modules/color.js',
        './modules/blendMode.js',
        './modules/manager/ioManager.js',
        './modules/manager/selectionManager.js',
        './modules/manager/transformManager.js',
        './modules/layer/layer.js',
        './modules/layerBoard/context.js',
        './modules/layerBoard/layerBoard.js',
        './modules/tool/tool.js',
        './modules/tool/selectionTool.js',
        './modules/tool/viewTool.js',
        './modules/tool/toolDragGeometory.js',
        './modules/tool/brushTool.js',
        './modules/tool/decayTool.js',
        './modules/tool/toolFunctions.js',
        './modules/layer/gridLayer.js',
        './modules/layer/layerManager.js',
        './modules/layer/layerFactory.js',
        './modules/palette/paletteLayer.js',
        './modules/palette/paletteLayerBoard.js',
        './modules/palette/paletteManager.js',
        './modules/palette/paletteGenerator.js',
        './modules/text/textLayer.js',
        './modules/text/textLayerBoard.js',
        './modules/text/textManager.js',
        './modules/text/textTool.js',
        './modules/vector/vectorObject.js',
        './modules/vector/vectorFunctions.js',
        './modules/vector/alignmentManager.js',
        './modules/vector/guideManager.js',
        './modules/vector/symbolManager.js',
        './modules/vector/vector2DLayer.js',
        './modules/vector/vector3DLayer.js',
        './modules/vector/vectorScene.js',
        './modules/vector/vectorLayerBoard.js',
        './modules/vector/vectorRenderer.js',
        './modules/vector/vectorManager.js',
        './modules/vector/vectorTool.js',
        './modules/threeD/threeDLayer.js',
        './modules/threeD/threeDLayerBoard.js',
        './modules/threeD/threeDManager.js',
        './modules/layerBoard/layerBoardHandler.js',
        './modules/layerBoard/layerBoardFactory.js',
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
    toolManager = ToolManager.getInstance();
    boardManager = BoardManager.getInstance();
    primitivePaletteManager = PrimitivePaletteManager.getInstance();
    viewManager = ViewManager.getInstance();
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