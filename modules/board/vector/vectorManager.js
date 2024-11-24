export class VectorManager {
    constructor() {
        if (VectorManager.instance) {
            return VectorManager.instance;
        }
        VectorManager.instance = this;

        this.vectorObjects = new Map();
        this.layerAssignments = new Map();
        this.selectedObjects = new Map();
        this.currentObject = null;
        
        this.symbolManager = new SymbolManager();
        this.guideManager = new GuideManager();

    }

    static getInstance() {
        if (!VectorManager.instance) {
            VectorManager.instance = new VectorManager();
        }
        return VectorManager.instance;
    }

    createVectorObject(type, properties) {
        const id = this.generateUniqueId();
        const vectorObject = new VectorObject(id, type, properties);
        this.vectorObjects.set(id, vectorObject);
        return id;
    }

    getVectorObject(id) {
        return this.vectorObjects.get(id);
    }

    updateVectorObject(id, properties) {
        const vectorObject = this.getVectorObject(id);
        if (vectorObject) {
            Object.assign(vectorObject.properties, properties);
        }
    }

    deleteVectorObject(id) {
        this.vectorObjects.delete(id);
        this.layerAssignments.delete(id);
    }

    assignToLayer(vectorObjectId, layerId) {
        this.layerAssignments.set(vectorObjectId, layerId);
    }

    getVectorObjectsForLayer(layerId) {
        return Array.from(this.layerAssignments.entries())
            .filter(([vectorObjectId, assignedLayerId]) => assignedLayerId === layerId)
            .map(([vectorObjectId]) => this.getVectorObject(vectorObjectId));
    }

    generateUniqueId() {
        return 'vector_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }








    //以下はまだ仕様すら固まってない



    
    // startSelection(point) {
    //     this.selectedPaths = this.paths.filter(path => path.isPointInside(point.x, point.y));
    // }


    //GroupのfillColorどうするか問題がある
    //BoundingBoxはグラデーション作成のためのパラメータ
    applyGradient(paths, gradient) {
        paths.forEach(path => {
            const bounds = path.getBoundingBox();
            path.fillColor = gradient.apply(this.ctx, bounds);
        });
    }

    applyPattern(paths, pattern) {
        paths.forEach(path => {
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

    getPaths() {
        return this.paths;
    }

    getSelectedPaths() {
        return this.selectedPaths;
    }

    isCurrentlyDrawing() {
        return this.isDrawing;
    }

    getCurrentPath() {
        return this.currentPath;
    }

    getGuides() {
        return this.guideManager.getGuides();
    }







}