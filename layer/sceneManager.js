

//Camera, Light, Material, Textureなどまで管理する
// class SceneManager {
//     constructor() {
//         if (SceneManager.instance) {
//             return SceneManager.instance;
//         }
//         SceneManager.instance = this;
//         this.scenes = new Map();
//         this.cameras = new Map();
//         this.lights = new Map();
//         this.materials = new Map();
//         this.textures = new Map();

//         this.activeSceneId = null;
//         this.activeCamera = null;

//         // this.currentScene = null;
//         this.sceneCount = 0;
//     }

//     get activeScene(){
//         this.getScene(this.activeSceneId);
//     }

//     static getInstance() {
//         if (!SceneManager.instance) {
//             SceneManager.instance = new SceneManager();
//         }
//         return SceneManager.instance;
//     }

//     incrementSceneCount() {
//         this.sceneCount++;
//         return this.sceneCount;
//     }

//     // createScene(name = "New Scene") {
//     //     const sceneCount = this.incrementSceneCount();
//     //     const scene = new THREE.Scene();
//     //     scene.name = name || `Scene ${sceneCount}`;
//     //     scene.id = `scene_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
//     //     this.scenes.set(scene.id, scene);
//     //     if (!this.currentScene) {
//     //         this.currentScene = scene;
//     //     }
//     //     return { newScene: scene, newSceneId: scene.id };
//     // }

//     createScene(name = "New Scene") {
//         const sceneCount = this.incrementSceneCount();
//         const scene = new Scene(name);
//         scene.name = name || `Scene ${sceneCount}`;
//         scene.id = `scene_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
//         this.scenes.set(scene.id, scene);
//         if (!this.activeSceneId) {
//             this.activeSceneId = scene.id;
//         }
//         return scene;
//     }    

//     getScene(sceneId) {
//         return this.scenes.get(sceneId);
//     }

//     getActiveScene() {
//         return this.scenes.get(this.activeSceneId);
//     }

//     setActiveScene(id) {
//         if (this.scenes.has(id)) {
//             this.activeSceneId = id;
//         }
//     }

//     removeScene(sceneId) {
//         const scene = this.scenes.get(sceneId);
//         if (scene) {
//             // Clean up resources
//             scene.dispose();
//             this.scenes.delete(sceneId);
//             if (this.activeSceneId === sceneId) {
//                 this.activeSceneId = this.scenes.keys().next().value || null;
//             }
//         }
//     }

//     // removeScene(id) {
//     //     const scene = this.getScene(id);
//     //     if (scene) {
//     //         // シーン内のオブジェクトを適切に解放
//     //         scene.traverse((object) => {
//     //             if (object.geometry) object.geometry.dispose();
//     //             if (object.material) {
//     //                 if (Array.isArray(object.material)) {
//     //                     object.material.forEach(material => material.dispose());
//     //                 } else {
//     //                     object.material.dispose();
//     //                 }
//     //             }
//     //         });
//     //         this.scenes.delete(id);
//     //         if (this.currentScene === scene) {
//     //             this.currentScene = this.scenes.values().next().value || null;
//     //         }
//     //         return true;
//     //     }
//     //     return false;
//     // }

//     addObjectToScene(sceneId, object) {
//         const scene = this.getScene(sceneId);
//         if (scene) {
//             scene.add(object);
//             return true;
//         }
//         return false;
//     }

//     removeObjectFromScene(sceneId, object) {
//         const scene = this.getScene(sceneId);
//         if (scene) {
//             scene.remove(object);
//             return true;
//         }
//         return false;
//     }

//     //#region Camera management
//     addCamera(camera) {
//         this.cameras.set(camera.id, camera);
//         if (!this.activeCamera) {
//             this.activeCamera = camera;
//         }
//     }

//     getCamera(id) {
//         return this.cameras.get(id);
//     }

//     removeCamera(id) {
//         this.cameras.delete(id);
//         if (this.activeCamera && this.activeCamera.id === id) {
//             this.activeCamera = this.cameras.values().next().value || null;
//         }
//     }

//     setActiveCamera(id) {
//         const camera = this.cameras.get(id);
//         if (camera) {
//             this.activeCamera = camera;
//         }
//     }
//     //#endregion Camera management

//     //#region Light management
//     addLight(light) {
//         this.lights.set(light.id, light);
//     }

//     getLight(id) {
//         return this.lights.get(id);
//     }

//     removeLight(id) {
//         this.lights.delete(id);
//     }

//     //#endregion Light management

//     //#region Material management
//     addMaterial(material) {
//         this.materials.set(material.id, material);
//     }

//     getMaterial(id) {
//         return this.materials.get(id);
//     }

//     removeMaterial(id) {
//         this.materials.delete(id);
//     }
//     //#endregion Material management

//     //#region Texture management
//     addTexture(texture) {
//         this.textures.set(texture.id, texture);
//     }

//     getTexture(id) {
//         return this.textures.get(id);
//     }

