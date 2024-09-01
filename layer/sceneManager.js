class SceneManager {
    constructor() {
        if (SceneManager.instance) {
            return SceneManager.instance;
        }
        SceneManager.instance = this;
        this.scenes = new Map();
        this.currentScene = null;
        this.sceneCount = 0;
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
        if (!this.currentScene) {
            this.currentScene = scene;
        }
        return { newScene: scene, newSceneId: scene.id };
    }

    getScene(id) {
        return this.scenes.get(id);
    }

    getCurrentScene() {
        return this.currentScene;
    }

    setCurrentScene(id) {
        const scene = this.getScene(id);
        if (scene) {
            this.currentScene = scene;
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
            if (this.currentScene === scene) {
                this.currentScene = this.scenes.values().next().value || null;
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
            radio.checked = scene === this.currentScene;
            radio.addEventListener('change', () => this.setCurrentScene(id));
            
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
        if (this.currentScene) {
            renderer.render(this.currentScene, camera);
        }
    }
}