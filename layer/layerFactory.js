

class LayerFactory {
    constructor(layerManager) {
        this.layerManager = layerManager;
    }

    createGridLayer(gridBoard, rowCount, colCount, name = "", parentId = null) {
        const args = {
            rowCount: rowCount,
            colCount: colCount,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(gridBoard, 'grid', args);
    }

    createRasterLayer(layerBoard, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'raster', args);
    }

    createVectorLayer(layerBoard, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'vector', args);
    }

    createPaletteLayer(layerBoard, colors = [], name = "", parentId = null) {
        const args = {
            colors: colors,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'palette', args);
    }

    createThreeDLayer(layerBoard, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'threeD', args);
    }

    createAnimationLayer(layerBoard, fps = 24, name = "", parentId = null) {
        const args = {
            fps: fps,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'animation', args);
    }





    // At methods
    createGridLayerAt(gridBoard, index, rowCount, colCount, name = "", parentId = null) {
        const args = {
            rowCount: rowCount,
            colCount: colCount,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAt(gridBoard, 'grid', index, args);
    }

    createRasterLayerAt(layerBoard, index, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAt(layerBoard, 'raster', index, args);
    }

    createVectorLayerAt(layerBoard, index, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAt(layerBoard, 'vector', index, args);
    }

    createPaletteLayerAt(layerBoard, index, colors = [], name = "", parentId = null) {
        const args = {
            colors: colors,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAt(layerBoard, 'palette', index, args);
    }

    createThreeDLayerAt(layerBoard, index, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAt(layerBoard, 'threeD', index, args);
    }

    createAnimationLayerAt(layerBoard, index, fps = 24, name = "", parentId = null) {
        const args = {
            fps: fps,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAt(layerBoard, 'animation', index, args);
    }

    // AtNext methods
    // AtNext methods
    createGridLayerAtNext(gridBoard, currentLayerId, rowCount, colCount, name = "", parentId = null) {
        const args = {
            rowCount: rowCount,
            colCount: colCount,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAtNext(gridBoard, 'grid', currentLayerId, args);
    }

    createRasterLayerAtNext(layerBoard, currentLayerId, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAtNext(layerBoard, 'raster', currentLayerId, args);
    }

    createVectorLayerAtNext(layerBoard, currentLayerId, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAtNext(layerBoard, 'vector', currentLayerId, args);
    }

    createPaletteLayerAtNext(layerBoard, currentLayerId, colors = [], name = "", parentId = null) {
        const args = {
            colors: colors,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAtNext(layerBoard, 'palette', currentLayerId, args);
    }

    createThreeDLayerAtNext(layerBoard, currentLayerId, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAtNext(layerBoard, 'threeD', currentLayerId, args);
    }

    createAnimationLayerAtNext(layerBoard, currentLayerId, fps = 24, name = "", parentId = null) {
        const args = {
            fps: fps,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAtNext(layerBoard, 'animation', currentLayerId, args);
    }



}