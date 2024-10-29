import { LayerManager } from './layerManager.js';

export class LayerFactory {
    constructor(layerManager) {
        this.layerManager = layerManager;
    }


    //newLayerはlayerを作るだけだが、
    //layerManager.createLayerはlayerManager中の順序構造なども作成する

    createPixelDataLayer(layerBoard, rowCount, colCount, name = "", parentId = null) {
        const args = {
            rowCount: rowCount,
            colCount: colCount,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'pixel_data', args);
    }

    createPixelCanvasLayer(layerBoard, rowCount, colCount, name = "", parentId = null) {
        const args = {
            rowCount: rowCount,
            colCount: colCount,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'pixel_canvas', args);
    }    

    createRasterCanvasLayer(layerBoard, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'raster_canvas', args);
    }

    createVector2DDataLayer(layerBoard, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'vector2d_data', args);
    }

    createVector2DCanvasLayer(layerBoard, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'vector2d_canvas', args);
    }

    createPaletteDataLayer(layerBoard, colorCount, name = "", parentId = null) {
        const args = {
            colorCount: colorCount,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'palette_data', args);
    }

    createPaletteCanvasLayer(layerBoard, colorCount, name = "", parentId = null) {
        const args = {
            colorCount: colorCount,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'palette_canvas', args);
    }

    createPaletteHoldDataLayer(layerBoard, colorCount, name = "", parentId = null) {
        const args = {
            colorCount: colorCount,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'palettehold_data', args);
    }

    createPaletteHoldCanvasLayer(layerBoard, colorCount, name = "", parentId = null) {
        const args = {
            colorCount: colorCount,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'palettehold_canvas', args);
    }    

    createThreeDataDLayer(layerBoard, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'threeD_data', args);
    }

    createThreeDCanvasLayer(layerBoard, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'threeD_canvas', args);
    }

    createAnimationDataLayer(layerBoard, fps = 24, name = "", parentId = null) {
        const args = {
            fps: fps,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'animation_data', args);
    }

    createAnimationCanvasLayer(layerBoard, fps = 24, name = "", parentId = null) {
        const args = {
            fps: fps,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'animation_canvas', args);
    }

    createTextDataLayer(layerBoard, name = "", parentId = null) {
        const args = {            
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'text_data', args);
    }

    createTextCanvasLayer(layerBoard, name = "", parentId = null) {
        const args = {        
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayer(layerBoard, 'text_canvas', args);
    }



    
    // At methods
    createPixelLayerAt(layerBoard, index, rowCount, colCount, name = "", parentId = null) {
        const args = {
            rowCount: rowCount,
            colCount: colCount,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAt(layerBoard, 'pixel', index, args);
    }

    createRasterLayerAt(layerBoard, index, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAt(layerBoard, 'raster', index, args);
    }

    createVector2DLayerAt(layerBoard, index, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAt(layerBoard, 'vector2d', index, args);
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
    createPixelLayerAtNext(layerBoard, currentLayerId, rowCount, colCount, name = "", parentId = null) {
        const args = {
            rowCount: rowCount,
            colCount: colCount,
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAtNext(layerBoard, 'pixel', currentLayerId, args);
    }

    createRasterLayerAtNext(layerBoard, currentLayerId, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAtNext(layerBoard, 'raster', currentLayerId, args);
    }

    createVector2DLayerAtNext(layerBoard, currentLayerId, name = "", parentId = null) {
        const args = {
            name: name,
            parentId: parentId
        };
        return this.layerManager.createLayerAtNext(layerBoard, 'vector2d', currentLayerId, args);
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