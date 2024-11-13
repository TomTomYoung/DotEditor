import { LayerBoardFactory } from './layerBoardFactory.js';

import { GUIManager } from '../../gui/guiManager.js';
import { InputManager } from '../../manager/inputManager.js';

import { CanvasLayerBoard } from './layerBoard.js';

import { PixelLayerBoard } from '../grid/pixel/pixelLayerBoard.js';
import { PaletteLayerBoard } from '../grid/palette/paletteLayerBoard.js';
import { AnimationLayerBoard } from '../animation/animationLayerBoard.js';
import { RasterLayerBoard } from '../raster/rasterLayerBoard.js';
import { VectorLayerBoard } from '../vector/vectorLayerBoard.js';
import { ThreeDLayerBoard } from '../threeD/threeDLayerBoard.js';
import { TextLayerBoard } from '../text/textLayerBoard.js';
import { ViewManager } from '../../manager/viewManager.js';
import { LayerManager } from '../layer/layerManager.js';

export class BoardManager {
    constructor() {
        if (BoardManager.instance) {
            return BoardManager.instance;
        }
        BoardManager.instance = this;
        this.boards = new Map();
        this.windows = new Map(); // グリッドIDとウィンドウのマッピングを保持
        this.currentBoardId = null;
    }

    static getInstance() {
        if (!BoardManager.instance) {
            BoardManager.instance = new BoardManager();
        }
        return BoardManager.instance;
    }

    get layerBoardFactory() {
        return new LayerBoardFactory(this);
    }

    createBoard(boardType, ...args) {
        const newBoard = this.makeNewBoard(boardType, ...args);
        if (!newBoard) {
            throw new Error("boardManager.createBoard: layerBoard lost");
        }

        //悩みどころ
        //current設定しない、初回のみする、newするたびにする
        //の選択肢がある。
        this.boards.set(newBoard.id, newBoard);
        if (!this.currentBoardId) {
            this.currentBoardId = newBoard.id;
        }
        return newBoard;
    }

    makeNewBoard(boardType, ...args) {
        switch (boardType) {
            case 'pixel':
                return new PixelLayerBoard(...args);
            case 'palette':
                return new PaletteLayerBoard(...args);
            case 'animation':
                return new AnimationLayerBoard(...args);
            case 'raster':
                return new RasterLayerBoard(...args);
            case 'vector2d':
                return new VectorLayerBoard(...args);
            case '3d':
                return new ThreeDLayerBoard(...args);
            case 'text':
                return new TextLayerBoard(...args);
            default:
                throw new Error('Unknown LayerBoard type');
        }
    }

    createBoardWithWindow({boardType, title, groupName, x, y}, ...boardArgs) {

        const newBoard = this.createBoard(boardType, ...boardArgs);
        if (!newBoard) {
            throw new Error("boardManager.createBoardWithWindow: layerBoard lost");
        }
        if (!newBoard.canvasContainer) {
            throw new Error("boardManager.createBoardWithWindow: layerBoard.canvasContainer lost");
        }
        if (!newBoard.canvas) {
            throw new Error("boardManager.createBoardWithWindow: layerBoard.canvas lost");
        }

        InputManager.getInstance().addTargetElement(
            newBoard, newBoard.canvas.id, newBoard.canvas, boardType);
        newBoard.updateDOM();


        //createWindowForElement({element = '', windowName = '', title = '', x = 0, y = 0, width = 400, height = 400, groupName = ''}={}) {
        const window = GUIManager.getInstance().createWindowForElement({
            element : newBoard.canvasContainer,
            windowName : boardArgs.name,
            title : title,
            groupName : groupName,
            x : x,
            y : y,
            width : newBoard.canvas.width,
            height : newBoard.canvas.height
        });


        //currentの切り替えをしたら以降のイベントを
        //toolのmousedownまで到達させないようにする
        //本来ならdownざまにcurrent切り替わってtoolのmousedownにいってくれればいいが
        //リスナの実行順は保証されていないため、一回たたっきる。

        //inputManagerのほうが先に動くのでcurrentBoardの更新が間に合わずに
        //古いBoardを参照するバグがあった（パレットレイヤーで色更新後、他のpixelボード触るとpixelの座標でパレットの色を更新しちゃうというバグ）
        
        //なのでinputManagerのほうのmouseDownにBoard更新機能をつけた
        //よってここでのハンドラ装着はいらんかもしれない。ただしwindow操作時のcurrentBoard更新は依然として有用。

        const setCurrentBoardHandler = (event) => {
            
            console.log('setCurrentBoardHandler');

            if (newBoard !== this.getCurrentBoard()) {

                // console.log('newBoard !== this.getCurrentBoard');
                // console.log(newBoard);

                event.stopPropagation();  // Stop the event from propagating further
                this.setCurrentBoard(newBoard.id);

                //transformもいるか？
                // LayerManager.getInstance().updateLayerList(newBoard);
                // BoardManager.getInstance().updateCurrentBoardInfo();
                // ViewManager.getInstance().updateViewportInfo(newBoard);
                //console.log(newBoard);
            }
        };
        
        //newBoard.canvas.addEventListener('mousedown', setCurrentBoardHandler);
        window.element.addEventListener('mousedown', setCurrentBoardHandler);

        this.windows.set(newBoard.id, window);
        return { layerBoard: newBoard, window };
    }

