class LayerBoardFactory {
    constructor(layerBoardManager) {
        this.layerBoardManager = layerBoardManager;
    }

    // Grid
    createGrid(canvasWidth, canvasHeight, rowCount, colCount, id) {
        return this.layerBoardManager.createLayerBoard('grid', canvasWidth, canvasHeight, rowCount, colCount, id);
    }

    createGridWithWindow(x, y, canvasWidth, canvasHeight, rowCount, colCount, id) {
        const { layerBoard: gridBoard, window } = this.layerBoardManager.createLayerBoardWithWindow('grid', x, y, canvasWidth, canvasHeight, rowCount, colCount, id);
        //gridBoard.updateGridOutput();
        GridLayerBoard.updateDOM(gridBoard);
        return { gridBoard, window };
    }

    // Palette
    createPalette(canvasWidth, canvasHeight, rowCount, colCount, id) {
        return this.layerBoardManager.createLayerBoard('palette', canvasWidth, canvasHeight, rowCount, colCount, id);
    }

    createPaletteWithWindow(x, y, canvasWidth, canvasHeight, rowCount, colCount, id) {
        const { layerBoard: paletteBoard, window } = this.layerBoardManager.createLayerBoardWithWindow('palette', x, y, canvasWidth, canvasHeight, rowCount, colCount, id);
        // パレット特有の初期化処理があればここで行う
        return { paletteBoard, window };
    }

    // Raster
    createRaster(canvasWidth, canvasHeight, id) {
        return this.layerBoardManager.createLayerBoard('raster', canvasWidth, canvasHeight, id);
    }

    createRasterWithWindow(x, y, canvasWidth, canvasHeight, id) {
        const { layerBoard: rasterBoard, window } = this.layerBoardManager.createLayerBoardWithWindow('raster', x, y, canvasWidth, canvasHeight, id);
        // ラスター特有の初期化処理があればここで行う
        return { rasterBoard, window };
    }

    // Vector
    createVector2D(canvasWidth, canvasHeight, id) {
        return this.layerBoardManager.createLayerBoard('vector2D', canvasWidth, canvasHeight, id);
    }

    createVector2DWithWindow(x, y, canvasWidth, canvasHeight, id) {
        const { layerBoard: vectorBoard, window } = this.layerBoardManager.createLayerBoardWithWindow('vector2d', x, y, canvasWidth, canvasHeight, id);
        // ベクター特有の初期化処理があればここで行う
        return { vectorBoard, window };
    }
    
    


    // Animation
    createAnimation(canvasWidth, canvasHeight, frameCount, id) {
        return this.layerBoardManager.createLayerBoard('animation', canvasWidth, canvasHeight, frameCount, id);
    }

    createAnimationWithWindow(x, y, canvasWidth, canvasHeight, frameCount, id) {
        const { layerBoard: animationBoard, window } = this.layerBoardManager.createLayerBoardWithWindow('animation', x, y, canvasWidth, canvasHeight, frameCount, id);
        // アニメーション特有の初期化処理があればここで行う
        return { animationBoard, window };
    }

    // ThreeD
    createThreeD(canvasWidth, canvasHeight, id) {
        return this.layerBoardManager.createLayerBoard('3d', canvasWidth, canvasHeight, id);
    }

    createThreeDWithWindow(x, y, canvasWidth, canvasHeight, id) {
        const { layerBoard: threeDBoard, window } = this.layerBoardManager.createLayerBoardWithWindow('3d', x, y, canvasWidth, canvasHeight, id);
        // 3D特有の初期化処理があればここで行う
        return { threeDBoard, window };
    }


    //Text
    createText(canvasWidth, canvasHeight, id) {
        return this.layerBoardManager.createLayerBoard('text', canvasWidth, canvasHeight, id);
    }

    createTextWithWindow(x, y, canvasWidth, canvasHeight, id) {
        const { layerBoard: textBoard, window } = this.layerBoardManager.createLayerBoardWithWindow('text', x, y, canvasWidth, canvasHeight, id);
        // 3D特有の初期化処理があればここで行う
        return { textBoard, window };
    }    
}