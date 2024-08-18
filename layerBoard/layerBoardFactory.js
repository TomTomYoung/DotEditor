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
        const { layerBoard: palette, window } = this.layerBoardManager.createLayerBoardWithWindow('palette', x, y, canvasWidth, canvasHeight, rowCount, colCount, id);
        // パレット特有の初期化処理があればここで行う
        return { palette, window };
    }

    // Animation
    createAnimation(canvasWidth, canvasHeight, frameCount, id) {
        return this.layerBoardManager.createLayerBoard('animation', canvasWidth, canvasHeight, frameCount, id);
    }

    createAnimationWithWindow(x, y, canvasWidth, canvasHeight, frameCount, id) {
        const { layerBoard: animation, window } = this.layerBoardManager.createLayerBoardWithWindow('animation', x, y, canvasWidth, canvasHeight, frameCount, id);
        // アニメーション特有の初期化処理があればここで行う
        return { animation, window };
    }

    // Raster
    createRaster(canvasWidth, canvasHeight, id) {
        return this.layerBoardManager.createLayerBoard('raster', canvasWidth, canvasHeight, id);
    }

    createRasterWithWindow(x, y, canvasWidth, canvasHeight, id) {
        const { layerBoard: raster, window } = this.layerBoardManager.createLayerBoardWithWindow('raster', x, y, canvasWidth, canvasHeight, id);
        // ラスター特有の初期化処理があればここで行う
        return { raster, window };
    }

    // Vector
    createVector(canvasWidth, canvasHeight, id) {
        return this.layerBoardManager.createLayerBoard('vector', canvasWidth, canvasHeight, id);
    }

    createVectorWithWindow(x, y, canvasWidth, canvasHeight, id) {
        const { layerBoard: vector, window } = this.layerBoardManager.createLayerBoardWithWindow('vector', x, y, canvasWidth, canvasHeight, id);
        // ベクター特有の初期化処理があればここで行う
        return { vector, window };
    }

    // ThreeD
    createThreeD(canvasWidth, canvasHeight, id) {
        return this.layerBoardManager.createLayerBoard('3d', canvasWidth, canvasHeight, id);
    }

    createThreeDWithWindow(x, y, canvasWidth, canvasHeight, id) {
        const { layerBoard: threeD, window } = this.layerBoardManager.createLayerBoardWithWindow('3d', x, y, canvasWidth, canvasHeight, id);
        // 3D特有の初期化処理があればここで行う
        return { threeD, window };
    }
}