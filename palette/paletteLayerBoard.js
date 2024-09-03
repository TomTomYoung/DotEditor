class PaletteLayerBoard extends CanvasLayerBoard {
    constructor(rowCount, colCount, canvasWidth, canvasHeight, id) {
        super(canvasWidth, canvasHeight, id);
        this.id = 'palette_' + this.id;
        this.boardType = 'palette';
        this.classIdentifier = 'layerBoard';

        this.rowCount = rowCount;
        this.colCount = colCount;
        this._cellWidth = canvasWidth / this.colCount;
        this._cellHeight = canvasHeight / this.rowCount;

        this.colors = Array(rowCount * colCount).fill(new Color(255, 255, 255, 255));

        this.layerManager.layerFactory.createPaletteDataLayer(this, "Background");
        this.layerManager.updateLayerList(this);
        this.surfaceLayer = new PaletteDataLayer("Surface Layer", this.width, this.height);        
    }

    setColor(index, color) {
        if (index >= 0 && index < this.colors.length) {
            this.colors[index] = color;
            this.draw();
        }
    }

    getColor(index) {
        if (index >= 0 && index < this.colors.length) {
            return this.colors[index];
        }
        return null;
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        for (let i = 0; i < this.colors.length; i++) {
            const row = Math.floor(i / this.colCount);
            const col = i % this.colCount;
            const color = this.colors[i];
            this.ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
            this.ctx.fillRect(col * this._cellWidth, row * this._cellHeight, this._cellWidth, this._cellHeight);
        }
    }
}