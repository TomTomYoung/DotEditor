class VectorLayerBoard extends LayerBoard {
    constructor(canvasWidth, canvasHeight, id) {
        super(canvasWidth, canvasHeight, id);
        this.id = 'vector_' + this.id;
        this.boardType = 'vector';
        this.classIdentifier = 'layerBoard';

        this.shapes = [];
        //this.layerManager.layerFactory.createVectorCanvasLayer(this, "Vector Layer");

        this.layerManager.layerFactory.createVector2DCanvasLayer(this, "Background");
        this.layerManager.updateLayerList(this);
        this.surfaceLayer = new Vector2DCanvasLayer("Surface Layer", this.width, this.height); 
    }

    addShape(shape) {
        this.shapes.push(shape);
        this.draw();
    }

    removeShape(index) {
        if (index >= 0 && index < this.shapes.length) {
            this.shapes.splice(index, 1);
            this.draw();
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.shapes.forEach(shape => shape.draw(this.ctx));
    }
}