    destroyLayerBoardAndWindow(id) {
        const layerBoard = this.getBoard(id);
        const window = this.windows.get(id);

        if (!layerBoard) {
            console.warn(`LayerBoard with id ${id} does not exist.`);
            return false;
        }

        layerBoard.destroy();

        if (window) {
            const guiManager = GUIManager.getInstance();
            guiManager.removeWindow(id);
            this.windows.delete(id);
        }

        this.boards.delete(id);

        if (this.currentBoardId === id) {
            const remainingLayerBoards = Array.from(this.boards.keys());
            if (remainingLayerBoards.length > 0) {
                this.setCurrentBoard(remainingLayerBoards[0]);
            } else {
                this.currentBoardId = null;
            }
        }

        return true;
    }

    getBoard(id) {
        return this.boards.get(id);
    }

    get currentBoard() {
        return this.boards.get(this.currentBoardId);
    }    

    getCurrentBoard() {
        return this.boards.get(this.currentBoardId);
    }

    setCurrentBoard(id) {
        if (!this.boards.has(id)) {
            console.warn(`Board with id ${id} does not exist.`);
            return false;
        }
        this.currentBoardId = id;

        LayerManager.getInstance().updateLayerList(this.currentBoard);
        BoardManager.getInstance().updateCurrentBoardInfo();
        ViewManager.getInstance().updateViewportInfo(this.currentBoard);

        return true;
    }

    getAllLayerBoardIds() {
        return Array.from(this.boards.keys());
    }

    updateAllLayerBoardsOutput() {
        this.boards.forEach(layerBoard => layerBoard.updateDOM());
    }

    drawAllLayerBoards() {
        this.boards.forEach(layerBoard => layerBoard.draw());
    }

    destroyLayerBoardAndWindow(id) {
        const layerBoard = this.getBoard(id);
        const window = this.windows.get(id);

        if (!layerBoard) {
            console.warn(`LayerBoard with id ${id} does not exist.`);
            return false;
        }

        // グリッドの破棄
        layerBoard.destroy();

        // ウィンドウの破棄
        if (window) {
            const guiManager = GUIManager.getInstance();
            guiManager.removeWindow(id);
            this.windows.delete(id);
        }

        // LayerBoradManagerからグリッドを削除
        this.removeLayerBoard(id);

        // 現在のグリッドが削除された場合、別のグリッドを現在のグリッドとして設定
        if (this.currentBoardId === id) {
            const remainingGrids = Array.from(this.boards.keys());
            if (remainingGrids.length > 0) {
                this.setCurrentBoard(remainingGrids[0]);
            } else {
                this.currentBoardId = null;
            }
        }

        console.log(`LayerBoard and Window ${id} have been destroyed and removed from BoardManager.`);
        return true;
    }

    removeLayerBoard(id) {
        if (!this.boards.has(id)) {
            console.warn(`LayerBoard with id ${id} does not exist.`);
            return false;
        }
        this.boards.delete(id);
        if (this.currentBoardId === id) {
            this.currentBoardId = this.boards.size > 0 ? this.boards.keys().next().value : null;
        }
        return true;
    }

    getAllLayerBoardIds() {
        return Array.from(this.boards.keys());
    }

    // resizeLayerBoard(id, newWidth, newHeight, newRowCount, newColCount) {
    //     const layerBoard = this.getLayerBoard(id);
    //     if (!layerBoard) {
    //         console.warn(`LayerBoard with id ${id} does not exist.`);
    //         return false;
    //     }

    //     if(layerBoard instanceof GridLayerBoard){
    //         layerBoard.resize(newWidth, newHeight, newRowCount, newColCount);
    //     } else {
    //         layerBoard.resize(newWidth, newHeight);
    //     }
    //     return true;
    // }

