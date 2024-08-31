class Geometry3D {
    constructor() {
        this.vertices = [];
        this.edges = [];
        this.faces = [];
    }

    addVertex(x, y, z) {
        this.vertices.push(new Vector3(x, y, z));
        return this.vertices.length - 1;
    }

    addEdge(startIndex, endIndex) {
        this.edges.push([startIndex, endIndex]);
        return this.edges.length - 1;
    }

    addFace(vertexIndices) {
        this.faces.push(vertexIndices);
        return this.faces.length - 1;
    }
}


class Mesh {
    constructor(geometry, material) {
        this.geometry = geometry;
        this.material = material;
        this.position = new Vector3();
        this.rotation = new Vector3();
        this.scale = new Vector3(1, 1, 1);
    }

    applyTransform(matrix) {
        // 変換行列を適用
    }
}


class Scene {
    constructor() {
        this.objects = [];
        this.lights = [];
        this.camera = null;
    }

    addObject(object) {
        this.objects.push(object);
    }

    addLight(light) {
        this.lights.push(light);
    }

    setCamera(camera) {
        this.camera = camera;
    }
}

class ModelerManager {
    constructor(scene) {
        this.scene = scene;
        this.tools = new Map();
        this.activeTool = null;
        this.selectedObject = null;
    }

    registerTool(tool) {
        this.tools.set(tool.name, tool);
    }

    setActiveTool(toolName) {
        if (this.activeTool) {
            this.activeTool.deactivate();
        }
        this.activeTool = this.tools.get(toolName);
        this.activeTool.activate(this.scene, this.selectedObject);
    }

    setSelectedObject(object) {
        this.selectedObject = object;
    }

    handleMouseDown(event) {
        if (this.activeTool) {
            this.activeTool.handleMouseDown(event, this.scene, this.selectedObject);
        }
    }

    // handleMouseMove, handleMouseUp も同様に実装
}

class Renderer3D {
    constructor(canvas) {
        this.gl = canvas.getContext('webgl2');
        // WebGLの初期化
    }

    render(scene) {
        // シーンのレンダリング
    }
}

class ModelerTool {
    constructor(name) {
        this.name = name;
    }

    activate(scene, selectedObject) {}
    deactivate() {}
    handleMouseDown(event, scene, selectedObject) {}
    handleMouseMove(event, scene, selectedObject) {}
    handleMouseUp(event, scene, selectedObject) {}
}

class ExtrudeTool extends ModelerTool {
    constructor() {
        super('Extrude');
    }

    handleMouseDown(event, scene, selectedObject) {
        // 押し出し操作の開始
    }

    handleMouseMove(event, scene, selectedObject) {
        // 押し出し操作の更新
    }

    handleMouseUp(event, scene, selectedObject) {
        // 押し出し操作の完了
    }
}

// 他のツール（Bevel, Subdivide, etc.）も同様に実装

class HistoryManager {
    constructor() {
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
            action.undo();
            this.redoStack.push(action);
        }
    }

    redo() {
        if (this.redoStack.length > 0) {
            const action = this.redoStack.pop();
            action.execute();
            this.undoStack.push(action);
        }
    }
}