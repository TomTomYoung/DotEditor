



//DataはCanvasを持たず、draw()によってBoardにまとめてレンダリングされる。
//CanvasはDataおよび独自のCanvasを持ち、render()でもって自身のDataをCanvasに描きこんで保持する。
//Canvasのdraw()は保持したImgの転写である。
//Sceneはupdate()を持ち、t時のDataをt+1時に更新する能力を持つ。

class VectorDataLayer extends BaseLayer {
    constructor(name) {
        super(name);
        this.layerType = 'vector';
        this.classIdentifier = 'layer';
        this.shapes = [];
    }

    get shapes(){
        return this.getTextObjectsForLayer();
    }

    getTextObjectsForLayer() {
        const vectorManager = VectorManager.getInstance();
        return vectorManager.getVectorObjectsForLayer(this.id);
    }

    draw(ctx, layerBoard) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        this.shapes.forEach(shape => shape.draw(ctx));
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
        const newLayer = new VectorDataLayer(`${this.name} (Copy)`);
        newLayer.shapes = this.shapes.map(shape => shape.copy());
        newLayer.opacity = this.opacity;
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        return newLayer;
    }
}

//◎こっちメイン
class VectorCanvasLayer extends BaseLayer {
    constructor(name, width, height) {
        super(name);
        this.layerType = 'vector';
        this.classIdentifier = 'layer';
        this.shapes = [];

        //独自のcanvasを持つ
        //描画が重たい場合、やれるときにレンダリングして転写するだけにしておく。
        //データのみもち、Boardで一斉に計算した時の負荷を想定すべき。
        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext('2d'); 

        // 初期描画
        this.render();
    }

    get shapes(){
        return this.getTextObjectsForLayer();
    }

    getTextObjectsForLayer() {
        const vectorManager = VectorManager.getInstance();
        return vectorManager.getVectorObjectsForLayer(this.id);
    }    

    addShape(shape) {
        this.shapes.push(shape);
        this.render(); // シェイプ追加後に再描画
    }

    draw(ctx, layerBoar) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        //this.shapes.forEach(shape => shape.draw(ctx));

        // Canvasに描画済みの内容を転写
        ctx.drawImage(this.canvas, 0, 0);
    }
    
    //this.canvasにthis.shapesを描画
    render() {
        // キャンバスをクリア
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        // ベクターシェイプをキャンバスに描画
        this.shapes.forEach(shape => shape.draw(this.ctx));
    }    

    clear(){
        this.clearData();
        this.clearCanvas();
    }

    clearCanvas(){
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    clearData() {
        this.shapes = [];        
        //this.redraw(); // キャンバスもクリア
    }

    resize(width, height) {        
        this.canvas.width = width;
        this.canvas.height = height;

        // 必要に応じてベクター形状のスケーリング
        // スケーリング処理を追加する場合はここに記述

        this.render(); // サイズ変更後に再描画
    }

    copy() {
        const newLayer = new VectorCanvasLayer(`${this.name} (Copy)`, this.canvas.width, this.canvas.height);
        newLayer.shapes = this.shapes.map(shape => shape.copy());
        newLayer.ctx.drawImage(this.canvas, 0, 0);
        newLayer.opacity = this.opacity;
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        return newLayer;
    }    


}


// VectorScene クラスの拡張
class VectorScene {
    constructor() {
        this.shapes = [];
        this.selectedShapes = new Set();
        this.activeLayer = new VectorGroup();
        this.layers = [this.activeLayer];
    }

    addShape(shape) {
        this.activeLayer.addShape(shape);
    }

    removeShape(shape) {
        this.activeLayer.removeShape(shape);
        this.selectedShapes.delete(shape);
    }

    selectShape(shape) {
        this.selectedShapes.add(shape);
    }

    deselectShape(shape) {
        this.selectedShapes.delete(shape);
    }

    clearSelection() {
        this.selectedShapes.clear();
    }

    getShapeAt(x, y) {
        for (let i = this.layers.length - 1; i >= 0; i--) {
            const layer = this.layers[i];
            for (let j = layer.shapes.length - 1; j >= 0; j--) {
                const shape = layer.shapes[j];
                if (this.isPointInShape(x, y, shape)) {
                    return shape;
                }
            }
        }
        return null;
    }

    isPointInShape(x, y, shape) {
        const bounds = shape.getBounds();
        return x >= bounds.x && x <= bounds.x + bounds.width &&
               y >= bounds.y && y <= bounds.y + bounds.height;
    }

    addLayer() {
        const newLayer = new VectorGroup();
        this.layers.push(newLayer);
        this.activeLayer = newLayer;
    }

    removeLayer(layer) {
        const index = this.layers.indexOf(layer);
        if (index !== -1) {
            this.layers.splice(index, 1);
            if (this.activeLayer === layer) {
                this.activeLayer = this.layers[this.layers.length - 1];
            }
        }
    }

    setActiveLayer(layer) {
        if (this.layers.includes(layer)) {
            this.activeLayer = layer;
        }
    }
}