    resizeLayerBoard(id, ...args) {
        const layerBoard = this.getBoard(id);
        if (!layerBoard) {
            console.warn(`LayerBoard with id ${id} does not exist.`);
            return false;
        }

        if (layerBoard instanceof PixelLayerBoard) {
            if (args.length === 4) {
                // 引数が4つの場合 (newWidth, newHeight, newRowCount, newColCount)
                const [newWidth, newHeight, newRowCount, newColCount] = args;
                layerBoard.resize(newWidth, newHeight, newRowCount, newColCount);
            } else if (args.length === 2) {
                // 引数が2つの場合 (newWidth, newHeight)
                const [newWidth, newHeight] = args;
                layerBoard.resize(newWidth, newHeight);
            } else {
                console.warn(`Invalid number of arguments provided.`);
                return false;
            }
        } else {
            if (args.length === 2) {
                const [newWidth, newHeight] = args;
                layerBoard.resize(newWidth, newHeight);
            } else {
                console.warn(`Invalid number of arguments provided for non-PixelLayerBoard.`);
                return false;
            }
        }
        return true;
    }

    clearLayerBoard(id) {
        const layerBoard = this.getBoard(id);
        if (!layerBoard) {
            console.warn(`LayerBoard with id ${id} does not exist.`);
            return false;
        }
        layerBoard.layerManager.clearLayers();
        layerBoard.draw();
        return true;
    }

    //<<これは明確に未完成>>
    copyLayerBoard(sourceId, targetId) {
        const sourceLayerBoard = this.getBoard(sourceId);
        if (!sourceLayerBoard) {
            console.warn(`Source LayerBoard with id ${sourceId} does not exist.`);
            return false;
        }
        const targetLayerBoard = this.layerBoardFactory.createGrid(targetId, sourceLayerBoard.rowCount, sourceLayerBoard.colCount, sourceLayerBoard.width, sourceLayerBoard.height);

        // Copy layers
        sourceLayerBoard.layers.forEach(layer => {
            const newLayer = targetLayerBoard.layerManager.createPixelDataLayer(layer.cells.length, layer.cells[0].length, layer.name);
            newLayer.cells = JSON.parse(JSON.stringify(layer.cells));
            newLayer.blendMode = layer.blendMode;
            newLayer.visible = layer.visible;
            newLayer.opacity = layer.opacity;
        });

        // Copy other properties
        targetLayerBoard.onGridLine = sourceLayerBoard.onGridLine;
        targetLayerBoard.gridLineColor = sourceLayerBoard.gridLineColor;
        targetLayerBoard.gridLineWidth = sourceLayerBoard.gridLineWidth;
        targetLayerBoard.isSquareCell = sourceLayerBoard.isSquareCell;

        targetLayerBoard.draw();
        return true;
    }

    //だめ
    mergeGrids(sourceId, targetId) {
        const sourceGrid = this.getBoard(sourceId);
        const targetGrid = this.getBoard(targetId);
        if (!sourceGrid || !targetGrid) {
            console.warn(`Source or target grid does not exist.`);
            return false;
        }
        if (sourceGrid.rowCount !== targetGrid.rowCount || sourceGrid.colCount !== targetGrid.colCount) {
            console.warn(`Grid dimensions do not match.`);
            return false;
        }

        // Merge layers from source to target
        sourceGrid.layers.forEach(layer => {
            const newLayer = targetGrid.layerManager.createPixelDataLayer(layer.cells.length, layer.cells[0].length, `${layer.name} (from ${sourceId})`);
            newLayer.cells = JSON.parse(JSON.stringify(layer.cells));
            newLayer.blendMode = layer.blendMode;
            newLayer.visible = layer.visible;
            newLayer.opacity = layer.opacity;
        });

        targetGrid.draw();
        return true;
    }

    applyActionToAllGrids(action) {
        this.boards.forEach(grid => action(grid));
    }


    updateCurrentBoardInfo() {
        const boardInfoElement = document.getElementById('currentBoardInfo');
        let html = this.makeCurrentBoardDisplayDOM();        
        boardInfoElement.innerHTML = html;
    }   

    makeCurrentBoardDisplayDOM(){

        const boardId = this.currentBoard.id;
        const boardName = this.currentBoard.name;

        console.log('makeCurrentBoardDisplayDOM', this.currentBoard);

        //const describe = this.currentBoard.describe;

        let html = '';

        // toolInfoのDOM
        html += `
            <strong>Current Tool:</strong> ${boardId}<br>     
            <strong>Current Tool:</strong> ${boardName}<br>             
        `;
    
        // if (this.currentTool instanceof Tools.BaseColorTool) {
        //     const color = this.currentTool.getCurrentColor();
        //     if (color) {
        //         const colorDisplay = `RGB(${color.r}, ${color.g}, ${color.b})${color.a !== undefined ? `, A: ${color.a}` : ''}`;
        //         html += `<strong>Color:</strong> ${colorDisplay}`;
        //         html += `<div id="colorPreview" style="width: 20px; height: 20px; background-color: rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})"></div>`;
        //     }
        // }

        // // toolOption用のDOM
        // html += `
        //     <div id="toolOptionsWrapper" style="border: 1px solid black; padding: 10px; margin-top: 10px;">
        //         <h4 style="margin: 0; padding: 0;">Tool Options</h4>
        //         <div id="toolOptionsContainer"></div>
        //     </div>
        // `;        

        // // ハンドラOption用のDOM
        // const actionTypes = this.currentTool.actionTypes;
        // if (actionTypes) {
        //     html += `<div id="actionOptionsWrapper" style="border: 1px solid black; padding: 10px; margin-top: 10px;">
        //                 <h4 style="margin: 0; padding: 0;">Action Options</h4>`;
        //     actionTypes.forEach(actionType => {
        //         const methodName = this.currentTool.actionMethods[actionType]?.name;
        //         html += `
        //             <div>
        //                 <label for="${actionType}Method">${actionType}:</label>
        //                 <select id="${actionType}Method"></select>
        //                 <div id="${actionType}Options"></div>
        //             </div>
        //         `;
        //     });
        //     html += `</div>`;
        // }

        return html;
    }    


