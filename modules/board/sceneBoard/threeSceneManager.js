

//import * as THREE from 'three';

class THREESceneManager {
    constructor() {
        if (THREESceneManager.instance) {
            return THREESceneManager.instance;
        }
        THREESceneManager.instance = this;

        this.scenes = new Map();
        this.cameras = new Map();
        this.renderers = new Map();
        this.activeSceneId = null;
        this.activeCameraId = null;
        this.activeRendererId = null;
    }

    static getInstance() {
        if (!THREESceneManager.instance) {
            THREESceneManager.instance = new THREESceneManager();
        }
        return THREESceneManager.instance;
    }

    createScene(name = "Untitled Scene") {
        const scene = new THREE.Scene();
        const id = `scene_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        scene.userData.id = id;
        scene.name = name;
        this.scenes.set(id, scene);
        if (!this.activeSceneId) {
            this.activeSceneId = id;
        }
        return { scene, id };
    }

    getScene(id) {
        return this.scenes.get(id);
    }

    removeScene(id) {
        const scene = this.scenes.get(id);
        if (scene) {
            // Dispose of all objects in the scene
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
            if (this.activeSceneId === id) {
                this.activeSceneId = this.scenes.keys().next().value || null;
            }
        }
    }

    setActiveScene(id) {
        if (this.scenes.has(id)) {
            this.activeSceneId = id;
        }
    }

    getActiveScene() {
        return this.scenes.get(this.activeSceneId);
    }

    createCamera(type = 'PerspectiveCamera', options = {}) {
        let camera;
        if (type === 'PerspectiveCamera') {
            camera = new THREE.PerspectiveCamera(
                options.fov || 75,
                options.aspect || 1,
                options.near || 0.1,
                options.far || 1000
            );
        } else if (type === 'OrthographicCamera') {
            camera = new THREE.OrthographicCamera(
                options.left || -1,
                options.right || 1,
                options.top || 1,
                options.bottom || -1,
                options.near || 0.1,
                options.far || 1000
            );
        } else {
            throw new Error('Unsupported camera type');
        }

        const id = `camera_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        camera.userData.id = id;
        this.cameras.set(id, camera);
        if (!this.activeCameraId) {
            this.activeCameraId = id;
        }
        return { camera, id };
    }

    getCamera(id) {
        return this.cameras.get(id);
    }

    removeCamera(id) {
        this.cameras.delete(id);
        if (this.activeCameraId === id) {
            this.activeCameraId = this.cameras.keys().next().value || null;
        }
    }

    setActiveCamera(id) {
        if (this.cameras.has(id)) {
            this.activeCameraId = id;
        }
    }

    getActiveCamera() {
        return this.cameras.get(this.activeCameraId);
    }

    createRenderer(options = {}) {
        const renderer = new THREE.WebGLRenderer(options);
        const id = `renderer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        renderer.userData.id = id;
        this.renderers.set(id, renderer);
        if (!this.activeRendererId) {
            this.activeRendererId = id;
        }
        return { renderer, id };
    }

    getRenderer(id) {
        return this.renderers.get(id);
    }

    removeRenderer(id) {
        const renderer = this.renderers.get(id);
        if (renderer) {
            renderer.dispose();
            this.renderers.delete(id);
            if (this.activeRendererId === id) {
                this.activeRendererId = this.renderers.keys().next().value || null;
            }
        }
    }

    setActiveRenderer(id) {
        if (this.renderers.has(id)) {
            this.activeRendererId = id;
        }
    }

    getActiveRenderer() {
        return this.renderers.get(this.activeRendererId);
    }

    addObjectToScene(sceneId, object) {
        const scene = this.scenes.get(sceneId);
        if (scene) {
            scene.add(object);
        }
    }

    removeObjectFromScene(sceneId, object) {
        const scene = this.scenes.get(sceneId);
        if (scene) {
            scene.remove(object);
        }
    }

    render() {
        const scene = this.getActiveScene();
        const camera = this.getActiveCamera();
        const renderer = this.getActiveRenderer();
        if (scene && camera && renderer) {
            renderer.render(scene, camera);
        }
    }

    update(deltaTime) {
        const scene = this.getActiveScene();
        if (scene) {
            scene.traverse((object) => {
                if (typeof object.update === 'function') {
                    object.update(deltaTime);
                }
            });
        }
    }

    resizeRenderer(rendererId, width, height) {
        const renderer = this.renderers.get(rendererId);
        if (renderer) {
            renderer.setSize(width, height);
            const camera = this.getActiveCamera();
            if (camera instanceof THREE.PerspectiveCamera) {
                camera.aspect = width / height;
                camera.updateProjectionMatrix();
            }
        }
    }

    dispose() {
        this.scenes.forEach((scene, id) => this.removeScene(id));
        this.cameras.clear();
        this.renderers.forEach((renderer, id) => this.removeRenderer(id));
    }
}

export default THREESceneManager;