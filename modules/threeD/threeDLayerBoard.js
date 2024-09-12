
import { CanvasLayerBoard } from '../layerBoard/context.js';
import { ThreeDCanvasLayer } from './threeDLayer.js';



export class ThreeDLayerBoard extends CanvasLayerBoard {
    constructor(canvasWidth, canvasHeight, id) {
        super(canvasWidth, canvasHeight, id);
        this.id = '3d_' + this.id;
        this.boardType = '3d';
        this.classIdentifier = 'layerBoard';

        // Three.jsのセットアップ
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, canvasWidth / canvasHeight, 0.1, 1000);
        
        // オフスクリーンレンダリング用のWebGLRenderer
        this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        this.renderer.setSize(canvasWidth, canvasHeight);

        this.objects = [];

        this.camera.position.z = 5;

        // アニメーションループ
        this.animationId = null;

        this.layerManager.layerFactory.createThreeDCanvasLayer(this, "Background");
        this.layerManager.updateLayerList(this);
        this.surfaceLayer = new ThreeDCanvasLayer("Surface Layer", this.width, this.height);         

        this.sample();


    }

    addObject(object) {
        this.scene.add(object);
        this.objects.push(object);
    }

    removeObject(object) {
        const index = this.objects.indexOf(object);
        if (index !== -1) {
            this.scene.remove(object);
            this.objects.splice(index, 1);
        }
    }

    draw() {
        // Three.jsのシーンをレンダリング
        this.renderer.render(this.scene, this.camera);

        // レンダリング結果を2Dキャンバスにコピー
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.drawImage(this.renderer.domElement, 0, 0);
    }

    startAnimation() {
        const animate = () => {
            this.animationId = requestAnimationFrame(animate);
            this.objects.forEach(object => {
                if (object.update) {
                    object.update();
                }
            });
            this.draw();
        };
        animate();
    }

    stopAnimation() {
        if (this.animationId !== null) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

 

    resize(newWidth, newHeight) {
        super.resize(newWidth, newHeight);
        this.camera.aspect = newWidth / newHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(newWidth, newHeight);
    }

    destroy() {
        this.stopAnimation();
        super.destroy();
        this.objects.forEach(object => {
            if (object.geometry) object.geometry.dispose();
            if (object.material) object.material.dispose();
        });
        this.scene.dispose();
        this.renderer.dispose();
    }

    // カメラ制御メソッド
    setCameraPosition(x, y, z) {
        this.camera.position.set(x, y, z);
    }

    setCameraLookAt(x, y, z) {
        this.camera.lookAt(new THREE.Vector3(x, y, z));
    }

    // ライティング制御メソッド
    addLight(light) {
        this.scene.add(light);
    }

    removeLight(light) {
        this.scene.remove(light);
    }


    sample(){
        // 箱を作成
        const geometry = new THREE.BoxGeometry();
        const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
        const cube = new THREE.Mesh(geometry, material);

        // キューブのエッジ（黒い線）
        const edges = new THREE.EdgesGeometry(geometry);
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0x000000 });
        const wireframe = new THREE.LineSegments(edges, lineMaterial);

        // 回転を加えるための更新メソッド
        cube.update = () => {
            cube.rotation.x += 0.01;
            cube.rotation.y += 0.01;
            wireframe.rotation.x += 0.01;
            wireframe.rotation.y += 0.01;
        };

        // シーンにオブジェクトを追加
        this.addObject(cube);
        this.addObject(wireframe);

        // アニメーション開始
        this.startAnimation();
    }
}