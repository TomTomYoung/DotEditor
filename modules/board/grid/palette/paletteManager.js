
import { BoardManager } from '../../layerBoard/boardManager.js';

export class PaletteManager {
    constructor() {
        if (PaletteManager.instance) {
            return PaletteManager.instance;
        }
        PaletteManager.instance = this;
        this.paletteObjects = new Map();
        this.layerAssignments = new Map();
    }

    static getInstance() {
        if (!PaletteManager.instance) {
            PaletteManager.instance = new PaletteManager();
        }
        return PaletteManager.instance;
    }

    createPaletteObject(colors, rows, cols) {
        const id = this.generateUniqueId();
        const paletteObject = new PaletteObject(id, colors, rows, cols);
        this.paletteObjects.set(id, paletteObject);
        return id;
    }

    getPaletteObject(id) {
        return this.paletteObjects.get(id);
    }

    updatePaletteObject(id, colors) {
        const paletteObject = this.getPaletteObject(id);
        if (paletteObject) {
            paletteObject.colors = colors;
        }
    }

    deletePaletteObject(id) {
        this.paletteObjects.delete(id);
        this.layerAssignments.delete(id);
    }

    assignToLayer(paletteObjectId, layerId) {
        this.layerAssignments.set(paletteObjectId, layerId);
    }

    getPaletteObjectForLayer(layerId) {
        const paletteObjectId = Array.from(this.layerAssignments.entries())
            .find(([id, assignedLayerId]) => assignedLayerId === layerId)?.[0];
        return this.getPaletteObject(paletteObjectId);
    }

    generateUniqueId() {
        return 'palette_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
}



export function paletteControlsParseDOMInputs() {
    const config = {};

    //画像適用対象（Layer,(Primitive Palette））/ (current, new)
    config.targetOption = document.getElementById('paletteControlsApplyTargetSelect').value.toLowerCase();

    if(config.targetOption.includes('palette')){
        config.isPrimitive = true;
    };

    [config.target, config.mode] = config.targetOption.split('_');    

    const boardSelectorElement = document.getElementById('paletteControlsBoardSelector');
    // セレクタが表示されている場合にのみ処理を実行
    if (boardSelectorElement && boardSelectorElement.style.display !== 'none') {
        config.boardSelectorValue = boardSelectorElement.value;
        if (config.boardSelectorValue === 'current_board') {
            const currentBoard = BoardManager.getInstance().getCurrentBoard();
            config.boardSelectorValue = currentBoard.id;
        }
    }

    // const winmanager = WindowManager.getInstance();
    // const currentWindow = winmanager.currentWindow;
    // console.log(winmanager);
    // console.log(currentWindow);
    // console.log('win.id', currentWindow.id);
    // console.log(config.boardSelectorValue);    

    //primitivePaletteはボードではない
    //activeWindowはup時にnullになる
    //currentWindowはControlsも含むため、わずかでもControlsに触れたらそっちに切り替わる
    // if(currentWindow.id.includes('primitive')){
    //     console.log('ok2');
    //     config.isPrimitive = true;
    // }

    config.targetBoardID = config.boardSelectorValue;    

    // console.log('config.boardSelectorValue', config.boardSelectorValue);
    // console.log('config.targetBoardID', config.targetBoardID);

    config.rows = parseInt(document.getElementById('paletteNewRows').value);
    config.cols = parseInt(document.getElementById('paletteNewCols').value);
    
    config.width = parseInt(document.getElementById('paletteNewWidth').value);
    config.height = parseInt(document.getElementById('paletteNewHeight').value);
    

    config.center = {row:config.rows / 2, col:config.cols / 2};

    config.mean = parseInt(document.getElementById('gaussianMean').value);
    config.stdDev = parseInt(document.getElementById('gaussianStdDev').value);
    config.applyToR = document.getElementById('applyToR').checked;
    config.applyToG = document.getElementById('applyToG').checked;
    config.applyToB = document.getElementById('applyToB').checked;    
    
    return config;
}