//     removeTexture(id) {
//         this.textures.delete(id);
//     }
//     //#endregion Texture management


//     // Update method
//     update(deltaTime) {
//         const activeScene = this.getActiveScene();
//         if (activeScene) {
//             activeScene.update(deltaTime);
//         }
//     }

//     // Render method
//     render(renderer) {
//         const activeScene = this.getActiveScene();
//         if (activeScene && this.activeCamera) {
//             renderer.render(activeScene, this.activeCamera);
//         }
//     }

//     // Resource management
//     dispose() {
//         this.scenes.forEach(scene => scene.dispose());
//         this.scenes.clear();
//         this.cameras.clear();
//         this.lights.clear();
//         this.materials.forEach(material => material.dispose());
//         this.materials.clear();
//         this.textures.forEach(texture => texture.dispose());
//         this.textures.clear();
//     }

//     updateSceneList() {
//         const sceneList = document.getElementById('sceneList');
//         sceneList.innerHTML = '';

//         this.scenes.forEach((scene, id) => {
//             const li = document.createElement('li');
            
//             const radio = document.createElement('input');
//             radio.type = 'radio';
//             radio.name = 'scene';
//             radio.checked = scene === this.currentScene;
//             radio.addEventListener('change', () => this.setCurrentScene(id));
            
//             const nameSpan = document.createElement('span');
//             nameSpan.textContent = scene.name;
//             nameSpan.addEventListener('dblclick', () => {
//                 const newName = prompt('Enter new scene name:', scene.name);
//                 if (newName) {
//                     scene.name = newName;
//                     this.updateSceneList();
//                 }
//             });

//             li.appendChild(radio);
//             li.appendChild(nameSpan);
//             sceneList.appendChild(li);
//         });
//     }

//     renderCurrentScene(renderer, camera) {
//         if (this.currentScene) {
//             renderer.render(this.currentScene, camera);
//         }
//     }
// }



//シーンしか管理しない
class SceneManager {
    constructor() {
        if (SceneManager.instance) {
            return SceneManager.instance;
        }
        SceneManager.instance = this;
        this.scenes = new Map();
        this.activeScenes = new Map();
        this.sceneCount = new Map();
    }

    static getInstance() {
        if (!SceneManager.instance) {
            SceneManager.instance = new SceneManager();
        }
        return SceneManager.instance;
    }

    incrementSceneCount() {
        this.sceneCount++;
        return this.sceneCount;
    }

    createScene(name = "New Scene") {
        const sceneCount = this.incrementSceneCount();
        const scene = new THREE.Scene();
        scene.name = name || `Scene ${sceneCount}`;
        scene.id = `scene_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.scenes.set(scene.id, scene);
        if (!this.activeScenes) {
            this.activeScenes = scene;
        }
        return { newScene: scene, newSceneId: scene.id };
    }

    getScene(id) {
        return this.scenes.get(id);
    }

    getActiveScene() {
        return this.activeScenes;
    }

    setActiveScene(id) {
        const scene = this.getScene(id);
        if (scene) {
            this.activeScenes = scene;
            return true;
        }
        return false;
    }

    removeScene(id) {
        const scene = this.getScene(id);
        if (scene) {
            // シーン内のオブジェクトを適切に解放
            scene.traverse((object) => {
                if (object.geometry) object.geometry.dispose();
                if (object.material) {
                    if (Array.isArray(object.material)) {
                        object.material.forEach(material => material.dispose());
                    } else {
                        object.material.dispose();
                    }
                }
            });
            this.scenes.delete(id);
            if (this.activeScenes === scene) {
                this.activeScenes = this.scenes.values().next().value || null;
            }
            return true;
        }
        return false;
    }

    addObjectToScene(sceneId, object) {
        const scene = this.getScene(sceneId);
        if (scene) {
            scene.add(object);
            return true;
        }
        return false;
    }

    removeObjectFromScene(sceneId, object) {
        const scene = this.getScene(sceneId);
        if (scene) {
            scene.remove(object);
            return true;
        }
        return false;
    }

    updateSceneList() {
        const sceneList = document.getElementById('sceneList');
        sceneList.innerHTML = '';

        this.scenes.forEach((scene, id) => {
            const li = document.createElement('li');
            
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'scene';
            radio.checked = scene === this.activeScenes;
            radio.addEventListener('change', () => this.setActiveScene(id));
            
            const nameSpan = document.createElement('span');
            nameSpan.textContent = scene.name;
            nameSpan.addEventListener('dblclick', () => {
                const newName = prompt('Enter new scene name:', scene.name);
                if (newName) {
                    scene.name = newName;
                    this.updateSceneList();
                }
            });

            li.appendChild(radio);
            li.appendChild(nameSpan);
            sceneList.appendChild(li);
        });
    }

    renderCurrentScene(renderer, camera) {
        if (this.activeScenes) {
            renderer.render(this.activeScenes, camera);
        }
    }
}
