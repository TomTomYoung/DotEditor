//import { SceneFactory } from './sceneFactory.js';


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
// class SceneManager {
//     constructor() {
//         if (SceneManager.instance) {
//             return SceneManager.instance;
//         }
//         SceneManager.instance = this;
//         this.scenes = new Map();
//         this.activeScenes = new Map();
//         this.sceneCount = new Map();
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

//     createScene(name = "New Scene") {
//         const sceneCount = this.incrementSceneCount();
//         const scene = new THREE.Scene();
//         scene.name = name || `Scene ${sceneCount}`;
//         scene.id = `scene_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
//         this.scenes.set(scene.id, scene);
//         if (!this.activeScenes) {
//             this.activeScenes = scene;
//         }
//         return { newScene: scene, newSceneId: scene.id };
//     }

//     getScene(id) {
//         return this.scenes.get(id);
//     }

//     getActiveScene() {
//         return this.activeScenes;
//     }

//     setActiveScene(id) {
//         const scene = this.getScene(id);
//         if (scene) {
//             this.activeScenes = scene;
//             return true;
//         }
//         return false;
//     }

//     removeScene(id) {
//         const scene = this.getScene(id);
//         if (scene) {
//             // シーン内のオブジェクトを適切に解放
//             scene.traverse((object) => {
//                 if (object.geometry) object.geometry.dispose();
//                 if (object.material) {
//                     if (Array.isArray(object.material)) {
//                         object.material.forEach(material => material.dispose());
//                     } else {
//                         object.material.dispose();
//                     }
//                 }
//             });
//             this.scenes.delete(id);
//             if (this.activeScenes === scene) {
//                 this.activeScenes = this.scenes.values().next().value || null;
//             }
//             return true;
//         }
//         return false;
//     }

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

//     updateSceneList() {
//         const sceneList = document.getElementById('sceneList');
//         sceneList.innerHTML = '';

//         this.scenes.forEach((scene, id) => {
//             const li = document.createElement('li');
            
//             const radio = document.createElement('input');
//             radio.type = 'radio';
//             radio.name = 'scene';
//             radio.checked = scene === this.activeScenes;
//             radio.addEventListener('change', () => this.setActiveScene(id));
            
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
//         if (this.activeScenes) {
//             renderer.render(this.activeScenes, camera);
//         }
//     }
// }




export class SceneManager {
    constructor() {
        if (SceneManager.instance) {
            return SceneManager.instance;
        }
        SceneManager.instance = this;

        // SceneHolder(Project, Game) to Scenes
        this.sceneSets = new Map();
        this.currentScenes = new Map();
        this.sceneCounts = new Map();
    }

    static getInstance() {
        if (!SceneManager.instance) {
            SceneManager.instance = new SceneManager();
        }
        return SceneManager.instance;
    }

    incrementSceneCount(sceneHolder) {
        const count = this.getSceneCount(sceneHolder) + 1;
        this.sceneCounts.set(sceneHolder.id, count);
        return count;
    }

    //#region get/set

    get sceneFactory(){
        return new SceneFactory(this);
    }

    getSceneCount(sceneHolder) {
        if (!this.sceneCounts.has(sceneHolder.id)) {
            this.sceneCounts.set(sceneHolder.id, 0);
        }
        return this.sceneCounts.get(sceneHolder.id);
    }

    getScenes(sceneHolder) {
        if (!this.sceneSets.has(sceneHolder.id)) {
            this.sceneSets.set(sceneHolder.id, []);
        }
        return this.sceneSets.get(sceneHolder.id);
    }

    getCurrentScene(sceneHolder) {
        return this.currentScenes.get(sceneHolder.id);
    }

    setCurrentScene(sceneHolder, scene) {
        this.currentScenes.set(sceneHolder.id, scene);
    }

    getCurrentSceneId(sceneHolder) {
        return this.currentScenes.get(sceneHolder.id).id;
    }

    //#endregion get/set

     //#region path

