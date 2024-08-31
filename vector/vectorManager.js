class VectorManager {
    constructor() {
        if (VectorManager.instance) {
            return VectorManager.instance;
        }
        VectorManager.instance = this;
        this.vectorObjects = new Map();
        this.layerAssignments = new Map();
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
}