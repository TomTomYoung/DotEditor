


//IDしか保持せず、マネージャーにMapがあると仮定したシーン
// class Scene {
//     constructor(name = "Untitled Scene") {
//         this.id = `scene_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
//         this.name = name;
//         this.objectIds = new Set();
//         this.lightIds = new Set();
//         this.cameraIds = new Set();
//         this.activeCameraId = null;
//         this.backgroundColor = new Color(0, 0, 0); // 黒色をデフォルトに
//         this.fog = null;
//         this.sceneManager = SceneManager.getInstance();
//     }

//     addObject(object) {
//         this.sceneManager.addObject(object);
//         this.objectIds.add(object.id);
//         this.dispatchEvent({ type: 'objectAdded', objectId: object.id });
//     }

//     removeObject(id) {
//         if (this.objectIds.has(id)) {
//             this.sceneManager.removeObject(id);
//             this.objectIds.delete(id);
//             this.dispatchEvent({ type: 'objectRemoved', objectId: id });
//         }
//     }

//     getObject(id) {
//         return this.sceneManager.getObject(id);
//     }

//     addLight(light) {
//         this.sceneManager.addLight(light);
//         this.lightIds.add(light.id);
//         this.addObject(light);
//     }

//     removeLight(id) {
//         if (this.lightIds.has(id)) {
//             this.sceneManager.removeLight(id);
//             this.lightIds.delete(id);
//             this.removeObject(id);
//         }
//     }

//     getLight(id) {
//         return this.sceneManager.getLight(id);
//     }

//     addCamera(camera) {
//         this.sceneManager.addCamera(camera);
//         this.cameraIds.add(camera.id);
//         this.addObject(camera);
//         if (!this.activeCameraId) {
//             this.setActiveCamera(camera.id);
//         }
//     }

//     removeCamera(id) {
//         if (this.cameraIds.has(id)) {
//             this.sceneManager.removeCamera(id);
//             this.cameraIds.delete(id);
//             this.removeObject(id);
//             if (this.activeCameraId === id) {
//                 this.activeCameraId = this.cameraIds.values().next().value || null;
//             }
//         }
//     }

//     getCamera(id) {
//         return this.sceneManager.getCamera(id);
//     }

//     setActiveCamera(id) {
//         if (this.cameraIds.has(id)) {
//             this.activeCameraId = id;
//             this.sceneManager.setActiveCamera(id);
//         }
//     }

//     getActiveCamera() {
//         return this.sceneManager.getCamera(this.activeCameraId);
//     }

//     setBackgroundColor(color) {
//         this.backgroundColor = color;
//     }

//     setFog(fog) {
//         this.fog = fog;
//     }

//     update(deltaTime) {
//         this.objectIds.forEach(id => {
//             const object = this.sceneManager.getObject(id);
//             if (object && typeof object.update === 'function') {
//                 object.update(deltaTime);
//             }
//         });
//     }

//     traverse(callback) {
//         this.objectIds.forEach(id => {
//             const object = this.sceneManager.getObject(id);
//             if (object) {
//                 callback(object);
//                 if (object.children) {
//                     object.traverse(callback);
//                 }
//             }
//         });
//     }

//     findObjectById(id) {
//         return this.objectIds.has(id) ? this.sceneManager.getObject(id) : null;
//     }

//     raycast(raycaster) {
//         const intersects = [];
//         this.objectIds.forEach(id => {
//             const object = this.sceneManager.getObject(id);
//             if (object && typeof object.raycast === 'function') {
//                 const objectIntersects = object.raycast(raycaster);
//                 intersects.push(...objectIntersects);
//             }
//         });
//         return intersects.sort((a, b) => a.distance - b.distance);
//     }

//     toJSON() {
//         return {
//             id: this.id,
//             name: this.name,
//             objectIds: Array.from(this.objectIds),
//             lightIds: Array.from(this.lightIds),
//             cameraIds: Array.from(this.cameraIds),
//             activeCameraId: this.activeCameraId,
//             backgroundColor: this.backgroundColor.toJSON(),
//             fog: this.fog ? this.fog.toJSON() : null
//         };
//     }