     findScene(sceneHolder, id, scenes = this.getScenes(sceneHolder)) {
        for (const scene of scenes) {
            if (scene.id === id) return scene;
            if (scene instanceof SceneGroup) {
                const found = this.findScene(sceneHolder, id, scene.scenes);
                if (found) return found;
            }
        }
        return null;
    }    

    findParent(sceneHolder, sceneId, scenes = this.getScenes(sceneHolder), parent = null) {
        for (let i = 0; i < scenes.length; i++) {
            if (scenes[i].id === sceneId) {
                return { parent: parent, index: i };
            }
            if (scenes[i] instanceof SceneGroup) {
                const result = this.findParent(sceneHolder, sceneId, scenes[i].scenes, scenes[i]);
                if (result) {
                    return result;
                }
            }
        }
        return null;
    }    

    findSceneAndParent(sceneHolder, sceneId, scenes = this.getScenes(sceneHolder)) {
        for (let i = 0; i < scenes.length; i++) {
            if (scenes[i].id === sceneId) {
                return { scene: scenes[i], parent: scenes, index: i };
            }
            if (scenes[i] instanceof SceneGroup) {
                const result = this.findSceneAndParent(sceneHolder, sceneId, scenes[i].scenes);
                if (result.scene) {
                    return result;
                }
            }
        }
        return { scene: null, parent: null, index: -1 };
    }

    getScenePath(sceneHolder, id) {
        const path = [];
        const findPath = (scenes, targetId, currentPath) => {
            for (let i = 0; i < scenes.length; i++) {
                const scene = scenes[i];
                const newPath = [...currentPath, i];
                if (scene.id === targetId) {
                    path.push(...newPath);
                    return true;
                }
                if (scene instanceof SceneGroup) {
                    if (findPath(scene.scenes, targetId, newPath)) {
                        return true;
                    }
                }
            }
            return false;
        };
        findPath(this.getScenes(sceneHolder), id, []);
        return path;
    }

    getSceneByPath(sceneHolder, path) {
        let current = this.getScenes(sceneHolder);
        for (const index of path) {
            if (current[index] instanceof SceneGroup) {
                current = current[index].scenes;
            } else {
                return current[index];
            }
        }
        return null;
    }

    getPrev(sceneHolder, sceneId) {
        const scenes = this.getScenes(sceneHolder);
        const findPrevInScenes = (scenes, targetId) => {
            for (let i = 0; i < scenes.length; i++) {
                if (scenes[i].id === targetId) {
                    if (i > 0) {
                        return scenes[i - 1];
                    }
                    return null;
                }
                if (scenes[i] instanceof SceneGroup) {
                    const prevInGroup = findPrevInScenes(scenes[i].scenes, targetId);
                    if (prevInGroup) {
                        return prevInGroup;
                    }
                }
            }
            return null;
        };

        return findPrevInScenes(scenes, sceneId);
    }    

    getNext(sceneHolder, sceneId) {
        const scenes = this.getScenes(sceneHolder);
        const findNextInScenes = (scenes, targetId) => {
            for (let i = 0; i < scenes.length; i++) {
                if (scenes[i].id === targetId) {
                    if (i < scenes.length - 1) {
                        return scenes[i + 1];
                    }
                    return null;
                }
                if (scenes[i] instanceof SceneGroup) {
                    const nextInGroup = findNextInScenes(scenes[i].scenes, targetId);
                    if (nextInGroup) {
                        return nextInGroup;
                    }
                    if (i < scenes.length - 1) {
                        return scenes[i + 1];
                    }
                }
            }
            return null;
        };

        return findNextInScenes(scenes, sceneId);
    }   

    getAdjacentScene(sceneHolder, sceneId, direction) {
        const scenes = this.getScenes(sceneHolder);
        const flatScenes = this.getFlattenedScenes(sceneHolder);
        const currentIndex = flatScenes.findIndex(scene => scene.id === sceneId);
    
        if (currentIndex === -1) return null;
    
        if (direction === 'prev') {
            return flatScenes[currentIndex - 1] || null;
        } else if (direction === 'next') {
            return flatScenes[currentIndex + 1] || null;
        }
    
        return null;
    }
    
