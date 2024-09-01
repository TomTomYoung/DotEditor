class Scene {
    constructor(name = "Untitled Scene") {
        this.id = `scene_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.name = name;
        this.objects = new Map();
        this.lights = new Map();
        this.cameras = new Map();
        this.activeCameraId = null;
        this.backgroundColor = new Color(0, 0, 0); // 黒色をデフォルトに
        this.fog = null;
        this.sceneManager = SceneManager.getInstance();
    }

    addObject(object) {
        this.objects.set(object.id, object);
        object.parent = this;
        this.dispatchEvent({ type: 'objectAdded', object: object });
    }

    removeObject(id) {
        const object = this.objects.get(id);
        if (object) {
            this.objects.delete(id);
            object.parent = null;
            this.dispatchEvent({ type: 'objectRemoved', object: object });
        }
    }

    getObject(id) {
        return this.objects.get(id);
    }

    addLight(light) {
        this.lights.set(light.id, light);
        this.addObject(light);
        this.sceneManager.addLight(light);
    }

    removeLight(id) {
        const light = this.lights.get(id);
        if (light) {
            this.lights.delete(id);
            this.removeObject(id);
            this.sceneManager.removeLight(id);
        }
    }

    getLight(id) {
        return this.lights.get(id);
    }

    addCamera(camera) {
        this.cameras.set(camera.id, camera);
        this.addObject(camera);
        this.sceneManager.addCamera(camera);
        if (!this.activeCameraId) {
            this.activeCameraId = camera.id;
        }
    }

    removeCamera(id) {
        const camera = this.cameras.get(id);
        if (camera) {
            this.cameras.delete(id);
            this.removeObject(id);
            this.sceneManager.removeCamera(id);
            if (this.activeCameraId === id) {
                this.activeCameraId = this.cameras.keys().next().value || null;
            }
        }
    }

    getCamera(id) {
        return this.cameras.get(id);
    }

    setActiveCamera(id) {
        if (this.cameras.has(id)) {
            this.activeCameraId = id;
            this.sceneManager.setActiveCamera(id);
        }
    }

    getActiveCamera() {
        return this.cameras.get(this.activeCameraId);
    }

    setBackgroundColor(color) {
        this.backgroundColor = color;
    }

    setFog(fog) {
        this.fog = fog;
    }

    update(deltaTime) {
        this.objects.forEach(object => {
            if (typeof object.update === 'function') {
                object.update(deltaTime);
            }
        });
    }

    traverse(callback) {
        this.objects.forEach(object => {
            callback(object);
            if (object.children) {
                object.traverse(callback);
            }
        });
    }

    findObjectById(id) {
        return this.objects.get(id);
    }

    raycast(raycaster) {
        const intersects = [];
        this.objects.forEach(object => {
            if (typeof object.raycast === 'function') {
                const objectIntersects = object.raycast(raycaster);
                intersects.push(...objectIntersects);
            }
        });
        return intersects.sort((a, b) => a.distance - b.distance);
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            objects: Array.from(this.objects.values()).map(obj => obj.toJSON()),
            lights: Array.from(this.lights.keys()),
            cameras: Array.from(this.cameras.keys()),
            activeCameraId: this.activeCameraId,
            backgroundColor: this.backgroundColor.toJSON(),
            fog: this.fog ? this.fog.toJSON() : null
        };
    }

    fromJSON(json, objectLoader) {
        this.id = json.id;
        this.name = json.name;
        this.backgroundColor = new Color().fromJSON(json.backgroundColor);
        this.fog = json.fog ? new Fog().fromJSON(json.fog) : null;

        json.objects.forEach(objData => {
            const object = objectLoader.parse(objData);
            this.addObject(object);
        });

        json.lights.forEach(id => {
            const light = this.sceneManager.getLight(id);
            if (light) this.addLight(light);
        });

        json.cameras.forEach(id => {
            const camera = this.sceneManager.getCamera(id);
            if (camera) this.addCamera(camera);
        });

        this.activeCameraId = json.activeCameraId;
    }

    dispose() {
        this.objects.forEach(object => {
            if (typeof object.dispose === 'function') {
                object.dispose();
            }
        });
        this.objects.clear();
        this.lights.clear();
        this.cameras.clear();
        this.fog = null;
    }

    dispatchEvent(event) {
        // イベント発火の簡単な実装
        // 実際にはイベントリスナーの管理システムが必要
        console.log(`Event dispatched in scene ${this.id}: ${event.type}`);
    }
}