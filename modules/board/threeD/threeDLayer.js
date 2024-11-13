import { BaseLayer } from '../layer/layer.js';



// ThreeD Layers
export class ThreeDDataLayer extends BaseLayer {
    constructor(name, width, height) {
        super(name);
        this.layerType = '3d';
        this.classStructure = 'layer';
        this.width = width;
        this.height = height;
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    }

    draw(ctx, layerBoar) {

        if(!this.visible){return;}
        
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        this.renderer.render(this.scene, this.camera);
        ctx.drawImage(this.renderer.domElement, 0, 0);
    }

    clear() {
        while(this.scene.children.length > 0) { 
            this.scene.remove(this.scene.children[0]); 
        }
    }

    copy() {
        const newLayer = new ThreeDDataLayer(`${this.name} (Copy)`, this.width, this.height);
        newLayer.scene = this.scene.clone();
        newLayer.camera = this.camera.clone();
        newLayer.opacity = this.opacity;
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        return newLayer;
    }
}

export class ThreeDCanvasLayer extends BaseLayer {
    constructor(name, width, height) {
        super(name);
        this.layerType = '3d';
        this.classStructure = 'layer';

        this.width = width;
        this.height = height;
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);

        //レンダラはキャンバス相当のオブジェクト
        this.renderer = new THREE.WebGLRenderer({ alpha: true });
        this.renderer.setSize(width, height);

        //独自のキャンバス
        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext('2d');        
    }

    draw(ctx, layerBoard) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        ctx.drawImage(this.canvas, 0, 0);
    }

    render(ctx, layerBoar) {
        this.ctx.globalAlpha = this.opacity;
        this.ctx.globalCompositeOperation = this.blendMode;
        this.renderer.render(this.scene, this.camera);
        this.ctx.drawImage(this.renderer.domElement, 0, 0);
    }

    clear() {
        while(this.scene.children.length > 0){ 
            this.scene.remove(this.scene.children[0]); 
        }
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    addObject(object) {
        this.scene.add(object);
    }

    removeObject(object) {
        this.scene.remove(object);
    }

    addSampleCube() {
        // キューブのジオメトリを作成
        const geometry = new THREE.BoxGeometry(1, 1, 1);
        
        // マテリアルを作成（ここでは単色の青を使用）
        const material = new THREE.MeshBasicMaterial({ color: 0x0000ff });
        
        // メッシュを作成（ジオメトリとマテリアルを組み合わせる）
        const cube = new THREE.Mesh(geometry, material);
        
        // シーンにキューブを追加
        this.scene.add(cube);
        
        // カメラの位置を設定
        this.camera.position.z = 5;
        
        // アニメーション関数
        const animate = () => {
            requestAnimationFrame(animate);
            
            // キューブを回転
            cube.rotation.x += 0.01;
            cube.rotation.y += 0.01;
            
            // シーンをレンダリング
            this.renderer.render(this.scene, this.camera);
        };
        
        // アニメーションを開始
        animate();
    }

    copy() {
        const newLayer = new ThreeDCanvasLayer(`${this.name} (Copy)`, this.width, this.height);
        newLayer.scene = this.scene.clone();
        newLayer.camera = this.camera.clone();
        newLayer.opacity = this.opacity;
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        return newLayer;
    }    
}