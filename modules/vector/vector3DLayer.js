import { BaseLayer } from '../layer/layer.js';


export class Vector3DDataLayer extends BaseLayer {
    constructor(name) {
        super(name);
        this.layerType = 'vector3d';
        this.classIdentifier = 'layer';
        this.shapes = [];
    }

    get shapes(){
        return this.get3DObjectsForLayer();
    }

    get3DObjectsForLayer() {
        const vectorManager = VectorManager.getInstance();
        return vectorManager.getVector3DObjectsForLayer(this.id);
    }

    draw(renderer, scene) {
        this.shapes.forEach(shape => shape.addToScene(scene));
        renderer.render(scene, this.camera);
    }

    addShape(shape) {
        this.shapes.push(shape);
    }

    clear(){
        this.clearData();
    }

    clearData(){
        this.shapes = [];
    }

    copy() {
        const newLayer = new Vector3DDataLayer(`${this.name} (Copy)`);
        newLayer.shapes = this.shapes.map(shape => shape.copy());
        newLayer.opacity = this.opacity;
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        return newLayer;
    }
}

export class Vector3DCanvasLayer extends BaseLayer {
    constructor(name, width, height, depth) {
        super(name);
        this.layerType = 'vector3d';
        this.classIdentifier = 'layer';
        this.shapes = [];

        // WebGLRendererのセットアップ
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(width, height);
        this.canvas = this.renderer.domElement;

        // シーンとカメラの初期設定
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
        this.camera.position.z = depth;

        // 初期描画
        this.render();
    }

    get shapes(){
        return this.get3DObjectsForLayer();
    }

    get3DObjectsForLayer() {
        const vectorManager = VectorManager.getInstance();
        return vectorManager.getVector3DObjectsForLayer(this.id);
    }

    addShape(shape) {
        this.shapes.push(shape);
        this.render(); // シェイプ追加後に再描画
    }

    draw(renderer, scene) {
        this.shapes.forEach(shape => shape.addToScene(scene));
        renderer.render(scene, this.camera);
    }

    render() {
        // シーンをクリア
        while(this.scene.children.length > 0){ 
            this.scene.remove(this.scene.children[0]); 
        }

        // 3Dオブジェクトをシーンに追加
        this.shapes.forEach(shape => shape.addToScene(this.scene));

        // シーンのレンダリング
        this.renderer.render(this.scene, this.camera);
    }

    clear(){
        this.clearData();
        this.clearScene();
    }

    clearScene(){
        while(this.scene.children.length > 0){ 
            this.scene.remove(this.scene.children[0]); 
        }
    }

    clearData() {
        this.shapes = [];
    }

    resize(width, height) {        
        this.renderer.setSize(width, height);
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();

        this.render(); // サイズ変更後に再描画
    }

    copy() {
        const newLayer = new Vector3DCanvasLayer(`${this.name} (Copy)`, this.canvas.width, this.canvas.height, this.camera.position.z);
        newLayer.shapes = this.shapes.map(shape => shape.copy());
        newLayer.render();
        newLayer.opacity = this.opacity;
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        return newLayer;
    }    
}
