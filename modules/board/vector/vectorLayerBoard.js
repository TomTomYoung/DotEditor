import { CanvasLayerBoard } from '../layerBoard/layerBoard.js';
import { VectorScene } from './vectorScene.js';
import { VectorRenderer } from './vectorRenderer.js';


// class VectorLayerBoard extends LayerBoard {
//     constructor(canvasWidth, canvasHeight, id) {
//         super(canvasWidth, canvasHeight, id);
//         this.id = 'vector_' + this.id;
//         this.boardType = 'vector';
//         this.classIdentifier = 'layerBoard';

//         this.shapes = [];
//         //this.layerManager.layerFactory.createVectorCanvasLayer(this, "Vector Layer");

//         this.layerManager.layerFactory.createVector2DCanvasLayer(this, "Background");
//         this.layerManager.updateLayerList(this);
//         this.surfaceLayer = new Vector2DCanvasLayer("Surface Layer", this.width, this.height); 
//     }

//     addShape(shape) {
//         this.shapes.push(shape);
//         this.draw();
//     }

//     removeShape(index) {
//         if (index >= 0 && index < this.shapes.length) {
//             this.shapes.splice(index, 1);
//             this.draw();
//         }
//     }

//     draw() {
//         this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
//         this.shapes.forEach(shape => shape.draw(this.ctx));
//     }
// }






// VectorLayerBoard クラス（LayerBoard の拡張）



export class VectorLayerBoard extends CanvasLayerBoard {
    constructor(canvasWidth, canvasHeight, id) {
        super(canvasWidth, canvasHeight, id);
        this.scene = new VectorScene();
        this.renderer = new VectorRenderer(this.canvas);
        this.historyManager = new VectorHistoryManager(this.scene);
        this.grid = { size: 20, visible: false };
        this.snap = { enabled: false, threshold: 5 };
    }

    draw() {
        super.draw();
        if (this.grid.visible) {
            this.drawGrid();
        }
        this.renderer.render(this.scene);
    }

    drawGrid() {
        const ctx = this.ctx;
        ctx.save();
        ctx.strokeStyle = 'rgba(200, 200, 200, 0.5)';
        ctx.lineWidth = 1;

        for (let x = 0; x < this.width; x += this.grid.size) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, this.height);
            ctx.stroke();
        }

        for (let y = 0; y < this.height; y += this.grid.size) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(this.width, y);
            ctx.stroke();
        }

        ctx.restore();
    }

    addShape(shape) {
        const action = new AddShapeAction(shape);
        this.historyManager.pushAction(action);
        action.execute(this.scene);
        this.draw();
    }

    removeShape(shape) {
        const action = new RemoveShapeAction(shape);
        this.historyManager.pushAction(action);
        action.execute(this.scene);
        this.draw();
    }

    transformShapes(shapes, matrix) {
        const action = new TransformShapesAction(shapes, matrix);
        this.historyManager.pushAction(action);
        action.execute(this.scene);
        this.draw();
    }

    undo() {
        this.historyManager.undo();
        this.draw();
    }

    redo() {
        this.historyManager.redo();
        this.draw();
    }

    toggleGrid() {
        this.grid.visible = !this.grid.visible;
        this.draw();
    }

    toggleSnap() {
        this.snap.enabled = !this.snap.enabled;
    }

    snapToGrid(point) {
        if (!this.snap.enabled) return point;

        const snapX = Math.round(point.x / this.grid.size) * this.grid.size;
        const snapY = Math.round(point.y / this.grid.size) * this.grid.size;

        if (Math.abs(point.x - snapX) < this.snap.threshold && Math.abs(point.y - snapY) < this.snap.threshold) {
            return { x: snapX, y: snapY };
        }

        return point;
    }

    exportSVG() {
        // SVG export implementation
    }

    exportPNG() {
        // PNG export implementation
    }
}


//#region history
// VectorHistoryManager クラスの拡張
class VectorHistoryManager {
    constructor(scene) {
        this.scene = scene;
        this.undoStack = [];
        this.redoStack = [];
    }

    pushAction(action) {
        this.undoStack.push(action);
        this.redoStack = [];
    }

    undo() {
        if (this.undoStack.length > 0) {
            const action = this.undoStack.pop();
            action.undo(this.scene);
            this.redoStack.push(action);
        }
    }

    redo() {
        if (this.redoStack.length > 0) {
            const action = this.redoStack.pop();
            action.execute(this.scene);
            this.undoStack.push(action);
        }
    }
}

// VectorAction クラス（履歴管理用）
class VectorAction {
    constructor(execute, undo) {
        this.execute = execute;
        this.undo = undo;
    }
}

// AddShapeAction クラス
class AddShapeAction extends VectorAction {
    constructor(shape) {
        super(
            (scene) => scene.addShape(shape),
            (scene) => scene.removeShape(shape)
        );
        this.shape = shape;
    }
}

// RemoveShapeAction クラス
class RemoveShapeAction extends VectorAction {
    constructor(shape) {
        super(
            (scene) => scene.removeShape(shape),
            (scene) => scene.addShape(shape)
        );
        this.shape = shape;
    }
}

// TransformShapesAction クラス
class TransformShapesAction extends VectorAction {
    constructor(shapes, matrix) {
        super(
            (scene) => shapes.forEach(shape => shape.applyTransform(matrix)),
            (scene) => shapes.forEach(shape => shape.applyTransform(matrix.inverse()))
        );
        this.shapes = shapes;
        this.matrix = matrix;
    }
}

//#endregion history


