import { VectorGroup } from './vectorObject.js';

// VectorScene クラスの拡張
export class VectorScene {
    constructor() {
        this.shapes = [];
        this.selectedShapes = new Set();
        this.activeLayer = new VectorGroup();
        this.layers = [this.activeLayer];
    }

    addShape(shape) {
        this.activeLayer.addShape(shape);
    }

    removeShape(shape) {
        this.activeLayer.removeShape(shape);
        this.selectedShapes.delete(shape);
    }

    selectShape(shape) {
        this.selectedShapes.add(shape);
    }

    deselectShape(shape) {
        this.selectedShapes.delete(shape);
    }

    clearSelection() {
        this.selectedShapes.clear();
    }

    getShapeAt(x, y) {
        for (let i = this.layers.length - 1; i >= 0; i--) {
            const layer = this.layers[i];
            for (let j = layer.shapes.length - 1; j >= 0; j--) {
                const shape = layer.shapes[j];
                if (this.isPointInShape(x, y, shape)) {
                    return shape;
                }
            }
        }
        return null;
    }

    isPointInShape(x, y, shape) {
        const bounds = shape.getBounds();
        return x >= bounds.x && x <= bounds.x + bounds.width &&
               y >= bounds.y && y <= bounds.y + bounds.height;
    }

    addLayer() {
        const newLayer = new VectorGroup();
        this.layers.push(newLayer);
        this.activeLayer = newLayer;
    }

    removeLayer(layer) {
        const index = this.layers.indexOf(layer);
        if (index !== -1) {
            this.layers.splice(index, 1);
            if (this.activeLayer === layer) {
                this.activeLayer = this.layers[this.layers.length - 1];
            }
        }
    }

    setActiveLayer(layer) {
        if (this.layers.includes(layer)) {
            this.activeLayer = layer;
        }
    }
}