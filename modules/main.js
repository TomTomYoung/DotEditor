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
import { IOManager, updateInputControlsDisplay } from './manager/ioManager.js';

import { generateRGColorArray } from './board/grid/palette/paletteGenerator.js';

//import { CanvasLayerBoard } from './board/layerBoard/context.js';

import { StampPalette } from './primitivePalette/primitivePalette.js';
import { Color } from './color.js';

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


        './modules/board/grid/gridDrawMethod.js',
        './modules/board/grid/gridLayerBoard.js',
        './modules/board/grid/gridMixin.js',

        './modules/board/grid/image/imageGridLayer.js',
        './modules/board/grid/image/imageGridLayerBoard.js',
        './modules/board/grid/object/objectGridLayer.js',
        './modules/board/grid/object/objectGridLayerBoard.js',

        './modules/board/grid/palette/palette.js',    
        './modules/board/grid/palette/paletteGenerator.js',    
        './modules/board/grid/palette/paletteLayer.js',
        './modules/board/grid/palette/paletteLayerBoard.js',
        './modules/board/grid/palette/paletteManager.js',
               
        './modules/board/grid/pixel/pixelLayer.js',
        './modules/board/grid/pixel/pixelLayerBoard.js',
        './modules/board/grid/stamp/stampLayer.js',
        './modules/board/grid/stamp/stampLayerBoard.js',



        './modules/board/layer/layer.js',
        './modules/board/layer/layerManager.js',
        './modules/board/layer/layerFactory.js',        

        './modules/board/layerBoard/board.js',
        './modules/board/layerBoard/boardManager.js',
        './modules/board/layerBoard/context.js',
        './modules/board/layerBoard/layerBoard.js',
        './modules/board/layerBoard/layerBoardFactory.js',
        './modules/board/layerBoard/layerBoardHandler.js',
        

        './modules/board/raster/rasterLayer.js',
        './modules/board/raster/rasterLayerBoard.js',

        './modules/board/sceneBoard/scene.js',
        './modules/board/sceneBoard/sceneManager.js',
        './modules/board/sceneBoard/threeSceneManager.js',

        './modules/board/text/textLayer.js',
        './modules/board/text/textLayerBoard.js',
        './modules/board/text/textManager.js',
        './modules/board/text/textTool.js',


        './modules/board/threeD/threeDLayer.js',
        './modules/board/threeD/threeDLayerBoard.js',
        './modules/board/threeD/threeDManager.js',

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


        './modules/gui/guiManager.js',
        './modules/gui/window.js',
        './modules/gui/windowManager.js',
        './modules/gui/zIndexManager.js',
        
        

        './modules/primitivePalette/primitivePalette.js',
        './modules/primitivePalette/primitivePaletteManager.js',

        './modules/process/convolution.js',
        './modules/process/kmean.js',
        './modules/process/process.js',        
        './modules/process/shift.js',
          


        './modules/tool/tool.js',
        './modules/tool/brushTool.js',
        './modules/tool/decayTool.js',
        './modules/tool/domTool.js',
        './modules/tool/gridTool.js',        
        './modules/tool/rasterTool.js',        
        './modules/tool/selectionTool.js',
        './modules/tool/textureTool.js',        

        './modules/tool/toolDragGeometory.js',
        './modules/tool/toolFunctions.js',
        './modules/tool/viewTool.js',

        './modules/handler.js',
        
        './modules/tetris.js'
    ];

    await Promise.all(modules.map(module => {
        return loadScript(module);
    }));
}



function initializePrimitivePalette() {
    const primitivePaletteManager = PrimitivePaletteManager.getInstance();
    const initialPaletteId = primitivePaletteManager.addPalette(32, 32, 200, 200, "Initial Palette", generateRGColorArray(32, 32));
    primitivePaletteManager.setCurrentPalette(initialPaletteId);
    primitivePaletteManager.updatePaletteDisplay();
}

export async function init() {
    await loadModules();
    
    GUIManager.getInstance().createInitialBoards();
    GUIManager.getInstance().initializeDOMGUI();
    GUIManager.updateDOM();
    
    initializePrimitivePalette();
    initHandler();

    // Opening a new tab preserves the original board and its undo history.
    const send = document.getElementById('sendAnimation');
    send.disabled = false;
    send.onclick = () => {
        try {
            const board = BoardManager.getInstance().currentBoard;
            const io = IOManager.getInstance();
            const png = board.boardType === 'pixel'
                ? io.exportBoardAsGridPixel(board)
                : io.exportBoardAsImage(board);
            sessionStorage.setItem('dot.motion.import', png);
            const tab = window.open('./animation.html#board', '_blank');
            if (!tab) throw Error('新しいタブの表示を許可してください。');
            tab.opener = null;
            sessionStorage.removeItem('dot.motion.import');
        } catch (e) {
            alert('絵を送れませんでした。PNGで保存してから「アニメーション」で開いてください。' + e.message);
        }
    };
    
    updateInputControlsDisplay();

    ToolManager.getInstance().updateToolButtonStates();

    // const toolManager = ToolManager.getInstance();    
    // toolManager.updateToolButtonStates();

    const stampPalette = new StampPalette(4, 4, 50, 50);
    stampPalette.appendTo(document.getElementById('primitivePaletteContainer'));

    const exampleStamp = [
        [new Color(255, 0, 0), new Color(0, 255, 0), new Color(0, 0, 255)],
        [new Color(255, 255, 0), new Color(255, 0, 255), new Color(0, 255, 255)],
        [new Color(128, 128, 128), new Color(255, 255, 255), new Color(0, 0, 0)]
    ];
    stampPalette.setStamp(0, exampleStamp);

    
}