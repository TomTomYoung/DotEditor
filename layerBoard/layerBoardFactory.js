class LayerBoardFactory {
    constructor(layerBoardManager) {
        this.layerBoardManager = layerBoardManager;
    }

    // Grid
    createGrid(canvasWidth, canvasHeight, rowCount, colCount, name, id) {
        return this.layerBoardManager.createLayerBoard('grid', canvasWidth, canvasHeight, rowCount, colCount, name, id);
    }

    createGridWithWindow(x, y, canvasWidth, canvasHeight, rowCount, colCount, name, id) {
        const { layerBoard: gridBoard, window } = this.layerBoardManager.createLayerBoardWithWindow(
            'grid', name, x, y, canvasWidth, canvasHeight, rowCount, colCount, name, id);
        //gridBoard.updateGridOutput();
        GridLayerBoard.updateDOM(gridBoard);
        return { gridBoard, window };
    }

    // Palette
    createPalette(canvasWidth, canvasHeight, rowCount, colCount, name, id) {
        return this.layerBoardManager.createLayerBoard(
            'palette', canvasWidth, canvasHeight, rowCount, colCount, name, id);
    }

    createPaletteWithWindow(x, y, canvasWidth, canvasHeight, rowCount, colCount, name, id) {
        const { layerBoard: paletteBoard, window } = this.layerBoardManager.createLayerBoardWithWindow(
            'palette', name, x, y, canvasWidth, canvasHeight, rowCount, colCount, name, id);
        // パレット特有の初期化処理があればここで行う
        return { paletteBoard, window };
    }

    // Raster
    createRaster(canvasWidth, canvasHeight, name, id) {
        return this.layerBoardManager.createLayerBoard('raster', canvasWidth, canvasHeight, name, id);
    }

    createRasterWithWindow(x, y, canvasWidth, canvasHeight, name, id) {
        const { layerBoard: rasterBoard, window } = this.layerBoardManager.createLayerBoardWithWindow(
            'raster', name, x, y, canvasWidth, canvasHeight, name, id);
        // ラスター特有の初期化処理があればここで行う
        return { rasterBoard, window };
    }

    // Vector
    createVector2D(canvasWidth, canvasHeight, name, id) {
        return this.layerBoardManager.createLayerBoard('vector2D', canvasWidth, canvasHeight, name, id);
    }

    createVector2DWithWindow(x, y, canvasWidth, canvasHeight, name, id) {
        const { layerBoard: vectorBoard, window } = this.layerBoardManager.createLayerBoardWithWindow(
            'vector2d', name, x, y, canvasWidth, canvasHeight, name, id);
        // ベクター特有の初期化処理があればここで行う
        return { vectorBoard, window };
    }
    
    


    // Animation
    createAnimation(canvasWidth, canvasHeight, frameCount, name, id) {
        return this.layerBoardManager.createLayerBoard('animation', canvasWidth, canvasHeight, frameCount, name, id);
    }

    createAnimationWithWindow(x, y, canvasWidth, canvasHeight, frameCount, name, id) {
        const { layerBoard: animationBoard, window } = this.layerBoardManager.createLayerBoardWithWindow(
            'animation', name, x, y, canvasWidth, canvasHeight, frameCount, name, id);
        // アニメーション特有の初期化処理があればここで行う
        return { animationBoard, window };
    }

    // ThreeD
    createThreeD(canvasWidth, canvasHeight, name, id) {
        return this.layerBoardManager.createLayerBoard('3d', canvasWidth, canvasHeight, name, id);
    }

    createThreeDWithWindow(x, y, canvasWidth, canvasHeight, name, id) {
        const { layerBoard: threeDBoard, window } = this.layerBoardManager.createLayerBoardWithWindow(
            '3d', name, x, y, canvasWidth, canvasHeight, name, id);
        // 3D特有の初期化処理があればここで行う
        return { threeDBoard, window };
    }


    //Text
    createText(canvasWidth, canvasHeight, name, id) {
        return this.layerBoardManager.createLayerBoard('text', canvasWidth, canvasHeight, name, id);
    }

    createTextWithWindow(x, y, canvasWidth, canvasHeight, name, id) {
        const { layerBoard: textBoard, window } = this.layerBoardManager.createLayerBoardWithWindow(
            'text', name, x, y, canvasWidth, canvasHeight, name, id);
        // 3D特有の初期化処理があればここで行う
        return { textBoard, window };
    }    
}