    getFlattenedScenes(sceneHolder) {
        const flatten = (scenes) => {
            return scenes.reduce((acc, scene) => {
                if (scene instanceof SceneGroup) {
                    return [...acc, scene, ...flatten(scene.scenes)];
                }
                return [...acc, scene];
            }, []);
        };
    
        return flatten(this.getScenes(sceneHolder));
    }    

   //#endregion path

    //#region create / createAt / remove

    newScene(sceneType, args) {
        let scene = null;
    
        const [baseType, variant] = sceneType.split('_');
        const isInteractive = variant === 'interactive';

        switch (baseType) {
            case 'standard':
                scene = isInteractive 
                    ? new InteractiveStandardScene(
                        args.name || `Standard Scene ${args.sceneCount}`,
                        args.sceneHolder.width,
                        args.sceneHolder.height
                    )
                    : new StandardScene(
                        args.name || `Standard Scene ${args.sceneCount}`,
                        args.sceneHolder.width,
                        args.sceneHolder.height
                    );
                break;
            case 'ui':
                scene = new UIScene(
                    args.name || `UI Scene ${args.sceneCount}`,
                    args.sceneHolder.width,
                    args.sceneHolder.height
                );
                break;
            case 'loading':
                scene = new LoadingScene(
                    args.name || `Loading Scene ${args.sceneCount}`,
                    args.sceneHolder.width,
                    args.sceneHolder.height
                );
                break;
            // 他のシーンタイプも同様に追加可能
            default:
                throw new Error(`Unknown scene type: ${sceneType}`);
        }
    
        return scene;
    }    
    
    createScene(sceneHolder, sceneType, args) {
        const sceneCount = this.incrementSceneCount(sceneHolder);
        const scene = this.newScene(sceneType, {
            sceneHolder: sceneHolder,
            ...args,
            sceneCount: sceneCount
        });
    
        if (args.parentId) {
            const parent = this.findScene(sceneHolder, args.parentId);
            if (parent instanceof SceneGroup) {
                parent.scenes.splice(args.index || parent.scenes.length, 0, scene);
            } else {
                throw new Error("Parent is not a SceneGroup");
            }
        } else {
            this.getScenes(sceneHolder).splice(args.index || this.getScenes(sceneHolder).length, 0, scene);
        }

        if (!this.getCurrentScene(sceneHolder)) {
            this.setCurrentScene(sceneHolder, scene);
        }        
    
        return { newScene: scene, newSceneId: scene.id };
    }

    createSceneAt(sceneHolder, sceneType, index, args = {}) {
        const sceneCount = this.incrementSceneCount(sceneHolder);
        const scene = this.newScene(sceneType, {
            sceneHolder: sceneHolder,
            ...args,
            sceneCount: sceneCount
        });
    
        if (args.parentId) {
            const parent = this.findScene(sceneHolder, args.parentId);
            if (parent instanceof SceneGroup) {
                parent.scenes.splice(index, 0, scene);
            } else {
                throw new Error("Parent is not a SceneGroup");
            }
        } else {
            this.getScenes(sceneHolder).splice(index, 0, scene);
        }
    
        if (!this.getCurrentScene(sceneHolder)) {
            this.setCurrentScene(sceneHolder, scene);
        }
    
        return { newScene: scene, newSceneId: scene.id };
    }
    
    createSceneAtNext(sceneHolder, sceneType, currentId, args = {}) {
        const current = this.findScene(sceneHolder, currentId);
        if (!current) {
            throw new Error("Current scene not found");
        }
    
        let index;
        let parent;
    
        if (args.parentId) {
            parent = this.findScene(sceneHolder, args.parentId);
            if (parent instanceof SceneGroup) {
                index = parent.scenes.indexOf(current) + 1;
            } else {
                throw new Error("Parent is not a SceneGroup");
            }
        } else {
            const scenes = this.getScenes(sceneHolder);
            index = scenes.indexOf(current) + 1;
        }
    
        return this.createSceneAt(sceneHolder, sceneType, index, {
            ...args,
            parentId: args.parentId || (parent ? parent.id : null)
        });
    }