    //Data統合
    static mergeDataLayers(board) {
        if (!(board instanceof CanvasLayerBoard)) {
            throw new Error("Board must be an instance of CanvasLayerBoard");
        }

        const layers = board.layerManager.getLayers(board);
        let mergedData = null;

        for (const layer of layers) {
            if (layer instanceof PixelDataLayer || layer instanceof PaletteDataLayer) {
                if (!layer.visible) continue;

                const layerData = layer.getData();

                if (!mergedData) {
                    // ディープコピーのテクニックらしい。
                    // Initialize mergedData with the first visible layer's data
                    mergedData = JSON.parse(JSON.stringify(layerData));
                } else {
                    // Merge the current layer's data with the accumulated data
                    for (let i = 0; i < layerData.length; i++) {
                        for (let j = 0; j < layerData[i].length; j++) {
                            mergedData[i][j] = applyBlendMode(mergedData[i][j], layerData[i][j], layer.blendMode);
                        }
                    }
                }
            }
        }

        return mergedData;
    }

    //ctx統合からData作成
    //img->Data時はピクセルスキップ
    static mergeCanvasLayers(board) {
        if (!(board instanceof PixelLayerBoard || board instanceof PaletteLayerBoard)) {
            throw new Error("Board must be an instance of PixelLayerBoard or PaletteLayerBoard");
        }

        const layers = board.layerManager.getLayers(board);
        const { rowCount, colCount, width, height } = board;

        // Create a temporary canvas for blending
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = width;
        tempCanvas.height = height;
        const tempCtx = tempCanvas.getContext('2d');

        // Blend all visible canvas layers
        for (const layer of layers) {
            if (layer instanceof CanvasLayer && layer.visible) {
                tempCtx.globalCompositeOperation = layer.blendMode;
                tempCtx.globalAlpha = layer.opacity;
                tempCtx.drawImage(layer.canvas, 0, 0);
            }
        }

        // Create the final data array
        const mergedData = [];
        const imageData = tempCtx.getImageData(0, 0, width, height);

        for (let row = 0; row < rowCount; row++) {
            const rowData = [];
            for (let col = 0; col < colCount; col++) {
                const pixelIndex = (row * Math.floor(height / rowCount) * width + col * Math.floor(width / colCount)) * 4;
                rowData.push(new Color(
                    imageData.data[pixelIndex],
                    imageData.data[pixelIndex + 1],
                    imageData.data[pixelIndex + 2],
                    imageData.data[pixelIndex + 3]
                ));
            }
            mergedData.push(rowData);
        }

        return mergedData;
    }

    //managerは全体のアップデートをする。
    //個々のupdateは個々のboardで
    updateDOM() {
        this.boards.forEach(board => board.updateDOM());

        const inputControlsBoardSelector = document.getElementById('inputControlsBoardSelector')
        BoardManager.updateBoardSelector(inputControlsBoardSelector);
        const paletteControlsBoardSelector = document.getElementById('paletteControlsBoardSelector')
        BoardManager.updateBoardSelector(paletteControlsBoardSelector);    
        const layerControlsBoardSelector = document.getElementById('layerControlsBoardSelector')
        BoardManager.updateBoardSelector(layerControlsBoardSelector);           

        this.updateCurrentBoardInfo();
    }



    static updateBoardSelector(boardSelector) {
        //const boardSelector = document.getElementById('inputControlsBoardSelector')
        boardSelector.innerHTML = '';

        const option = document.createElement('option');
        option.value = 'current_board';
        option.textContent = `Current Board`;
        boardSelector.appendChild(option);

        const boardManager = BoardManager.getInstance();
        const gridIds = boardManager.getAllLayerBoardIds();

        // グリッドの選択肢を生成
        gridIds.forEach(id => {
            const option = document.createElement('option');
            option.value = id;
            option.textContent = `Board ${id}`;
            boardSelector.appendChild(option);
        });
        boardSelector.value = 'current_board';

    }//updateBoardSelector




}