







// メインの描画クラス
class VectorEditor {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.paths = [];
        this.selectedPaths = [];
        this.currentPath = null;
        this.symbolManager = new SymbolManager();
        this.guideManager = new GuideManager();
        this.currentTool = null;
        this.isDrawing = false;
        this.dragStartPoint = null;
        this.lastMousePoint = null;

        this.setupEventListeners();
    }

    setupEventListeners() {
        this.canvas.addEventListener('mousedown', this.handleMouseDown.bind(this));
        this.canvas.addEventListener('mousemove', this.handleMouseMove.bind(this));
        this.canvas.addEventListener('mouseup', this.handleMouseUp.bind(this));
        this.canvas.addEventListener('dblclick', this.handleDoubleClick.bind(this));
    }

    handleMouseDown(event) {
        const point = this.getMousePosition(event);
        this.dragStartPoint = point;
        this.lastMousePoint = point;

        switch (this.currentTool) {
            case 'pen':
                this.startDrawing(point);
                break;
            case 'select':
                this.startSelection(point);
                break;
            case 'move':
                this.startMoving(point);
                break;
        }

        this.draw();
    }

    handleMouseMove(event) {
        const point = this.getMousePosition(event);

        switch (this.currentTool) {
            case 'pen':
                this.continueDrawing(point);
                break;
            case 'select':
                this.updateSelection(point);
                break;
            case 'move':
                this.continueMoving(point);
                break;
        }

        this.lastMousePoint = point;
        this.draw();
    }

    handleMouseUp(event) {
        const point = this.getMousePosition(event);

        switch (this.currentTool) {
            case 'pen':
                this.endDrawing(point);
                break;
            case 'select':
                this.endSelection(point);
                break;
            case 'move':
                this.endMoving(point);
                break;
        }

        this.dragStartPoint = null;
        this.draw();
    }

    handleDoubleClick(event) {
        const point = this.getMousePosition(event);

        if (this.currentTool === 'pen') {
            this.closePath();
        } else if (this.currentTool === 'select') {
            this.editPathAtPoint(point);
        }

        this.draw();
    }

    getMousePosition(event) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top
        };
    }

    startDrawing(point) {
        this.isDrawing = true;
        this.currentPath = new Path();
        this.currentPath.addPoint(point.x, point.y, point.x, point.y, point.x, point.y);
        this.paths.push(this.currentPath);
    }

    continueDrawing(point) {
        if (!this.isDrawing || !this.currentPath) return;
        
        const lastIndex = this.currentPath.segments.length - 1;
        const lastPoint = this.currentPath.segments[lastIndex].point;
        const controlPoint = {
            x: lastPoint.x + (point.x - lastPoint.x) * 0.5,
            y: lastPoint.y + (point.y - lastPoint.y) * 0.5
        };

        this.currentPath.segments[lastIndex].handleOut = controlPoint;
        this.currentPath.addPoint(point.x, point.y, controlPoint.x, controlPoint.y, point.x, point.y);
    }

    endDrawing(point) {
        if (!this.isDrawing || !this.currentPath) return;
        this.isDrawing = false;
        this.currentPath = null;
    }

    closePath() {
        if (this.currentPath && this.currentPath.segments.length > 2) {
            this.currentPath.closed = true;
            this.isDrawing = false;
            this.currentPath = null;
        }
    }

    startSelection(point) {
        this.selectedPaths = this.paths.filter(path => path.isPointInside(point.x, point.y));
    }

    updateSelection(point) {
        // 選択範囲の更新ロジックを実装
    }

    endSelection(point) {
        // 選択の確定
    }

    startMoving(point) {
        this.movingPaths = this.selectedPaths.length > 0 ? this.selectedPaths : this.paths.filter(path => path.isPointInside(point.x, point.y));
    }

    continueMoving(point) {
        if (!this.movingPaths || this.movingPaths.length === 0) return;
        
        const dx = point.x - this.lastMousePoint.x;
        const dy = point.y - this.lastMousePoint.y;

        this.movingPaths.forEach(path => {
            path.translate(dx, dy);
        });

        this.guideManager.snapToGuides(this.movingPaths[0]);  // 最初のパスに対してスナップを適用
    }

    endMoving(point) {
        this.movingPaths = null;
    }

    editPathAtPoint(point) {
        const path = this.paths.find(p => p.isPointInside(point.x, point.y));
        if (!path) return;

        let minDistance = Infinity;
        let closestSegmentIndex = -1;

        path.segments.forEach((segment, index) => {
            const distance = Math.hypot(segment.point.x - point.x, segment.point.y - point.y);
            if (distance < minDistance) {
                minDistance = distance;
                closestSegmentIndex = index;
            }
        });
        if (closestSegmentIndex !== -1) {
            path.addAnchorPoint(closestSegmentIndex, point.x, point.y);
        }
    }

    setTool(toolName) {
        this.currentTool = toolName;
    }

    applyGradient(gradient) {
        this.selectedPaths.forEach(path => {
            const bounds = path.getBoundingBox();
            path.fillColor = gradient.apply(this.ctx, bounds);
        });
    }

    applyPattern(pattern) {
        this.selectedPaths.forEach(path => {
            path.fillColor = pattern.apply(this.ctx);
        });
    }

    applyClippingPath(clippingPath) {
        clippingPath.apply(this.ctx);
        this.draw();
        clippingPath.release(this.ctx);
    }

    applyMask(mask) {
        const bounds = this.getSelectionBounds();
        mask.apply(this.ctx, bounds);
        this.draw();
    }

    applyFilter(filter) {
        const bounds = this.getSelectionBounds();
        filter.apply(this.ctx, bounds);
    }

    alignObjects(alignmentFunction) {
        alignmentFunction(this.selectedPaths);
        this.draw();
    }

    createSymbol(name) {
        if (this.selectedPaths.length === 1) {
            this.symbolManager.createSymbol(name, this.selectedPaths[0]);
        }
    }

    createSymbolInstance(symbolName) {
        const instance = this.symbolManager.createInstance(symbolName);
        if (instance) {
            this.paths.push(instance);
            this.draw();
        }
    }

    addGuide(x, y, orientation) {
        this.guideManager.addGuide(x, y, orientation);
        this.draw();
    }

    getSelectionBounds() {
        if (this.selectedPaths.length === 0) return null;

        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

        this.selectedPaths.forEach(path => {
            const bounds = path.getBoundingBox();
            minX = Math.min(minX, bounds.x);
            minY = Math.min(minY, bounds.y);
            maxX = Math.max(maxX, bounds.x + bounds.width);
            maxY = Math.max(maxY, bounds.y + bounds.height);
        });

        return {
            x: minX,
            y: minY,
            width: maxX - minX,
            height: maxY - minY
        };
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // ガイドラインを描画
        this.guideManager.drawGuides(this.ctx);

        // パスを描画
        this.paths.forEach(path => {
            path.draw(this.ctx);
        });

        // 選択されたパスのハイライト
        this.drawSelection();

        // 現在描画中のパスのプレビュー
        if (this.isDrawing && this.currentPath) {
            this.drawPathPreview();
        }
    }

    drawSelection() {
        this.ctx.save();
        this.ctx.strokeStyle = 'blue';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);

        this.selectedPaths.forEach(path => {
            const bounds = path.getBoundingBox();
            this.ctx.strokeRect(bounds.x, bounds.y, bounds.width, bounds.height);
        });

        this.ctx.restore();
    }

    drawPathPreview() {
        this.ctx.save();
        this.ctx.strokeStyle = 'gray';
        this.ctx.lineWidth = 1;
        this.currentPath.draw(this.ctx);
        this.ctx.restore();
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

// // 使用例
// const toolManager = ToolManager.getInstance();
// toolManager.initVectorTools();

// const vectorLayerBoard = new VectorLayerBoard(800, 600, 'vectorCanvas');
// document.body.appendChild(vectorLayerBoard.canvas);

// toolManager.setCurrentTool('vectorPen');

// // UI コントロールの追加
// const toolButtons = ['vectorPen', 'vectorSelect', 'vectorRectangle', 'vectorEllipse', 'vectorText'].map(toolName => {
//     const button = document.createElement('button');
//     button.textContent = toolName;
//     button.onclick = () => toolManager.setCurrentTool(toolName);
//     return button;
// });

// const undoButton = document.createElement('button');
// undoButton.textContent = 'Undo';
// undoButton.onclick = () => vectorLayerBoard.undo();

// const redoButton = document.createElement('button');
// redoButton.textContent = 'Redo';
// redoButton.onclick = () => vectorLayerBoard.redo();

// const toggleGridButton = document.createElement('button');
// toggleGridButton.textContent = 'Toggle Grid';
// toggleGridButton.onclick = () => vectorLayerBoard.toggleGrid();

// const toggleSnapButton = document.createElement('button');
// toggleSnapButton.textContent = 'Toggle Snap';
// toggleSnapButton.onclick = () => vectorLayerBoard.toggleSnap();

// const exportSVGButton = document.createElement('button');
// exportSVGButton.textContent = 'Export SVG';
// exportSVGButton.onclick = () => vectorLayerBoard.exportSVG();

// const exportPNGButton = document.createElement('button');
// exportPNGButton.textContent = 'Export PNG';
// exportPNGButton.onclick = () => vectorLayerBoard.exportPNG();

// const controls = document.createElement('div');
// controls.append(...toolButtons, undoButton, redoButton, toggleGridButton, toggleSnapButton, exportSVGButton, exportPNGButton);
// document.body.appendChild(controls);




// ベクターパスを表現するクラス


// ブール演算を行うクラス




// アライメントとディストリビューションを管理するクラス
// class AlignmentManager {
//     static alignLeft(objects) {
//         if (objects.length === 0) return;
//         const leftMost = Math.min(...objects.map(obj => obj.getBoundingBox().x));
//         objects.forEach(obj => {
//             const bbox = obj.getBoundingBox();
//             obj.translate(leftMost - bbox.x, 0);
//         });
//     }

//     static alignCenter(objects) {
//         if (objects.length === 0) return;
//         const center = objects.reduce((sum, obj) => {
//             const bbox = obj.getBoundingBox();
//             return sum + (bbox.x + bbox.width / 2);
//         }, 0) / objects.length;
//         objects.forEach(obj => {
//             const bbox = obj.getBoundingBox();
//             obj.translate(center - (bbox.x + bbox.width / 2), 0);
//         });
//     }

//     static alignRight(objects) {
//         if (objects.length === 0) return;
//         const rightMost = Math.max(...objects.map(obj => {
//             const bbox = obj.getBoundingBox();
//             return bbox.x + bbox.width;
//         }));
//         objects.forEach(obj => {
//             const bbox = obj.getBoundingBox();
//             obj.translate(rightMost - (bbox.x + bbox.width), 0);
//         });
//     }

//     static alignTop(objects) {
//         if (objects.length === 0) return;
//         const topMost = Math.min(...objects.map(obj => obj.getBoundingBox().y));
//         objects.forEach(obj => {
//             const bbox = obj.getBoundingBox();
//             obj.translate(0, topMost - bbox.y);
//         });
//     }

//     static alignMiddle(objects) {
//         if (objects.length === 0) return;
//         const middle = objects.reduce((sum, obj) => {
//             const bbox = obj.getBoundingBox();
//             return sum + (bbox.y + bbox.height / 2);
//         }, 0) / objects.length;
//         objects.forEach(obj => {
//             const bbox = obj.getBoundingBox();
//             obj.translate(0, middle - (bbox.y + bbox.height / 2));
//         });
//     }

//     static alignBottom(objects) {
//         if (objects.length === 0) return;
//         const bottomMost = Math.max(...objects.map(obj => {
//             const bbox = obj.getBoundingBox();
//             return bbox.y + bbox.height;
//         }));
//         objects.forEach(obj => {
//             const bbox = obj.getBoundingBox();
//             obj.translate(0, bottomMost - (bbox.y + bbox.height));
//         });
//     }

//     static distributeHorizontally(objects) {
//         if (objects.length < 3) return;
//         objects.sort((a, b) => a.getBoundingBox().x - b.getBoundingBox().x);
//         const first = objects[0].getBoundingBox();
//         const last = objects[objects.length - 1].getBoundingBox();
//         const totalWidth = last.x + last.width - first.x;
//         const gap = totalWidth / (objects.length - 1);

//         for (let i = 1; i < objects.length - 1; i++) {
//             const bbox = objects[i].getBoundingBox();
//             const targetX = first.x + i * gap;
//             objects[i].translate(targetX - bbox.x, 0);
//         }
//     }

//     static distributeVertically(objects) {
//         if (objects.length < 3) return;
//         objects.sort((a, b) => a.getBoundingBox().y - b.getBoundingBox().y);
//         const first = objects[0].getBoundingBox();
//         const last = objects[objects.length - 1].getBoundingBox();
//         const totalHeight = last.y + last.height - first.y;
//         const gap = totalHeight / (objects.length - 1);

//         for (let i = 1; i < objects.length - 1; i++) {
//             const bbox = objects[i].getBoundingBox();
//             const targetY = first.y + i * gap;
//             objects[i].translate(0, targetY - bbox.y);
//         }
//     }
// }

// // シンボルとインスタンスを管理するクラス
// class SymbolManager {
//     constructor() {
//         this.symbols = new Map();
//     }

//     createSymbol(name, path) {
//         this.symbols.set(name, path);
//     }

//     createInstance(symbolName) {
//         const original = this.symbols.get(symbolName);
//         if (!original) return null;

//         const instance = new Path();
//         instance.segments = JSON.parse(JSON.stringify(original.segments));
//         instance.closed = original.closed;
//         instance.fillColor = original.fillColor;
//         instance.strokeColor = original.strokeColor;
//         instance.strokeWidth = original.strokeWidth;

//         return instance;
//     }

//     updateSymbol(name, newPath) {
//         if (!this.symbols.has(name)) return;
//         this.symbols.set(name, newPath);
//     }

//     deleteSymbol(name) {
//         this.symbols.delete(name);
//     }
// }

// // ガイドラインとスマートガイドを管理するクラス
// class GuideManager {
//     constructor() {
//         this.guides = [];
//         this.snapThreshold = 5;
//     }

//     addGuide(x, y, orientation) {
//         this.guides.push({ x, y, orientation });
//     }

//     removeGuide(index) {
//         if (index >= 0 && index < this.guides.length) {
//             this.guides.splice(index, 1);
//         }
//     }

//     snapToGuides(object) {
//         const bbox = object.getBoundingBox();
//         let dx = 0, dy = 0;

//         this.guides.forEach(guide => {
//             if (guide.orientation === 'vertical') {
//                 if (Math.abs(bbox.x - guide.x) < this.snapThreshold) {
//                     dx = guide.x - bbox.x;
//                 } else if (Math.abs(bbox.x + bbox.width - guide.x) < this.snapThreshold) {
//                     dx = guide.x - (bbox.x + bbox.width);
//                 }
//             } else if (guide.orientation === 'horizontal') {
//                 if (Math.abs(bbox.y - guide.y) < this.snapThreshold) {
//                     dy = guide.y - bbox.y;
//                 } else if (Math.abs(bbox.y + bbox.height - guide.y) < this.snapThreshold) {
//                     dy = guide.y - (bbox.y + bbox.height);
//                 }
//             }
//         });

//         if (dx !== 0 || dy !== 0) {
//             object.translate(dx, dy);
//         }
//     }

//     drawGuides(ctx) {
//         ctx.save();
//         ctx.strokeStyle = 'rgba(0, 0, 255, 0.5)';
//         ctx.lineWidth = 1;

//         this.guides.forEach(guide => {
//             ctx.beginPath();
//             if (guide.orientation === 'vertical') {
//                 ctx.moveTo(guide.x, 0);
//                 ctx.lineTo(guide.x, ctx.canvas.height);
//             } else {
//                 ctx.moveTo(0, guide.y);
//                 ctx.lineTo(ctx.canvas.width, guide.y);
//             }
//             ctx.stroke();
//         });

//         ctx.restore();
//     }
// }




// アンドゥ/リドゥを管理するクラス


class HistoryManager {
    constructor(editor) {
        this.editor = editor;
        this.undoStack = [];
        this.redoStack = [];
        this.maxStackSize = 50; // スタックの最大サイズ
    }

    saveState() {
        const state = {
            paths: this.editor.paths.map(path => this.clonePath(path)),
            selectedPaths: this.editor.selectedPaths.map(path => this.editor.paths.indexOf(path))
        };

        this.undoStack.push(state);
        this.redoStack = [];

        // スタックサイズの管理
        if (this.undoStack.length > this.maxStackSize) {
            this.undoStack.shift();
        }
    }

    undo() {
        if (this.undoStack.length > 0) {
            const currentState = {
                paths: this.editor.paths.map(path => this.clonePath(path)),
                selectedPaths: this.editor.selectedPaths.map(path => this.editor.paths.indexOf(path))
            };
            this.redoStack.push(currentState);

            const previousState = this.undoStack.pop();
            this.applyState(previousState);
        }
    }

    redo() {
        if (this.redoStack.length > 0) {
            const currentState = {
                paths: this.editor.paths.map(path => this.clonePath(path)),
                selectedPaths: this.editor.selectedPaths.map(path => this.editor.paths.indexOf(path))
            };
            this.undoStack.push(currentState);

            const nextState = this.redoStack.pop();
            this.applyState(nextState);
        }
    }

    applyState(state) {
        this.editor.paths = state.paths.map(path => this.clonePath(path));
        this.editor.selectedPaths = state.selectedPaths.map(index => this.editor.paths[index]);
        this.editor.draw();
    }

    clonePath(path) {
        const newPath = new Path();
        newPath.segments = JSON.parse(JSON.stringify(path.segments));
        newPath.closed = path.closed;
        newPath.fillColor = path.fillColor;
        newPath.strokeColor = path.strokeColor;
        newPath.strokeWidth = path.strokeWidth;
        return newPath;
    }
}

// 使用例
const canvas = document.getElementById('canvas');
const editor = new VectorEditor(canvas);
const historyManager = new HistoryManager(editor);

// ペンツールの使用
editor.setTool('pen');
// ユーザーがキャンバス上でクリックしてパスを描画

// 選択ツールの使用
editor.setTool('select');
// ユーザーがパスを選択して移動

// グラデーションの適用
const gradient = new Gradient('linear');
gradient.addColorStop(0, 'red');
gradient.addColorStop(1, 'blue');
editor.applyGradient(gradient);

// パターンの適用
const patternImage = new Image();
patternImage.src = 'pattern.png';
patternImage.onload = () => {
    const pattern = new Pattern(patternImage);
    editor.applyPattern(pattern);
};

// クリッピングパスの適用
const clippingPathObject = new Path(); // クリッピングパスを定義
const clippingPath = new ClippingPath(clippingPathObject);
editor.applyClippingPath(clippingPath);

// マスクの適用
const maskPathObject = new Path(); // マスクパスを定義
const mask = new Mask(maskPathObject);
editor.applyMask(mask);

// フィルターの適用
const blurFilter = new Filter('blur', { radius: 5 });
editor.applyFilter(blurFilter);

// アライメント
editor.alignObjects(AlignmentManager.alignLeft);

// シンボルの作成と使用
editor.createSymbol('mySymbol');
editor.createSymbolInstance('mySymbol');

// ガイドの追加
editor.addGuide(100, 0, 'vertical');

// 操作の取り消し
historyManager.undo();

// 操作のやり直し
historyManager.redo();

// イベントリスナーの設定例
document.getElementById('penTool').addEventListener('click', () => editor.setTool('pen'));
document.getElementById('selectTool').addEventListener('click', () => editor.setTool('select'));
document.getElementById('moveTool').addEventListener('click', () => editor.setTool('move'));
document.getElementById('undoButton').addEventListener('click', () => historyManager.undo());
document.getElementById('redoButton').addEventListener('click', () => historyManager.redo());

