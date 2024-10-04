// import { BoardManager } from './boardManager.js';
// import { CanvasLayerBoard } from '../layerBoard/context.js';
import { PixelLayerBoard } from '../grid/pixel/pixelLayerBoard.js';


export class LayerBoardFactory {
    constructor(boardManager) {
        this.boardManager = boardManager;
    }

    // Grid
    createGrid(canvasWidth, canvasHeight, rowCount, colCount, name, id) {
        return this.boardManager.createBoard('pixel', canvasWidth, canvasHeight, rowCount, colCount, name, id);
    }

    //createBoardWithWindow({boardType, title, x, y}, ...boardArgs)
    createGridWithWindow({x, y, canvasWidth, canvasHeight, rowCount, colCount, name, id, groupName}) {
        const { layerBoard: gridBoard, window } = this.boardManager.createBoardWithWindow(
            {boardType:'pixel', title:name, groupName:groupName, x:x, y:y}, canvasWidth, canvasHeight, rowCount, colCount, name, id);
        //gridBoard.updateGridOutput();
        gridBoard.updateDOM();
        return { gridBoard, window };
    }

    // Palette
    createPalette(canvasWidth, canvasHeight, colorCount, name, id) {
        return this.boardManager.createBoard(
            'palette', canvasWidth, canvasHeight, colorCount, name, id);
    }

    createPaletteWithWindow({x, y, canvasWidth, canvasHeight, colorCount, name, id, groupName}) {
        const { layerBoard: paletteBoard, window } = this.boardManager.createBoardWithWindow(
            {boardType:'palette', title:name, groupName:groupName, x:x, y:y}, canvasWidth, canvasHeight, colorCount, name, id);
        // パレット特有の初期化処理があればここで行う
        return { paletteBoard, window };
    }

    // Raster
    createRaster(canvasWidth, canvasHeight, name, id) {
        return this.boardManager.createBoard('raster', canvasWidth, canvasHeight, name, id);
    }

    createRasterWithWindow({x, y, canvasWidth, canvasHeight, name, id, groupName}) {
        const { layerBoard: rasterBoard, window } = this.boardManager.createBoardWithWindow(
            {boardType:'raster', title:name, groupName:groupName, x:x, y:y}, canvasWidth, canvasHeight, name, id);
        // ラスター特有の初期化処理があればここで行う
        return { rasterBoard, window };
    }

    // Vector
    createVector2D(canvasWidth, canvasHeight, name, id) {
        return this.boardManager.createBoard('vector2D', canvasWidth, canvasHeight, name, id);
    }

    createVector2DWithWindow({x, y, canvasWidth, canvasHeight, name, id, groupName}) {
        const { layerBoard: vectorBoard, window } = this.boardManager.createBoardWithWindow(
            {boardType:'vector2d', title:name, groupName:groupName, x:x, y:y}, canvasWidth, canvasHeight, name, id);
        // ベクター特有の初期化処理があればここで行う
        return { vectorBoard, window };
    }
    
    


    // Animation
    createAnimation(canvasWidth, canvasHeight, frameCount, name, id) {
        return this.boardManager.createBoard('animation', canvasWidth, canvasHeight, frameCount, name, id);
    }

    createAnimationWithWindow({x, y, canvasWidth, canvasHeight, frameCount, name, id, groupName}) {
        const { layerBoard: animationBoard, window } = this.boardManager.createBoardWithWindow(
            {boardType:'animation', title:name, groupName:groupName, x:x, y:y}, canvasWidth, canvasHeight, frameCount, name, id);
        // アニメーション特有の初期化処理があればここで行う
        return { animationBoard, window };
    }

    // ThreeD
    createThreeD(canvasWidth, canvasHeight, name, id) {
        return this.boardManager.createBoard('3d', canvasWidth, canvasHeight, name, id);
    }

    createThreeDWithWindow({x, y, canvasWidth, canvasHeight, name, id, groupName}) {
        const { layerBoard: threeDBoard, window } = this.boardManager.createBoardWithWindow(
            {boardType:'3d', title:name, groupName:groupName, x:x, y:y}, canvasWidth, canvasHeight, name, id);
        // 3D特有の初期化処理があればここで行う
        return { threeDBoard, window };
    }


    //Text
    createText(canvasWidth, canvasHeight, name, id) {
        return this.boardManager.createBoard('text', canvasWidth, canvasHeight, name, id);
    }

    createTextWithWindow({x, y, canvasWidth, canvasHeight, name, id, groupName}) {
        const { layerBoard: textBoard, window } = this.boardManager.createBoardWithWindow(
            {boardType:'text', title:name, groupName:groupName, x:x, y:y}, canvasWidth, canvasHeight, name, id);
        // 3D特有の初期化処理があればここで行う
        return { textBoard, window };
    }    
}