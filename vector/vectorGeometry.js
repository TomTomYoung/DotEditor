// VectorPath クラスの拡張
class VectorPath {
    constructor() {
        this.segments = [];
        this.closed = false;
    }

    moveTo(x, y) {
        this.segments.push({ type: 'M', x, y });
    }

    lineTo(x, y) {
        this.segments.push({ type: 'L', x, y });
    }

    curveTo(cx1, cy1, cx2, cy2, x, y) {
        this.segments.push({ type: 'C', cx1, cy1, cx2, cy2, x, y });
    }

    quadraticCurveTo(cx, cy, x, y) {
        this.segments.push({ type: 'Q', cx, cy, x, y });
    }

    arcTo(rx, ry, xAxisRotation, largeArcFlag, sweepFlag, x, y) {
        this.segments.push({ type: 'A', rx, ry, xAxisRotation, largeArcFlag, sweepFlag, x, y });
    }

    closePath() {
        this.segments.push({ type: 'Z' });
        this.closed = true;
    }

    clone() {
        const newPath = new VectorPath();
        newPath.segments = JSON.parse(JSON.stringify(this.segments));
        newPath.closed = this.closed;
        return newPath;
    }

    getBounds() {
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        this.segments.forEach(segment => {
            if (segment.x !== undefined) {
                minX = Math.min(minX, segment.x);
                maxX = Math.max(maxX, segment.x);
                minY = Math.min(minY, segment.y);
                maxY = Math.max(maxY, segment.y);
            }
        });
        return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
    }

    transform(matrix) {
        this.segments.forEach(segment => {
            if (segment.x !== undefined) {
                const point = matrix.transformPoint({ x: segment.x, y: segment.y });
                segment.x = point.x;
                segment.y = point.y;
            }
            if (segment.cx1 !== undefined) {
                const control1 = matrix.transformPoint({ x: segment.cx1, y: segment.cy1 });
                segment.cx1 = control1.x;
                segment.cy1 = control1.y;
            }
            if (segment.cx2 !== undefined) {
                const control2 = matrix.transformPoint({ x: segment.cx2, y: segment.cy2 });
                segment.cx2 = control2.x;
                segment.cy2 = control2.y;
            }
        });
    }
}

// VectorShape クラスの拡張
class VectorShape {
    constructor(path, style) {
        this.path = path;
        this.style = style || { 
            stroke: 'black', 
            fill: 'none', 
            strokeWidth: 1,
            opacity: 1,
            lineCap: 'butt',
            lineJoin: 'miter',
            miterLimit: 10,
            dashArray: [],
            dashOffset: 0
        };
        this.transform = new DOMMatrix();
        this.id = Math.random().toString(36).substr(2, 9);
    }

    applyTransform(matrix) {
        this.transform = matrix.multiply(this.transform);
    }

    clone() {
        const newShape = new VectorShape(this.path.clone(), JSON.parse(JSON.stringify(this.style)));
        newShape.transform = this.transform.clone();
        return newShape;
    }

    getBounds() {
        const pathBounds = this.path.getBounds();
        const topLeft = this.transform.transformPoint({ x: pathBounds.x, y: pathBounds.y });
        const bottomRight = this.transform.transformPoint({ x: pathBounds.x + pathBounds.width, y: pathBounds.y + pathBounds.height });
        return {
            x: topLeft.x,
            y: topLeft.y,
            width: bottomRight.x - topLeft.x,
            height: bottomRight.y - topLeft.y
        };
    }
}

// VectorGroup クラス
class VectorGroup {
    constructor(shapes = []) {
        this.shapes = shapes;
        this.transform = new DOMMatrix();
        this.id = Math.random().toString(36).substr(2, 9);
    }

    addShape(shape) {
        this.shapes.push(shape);
    }

    removeShape(shape) {
        const index = this.shapes.indexOf(shape);
        if (index !== -1) {
            this.shapes.splice(index, 1);
        }
    }

    applyTransform(matrix) {
        this.transform = matrix.multiply(this.transform);
    }

    clone() {
        const newGroup = new VectorGroup(this.shapes.map(shape => shape.clone()));
        newGroup.transform = this.transform.clone();
        return newGroup;
    }