    createSceneGroup(sceneHolder, name = "New Group", parentId = null) {
        const sceneCount = this.incrementSceneCount(sceneHolder);
        const group = new SceneGroup(name || `Group ${sceneCount}`);
        if (parentId) {
            const parent = this.findScene(sceneHolder, parentId);
            if (parent instanceof SceneGroup) {
                parent.scenes.push(group);
            } else {
                throw new Error("Parent is not a SceneGroup");
            }
        } else {
            this.getScenes(sceneHolder).push(group);
        }
        return { newGroup: group, newGroupId: group.id };
    }

    createSceneGroupAt(sceneHolder, index, name = "", parentId = null) {
        const sceneCount = this.incrementSceneCount(sceneHolder);
        const group = new SceneGroup(name || `Group ${sceneCount}`);
        
        if (parentId) {
            const parent = this.findScene(sceneHolder, parentId);
            if (parent instanceof SceneGroup) {
                parent.scenes.splice(index, 0, group);
            } else {
                throw new Error("Parent is not a SceneGroup");
            }
        } else {
            const scenes = this.getScenes(sceneHolder);
            scenes.splice(index, 0, group);
        }
        
        this.setCurrentScene(sceneHolder, group);
        return { newGroup: group, newGroupId: group.id };
    }

    createSceneGroupAtNext(sceneHolder, name = "", currentId, parentId = null) {
        const sceneCount = this.incrementSceneCount(sceneHolder);
        const current = this.findScene(sceneHolder, currentId);
        const group = new SceneGroup(name || `Group ${sceneCount}`);
        
        if (parentId) {
            const parent = this.findScene(sceneHolder, parentId);
            if (parent instanceof SceneGroup) {
                const index = parent.scenes.indexOf(current);
                parent.scenes.splice(index + 1, 0, group);
            } else {
                throw new Error("Parent is not a SceneGroup");
            }
        } else {
            const scenes = this.getScenes(sceneHolder);
            const index = scenes.indexOf(current);
            scenes.splice(index + 1, 0, group);
        }
        
        this.setCurrentScene(sceneHolder, group);
        return { newGroup: group, newGroupId: group.id };
    }    

    removeScene(sceneHolder, id) {
        const removeSceneRecursive = (scenes) => {
            for (let i = 0; i < scenes.length; i++) {
                if (scenes[i].id === id) {
                    scenes.splice(i, 1);
                    return true;
                }
                if (scenes[i] instanceof SceneGroup) {
                    if (removeSceneRecursive(scenes[i].scenes)) {
                        return true;
                    }
                }
            }
            return false;
        };

        const scenes = this.getScenes(sceneHolder);
        if (removeSceneRecursive(scenes)) {
            if (this.getCurrentScene(sceneHolder).id === id) {
                this.setCurrentScene(sceneHolder, scenes[scenes.length - 1] || null);
            }
        }
    }   

    //#endregion create


    //#region draw / clear

    updateScenes(sceneHolder, deltaTime) {
        this.getScenes(sceneHolder).forEach(scene => scene.update(deltaTime));
    }

    renderScenes(sceneHolder, ctx) {
        this.getScenes(sceneHolder).forEach(scene => scene.render(ctx));
    }
    
    clearScenes(sceneHolder) {
        this.getScenes(sceneHolder).forEach(scene => scene.clear());
    }    

    clearCurrentScene(sceneHolder) {
        const currentScene = this.getCurrentScene(sceneHolder);
        if (currentScene) {
            if (currentScene instanceof SceneGroup) {
                currentScene.scenes.forEach(scene => scene.clear());
            } else {
                currentScene.clear();
            }
        }
    }    

    //#endregion updata / render

