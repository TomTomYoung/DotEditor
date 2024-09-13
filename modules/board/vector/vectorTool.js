import { BaseTool } from '../../tool/tool.js';


//#region tool
// VectorTool クラスの拡張
export class VectorTool extends BaseTool {
    constructor(name) {
        super(name);
        this.scene = null;
    }

    get targetScene(){
        const sceneManager = new SceneManager();
        return sceneManager.getActiveScene();
    }

    // handleMouseDown(e, layerBoard, coordinate) {
    //     if (this.scene) {
    //         this.onMouseDown(e, coordinate);
    //     }
    // }

    // handleMouseMove(e, layerBoard, coordinate) {
    //     if (this.scene) {
    //         this.onMouseMove(e, coordinate);
    //     }
    // }

    // handleMouseUp(e, layerBoard, coordinate) {
    //     if (this.scene) {
    //         this.onMouseUp(e, coordinate);
    //     }
    // }

    // onMouseDown(e, coordinate) {}
    // onMouseMove(e, coordinate) {}
    // onMouseUp(e, coordinate) {}
}

// VectorPenTool クラスの拡張
export class VectorPenTool extends VectorTool {
    constructor() {
        super('vectorPen');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];            
        this.currentPath = null;
        this.isDrawing = false;

        this.addFunction('handleMouseDown', this.handleMouseDown.bind(this), 'pen start');
        this.addFunction('handleMouseMove', this.handleMouseMove.bind(this), 'pen draw');
        this.addFunction('handleMouseUp', this.handleMouseUp.bind(this), 'pen end');        
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
        this.setActionMethod('LeftDown', 'handleMouseDown');
        this.setActionMethod('LeftDrag', 'handleMouseMove');
        this.setActionMethod('LeftUp', 'handleMouseUp');
        
    }       

    handleMouseDown(e, coordinate) {

        console.log('VectorPenTool : handleMouseDown');
        
        if (!this.isDrawing) {
            this.isDrawing = true;
            this.currentPath = new SVGPath();
            this.currentPath.moveTo(coordinate.x, coordinate.y);
        } else {
            this.currentPath.lineTo(coordinate.x, coordinate.y);
        }
    }

    handleMouseMove(e, coordinate) {
        if (this.isDrawing) {
            // Preview the line
            // Implementation depends on how you want to show the preview
        }
    }

    handleMouseUp(e, coordinate) {
        if (this.isDrawing) {
            this.currentPath.lineTo(coordinate.x, coordinate.y);
            if (e.shiftKey) {
                this.currentPath.closePath();
            }
            const newShape = new VectorShape(this.currentPath, { stroke: 'black', fill: 'none' });
            this.scene.addObject(newShape);
            this.isDrawing = false;
            this.currentPath = null;
        }
    }
}

// VectorSelectTool クラスの拡張
export class VectorSelectTool extends VectorTool {
    constructor() {
        super('vectorSelect');
        this.dragStart = null;
        this.selectedShapes = new Set();
    }

    onMouseDown(e, coordinate) {
        this.dragStart = coordinate;
        const clickedShape = this.scene.getShapeAt(coordinate.x, coordinate.y);
        if (clickedShape) {
            if (!e.shiftKey) {
                this.scene.clearSelection();
            }
            this.scene.selectShape(clickedShape);
            this.selectedShapes.add(clickedShape);
        } else {
            this.scene.clearSelection();
            this.selectedShapes.clear();
        }
    }

    onMouseMove(e, coordinate) {
        if (this.dragStart) {
            const dx = coordinate.x - this.dragStart.x;
            const dy = coordinate.y - this.dragStart.y;
            this.selectedShapes.forEach(shape => {
                const matrix = new DOMMatrix().translate(dx, dy);
                shape.applyTransform(matrix);
            });
            this.dragStart = coordinate;
        }
    }

    onMouseUp(e, coordinate) {
        this.dragStart = null;
    }
}

// VectorRectangleTool クラス
export class VectorRectangleTool extends VectorTool {
    constructor() {
        super('vectorRectangle');
        this.startPoint = null;
    }

    onMouseDown(e, coordinate) {
        this.startPoint = coordinate;
    }

    onMouseMove(e, coordinate) {
        if (this.startPoint) {
            // Preview rectangle
            // Implementation depends on how you want to show the preview
        }
    }

    onMouseUp(e, coordinate) {
        if (this.startPoint) {
            const path = new VectorPath();
            path.moveTo(this.startPoint.x, this.startPoint.y);
            path.lineTo(coordinate.x, this.startPoint.y);
            path.lineTo(coordinate.x, coordinate.y);
            path.lineTo(this.startPoint.x, coordinate.y);
            path.closePath();
            const shape = new VectorShape(path, { stroke: 'black', fill: 'none' });
            this.scene.addShape(shape);
            this.startPoint = null;
        }
    }
}

// VectorEllipseTool クラス
export class VectorEllipseTool extends VectorTool {
    constructor() {
        super('vectorEllipse');
        this.startPoint = null;
    }

    onMouseDown(e, coordinate) {
        this.startPoint = coordinate;
    }

    onMouseMove(e, coordinate) {
        if (this.startPoint) {
            // Preview ellipse
            // Implementation depends on how you want to show the preview
        }
    }

    onMouseUp(e, coordinate) {
        if (this.startPoint) {
            const rx = Math.abs(coordinate.x - this.startPoint.x) / 2;
            const ry = Math.abs(coordinate.y - this.startPoint.y) / 2;
            const cx = (this.startPoint.x + coordinate.x) / 2;
            const cy = (this.startPoint.y + coordinate.y) / 2;

            const path = new VectorPath();
            path.moveTo(cx + rx, cy);
            path.arcTo(rx, ry, 0, 1, 1, cx - rx, cy);
            path.arcTo(rx, ry, 0, 1, 1, cx + rx, cy);
            path.closePath();

            const shape = new VectorShape(path, { stroke: 'black', fill: 'none' });
            this.scene.addShape(shape);
            this.startPoint = null;
        }
    }
}

// VectorTextTool クラス
export class VectorTextTool extends VectorTool {
    constructor() {
        super('vectorText');
    }

    onMouseDown(e, coordinate) {
        const text = prompt("Enter text:");
        if (text) {
            const path = new VectorPath();
            path.moveTo(coordinate.x, coordinate.y);
            const shape = new VectorShape(path, { 
                stroke: 'none', 
                fill: 'black',
                text: text,
                fontSize: 16,
                fontFamily: 'Arial'
            });
            this.scene.addShape(shape);
        }
    }
}

//#endregion tool