    getBounds() {
        if (this.shapes.length === 0) return { x: 0, y: 0, width: 0, height: 0 };

        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        this.shapes.forEach(shape => {
            const bounds = shape.getBounds();
            minX = Math.min(minX, bounds.x);
            minY = Math.min(minY, bounds.y);
            maxX = Math.max(maxX, bounds.x + bounds.width);
            maxY = Math.max(maxY, bounds.y + bounds.height);
        });

        return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
    }
}

// VectorScene クラスの拡張
class VectorScene {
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

// VectorTool クラスの拡張
class VectorTool extends BaseTool {
    constructor(name) {
        super(name);
        this.scene = null;
    }

    setScene(scene) {
        this.scene = scene;
    }

    handleMouseDown(e, layerBoard, coordinate) {
        if (this.scene) {
            this.onMouseDown(e, coordinate);
        }
    }

    handleMouseMove(e, layerBoard, coordinate) {
        if (this.scene) {
            this.onMouseMove(e, coordinate);
        }
    }

    handleMouseUp(e, layerBoard, coordinate) {
        if (this.scene) {
            this.onMouseUp(e, coordinate);
        }
    }

    onMouseDown(e, coordinate) {}
    onMouseMove(e, coordinate) {}
    onMouseUp(e, coordinate) {}
}

// VectorPenTool クラスの拡張
class VectorPenTool extends VectorTool {
    constructor() {
        super('vectorPen');
        this.currentPath = null;
        this.isDrawing = false;
    }

    onMouseDown(e, coordinate) {
        if (!this.isDrawing) {
            this.isDrawing = true;
            this.currentPath = new VectorPath();
            this.currentPath.moveTo(coordinate.x, coordinate.y);
        } else {
            this.currentPath.lineTo(coordinate.x, coordinate.y);
        }
    }

    onMouseMove(e, coordinate) {
        if (this.isDrawing) {
            // Preview the line
            // Implementation depends on how you want to show the preview
        }
    }

    onMouseUp(e, coordinate) {
        if (this.isDrawing) {
            this.currentPath.lineTo(coordinate.x, coordinate.y);
            if (e.shiftKey) {
                this.currentPath.closePath();
            }
            const newShape = new VectorShape(this.currentPath, { stroke: 'black', fill: 'none' });
            this.scene.addShape(newShape);
            this.isDrawing = false;
            this.currentPath = null;
        }
    }
}

// VectorSelectTool クラスの拡張
class VectorSelectTool extends VectorTool {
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
class VectorRectangleTool extends VectorTool {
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
class VectorEllipseTool extends VectorTool {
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
class VectorTextTool extends VectorTool {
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

// VectorRenderer クラスの拡張
class VectorRenderer {
    constructor(canvas) {
        this.ctx = canvas.getContext('2d');
    }

    render(scene) {
        this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
        scene.layers.forEach(layer => {
            this.renderGroup(layer);
        });
        scene.selectedShapes.forEach(shape => this.renderSelectionOutline(shape));
    }

    renderGroup(group) {
        this.ctx.save();
        this.ctx.transform(
            group.transform.a,
            group.transform.b,
            group.transform.c,
            group.transform.d,
            group.transform.e,
            group.transform.f
        );
        group.shapes.forEach(shape => this.renderShape(shape));
        this.ctx.restore();
    }

