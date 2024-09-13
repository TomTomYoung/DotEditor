export class ThreeDManager {
    constructor() {
        if (ThreeDManager.instance) {
            return ThreeDManager.instance;
        }
        ThreeDManager.instance = this;
        this.threeDObjects = new Map();
        this.layerAssignments = new Map();
        this.scenes = new Map();
    }

    static getInstance() {
        if (!ThreeDManager.instance) {
            ThreeDManager.instance = new ThreeDManager();
        }
        return ThreeDManager.instance;
    }

    createThreeDObject(threejsObject) {
        const id = this.generateUniqueId();
        const threeDObject = new ThreeDObject(id, threejsObject);
        this.threeDObjects.set(id, threeDObject);
        return id;
    }

    getThreeDObject(id) {
        return this.threeDObjects.get(id);
    }

    updateThreeDObject(id, properties) {
        const threeDObject = this.getThreeDObject(id);
        if (threeDObject) {
            threeDObject.update(properties);
        }
    }

    deleteThreeDObject(id) {
        const threeDObject = this.getThreeDObject(id);
        if (threeDObject) {
            const layerId = this.getLayerForObject(id);
            const scene = this.getSceneForLayer(layerId);
            if (scene) {
                scene.remove(threeDObject.threejsObject);
            }
        }
        this.threeDObjects.delete(id);
        this.layerAssignments.delete(id);
    }

    assignToLayer(threeDObjectId, layerId) {
        this.layerAssignments.set(threeDObjectId, layerId);
        const threeDObject = this.getThreeDObject(threeDObjectId);
        const scene = this.getSceneForLayer(layerId);
        if (threeDObject && scene) {
            scene.add(threeDObject.threejsObject);
        }
    }

    getThreeDObjectsForLayer(layerId) {
        return Array.from(this.layerAssignments.entries())
            .filter(([threeDObjectId, assignedLayerId]) => assignedLayerId === layerId)
            .map(([threeDObjectId]) => this.getThreeDObject(threeDObjectId));
    }

    createScene(layerId) {
        const scene = new THREE.Scene();
        this.scenes.set(layerId, scene);
        return scene;
    }

    getSceneForLayer(layerId) {
        return this.scenes.get(layerId);
    }

    getLayerForObject(objectId) {
        return this.layerAssignments.get(objectId);
    }

    generateUniqueId() {
        return '3d_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
}