    //#region move

    moveSceneUp(sceneHolder, id) {
        const moveUp = (scenes, targetId) => {
            for (let i = 0; i < scenes.length; i++) {
                if (scenes[i].id === targetId) {
                    if (i > 0) {
                        [scenes[i], scenes[i - 1]] = [scenes[i - 1], scenes[i]];
                    }
                    return true;
                }
                if (scenes[i] instanceof SceneGroup) {
                    if (moveUp(scenes[i].scenes, targetId)) {
                        return true;
                    }
                }
            }
            return false;
        };
    
        moveUp(this.getScenes(sceneHolder), id);
    }
    
    moveSceneDown(sceneHolder, id) {
        const moveDown = (scenes, targetId) => {
            for (let i = 0; i < scenes.length; i++) {
                if (scenes[i].id === targetId) {
                    if (i < scenes.length - 1) {
                        [scenes[i], scenes[i + 1]] = [scenes[i + 1], scenes[i]];
                    }
                    return true;
                }
                if (scenes[i] instanceof SceneGroup) {
                    if (moveDown(scenes[i].scenes, targetId)) {
                        return true;
                    }
                }
            }
            return false;
        };
    
        moveDown(this.getScenes(sceneHolder), id);
    }    

    moveSceneToGroup(sceneHolder, sceneId, groupId) {
        const scene = this.findScene(sceneHolder, sceneId);
        const group = this.findScene(sceneHolder, groupId);

        if (scene && group instanceof SceneGroup) {
            this.removeScene(sceneHolder, sceneId);
            group.scenes.push(scene);
            this.setCurrentScene(sceneHolder, scene);
        } else {
            throw new Error("Invalid scene or group");
        }
    }    

    //#endregion move

    //#region util

    renameScene(sceneHolder, sceneId, newName) {
        const scene = this.findScene(sceneHolder, sceneId);
        if (scene) {
            scene.rename(newName);
        }
    }

    setSceneOpacity(sceneHolder, id, opacity) {
        const scene = this.findScene(sceneHolder, id);
        if (scene) {
            scene.setOpacity(opacity);
        }
    }

    toggleSceneLock(sceneHolder, id) {
        const scene = this.findScene(sceneHolder, id);
        if (scene) {
            scene.locked = !scene.locked;
        }
    }

    toggleSceneVisibility(sceneHolder, id) {
        const scene = this.findScene(sceneHolder, id);
        if (scene) {
            scene.toggleVisibility();
        }
    }

    copyScene(sceneHolder, sceneId) {
        const originalScene = this.findScene(sceneHolder, sceneId);
        if (originalScene) {
            const copiedScene = originalScene.copy();
            this.addSceneToSceneHolder(sceneHolder, copiedScene);
            return copiedScene.id;
        }
        return null;
    }

    mergeScenes(sceneHolder, targetSceneId, sourceSceneId) {
        const targetScene = this.findScene(sceneHolder, targetSceneId);
        const sourceScene = this.findScene(sceneHolder, sourceSceneId);
        if (!targetScene || !sourceScene || targetSceneId === sourceSceneId) return false;
    
        if (targetScene instanceof SceneGroup && sourceScene instanceof SceneGroup) {
            sourceScene.scenes.forEach(scene => {
                targetScene.scenes.push(scene);
            });
        } else if (targetScene instanceof SceneGroup) {
            targetScene.scenes.push(sourceScene);
        } else if (sourceScene instanceof SceneGroup) {
            console.warn("Merging a SceneGroup into a non-group Scene is not supported");
            return false;
        } else {
            console.warn("Merging non-group Scenes is not supported");
            return false;
        }
    
        this.removeScene(sceneHolder, sourceSceneId);
        this.setCurrentScene(sceneHolder, targetScene);
        return true;
    }

    //#endregion util   