    renderShape(shape) {
        this.ctx.save();
        this.ctx.transform(
            shape.transform.a,
            shape.transform.b,
            shape.transform.c,
            shape.transform.d,
            shape.transform.e,
            shape.transform.f
        );

        this.ctx.beginPath();
        shape.path.segments.forEach(segment => {
            switch (segment.type) {
                case 'M': this.ctx.moveTo(segment.x, segment.y); break;
                case 'L': this.ctx.lineTo(segment.x, segment.y); break;
                case 'C': this.ctx.bezierCurveTo(segment.cx1, segment.cy1, segment.cx2, segment.cy2, segment.x, segment.y); break;
                case 'Q': this.ctx.quadraticCurveTo(segment.cx, segment.cy, segment.x, segment.y); break;
                case 'A': 
                    const prev = shape.path.segments[shape.path.segments.indexOf(segment) - 1];
                    const [cx, cy] = this.arcToCenterParams(prev.x, prev.y, segment.x, segment.y, segment.rx, segment.ry, segment.xAxisRotation, segment.largeArcFlag, segment.sweepFlag);
                    this.ctx.ellipse(cx, cy, segment.rx, segment.ry, segment.xAxisRotation, 0, 2 * Math.PI);
                    break;
                case 'Z': this.ctx.closePath(); break;
            }
        });

        if (shape.style.fill && shape.style.fill !== 'none') {
            this.ctx.fillStyle = shape.style.fill;
            this.ctx.fill();
        }
        if (shape.style.stroke && shape.style.stroke !== 'none') {
            this.ctx.strokeStyle = shape.style.stroke;
            this.ctx.lineWidth = shape.style.strokeWidth;
            this.ctx.lineCap = shape.style.lineCap;
            this.ctx.lineJoin = shape.style.lineJoin;
            this.ctx.miterLimit = shape.style.miterLimit;
            if (shape.style.dashArray.length > 0) {
                this.ctx.setLineDash(shape.style.dashArray);
                this.ctx.lineDashOffset = shape.style.dashOffset;
            }
            this.ctx.stroke();
        }

        if (shape.style.text) {
            this.ctx.font = `${shape.style.fontSize}px ${shape.style.fontFamily}`;
            this.ctx.fillStyle = shape.style.fill;
            this.ctx.fillText(shape.style.text, shape.path.segments[0].x, shape.path.segments[0].y);
        }

        this.ctx.restore();
    }

    renderSelectionOutline(shape) {
        const bounds = shape.getBounds();
        this.ctx.save();
        this.ctx.strokeStyle = 'blue';
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 5]);
        this.ctx.strokeRect(bounds.x, bounds.y, bounds.width, bounds.height);
        this.ctx.restore();
    }

    arcToCenterParams(x1, y1, x2, y2, rx, ry, angle, largeArcFlag, sweepFlag) {
        // Implementation of conversion from endpoint to center parameterization
        // This is a complex calculation, so for brevity, I'm leaving it as a placeholder
        // In a real implementation, you'd include the full conversion here
        return [0, 0]; // Placeholder
    }
}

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

// VectorLayerBoard クラス（LayerBoard の拡張）
class VectorLayerBoard extends LayerBoard {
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

// ToolManager への登録
ToolManager.prototype.initVectorTools = function() {
    this.registerTool(new VectorPenTool());
    this.registerTool(new VectorSelectTool());
    this.registerTool(new VectorRectangleTool());
    this.registerTool(new VectorEllipseTool());
    this.registerTool(new VectorTextTool());
};

// 使用例
const toolManager = ToolManager.getInstance();
toolManager.initVectorTools();

const vectorLayerBoard = new VectorLayerBoard(800, 600, 'vectorCanvas');
document.body.appendChild(vectorLayerBoard.canvas);

toolManager.setCurrentTool('vectorPen');

// UI コントロールの追加
const toolButtons = ['vectorPen', 'vectorSelect', 'vectorRectangle', 'vectorEllipse', 'vectorText'].map(toolName => {
    const button = document.createElement('button');
    button.textContent = toolName;
    button.onclick = () => toolManager.setCurrentTool(toolName);
    return button;
});

const undoButton = document.createElement('button');
undoButton.textContent = 'Undo';
undoButton.onclick = () => vectorLayerBoard.undo();

const redoButton = document.createElement('button');
redoButton.textContent = 'Redo';
redoButton.onclick = () => vectorLayerBoard.redo();

const toggleGridButton = document.createElement('button');
toggleGridButton.textContent = 'Toggle Grid';
toggleGridButton.onclick = () => vectorLayerBoard.toggleGrid();

const toggleSnapButton = document.createElement('button');
toggleSnapButton.textContent = 'Toggle Snap';
toggleSnapButton.onclick = () => vectorLayerBoard.toggleSnap();

const exportSVGButton = document.createElement('button');
exportSVGButton.textContent = 'Export SVG';
exportSVGButton.onclick = () => vectorLayerBoard.exportSVG();

const exportPNGButton = document.createElement('button');
exportPNGButton.textContent = 'Export PNG';
exportPNGButton.onclick = () => vectorLayerBoard.exportPNG();

const controls = document.createElement('div');
controls.append(...toolButtons, undoButton, redoButton, toggleGridButton, toggleSnapButton, exportSVGButton, exportPNGButton);
document.body.appendChild(controls);