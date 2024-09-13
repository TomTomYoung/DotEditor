






export class LayerBoardUtilities {
    static applyRasterFilter(layerBoard, filterFunction) {
        if (layerBoard instanceof RasterLayerBoard) {
            layerBoard.applyFilter(filterFunction);
        } else {
            console.warn('ApplyFilter is only applicable to RasterLayerBoard');
        }
    }

    static addVectorShape(layerBoard, shape) {
        if (layerBoard instanceof VectorLayerBoard) {
            layerBoard.addShape(shape);
        } else {
            console.warn('AddShape is only applicable to VectorLayerBoard');
        }
    }

    static add3DObject(layerBoard, object) {
        if (layerBoard instanceof ThreeDLayerBoard) {
            layerBoard.addObject(object);
        } else {
            console.warn('AddObject is only applicable to ThreeDLayerBoard');
        }
    }
}