    updateSceneList(sceneHolder) {
        const sceneList = document.getElementById('sceneList');
        sceneList.innerHTML = '';
    
        const createSceneItem = (scene, depth = 0) => {
            const li = document.createElement('li');
            li.style.paddingLeft = `${depth * 20}px`;
    
            const content_wrapper = document.createElement('div');
            li.appendChild(content_wrapper);
    
            const left_tab = document.createElement('div');
            left_tab.style.display = 'flex';
            left_tab.style.flexDirection = 'row';
            content_wrapper.appendChild(left_tab);
    
            const visibilityCheckbox = document.createElement('div');
            visibilityCheckbox.className = 'eye';
            if (!scene.visible) {
                visibilityCheckbox.classList.add('closed');
            }
            visibilityCheckbox.addEventListener('click', () => {
                this.toggleSceneVisibility(sceneHolder, scene.id);
                this.updateSceneList(sceneHolder);
            });
            left_tab.appendChild(visibilityCheckbox);
    
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'scene';
            radio.checked = scene.id === this.getCurrentSceneId(sceneHolder);
            radio.addEventListener('change', () => this.setCurrentScene(sceneHolder, scene));
            left_tab.appendChild(radio);
    
            const buttonContainer = document.createElement('div');
            buttonContainer.className = 'sceneList-buttons';
    
            const upButton = document.createElement('button');
            upButton.textContent = '↑';
            upButton.className = 'sceneList-button';
            upButton.addEventListener('click', () => {
                this.moveSceneUp(sceneHolder, scene.id);
                this.updateSceneList(sceneHolder);
            });
            buttonContainer.appendChild(upButton);
    
            const downButton = document.createElement('button');
            downButton.textContent = '↓';
            downButton.className = 'sceneList-button';
            downButton.addEventListener('click', () => {
                this.moveSceneDown(sceneHolder, scene.id);
                this.updateSceneList(sceneHolder);
            });
            buttonContainer.appendChild(downButton);
    
            left_tab.appendChild(buttonContainer);
    
            const middle_tab = document.createElement('div');
            middle_tab.style.display = 'flex';
            middle_tab.style.flexDirection = 'column';
            content_wrapper.appendChild(middle_tab);
    
            const nameSpan = document.createElement('span');
            nameSpan.textContent = scene.name;
            nameSpan.addEventListener('dblclick', () => {
                const newName = prompt('Enter new scene name:', scene.name);
                if (newName) {
                    this.renameScene(sceneHolder, scene.id, newName);
                    this.updateSceneList(sceneHolder);
                }
            });
            middle_tab.appendChild(nameSpan);
    
            const opacitySlider = document.createElement('input');
            opacitySlider.type = 'range';
            opacitySlider.min = '0';
            opacitySlider.max = '1';
            opacitySlider.step = '0.1';
            opacitySlider.value = scene.opacity || 1;
            opacitySlider.addEventListener('input', (e) => {
                this.setSceneOpacity(sceneHolder, scene.id, parseFloat(e.target.value));
                this.updateSceneList(sceneHolder);
            });
            middle_tab.appendChild(opacitySlider);
    
            if (scene instanceof SceneGroup) {
                const toggleButton = document.createElement('button');
                toggleButton.textContent = scene.expanded ? '▼' : '►';
                toggleButton.addEventListener('click', () => {
                    scene.expanded = !scene.expanded;
                    this.updateSceneList(sceneHolder);
                });
                left_tab.appendChild(toggleButton);
    
                if (scene.expanded) {
                    const subList = document.createElement('ul');
                    scene.scenes.forEach(subScene => {
                        subList.appendChild(createSceneItem(subScene, depth + 1));
                    });
                    li.appendChild(subList);
                }
            }
    
            return li;
        };
    
        const scenes = this.getScenes(sceneHolder);
        scenes.forEach(scene => {
            sceneList.appendChild(createSceneItem(scene));
        });
    } 

    reset(sceneHolder) {
        this.sceneSets.set(sceneHolder.id, []);
        this.currentScenes.set(sceneHolder.id, null);
        this.sceneCounts.set(sceneHolder.id, 0);
    }
}

