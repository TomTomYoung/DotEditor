



class VectorDataLayer extends BaseLayer {
    constructor(name) {
        super(name);
        this.layerType = 'vector';
        this.classIdentifier = 'layer';
        this.shapes = [];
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
        this.clearShapes();
    }

    clearShapes() {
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