//     fromJSON(json) {
//         this.id = json.id;
//         this.name = json.name;
//         this.objectIds = new Set(json.objectIds);
//         this.lightIds = new Set(json.lightIds);
//         this.cameraIds = new Set(json.cameraIds);
//         this.activeCameraId = json.activeCameraId;
//         this.backgroundColor = new Color().fromJSON(json.backgroundColor);
//         this.fog = json.fog ? new Fog().fromJSON(json.fog) : null;
//     }

//     dispose() {
//         this.objectIds.forEach(id => {
//             const object = this.sceneManager.getObject(id);
//             if (object && typeof object.dispose === 'function') {
//                 object.dispose();
//             }
//             this.sceneManager.removeObject(id);
//         });
//         this.objectIds.clear();
//         this.lightIds.clear();
//         this.cameraIds.clear();
//         this.fog = null;
//     }

//     dispatchEvent(event) {
//         console.log(`Event dispatched in scene ${this.id}: ${event.type}`);
//         // 実際のイベント処理はここに実装
//     }
// }





export class Vector3DScene {
    constructor(name = "Untitled Scene") {
        this.id = `vector3DScene_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.name = name;
        this.objects = [];
        this.lights = [];
        this.cameras = [];
        this.activeCamera = null;
        this.backgroundColor = new Color(0, 0, 0); // 黒色をデフォルトに
        this.fog = null;
    }

    addObject(object) {
        this.objects.push(object);
        object.parent = this;
        this.dispatchEvent({ type: 'objectAdded', object: object });
    }

    removeObject(object) {
        const index = this.objects.indexOf(object);
        if (index !== -1) {
            this.objects.splice(index, 1);
            object.parent = null;
            this.dispatchEvent({ type: 'objectRemoved', object: object });
        }
    }

    addLight(light) {
        this.lights.push(light);
        this.addObject(light);
    }

    removeLight(light) {
        const index = this.lights.indexOf(light);
        if (index !== -1) {
            this.lights.splice(index, 1);
            this.removeObject(light);
        }
    }

    addCamera(camera) {
        this.cameras.push(camera);
        this.addObject(camera);
        if (!this.activeCamera) {
            this.activeCamera = camera;
        }
    }

    removeCamera(camera) {
        const index = this.cameras.indexOf(camera);
        if (index !== -1) {
            this.cameras.splice(index, 1);
            this.removeObject(camera);
            if (this.activeCamera === camera) {
                this.activeCamera = this.cameras[0] || null;
            }
        }
    }

    setActiveCamera(camera) {
        if (this.cameras.includes(camera)) {
            this.activeCamera = camera;
        }
    }

    setBackgroundColor(color) {
        this.backgroundColor = color;
    }

    setFog(fog) {
        this.fog = fog;
    }

    update(deltaTime) {
        // シーン内のオブジェクトを更新
        for (const object of this.objects) {
            if (typeof object.update === 'function') {
                object.update(deltaTime);
            }
        }
    }

    traverse(callback) {
        for (const object of this.objects) {
            callback(object);
            if (object.children) {
                object.traverse(callback);
            }
        }
    }

    findObjectById(id) {
        return this.objects.find(obj => obj.id === id);
    }

    raycast(raycaster) {
        const intersects = [];
        for (const object of this.objects) {
            if (typeof object.raycast === 'function') {
                const objectIntersects = object.raycast(raycaster);
                intersects.push(...objectIntersects);
            }
        }
        return intersects.sort((a, b) => a.distance - b.distance);
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            objects: this.objects.map(obj => obj.toJSON()),
            backgroundColor: this.backgroundColor.toJSON(),
            fog: this.fog ? this.fog.toJSON() : null
        };
    }

    dispatchEvent(event) {
        // イベント発火の簡単な実装
        // 実際にはイベントリスナーの管理システムが必要
        console.log(`Event dispatched: ${event.type}`);
    }
}